import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { load } from "cheerio";
const files = (await fs.readdir("src/content")).filter((f) =>
  f.endsWith(".json"),
);
const ids = new Set();
for (const file of files) {
  const c = JSON.parse(await fs.readFile(`src/content/${file}`, "utf8"));
  assert(!ids.has(c.id), "Duplicate chapter");
  ids.add(c.id);
  assert(
    c.sections.some((s) => s.kind === "lesson"),
    "Chapter has no lessons",
  );
  // Source DOCX files stay local; deployment only needs the imported content.
  assert.equal(typeof c.source, "string", `${c.id}: missing source metadata`);
  assert(c.source.trim(), `${c.id}: empty source metadata`);
  let images = 0,
    tables = 0;
  const sections = new Set();
  for (const s of c.sections) {
    assert(s.title && s.html && s.text);
    assert(!sections.has(s.id));
    sections.add(s.id);
    const $ = load(s.html);
    tables += $("table").length;
    for (const el of $("img").toArray()) {
      images++;
      await fs.access(`public/${$(el).attr("src")}`);
      assert($(el).attr("alt"));
    }
  }
  assert.equal(images, c.imageCount);
  assert.equal(tables, c.tableCount);
  console.log(
    `${c.id}: ${c.sections.length} sections / ${images} images / ${tables} tables OK`,
  );
}
assert(files.length > 0);
