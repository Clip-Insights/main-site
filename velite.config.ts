import rehypeSlug from 'rehype-slug';
import { defineConfig, defineCollection, s } from 'velite';

// Every collection schema is `.strict()`: an unknown frontmatter key (for
// example a typo such as `updateDate:`) is reported as a schema issue instead
// of being dropped silently. With `strict` builds (production `next build`,
// `npm run content:check`) that issue fails the build.

// ---------------------------------------------------------------------------
// Posts — maps to WP `post` post type
// ---------------------------------------------------------------------------
const posts = defineCollection({
  name: 'Post',
  pattern: 'posts/**/*.mdx',
  schema: s
    .object({
      title: s.string().max(200),
      // Required in frontmatter. s.slug only validates the value (format,
      // min 3 chars, unique across posts); it is NOT derived from the filename.
      slug: s.slug('posts'),
      publishedDate: s.isodate(),
      updatedDate: s.isodate().optional(),
      draft: s.boolean().default(false),

      // relationships — store the referenced slug, resolve at query time.
      // Checked against the other collections in `prepare` below.
      author: s.string(), // authors/<slug>.md
      tags: s.array(s.string()).default([]), // tags/<slug>.md
      relatedSlugs: s.array(s.string()).optional(), // posts/<slug>.mdx

      excerpt: s.string().max(400),
      coverImage: s.image().optional(),
      coverImageAlt: s.string().optional(),

      // SEO — carried over from Yoast/RankMath fields in WP
      seoTitle: s.string().max(70).optional(),
      seoDescription: s.string().max(160).optional(),
      canonicalUrl: s.string().url().optional(),

      // preserves the original WP URL for redirect-map generation
      legacyWpSlug: s.string().optional(),
      legacyWpId: s.number().optional(),

      // Headings tree ({ title, url, items }[]). The `url` hashes are
      // github-slugger ids; rehype-slug (see `mdx` below) gives the rendered
      // headings the same ids, so TOC links always resolve.
      toc: s.toc(),
      metadata: s.metadata(), // { readingTime, wordCount }
      content: s.mdx(), // compiled MDX body
    })
    .strict()
    .transform((data) => ({
      ...data,
      permalink: `/blog/${data.slug}`,
    })),
});

// ---------------------------------------------------------------------------
// Authors — referenced by Post.author
// ---------------------------------------------------------------------------
const authors = defineCollection({
  name: 'Author',
  pattern: 'authors/**/*.md',
  schema: s
    .object({
      name: s.string(),
      slug: s.slug('authors'),
      avatar: s.image().optional(),
      bio: s.string().optional(),
      twitter: s.string().optional(),
    })
    .strict(),
});

// ---------------------------------------------------------------------------
// Tags — referenced by Post.tags
// ---------------------------------------------------------------------------
const tags = defineCollection({
  name: 'Tag',
  pattern: 'tags/**/*.md',
  schema: s
    .object({
      name: s.string(),
      slug: s.slug('tags'),
      description: s.string().optional(),
    })
    .strict(),
});

// ---------------------------------------------------------------------------
// Guides — product guides served at /guides/<slug>, sorted by `order`
// ---------------------------------------------------------------------------
const guides = defineCollection({
  name: 'Guide',
  pattern: 'guides/**/*.mdx',
  schema: s
    .object({
      title: s.string().max(160),
      slug: s.slug('guides'),
      excerpt: s.string().max(400),
      order: s.number(),
      content: s.mdx(),
    })
    .strict()
    .transform((data) => ({
      ...data,
      permalink: `/guides/${data.slug}`,
    })),
});

// ---------------------------------------------------------------------------
// Pages — standalone pages served at /<slug> by the app/[slug] catch-all.
// Slugs that would collide with a top-level route under app/ are reserved.
// ---------------------------------------------------------------------------
const pages = defineCollection({
  name: 'Page',
  pattern: 'pages/**/*.mdx',
  schema: s
    .object({
      title: s.string().max(160),
      slug: s.slug('pages', [
        'blog',
        'examples',
        'features',
        'guides',
        'opengraph-image',
        'pricing',
        'youtube-notes',
      ]),
      excerpt: s.string().max(400),
      content: s.mdx(),
    })
    .strict()
    .transform((data) => ({
      ...data,
      permalink: `/${data.slug}`,
    })),
});

export default defineConfig({
  root: 'content',
  output: {
    data: '.velite',
    assets: 'public/static',
    base: '/static/',
    name: '[name]-[hash:6].[ext]',
    // No `clean` here: next.config.ts decides it per phase (cleans for
    // production builds), and the CLI takes `velite build --clean`.
  },
  collections: { posts, authors, tags, guides, pages },
  mdx: {
    // Adds an id to every heading, matching the `toc` urls above.
    rehypePlugins: [rehypeSlug],
    remarkPlugins: [],
  },
  // Cross-collection reference check. Runs after every file has been parsed.
  // In strict builds (production `next build`, `npm run content:check`) a
  // broken reference fails the build; otherwise (`next dev`) it is a warning,
  // matching how Velite treats schema issues.
  prepare: ({ posts, authors, tags }, { config }) => {
    const authorSlugs = new Set(authors.map((author) => author.slug));
    const tagSlugs = new Set(tags.map((tag) => tag.slug));
    const postSlugs = new Set(posts.map((post) => post.slug));

    const problems: string[] = [];
    for (const post of posts) {
      const where = `post "${post.slug}" (content/posts)`;
      if (!authorSlugs.has(post.author)) {
        problems.push(`${where}: unknown author "${post.author}" (no content/authors file with that slug)`);
      }
      for (const tag of post.tags) {
        if (!tagSlugs.has(tag)) {
          problems.push(`${where}: unknown tag "${tag}" (no content/tags file with that slug)`);
        }
      }
      for (const related of post.relatedSlugs ?? []) {
        if (!postSlugs.has(related)) {
          problems.push(`${where}: unknown relatedSlugs entry "${related}" (no post with that slug)`);
        }
      }
    }

    if (problems.length === 0) return;
    const message = `Broken content references:\n  - ${problems.join('\n  - ')}`;
    if (config.strict) throw new Error(message);
    console.warn(`[velite] ${message}`);
  },
});
