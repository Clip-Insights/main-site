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

  it("allows the content adapter (lib/content-index.ts) to import #site/content", async () => {
    const result = await lintSnippet(
      "lib/content-index.ts",
      'import { authors, tags } from "#site/content";\nexport { authors, tags };\n',
    );
    assert.equal(result.errorCount, 0);
  });
});
