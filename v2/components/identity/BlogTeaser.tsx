import Link from 'next/link';

import { getAllPosts } from '@/lib/blog';
import { Section } from './Section';
import WritingList from './WritingList';

export default function BlogTeaser() {
  const posts = getAllPosts();
  if (posts.length === 0) return null;

  return (
    <Section
      id="writing"
      index="05"
      label="// blog"
      action={
        <Link href="/blog" className="action-link">
          All posts{' '}
          <span className="arrow" aria-hidden>
            →
          </span>
        </Link>
      }
    >
      <WritingList posts={posts} />
    </Section>
  );
}
