import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Published articles, newest first. Drafts only show in `npm run dev`. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => +b.data.date - +a.data.date || a.data.order - b.data.order);
}

export const topicBadge = { 'Sécurité': 'badge--mint', IA: 'badge--lilac', Outils: 'badge--sun' } as const;

export const formatDate = (d: Date) =>
  d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Minutes at 200 words per minute, link targets and HTML tags left out. */
export function readingTime(post: Post): number {
  const text = (post.body ?? '').replace(/\]\([^)]*\)/g, ']').replace(/<[^>]+>/g, ' ');
  return Math.max(1, Math.round(text.split(/\s+/).length / 200));
}
