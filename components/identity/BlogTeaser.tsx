import Link from 'next/link';

import { NewTabHint } from '@/components/NewTabHint';
import { StatePanel } from '@/components/ui/StatePanel';
import { profile } from '@/data/profile';
import { getAllPosts } from '@/lib/blog';
import { Section } from './Section';
import WritingList from './WritingList';

export default function BlogTeaser() {
  const posts = getAllPosts();

  return (
    <Section
      id="writing"
      index="05"
      label="// blog"
      action={
        <Link href="/blog" className="link-chip">
          <span>All posts</span>
          <span className="arrow" aria-hidden>→</span>
        </Link>
      }
    >
      {posts.length === 0 ? (
        <StatePanel
          tone="empty"
          compact
          eyebrow="Archive"
          title="Writing coming soon"
          description="Engineering notes on systems, AI tooling, and web infrastructure will appear here once published."
          actions={
            <a
              href={profile.accounts.substack}
              target="_blank"
              rel="noopener noreferrer"
              className="action-primary"
            >
              <span>
                Follow on Substack
                <NewTabHint />
              </span>
              <span aria-hidden>↗</span>
            </a>
          }
        />
      ) : (
        <WritingList posts={posts} />
      )}
    </Section>
  );
}
