/* how many short cases there are now: a new box must not break tests that count them */
import {readFileSync} from 'node:fs';
export const SHORT=JSON.parse(readFileSync(new URL('../../case-data/short.json',import.meta.url),'utf8')).length;
