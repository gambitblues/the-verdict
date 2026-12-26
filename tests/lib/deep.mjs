/* The full courtroom ('자세히 심리하기', localStorage court_deep=1) for tests written against its tabs and scenes.
 * The light trial — the default since v14.1 — has its own test: tests/quick-trial.mjs */
export function deep(browser){
 const set=()=>{try{localStorage.setItem('court_deep','1');localStorage.setItem('court_start','judge')}catch{}};
 for(const k of ['newPage','newContext']){const real=browser[k].bind(browser);browser[k]=async(...a)=>{const x=await real(...a);await x.addInitScript(set);return x}}
 return browser}
