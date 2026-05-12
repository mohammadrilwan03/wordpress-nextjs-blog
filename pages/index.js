import Head from "next/head";
import { useState, useEffect } from "react";

const DEFAULT_WP_API_URL =
  "https://landen-plexiform-brittly.ngrok-free.dev/Project/wp-json/wp/v2";

const WP_API_URL = (
  process.env.NEXT_PUBLIC_WORDPRESS_API_URL || DEFAULT_WP_API_URL
).replace(/\/+$/, "");

// ── helpers ────────────────────────────────────────────────────────────────

function stripHtml(html) {
  return html ? html.replace(/<[^>]*>/g, "").trim() : "";
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function readingTime(content) {
  const words = stripHtml(content).split(/\s+/).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

// ── fetch all posts + embed featured images ─────────────────────────────────

async function fetchPosts() {
  const res = await fetch(
    `${WP_API_URL}/posts?_embed&per_page=100&orderby=date&order=desc`,
    {
      headers: {
        "ngrok-skip-browser-warning": "true",
        "Cache-Control": "no-cache",
      },
    }
  );
  if (!res.ok) throw new Error(`WordPress API error: ${res.status}`);
  return res.json();
}

function getFeaturedImage(post) {
  try {
    return (
      post._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
      post._embedded?.["wp:featuredmedia"]?.[0]?.media_details?.sizes?.medium
        ?.source_url ||
      null
    );
  } catch {
    return null;
  }
}

function getCategories(post) {
  try {
    return (
      post._embedded?.["wp:term"]?.[0]?.map((t) => t.name).join(", ") || "Blog"
    );
  } catch {
    return "Blog";
  }
}

// ── components ─────────────────────────────────────────────────────────────

function PostCard({ post }) {
  const img = getFeaturedImage(post);
  const title = post.title?.rendered
    ? stripHtml(post.title.rendered)
    : "Untitled";
  const excerpt = post.excerpt?.rendered
    ? stripHtml(post.excerpt.rendered)
    : "";
  const category = getCategories(post);
  const date = formatDate(post.date);
  const readTime = readingTime(post.content?.rendered || "");
  const link = post.link;

  return (
    <article className="card" onClick={() => window.open(link, "_blank")}>
      {img ? (
        <div className="card-image-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={title} loading="lazy" />
        </div>
      ) : (
        <div className="card-no-image">📝</div>
      )}

      <div className="card-body">
        <div className="card-meta">
          <span className="card-category">{category}</span>
          <span className="card-dot">•</span>
          <span>{date}</span>
          <span className="card-dot">•</span>
          <span>{readTime}</span>
        </div>

        <h2 dangerouslySetInnerHTML={{ __html: post.title?.rendered }} />

        {excerpt && <p className="card-excerpt">{excerpt}</p>}

        <div className="card-footer">
          <a
            className="read-more"
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            Read article{" "}
            <span className="read-more-arrow" aria-hidden>
              →
            </span>
          </a>
        </div>
      </div>
    </article>
  );
}

// ── page ──────────────────────────────────────────────────────────────────

export default function BlogPage({ initialPosts, fetchError }) {
  const [posts, setPosts] = useState(initialPosts || []);
  const [loading, setLoading] = useState(!initialPosts && !fetchError);
  const [error, setError] = useState(fetchError || null);

  // client-side fallback if SSG failed
  useEffect(() => {
    if (initialPosts || fetchError) return;
    fetchPosts()
      .then((data) => { setPosts(data); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, [initialPosts, fetchError]);

  const retry = () => {
    setError(null);
    setLoading(true);
    fetchPosts()
      .then((data) => { setPosts(data); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  };

  const totalWords = posts.reduce(
    (acc, p) => acc + (stripHtml(p.content?.rendered || "").split(/\s+/).length),
    0
  );

  return (
    <>
      <Head>
        <title>My Blog — WordPress + Next.js</title>
        <meta
          name="description"
          content="A beautifully styled blog powered by WordPress and Next.js"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <a href="/" className="logo">
            MyBlog
          </a>
          <span className="header-tag">WordPress + Next.js</span>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="hero">
          <span className="hero-eyebrow">✦ Latest Articles</span>
          <h1>Stories Worth Reading</h1>
          <p>
            Curated posts from our WordPress site, beautifully rendered with
            Next.js.
          </p>
        </section>

        {/* Stats */}
        {!loading && !error && posts.length > 0 && (
          <div className="stats-bar">
            <div className="stat">
              <span className="stat-value">{posts.length}</span>
              <span className="stat-label">Posts</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {Math.ceil(totalWords / 200)}
              </span>
              <span className="stat-label">Mins of Content</span>
            </div>
            <div className="stat">
              <span className="stat-value">
                {new Set(posts.map((p) => getCategories(p))).size}
              </span>
              <span className="stat-label">Categories</span>
            </div>
          </div>
        )}

        {/* Content states */}
        {loading && (
          <div className="state-wrap">
            <div className="spinner" />
            <p className="state-title">Loading posts…</p>
            <p className="state-desc">Fetching from WordPress API</p>
          </div>
        )}

        {error && (
          <div className="state-wrap">
            <div className="state-icon">⚠️</div>
            <p className="state-title">Could not load posts</p>
            <p className="state-desc">{error}</p>
            <button className="retry-btn" onClick={retry}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && posts.length === 0 && (
          <div className="state-wrap">
            <div className="state-icon">📭</div>
            <p className="state-title">No posts found</p>
            <p className="state-desc">
              Publish some posts in WordPress and they will appear here.
            </p>
          </div>
        )}

        {!loading && !error && posts.length > 0 && (
          <div className="container">
            <p className="section-label">All Posts</p>
            <div className="grid">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        Built with <span>♥</span> using WordPress REST API &amp; Next.js
      </footer>
    </>
  );
}

// ── SSG: pre-fetch at build time ───────────────────────────────────────────

export async function getStaticProps() {
  try {
    const posts = await fetchPosts();
    return {
      props: { initialPosts: posts, fetchError: null },
      revalidate: 60, // ISR: refresh every 60 seconds
    };
  } catch (err) {
    // fall through to client-side fetch
    return {
      props: { initialPosts: null, fetchError: err.message },
      revalidate: 30,
    };
  }
}
