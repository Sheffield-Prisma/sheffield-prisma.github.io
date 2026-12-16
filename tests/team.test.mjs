import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const built = path => readFileSync(new URL('../dist/' + path, import.meta.url), 'utf8');
const team = built('team/index.html');
const url = 'https://sheffield-prisma.github.io/team/';

test('Team is the canonical route in navigation, metadata and sitemap', () => {
  const sitemap = built('sitemap.xml');
  assert.ok(sitemap.includes(`<loc>${url}</loc>`));
  assert.ok(!sitemap.includes('/people/'));
  for (const [, path] of sitemap.matchAll(/<loc>https:\/\/sheffield-prisma\.github\.io\/(.*?)<\/loc>/g)) {
    const html = built(path + 'index.html');
    assert.match(html, /href="\/team\/"/);
    assert.doesNotMatch(html, /href="\/people\/?"/);
  }
  assert.ok(team.includes('<title>Team | PRISMA Lab</title>'));
  assert.ok(team.includes(`rel="canonical" href="${url}"`));
  assert.ok(team.includes(`property="og:url" content="${url}"`));
  assert.match(team, /<h1[^>]*>Team<\/h1>/);
  assert.match(team, /aria-current="page">Team</);
});

test('Team retains the four groups and seven members', () => {
  const sections = [...team.matchAll(/<section\b[^>]*>(.*?)<\/section>/gs)];
  assert.deepEqual(sections.map(([, section]) => [
    section.match(/<h2[^>]*>(.*?)<\/h2>/)[1],
    [...section.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map(match => match[1]),
  ]), [
    ['Principal Investigator', ['Dr Jefersson Alex dos Santos']],
    ['Research Staff', ['Dr Mingqi Gao', 'Yuchen Wang']],
    ['PhD Students', ['Xiaoqi Zhuang', 'Shixuan Cai']],
    ['Collaborators', ['Dr Robert Bryant', 'Dr Chris Bousfield']],
  ]);
});

test('old bookmarks redirect on static hosting', () => {
  const redirect = built('people/index.html');
  assert.match(redirect, /http-equiv="refresh" content="0;url=\/team\/"/i);
  assert.ok(redirect.includes(`rel="canonical" href="${url}"`));
});
