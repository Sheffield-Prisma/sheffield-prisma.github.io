import fs from 'node:fs';
import assert from 'node:assert/strict';
import bibtexParse from 'bibtex-parse-js';
import areas from '../src/content/topics.json' with { type: 'json' };

const output = new URL('../src/content/publications/', import.meta.url);
const source = new URL('../citations.bib', import.meta.url);
const ids = new Set();
const dois = new Set();
const topicsUsed = new Set();
const slugs = new Set();
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

for (const {id, title, description, objective} of areas) {
  assert(slug.test(id) && id && !slugs.has(id), `Invalid or duplicate topic: ${id}`);
  assert([title, description, objective].every(value => value?.trim()), id);
  slugs.add(id);
}

// Helper to clean BibTeX strings (remove braces)
function cleanString(str) {
  if (!str) return '';
  return str.replace(/[{}]/g, '').trim();
}

// Helper to parse authors
function parseAuthors(authorStr) {
  if (!authorStr) return [];
  return authorStr.split(' and ').map(name => {
    const cleanName = cleanString(name);
    // Handle "Last, First" format
    if (cleanName.includes(',')) {
      const parts = cleanName.split(',').map(p => p.trim());
      return `${parts[1]} ${parts[0]}`;
    }
    return cleanName;
  });
}

const records = bibtexParse.toJSON(fs.readFileSync(source, 'utf8'));
assert(records.length, 'Empty bibliography');
const files = new Map();
for (const {citationKey: id, entryTags: tags} of records) {
  assert(id && slug.test(id) && !ids.has(id), `Invalid or duplicate key: ${id}`);
  ids.add(id);
  const title = cleanString(tags.title);
  const authors = parseAuthors(tags.author);
  const venue = cleanString(tags.journal || tags.booktitle);
  const year = Number(tags.year);
  assert(title && authors.length && authors.every(Boolean) && venue && /^[12]\d{3}$/.test(tags.year), id);
  const doi = cleanString(tags.doi);
  assert(/^10\.\d{4,9}\/\S+$/.test(doi) && !dois.has(doi.toLowerCase()), `Invalid or duplicate DOI: ${id}`);
  dois.add(doi.toLowerCase());

  const topics = [...new Set((tags.topics || '').split(',').map(s => s.trim().toLowerCase()))];
  for (const topic of topics) {
    assert(slugs.has(topic), `${id}: unknown topic "${topic}"`);
    topicsUsed.add(topic);
  }
  const links = { paper: `https://doi.org/${doi}` };
  for (const key of ['pdf', 'code', 'dataset', 'model', 'project', 'demo']) {
    if (!tags[key]) continue;
    const url = new URL(tags[key]);
    assert(url.protocol === 'https:', `${id}: invalid ${key}`);
    if (key === 'pdf') assert(!/(^|\.)doi\.org$/i.test(url.hostname), `${id}: DOI is not a PDF`);
    links[key] = url.href;
  }
  const data = { title, authors, venue, year, doi, topics, links, featured: tags.featured === 'true' };
  const fields = Object.entries(data).map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
  files.set(id + '.md', ['---', ...fields, '---', ''].join('\n'));
}
assert.deepEqual(topicsUsed, slugs, 'Each topic needs a related paper');

// Only sync this generated directory once the entire bibliography passes.
if (!process.argv.includes('--check')) {
  fs.mkdirSync(output, { recursive: true });
  for (const name of fs.readdirSync(output)) {
    if (name.endsWith('.md') && !files.has(name)) fs.unlinkSync(new URL(name, output));
  }
  for (const [name, content] of files) fs.writeFileSync(new URL(name, output), content);
}
console.log(`Validated ${files.size} publications across ${slugs.size} topics`);
