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
    ['Research Staff', ['Dr Mingqi Gao', 'Dr Yuchen Wang']],
    ['PhD Students', ['Xiaoqi Zhuang', 'Shixuan Cai']],
    ['Collaborators', ['Dr Robert Bryant', 'Dr Chris Bousfield']],
  ]);
});

test('old bookmarks redirect on static hosting', () => {
  const redirect = built('people/index.html');
  assert.match(redirect, /http-equiv="refresh" content="0;url=\/team\/"/i);
  assert.ok(redirect.includes(`rel="canonical" href="${url}"`));
});

test('Team cards show the correct roles and only supported actions', () => {
  const cards = [...team.matchAll(/<article\b[^>]*>(.*?)<\/article>/gs)].map(match => match[1]);
  assert.match(cards[0], />Senior Lecturer in Computer Vision</);
  assert.doesNotMatch(cards[1], /<img/);
  assert.match(cards[1], />MG</);
  assert.deepEqual([...cards[2].matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)].map(match => match[1]),
    ['Research Assistant', 'School of Geography and Planning', 'University of Sheffield']);
  assert.match(cards[4], />School of Computer Science</);
  assert.ok(cards[2].includes('href="mailto:yuchen.wang@sheffield.ac.uk"'));
  assert.ok(cards[4].includes('href="mailto:scai27@sheffield.ac.uk"'));
  for (const card of cards) {
    const actions = [...card.matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)];
    assert.ok(actions.length <= 3);
    for (const [, attrs, body] of actions) {
      const label = body.replace(/<[^>]+>/g, '').trim();
      assert.match(body, /<svg/);
      if (label === 'Email') {
        assert.match(attrs, /href="mailto:[^"]+@sheffield\.ac\.uk"/i);
      } else {
        assert.ok(['Profile', 'Scholar'].includes(label));
        assert.match(attrs, /target="_blank"/);
        assert.match(attrs, /rel="noopener noreferrer"/);
      }
    }
  }
});
