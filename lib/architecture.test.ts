import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { ESLint } from "eslint";

const cwd = path.resolve(import.meta.dirname, "..");
const eslint = new ESLint({ cwd });

async function lintSnippet(relativePath: string, code: string) {
  const [result] = await eslint.lintText(code, {
    filePath: path.join(cwd, relativePath),
  });
  return result;
}

describe("lib architecture boundaries", () => {
  it("forbids pure helpers under lib/ from importing #site/content at runtime", async () => {
    const result = await lintSnippet(
      "lib/pure-probe.ts",
      'import { posts } from "#site/content";\nexport { posts };\n',
    );
    assert.equal(result.errorCount, 1);
    assert.match(
      result.messages[0]?.message ?? "",
      /Pure lib\/ helpers must stay independent of generated Velite content/,
    );
  });

  it("forbids pure helpers under lib/ from importing ../.velite", async () => {
    const result = await lintSnippet(
      "lib/pure-probe.ts",
      'import { posts } from "../.velite";\nexport { posts };\n',
    );
    assert.equal(result.errorCount, 1);
    assert.match(
      result.messages[0]?.message ?? "",
      /Pure lib\/ helpers must stay independent of generated \.velite artifacts/,
    );
  });

  it("forbids pure helpers under lib/ from importing next/* runtime modules", async () => {
    const result = await lintSnippet(
      "lib/pure-probe.ts",
      'import { headers } from "next/headers";\nexport { headers };\n',
    );
    assert.equal(result.errorCount, 1);
    assert.match(
      result.messages[0]?.message ?? "",
      /Pure lib\/ helpers must stay independent of Next\.js server\/app runtime modules/,
    );
  });

  it("forbids pure helpers under lib/ from importing lib/content-index at runtime", async () => {
    const result = await lintSnippet(
      "lib/content.ts",
      'import { authorBySlug } from "./content-index";\nexport { authorBySlug };\n',
    );
    assert.equal(result.errorCount, 1);
    assert.match(
      result.messages[0]?.message ?? "",
      /Pure lib\/ helpers must not import lib\/content-index\.ts at runtime/,
    );
  });

  it("forbids dynamic imports of #site/content, content-index, and next/* in lib/", async () => {
    for (const source of ["#site/content", "./content-index", "next/headers"]) {
      const result = await lintSnippet(
        "lib/pure-probe.ts",
        `export const load = () => import(${JSON.stringify(source)});\n`,
      );
      assert.equal(result.errorCount, 1, `expected dynamic import(${source}) to fail`);
      assert.equal(result.messages[0]?.ruleId, "no-restricted-syntax");
    }
  });

  it("forbids dynamic imports that do not name the module as a plain string", async () => {
    for (const file of ["lib/pure-probe.ts", "lib/content-index.ts"]) {
      for (const source of ["`next/headers`", "name"]) {
        const result = await lintSnippet(file, `export const load = (name: string) => [name, import(${source})];\n`);
        assert.equal(result.errorCount, 1, `expected import(${source}) in ${file} to fail`);
        assert.equal(result.messages[0]?.ruleId, "no-restricted-syntax");
      }
    }
  });

  it("forbids inline type imports from #site/content that leave runtime side-effect imports under Node strip-types", async () => {
    const result = await lintSnippet(
      "lib/pure-probe.ts",
      'import { type Post } from "#site/content";\nexport type { Post };\n',
    );
    assert.equal(result.errorCount, 1);
    assert.equal(result.messages[0]?.ruleId, "@typescript-eslint/no-import-type-side-effects");
  });

  it("also enforces runtime boundaries on .mjs files in lib/", async () => {
    const result = await lintSnippet(
      "lib/pure-probe.mjs",
      'import { posts } from "#site/content";\nexport { posts };\n',
    );
    assert.equal(result.errorCount, 1);
  });

  it("allows pure helpers importing other pure helpers and type-only #site/content imports", async () => {
    const helperImport = await lintSnippet(
      "lib/pure-probe.ts",
      'import { SITE_NAME } from "./site.config";\nexport { SITE_NAME };\n',
    );
    assert.equal(helperImport.errorCount, 0);

    const typeOnlyImport = await lintSnippet(
      "lib/pure-probe.ts",
      'import type { Post } from "#site/content";\nexport type { Post };\n',
    );
    assert.equal(typeOnlyImport.errorCount, 0);
  });

  it("allows lib/content-index.ts to import #site/content but still forbids next/* runtime imports", async () => {
    const allowed = await lintSnippet(
      "lib/content-index.ts",
      'import { authors, tags } from "#site/content";\nexport { authors, tags };\n',
    );
    assert.equal(allowed.errorCount, 0);

    const forbiddenNext = await lintSnippet(
      "lib/content-index.ts",
      'import { headers } from "next/headers";\nexport { headers };\n',
    );
    assert.equal(forbiddenNext.errorCount, 1);
  });
});
