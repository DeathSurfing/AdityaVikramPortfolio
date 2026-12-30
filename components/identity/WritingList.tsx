import Image from 'next/image';
import Link from 'next/link';

import { NewTabHint } from '@/components/NewTabHint';
import { StatePanel } from '@/components/ui/StatePanel';
import { profile } from '@/data/profile';
import type { BlogPost } from '@/lib/blog';
import { formatSafeDate, pluralize } from '@/lib/format';

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function PostCover({ post, lead = false }: { post: BlogPost; lead?: boolean }) {
  if (!post.coverImage) return null;
  return (
    <Image
      className="post-cover"
      src={post.coverImage}
      alt=""
      width={post.coverWidth ?? 1200}
      height={post.coverHeight ?? 630}
      sizes={lead ? '(min-width: 1024px) 46vw, 90vw' : '(min-width: 1441px) 11vw, (min-width: 760px) 160px, 31vw'}
    />
  );
}

function PostRow({ post }: { post: BlogPost }) {
  const formattedDate = formatSafeDate(post.date, dateFormat);

  return (
    <li className="post-index-item">
      <Link href={`/blog/${post.slug}`} className="post-row">
        <PostCover post={post} />
        <div className="post-row-body">
          <div className="post-row-meta">
            {formattedDate && (
              <time className="post-date" dateTime={post.date}>
                {formattedDate}
              </time>
            )}
            <span className="post-time">{post.readingTime}</span>
          </div>
          <h3 className="post-title">{post.title}</h3>
        </div>
      </Link>
    </li>
  );
}

function PostLead({ post }: { post: BlogPost }) {
  const formattedDate = formatSafeDate(post.date, dateFormat);

  return (
    <article className="card post-lead">
      <PostCover post={post} lead />
      <div className="post-lead-content">
        <p className="post-lead-meta">
          <span className="post-lead-tag">Latest</span>
          {formattedDate && (
            <>
              <time dateTime={post.date}>{formattedDate}</time>
              <span aria-hidden>·</span>
            </>
          )}
          <span>{post.readingTime}</span>
        </p>
        <h3 className="post-lead-title">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        {post.description && <p className="post-lead-desc">{post.description}</p>}
        <span className="card-cta mt-auto" aria-hidden="true">
          <span>Read the post</span>
          <span className="arrow">→</span>
        </span>
      </div>
    </article>
  );
}

// The latest post as a lead card beside a list of the next ones; the rest
// fold into a disclosure.
export default function WritingList({ posts, shown = 5 }: { posts: BlogPost[]; shown?: number }) {
  if (posts.length === 0) {
    return (
      <StatePanel
        tone="empty"
        compact
        eyebrow="Archive"
        title="No posts yet"
        description="Engineering notes will appear here as soon as they are published."
        actions={
          <>
            <Link href="/blog" className="action-primary">
              Visit the blog <span aria-hidden>→</span>
            </Link>
            <a
              href={profile.accounts.substack}
              target="_blank"
              rel="noopener noreferrer"
              className="action-ghost"
            >
              <span>
                Substack
                <NewTabHint />
              </span>
              <span aria-hidden>↗</span>
            </a>
          </>
        }
      />
    );
  }

  const [latest, ...rest] = posts;
  const visible = rest.slice(0, shown);
  const extra = rest.slice(shown);

  return (
    <div className={visible.length > 0 ? 'writing-grid' : 'writing-grid writing-grid-single'}>
      <PostLead post={latest} />

      {visible.length > 0 && (
        <div className="flex flex-col gap-4">
          <ul className="post-index post-index--stack">
            {visible.map((post) => (
              <PostRow key={post.slug} post={post} />
            ))}
          </ul>

          {extra.length > 0 && (
            <details className="more-block">
              <summary>
                {pluralize(extra.length, { one: '{n} older post', many: '{n} older posts' })}
              </summary>
              <ul className="post-index post-index--stack mt-4">
                {extra.map((post) => (
                  <PostRow key={post.slug} post={post} />
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
