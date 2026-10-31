import fs from "node:fs/promises";
import path from "node:path";
import mammoth from "mammoth";
import { load } from "cheerio";
import sanitize from "sanitize-html";

// Usage: npm run import:chapter -- sources/Chapter_04_EN.docx 4 "Processor fundamentals"
const [source, numberArg, titleArg] = process.argv.slice(2);
if (!source || !/^\d+$/.test(numberArg ?? "") || !titleArg)
  throw Error(
    'Usage: npm run import:chapter -- <file.docx> <chapter-number> "<title>"',
  );
const number = Number(numberArg),
  id = `chapter-${String(number).padStart(2, "0")}`;
const assetDir = `public/content/${id}`;
await fs.mkdir(assetDir, { recursive: true });
let imageCount = 0;
const result = await mammoth.convertToHtml(
  { path: source },
  {
    styleMap: [
      "p[style-name='Code'] => pre:separator('\n')",
      "p[style-name='Code Block'] => pre:separator('\n')",
      "p[style-name='Caption'] => p.caption:fresh",
    ],
    convertImage: mammoth.images.imgElement(async (image) => {
      const ext = {
        "image/png": "png",
        "image/jpeg": "jpg",
        "image/svg+xml": "svg",
        "image/gif": "gif",
      }[image.contentType];
      if (!ext)
        throw Error(
          `Unsupported image ${image.contentType}; convert it manually before importing.`,
        );
      const name = `figure-${++imageCount}.${ext}`;
      await fs.writeFile(`${assetDir}/${name}`, await image.read());
      return {
        src: `content/${id}/${name}`,
        alt: `Chapter ${number} figure ${imageCount}`,
      };
    }),
  },
);
const $ = load(result.value);
const sections = [];
let current;
$("body")
  .children()
  .each((_, el) => {
    const node = $(el),
      tag = el.tagName;
    if (tag === "h1") {
      const title = node.text().trim();
      if (title === "Contents") {
        current = undefined;
        return;
      }
      const kind =
        /^(Practice (paper|test) answers|Answers to the practice test|Answers to practice (paper|test))$/i.test(title)
          ? "paper-answers"
          : /^(Practice answers|Self-practice answers|Answers to (practice )?exercises)$/i.test(title)
            ? "answers"
            : /^Practice (paper|test)$/i.test(title)
              ? "paper"
              : "lesson";
      current = {
        id: `section-${sections.length + 1}`,
        title,
        kind,
        html: "",
        text: "",
      };
      sections.push(current);
    } else if (current) current.html += $.html(el);
  });
if (!sections.length)
  throw Error(
    "No Heading 1 sections found. Review source heading styles before importing.",
  );
for (const section of sections) {
  section.html = sanitize(section.html, {
    allowedTags: sanitize.defaults.allowedTags.concat([
      "img",
      "h1",
      "h2",
      "sub",
      "sup",
    ]),
    allowedAttributes: {
      ...sanitize.defaults.allowedAttributes,
      img: ["src", "alt", "width", "height"],
      p: ["class"],
      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],
    },
  });
  const dom = load(section.html);
  // Give figures useful accessible descriptions from adjacent source captions.
  dom("img").each((_, el) => {
    const p = dom(el).closest("p");
    const caption = p.next("p").text();
    if (caption) dom(el).attr("alt", caption);
  });
  dom("table").each((_, table) => {
    dom(table)
      .find("tr")
      .first()
      .find("td")
      .each((_, cell) => {
        cell.tagName = "th";
        dom(cell).attr("scope", "col");
      });
  });
  section.html = dom("body").html() ?? "";
  const textDom = load(section.html);
  textDom("br").replaceWith("\n");
  textDom("p,h1,h2,h3,h4,li,tr,pre").append("\n");
  textDom("td,th").append(" ");
  section.text = textDom("body")
    .text()
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n/g, "\n")
    .trim();
  section.words = section.text.split(/\s+/).filter(Boolean).length;
}
const chapter = {
  id,
  number,
  title: titleArg,
  description:
    sections.find((s) => s.kind === "lesson")?.text.slice(0, 210) + "…",
  source: `downloads/${path.basename(source)}`,
  imageCount,
  tableCount: $("table").length,
  sections,
};
await fs.writeFile(`src/content/${id}.json`, JSON.stringify(chapter, null, 2));
await fs.mkdir("public/downloads", { recursive: true });
if (
  path.resolve(source) !==
  path.resolve("public/downloads", path.basename(source))
)
  await fs.copyFile(
    source,
    path.join("public/downloads", path.basename(source)),
  );
console.log(
  `${id}: ${sections.filter((s) => s.kind === "lesson").length} lessons, ${imageCount} images, ${chapter.tableCount} tables.`,
);
for (const message of result.messages) console.warn(message.message);
console.log(
  "Review headings, image captions, equations, numbering, tables and answer mapping before committing.",
);
