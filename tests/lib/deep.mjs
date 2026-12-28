/* The tabs of trial_play.js on an open case (localStorage court_engine_test=1): for tests of the engine under the trial.
 * No player sees them before a verdict; the trial itself is tested in tests/quick-trial.mjs */
export function deep(browser){
 const set=()=>{try{localStorage.setItem('court_engine_test','1');localStorage.setItem('court_start','judge')}catch{}};
 for(const k of ['newPage','newContext']){const real=browser[k].bind(browser);browser[k]=async(...a)=>{const x=await real(...a);await x.addInitScript(set);return x}}
 return browser}
