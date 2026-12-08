import { authors, tags } from "#site/content";
import type { Author, Tag } from "#site/content";

// Slug lookups for content references (Post.author, Post.tags) and the
// author/tag routes, built once per module load instead of `find()` per render.
// Runtime import of "#site/content": keep this module out of the unit tests
// (`npm test` runs without that alias), so lib/content.ts etc. must not import it.
export const authorBySlug: ReadonlyMap<string, Author> = new Map(authors.map((author) => [author.slug, author]));
export const tagBySlug: ReadonlyMap<string, Tag> = new Map(tags.map((tag) => [tag.slug, tag]));
