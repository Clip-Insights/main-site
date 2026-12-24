import rehypeSlug from 'rehype-slug';
import { defineConfig, defineCollection, s } from 'velite';

const posts = defineCollection({
  name: 'Post',
  pattern: 'posts/**/*.mdx',
  schema: s
    .object({
      title: s.string().max(200),
      slug: s.slug('posts'),
      publishedDate: s.isodate(),
      updatedDate: s.isodate().optional(),
      draft: s.boolean().default(false),

      author: s.string(),
      tags: s.array(s.string()).default([]),
      relatedSlugs: s.array(s.string()).optional(),

      excerpt: s.string().max(400),
      coverImage: s.image().optional(),
      coverImageAlt: s.string().optional(),

      seoTitle: s.string().max(70).optional(),
      seoDescription: s.string().max(160).optional(),
      canonicalUrl: s.string().url().optional(),

      legacyWpSlug: s.string().optional(),
      legacyWpId: s.number().optional(),

      toc: s.toc(),
      metadata: s.metadata(),
      content: s.mdx(),
    })
    .strict()
    .transform((data) => ({
      ...data,
      permalink: `/blog/${data.slug}`,
    })),
});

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
  },
  collections: { posts, authors, tags, guides, pages },
  mdx: {
    rehypePlugins: [rehypeSlug],
    remarkPlugins: [],
  },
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
