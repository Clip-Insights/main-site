import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { breadcrumbSchema, pageMetadata, serializeSchema } from "./seo.ts";

describe("search and sharing metadata", () => {
  it("shares the current page title, description and URL instead of homepage defaults", () => {
    const metadata = pageMetadata("Pricing", "Compare current plans", "/pricing");
    assert.equal(metadata.alternates?.canonical, "/pricing");
    assert.equal(metadata.openGraph?.title, "Pricing");
    assert.equal(metadata.openGraph?.description, "Compare current plans");
    assert.equal(metadata.openGraph?.url, "https://clipinsights.org/pricing");
    assert.equal(metadata.twitter?.title, "Pricing");
  });

  it("uses an explicit canonical URL instead of the page path when one is set", () => {
    const metadata = pageMetadata("Lecture notes", "A study guide", "/blog/youtube-lecture-notes", "https://example.com/original");
    assert.equal(metadata.alternates?.canonical, "https://example.com/original");
    assert.equal(metadata.openGraph?.url, "https://example.com/original");
    assert.deepEqual(metadata.twitter?.images, ["/blog/youtube-lecture-notes/opengraph-image"]);
    assert.equal(pageMetadata("Pricing", "Plans", "/pricing", undefined).alternates?.canonical, "/pricing");
  });

  it("keeps paginated discovery URLs in metadata", () => {
    assert.equal(pageMetadata("Blog page 2", "Study guides", "/blog?page=2").openGraph?.url, "https://clipinsights.org/blog?page=2");
  });

  it("uses article-specific social images without treating archives as articles", () => {
    const article = pageMetadata("Lecture notes", "A study guide", "/blog/youtube-lecture-notes");
    assert.deepEqual(article.twitter?.images, ["/blog/youtube-lecture-notes/opengraph-image"]);
    assert.deepEqual(pageMetadata("Study journal", "Page two", "/blog?page=2").twitter?.images, ["/opengraph-image"]);
  });

  it("describes the visible breadcrumb order with absolute destinations", () => {
    const schema = breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }]);
    assert.deepEqual(schema.itemListElement.map(item => [item.position, item.item]), [[1, "https://clipinsights.org/"], [2, "https://clipinsights.org/guides"]]);
  });

  it("escapes script-closing content without changing the structured data", () => {
    const data = { headline: "</script><script>alert('example')</script>" };
    const serialized = serializeSchema(data);
    assert.ok(!serialized.includes("<"));
    assert.deepEqual(JSON.parse(serialized), data);
  });
});
