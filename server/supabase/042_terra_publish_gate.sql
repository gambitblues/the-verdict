-- Migration 042 (2026-12-12): independent-review gate for Terra drafts (docs/P3_17_TERRA_PUBLISH_GATE.md).
-- Before: a draft that passed the six-tab browser QA was written into the pool and marked 'published' straight away,
-- before the build, the pull request or the merge — and no independent review or high-risk audit was required.
-- After: qa_pending → verified (automated QA passed) → [independent review, human audit for high-risk] → staged
-- (sheet written, pull request open) → published (only once the sheet is really on develop) . A draft that never
-- gets merged goes back to 'verified' (requeued). The database enforces the same rules the job does, so a changed or
-- unreviewed draft cannot reach 'staged' even through a hand-made call.
-- Needs 038. Service role only; no browser role ever sees a draft. Apply manually, in order.

do $check$ begin
 if to_regprocedure('public.terra_mark_draft(text,text,text)') is null then
  raise exception '042: 038_terra_publish.sql을 먼저 실행하세요.';
 end if;
end $check$;

alter table public.terra_pending_drafts drop constraint if exists terra_pending_drafts_state_check;
alter table public.terra_pending_drafts add constraint terra_pending_drafts_state_check
 check (state in ('qa_pending','verified','audit','staged','quarantine','published'));
alter table public.terra_pending_drafts add column if not exists review jsonb;       -- latest independent review (verdict-terra-review/v1)
alter table public.terra_pending_drafts add column if not exists audit jsonb;        -- human audit decision for high-risk drafts
alter table public.terra_pending_drafts add column if not exists staged_at timestamptz;
alter table public.terra_pending_drafts add column if not exists requeued integer not null default 0;

-- The draft itself never changes after staging: a review or an approval is only worth anything if it still names
-- the same content. (Reviews, audits and states are separate columns and stay editable through the functions below.)
create or replace function public.terra_drafts_immutable() returns trigger
language plpgsql as $$
begin
 if new.id is distinct from old.id or new.category is distinct from old.category
  or new.candidate is distinct from old.candidate or new.sheet is distinct from old.sheet
  or new.candidate_hash is distinct from old.candidate_hash or new.sheet_hash is distinct from old.sheet_hash
 then raise exception 'draft_immutable' using errcode = '42501'; end if;
 return new;
end $$;
drop trigger if exists terra_drafts_immutable on public.terra_pending_drafts;
create trigger terra_drafts_immutable before update on public.terra_pending_drafts
 for each row execute function public.terra_drafts_immutable();

-- 'staged' drafts still count as in flight, so the refill does not over-produce while a pull request waits.
create or replace function public.terra_pending_counts() returns jsonb
language plpgsql security definer set search_path = public as $$
declare outcome jsonb;
begin
 if public.request_role() is distinct from 'service_role'
 then raise exception 'service_only' using errcode = '42501'; end if;
 select coalesce(jsonb_object_agg(category, cnt), '{}'::jsonb) into outcome from
  (select category, count(*) as cnt from public.terra_pending_drafts
   where state in ('qa_pending','verified','audit','staged') group by category) s;
 return outcome;
end $$;

-- The old direct door: only quarantine is left. 'published' can no longer be set from outside; it is reached only
-- from 'staged' through terra_set_state.
create or replace function public.terra_mark_draft(p_id text, p_state text, p_note text default null)
returns boolean language plpgsql security definer set search_path = public as $$
begin
 if public.request_role() is distinct from 'service_role'
 then raise exception 'service_only' using errcode = '42501'; end if;
 if p_state is distinct from 'quarantine' then raise exception 'invalid_state'; end if;
 update public.terra_pending_drafts set state = 'quarantine', decided_at = now(), qa_note = left(p_note, 300)
  where id = p_id and state = 'qa_pending';
 return found;
end $$;

create or replace function public.terra_list_drafts(p_state text, p_limit integer default 20)
returns table(id text, category text, sheet_hash text, state text, review jsonb, audit jsonb,
              decided_at timestamptz, staged_at timestamptz, requeued integer)
language plpgsql security definer set search_path = public as $$
begin
 if public.request_role() is distinct from 'service_role'
 then raise exception 'service_only' using errcode = '42501'; end if;
 if p_state not in ('verified','audit','staged') then raise exception 'invalid_state'; end if;
 return query select d.id, d.category, d.sheet_hash, d.state, d.review, d.audit, d.decided_at, d.staged_at, d.requeued
  from public.terra_pending_drafts d where d.state = p_state
  order by d.created_at limit greatest(1, least(coalesce(p_limit, 20), 50));
end $$;

create or replace function public.terra_get_draft(p_id text)
returns table(id text, category text, sheet jsonb, sheet_hash text, state text, review jsonb, audit jsonb)
language plpgsql security definer set search_path = public as $$
begin
 if public.request_role() is distinct from 'service_role'
 then raise exception 'service_only' using errcode = '42501'; end if;
 return query select d.id, d.category, d.sheet, d.sheet_hash, d.state, d.review, d.audit
  from public.terra_pending_drafts d where d.id = p_id;
end $$;

-- An independent reviewer's record. It must name this exact draft (sha256 of the stored sheet).
-- fail → quarantine; hold → audit queue; pass → recorded, the state does not move by itself.
create or replace function public.terra_submit_review(p_id text, p_review jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare d public.terra_pending_drafts%rowtype; v text;
begin
 if public.request_role() is distinct from 'service_role'
 then raise exception 'service_only' using errcode = '42501'; end if;
 select * into d from public.terra_pending_drafts where id = p_id for update;
 if not found or d.state not in ('qa_pending','verified','audit') then return false; end if;
 if p_review->>'format' is distinct from 'verdict-terra-review/v1' then raise exception 'invalid_review'; end if;
 if p_review->>'sheet_sha256' is distinct from d.sheet_hash then raise exception 'review_hash_mismatch'; end if;
 v := p_review->>'verdict';
 if v is null or v not in ('pass','fail','hold') then raise exception 'invalid_review'; end if;
 if coalesce(length(p_review->>'reviewer'), 0) < 2 then raise exception 'invalid_review'; end if;
 if v = 'pass' and (jsonb_typeof(p_review->'critical_open') is distinct from 'number' or (p_review->>'critical_open')::int <> 0)
 then raise exception 'invalid_review'; end if;
 update public.terra_pending_drafts set review = p_review,
  state = case v when 'fail' then 'quarantine' when 'hold' then 'audit' else state end,
  decided_at = case when v in ('fail','hold') then now() else decided_at end,
  qa_note = case when v = 'fail' then left('independent review failed: ' || coalesce(p_review->>'summary', ''), 300)
                 when v = 'hold' then left('review hold: ' || coalesce(p_review->>'summary', ''), 300) else qa_note end
  where id = p_id;
 return true;
end $$;

-- A human decision for a draft in the audit queue (and the way a high-risk draft is cleared). It must name the same sheet.
create or replace function public.terra_submit_audit(p_id text, p_audit jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare d public.terra_pending_drafts%rowtype;
begin
 if public.request_role() is distinct from 'service_role'
 then raise exception 'service_only' using errcode = '42501'; end if;
 select * into d from public.terra_pending_drafts where id = p_id for update;
 if not found or d.state not in ('audit','verified') then return false; end if;
 if p_audit->>'sheet_sha256' is distinct from d.sheet_hash then raise exception 'audit_hash_mismatch'; end if;
 if jsonb_typeof(p_audit->'approved') is distinct from 'boolean' or coalesce(length(p_audit->>'approved_by'), 0) < 2
 then raise exception 'invalid_audit'; end if;
 update public.terra_pending_drafts set audit = p_audit,
  state = case when (p_audit->>'approved')::boolean then 'verified' else 'quarantine' end,
  decided_at = now(),
  qa_note = left(case when (p_audit->>'approved')::boolean then 'audit approved by ' || (p_audit->>'approved_by')
                      else 'audit rejected: ' || coalesce(p_audit->>'note', '') end, 300)
  where id = p_id;
 return true;
end $$;

-- The only way a state changes after QA. The listed moves are the only ones allowed, and 'staged' is guarded again here
-- (independent of the job): a passing review that names this sheet, no open critical finding, and — for high-risk
-- categories — an approved human audit that names it too. p_advisory skips only the review (never the audit) and
-- only for lower-risk categories; the job sets it only when the operator chose TERRA_REVIEW_MODE=advisory.
create or replace function public.terra_set_state(p_id text, p_from text, p_to text, p_note text default null, p_advisory boolean default false)
returns boolean language plpgsql security definer set search_path = public as $$
declare d public.terra_pending_drafts%rowtype; high boolean; review_ok boolean; audit_ok boolean;
begin
 if public.request_role() is distinct from 'service_role'
 then raise exception 'service_only' using errcode = '42501'; end if;
 if (p_from || '>' || p_to) not in ('qa_pending>verified','qa_pending>quarantine','verified>staged','verified>audit',
   'verified>quarantine','audit>verified','audit>quarantine','staged>published','staged>verified')
 then raise exception 'invalid_transition'; end if;
 select * into d from public.terra_pending_drafts where id = p_id and state = p_from for update;
 if not found then return false; end if;
 if p_to = 'staged' then
  high := d.category in ('homicide','sexual','professional');
  review_ok := d.review->>'verdict' = 'pass' and d.review->>'sheet_sha256' = d.sheet_hash
   and jsonb_typeof(d.review->'critical_open') = 'number' and (d.review->>'critical_open')::int = 0;
  audit_ok := d.audit->>'sheet_sha256' = d.sheet_hash and d.audit->>'approved' = 'true';
  if high and not coalesce(audit_ok, false) then raise exception 'audit_required'; end if;
  if not coalesce(review_ok, false) and not (p_advisory and not high) then raise exception 'review_required'; end if;
 end if;
 update public.terra_pending_drafts set state = p_to, decided_at = now(),
  qa_note = coalesce(left(p_note, 300), qa_note),
  staged_at = case when p_to = 'staged' then now() else staged_at end,
  requeued = requeued + case when p_from = 'staged' and p_to = 'verified' then 1 else 0 end
  where id = p_id and state = p_from;
 return found;
end $$;

revoke all on function public.terra_pending_counts() from public, anon, authenticated;
revoke all on function public.terra_mark_draft(text, text, text) from public, anon, authenticated;
revoke all on function public.terra_list_drafts(text, integer) from public, anon, authenticated;
revoke all on function public.terra_get_draft(text) from public, anon, authenticated;
revoke all on function public.terra_submit_review(text, jsonb) from public, anon, authenticated;
revoke all on function public.terra_submit_audit(text, jsonb) from public, anon, authenticated;
revoke all on function public.terra_set_state(text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.terra_pending_counts() to service_role;
grant execute on function public.terra_mark_draft(text, text, text) to service_role;
grant execute on function public.terra_list_drafts(text, integer) to service_role;
grant execute on function public.terra_get_draft(text) to service_role;
grant execute on function public.terra_submit_review(text, jsonb) to service_role;
grant execute on function public.terra_submit_audit(text, jsonb) to service_role;
grant execute on function public.terra_set_state(text, text, text, text, boolean) to service_role;
