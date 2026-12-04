import { getCollection, type CollectionEntry } from 'astro:content';

export const SITE_TITLE = 'JCB-NOTES';
export const REPO = 'https://github.com/justcatboy/jcb-notes';

export type Doc = { collection: 'blog'; entry: CollectionEntry<'blog'> } | { collection: 'pages'; entry: CollectionEntry<'pages'> };

export function docPath(collection: Doc['collection'], id: string): string {
  return collection === 'pages' ? id : `${collection}/${id}`;
}

export function downloadName(id: string): string {
  return `${id.replaceAll('/', '-')}.md`;
}

export async function allDocs(): Promise<Doc[]> {
  return [
    ...(await getCollection('blog')).map((entry) => ({ collection: 'blog' as const, entry })),
    ...(await getCollection('pages')).map((entry) => ({ collection: 'pages' as const, entry })),
  ];
}

export async function getPosts(): Promise<CollectionEntry<'blog'>[]> {
  return (await getCollection('blog')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.title.localeCompare(b.data.title),
  );
}

export function countTags(posts: CollectionEntry<'blog'>[]): [string, number][] {
  const counts = new Map<string, number>();
  for (const post of posts) for (const tag of post.data.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
