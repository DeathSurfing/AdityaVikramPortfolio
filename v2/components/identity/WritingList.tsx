import Link from 'next/link';

import type { BlogPost } from '@/lib/blog';

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function PostRow({ post }: { post: BlogPost }) {
  return (
    <li className="post-index-item">
      <time className="post-date" dateTime={post.date}>
        {dateFormat.format(new Date(post.date))}
      </time>
      <Link href={`/blog/${post.slug}`} className="post-title">
        {post.title}
      </Link>
    </li>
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
      <article className="card post-lead">
        <p className="post-lead-meta">
          <span className="post-lead-tag">Latest</span>
          <time dateTime={latest.date}>{dateFormat.format(new Date(latest.date))}</time>
          <span aria-hidden>·</span>
          <span>{latest.readingTime}</span>
        </p>
        <h3 className="post-lead-title">
          <Link href={`/blog/${latest.slug}`}>{latest.title}</Link>
        </h3>
        {latest.description && <p className="post-lead-desc">{latest.description}</p>}
        <Link href={`/blog/${latest.slug}`} className="project-detail-link mt-auto">
          Read the post <span className="sr-only">{latest.title}</span>
          <span aria-hidden>↗</span>
        </Link>
      </article>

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
