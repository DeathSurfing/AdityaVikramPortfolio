import Image from 'next/image';
import Link from 'next/link';

import type { BlogPost } from '@/lib/blog';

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
  return (
    <li className="post-index-item">
      <Link href={`/blog/${post.slug}`} className="post-row">
        <PostCover post={post} />
        <div>
          <div className="post-row-meta">
            <time className="post-date" dateTime={post.date}>
              {dateFormat.format(new Date(post.date))}
            </time>{' '}
            <span className="post-time">{post.readingTime}</span>
          </div>
          <h3 className="post-title">{post.title}</h3>
        </div>
      </Link>
    </li>
  );
}

function PostLead({ post }: { post: BlogPost }) {
  return (
    <article className="card post-lead">
      <PostCover post={post} lead />
      <div className="post-lead-content">
        <p className="post-lead-meta">
          <span className="post-lead-tag">Latest</span>
          <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
          <span aria-hidden>·</span>
          <span>{post.readingTime}</span>
        </p>
        <h3 className="post-lead-title">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        {post.description && <p className="post-lead-desc">{post.description}</p>}
        <Link href={`/blog/${post.slug}`} className="project-detail-link mt-auto">
          Read the post <span className="sr-only">{post.title}</span>
          <span aria-hidden>→</span>
        </Link>
      </div>
    </article>
  );
}

// The latest post as a lead card beside a list of the next ones; the rest
// fold into a disclosure.
export default function WritingList({ posts, shown = 5 }: { posts: BlogPost[]; shown?: number }) {
  if (posts.length === 0) return null;
  const [latest, ...rest] = posts;
  const visible = rest.slice(0, shown);
  const extra = rest.slice(shown);

  return (
    <div className="writing-grid">
      <PostLead post={latest} />

      <div className="flex flex-col gap-4">
        <ul className="post-index post-index--stack">
          {visible.map((post) => (
            <PostRow key={post.slug} post={post} />
          ))}
        </ul>

        {extra.length > 0 && (
          <details className="more-block">
            <summary>Older posts ({extra.length})</summary>
            <ul className="post-index post-index--stack mt-4">
              {extra.map((post) => (
                <PostRow key={post.slug} post={post} />
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
