/* THE VERDICT — public settings for login and the AI server.
 * Everything here is safe to publish: the Supabase anon key is public by design (row level security protects the
 * data), and the OpenAI key lives only in the Cloudflare Worker. Fill these in before testing the login build. */
window.VERDICT_CONFIG={
 supabaseUrl:'https://ppftjylzpppchuoijlif.supabase.co',        // https://<project>.supabase.co  (Supabase → Project Settings → API)
 supabaseAnonKey:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwZnRqeWx6cHBwY2h1b2lqbGlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM2ODM3NDcsImV4cCI6MjEwOTI1OTc0N30.Kw1An-GNE-4cwwKTS1h3ovLzEhY_h7CxBe0ThljWxXg',    // anon public key
 apiBase:'https://the-verdict-api.jsb7556.workers.dev',            // https://the-verdict-api.<account>.workers.dev
 ai:true                // AI wording for witness answers, articles and judgments (falls back to the game's own text)
};
