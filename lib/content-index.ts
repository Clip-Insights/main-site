import { authors, tags } from "#site/content";
import type { Author, Tag } from "#site/content";

export const authorBySlug: ReadonlyMap<string, Author> = new Map(authors.map((author) => [author.slug, author]));
export const tagBySlug: ReadonlyMap<string, Tag> = new Map(tags.map((tag) => [tag.slug, tag]));
