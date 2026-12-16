import assert from "node:assert/strict";

const base = process.argv[2] ?? "http://localhost:3050";
const canonicalOrigin = "https://clipinsights.org";
const decode = value => value.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">");
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, decode(value)]));
const getMeta = (html, name) => [...html.matchAll(/<meta\b[^>]*>/g)].map(match => attrs(match[0])).find(tag => tag.name === name || tag.property === name)?.content;
const normalize = value => new URL(value).href.replace(/\/$/, "");
const get = url => fetch(url, { headers: { "user-agent": "Googlebot" }, signal: AbortSignal.timeout(20000) });
const sitemapResponse = await get(new URL("/sitemap.xml", base));
assert.equal(sitemapResponse.status, 200, "Sitemap must be accessible");
const sitemap = await sitemapResponse.text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => decode(match[1]));
assert.ok(urls.length > 0, "Sitemap must contain pages");
assert.equal(new Set(urls).size, urls.length, "Sitemap URLs must be unique");
const titles = new Map();
const descriptions = new Map();
const failures = [];
const pages = [...urls, `${canonicalOrigin}/blog?page=2`];
let schemas = 0;
for (const canonical of pages) {
  try {
    assert.equal(new URL(canonical).origin, canonicalOrigin, "Unexpected sitemap origin");
    const path = new URL(canonical).pathname + new URL(canonical).search;
    const response = await get(new URL(path, base));
    assert.equal(response.status, 200, `${path} must return 200`);
    const html = await response.text();
    const title = decode(html.match(/<title>([^<]+)<\/title>/)?.[1] ?? "");
    const description = getMeta(html, "description");
    const canonicalTag = [...html.matchAll(/<link\b[^>]*>/g)].map(match => attrs(match[0])).find(tag => tag.rel === "canonical")?.href;
    assert.ok(canonicalTag, `${path}: missing canonical`);
    assert.equal(normalize(canonicalTag), normalize(canonical), `${path}: wrong canonical`);
    assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, `${path}: expected one primary heading`);
    assert.ok(title.length > 10, `${path}: missing descriptive title`);
    assert.ok(description?.length > 30, `${path}: missing useful description`);
    assert.ok(!/noindex/i.test(getMeta(html, "robots") ?? ""), `${path}: sitemap page is noindex`);
    assert.ok(!titles.has(title), `${path}: duplicate title also used by ${titles.get(title)}`);
    assert.ok(!descriptions.has(description), `${path}: duplicate description also used by ${descriptions.get(description)}`);
    titles.set(title, path); descriptions.set(description, path);
    assert.equal(getMeta(html, "og:description"), description, `${path}: social description differs from page`);
    assert.equal(normalize(getMeta(html, "og:url")), normalize(canonical), `${path}: social URL differs from canonical`);
    assert.ok(getMeta(html, "og:image"), `${path}: missing social image`);
    for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const schema = JSON.parse(match[1]);
      assert.equal(schema["@context"], "https://schema.org");
      schemas++;
    }
    for (const image of html.matchAll(/<img\b[^>]*>/g)) {
      const attributes = attrs(image[0]);
      assert.ok("alt" in attributes, `${path}: image missing alt attribute`);
      assert.ok(attributes.width && attributes.height, `${path}: image dimensions missing`);
    }
  } catch (error) { failures.push(error.message); }
}
const robots = await (await get(new URL("/robots.txt", base))).text();
assert.match(robots, /Allow: \/(?:\r?\n|$)/, "Public pages must remain crawlable");
assert.ok(robots.includes(`${canonicalOrigin}/sitemap.xml`), "robots.txt must point to the production sitemap");
if (failures.length) { console.error(failures.join("\n")); process.exitCode = 1; }
else console.log(`SEO audit passed: ${pages.length} pages, unique titles/descriptions, canonicals, social metadata, ${schemas} JSON-LD blocks, image dimensions and crawler access.`);
