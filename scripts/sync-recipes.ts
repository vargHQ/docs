#!/usr/bin/env bun
// Copy the tested API examples from the SDK repo into api/recipes.mdx.
//
// The examples live in the SDK repo (vargHQ/sdk, examples/api/), where a test
// runs each of them under Node.js and Bun. This page shows the same files, so
// it is filled from them: every fenced block whose title is an example's file
// name (```js varg.mjs) gets that file's content. Edit the code there, then:
//
//   bun scripts/sync-recipes.ts            # from ../sdk/examples/api (vargHQ meta-repo layout)
//   bun scripts/sync-recipes.ts <dir>      # from a given examples/api directory
//   bun scripts/sync-recipes.ts --check    # exit 1 when the page is out of date
import { join } from "node:path";

const args = process.argv.slice(2);
const check = args.includes("--check");
const source =
  args.find((arg) => !arg.startsWith("--")) ??
  join(import.meta.dir, "../../sdk/examples/api");
const page = join(import.meta.dir, "../api/recipes.mdx");

const before = await Bun.file(page).text();
const files: string[] = [];
const blocks = [...before.matchAll(/^```js ([\w.-]+\.mjs)\n[\s\S]*?^```$/gm)];
let after = before;
for (const [block, name] of blocks) {
  const code = (await Bun.file(join(source, name as string)).text()).trimEnd();
  after = after.replace(block, () => `\`\`\`js ${name}\n${code}\n\`\`\``);
  files.push(name as string);
}

if (files.length === 0) {
  console.error(`no example blocks found in ${page}`);
  process.exit(1);
}
if (after === before) {
  console.log(`api/recipes.mdx is up to date with ${source} (${files.length} files)`);
} else if (check) {
  console.error(`api/recipes.mdx is out of date with ${source}: run bun scripts/sync-recipes.ts`);
  process.exit(1);
} else {
  await Bun.write(page, after);
  console.log(`api/recipes.mdx synced from ${source}: ${files.join(", ")}`);
}
