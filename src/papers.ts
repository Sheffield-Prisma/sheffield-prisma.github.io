import { getCollection } from 'astro:content';

export async function publications(topic?: string) {
  return (await getCollection('publications'))
    .filter(({data}) => !topic || data.topics.includes(topic))
    .sort((a, b) => b.data.year - a.data.year || a.id.localeCompare(b.id));
}
