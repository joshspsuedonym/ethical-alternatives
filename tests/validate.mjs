// Checks data.js for mistakes. Run: node tests/validate.mjs
import fs from 'node:fs';
const window = {};
new Function('window', fs.readFileSync(new URL('../data.js', import.meta.url), 'utf8'))(window);
const D = window.EA;
let errors = 0;
const err = m => { errors++; console.log('ERROR', m); };
const url = u => /^https:\/\/[^\s"<>]+$/.test(u);
if (!/^\d{4}-\d{2}-\d{2}$/.test(D.checked)) err('checked must be YYYY-MM-DD');
else if ((Date.now() - new Date(D.checked)) / 864e5 > 90) console.log('WARN data last checked over 90 days ago');
const ids = new Set();
for (const c of D.companies) {
  const n = c.name || c.id;
  for (const k of ['id', 'name', 'cat', 'where', 'url', 'what', 'instead', 'tags', 'sources']) if (c[k] == null) err(`${n}: missing ${k}`);
  if (ids.has(c.id)) err(`duplicate id ${c.id}`); ids.add(c.id);
  if (!/^[a-z0-9-]+$/.test(c.id)) err(`${n}: id must be lowercase-with-dashes`);
  if (!url(c.url)) err(`${n}: bad url`);
  for (const k of c.cat) if (!D.categories[k] && !D.privacyCats[k]) err(`${n}: unknown category ${k}`);
  for (const k of c.cat) if (D.privacyCats[k] && !Object.keys(c.tags).some(t => D.tags[t] && D.tags[t].privacy) && !['ecosia'].includes(c.id)) err(`${n}: in privacy category ${k} without a privacy tag`);
  const tags = Object.keys(c.tags);
  if (!tags.length) err(`${n}: needs at least one reason to be listed`);
  for (const t of tags) { if (!D.tags[t]) err(`${n}: unknown tag ${t}`); if (!c.tags[t] || c.tags[t].length < 10) err(`${n}: tag ${t} needs an explanation`); }
  if (tags.filter(t => D.tags[t] && D.tags[t].own).length > 1) err(`${n}: only one ownership tag allowed`);
  if (c.sources.length < 2) err(`${n}: needs at least two sources`);
  for (const s of c.sources) if (!Array.isArray(s) || s.length !== 2 || !url(s[0]) || !s[1]) err(`${n}: bad source ${JSON.stringify(s)}`);
  for (const x of c.catches || []) if (!x.text || ![0, 1, 2].includes(x.minus)) err(`${n}: bad catch`);
  if (!c.instead.length || c.instead.some(w => w !== w.toLowerCase())) err(`${n}: instead words must be lowercase`);
  if (c.sources.length && new Set(c.sources.map(s => s[0])).size !== c.sources.length) err(`${n}: duplicate source`);
}
for (const [k, p] of Object.entries(D.privacyCats)) { if (!p.name || !p.instead) err(`privacy category ${k}: incomplete`); if (D.categories[k]) err(`${k} is in both category lists`); if (!D.companies.some(c => c.cat.includes(k))) err(`privacy category ${k} has no companies`); }
for (const l of D.local) if (!l.name || !url(l.url) || !l.link || !Array.isArray(l.words) || (l.cat && !D.categories[l.cat])) err(`local ${l.name}: incomplete`);
for (const [k, t] of Object.entries(D.tags)) if (!t.name || !t.blurb || !(t.pts > 0)) err(`tag ${k}: incomplete`);
if (!D.checks.every(c => c.length === 2 && c[0] && c[1])) err('checks incomplete');
console.log(`${D.companies.length} companies, ${Object.keys(D.categories).length} categories, ${D.local.length} directories`);
console.log(`${errors} errors`);
process.exit(errors ? 1 : 0);
