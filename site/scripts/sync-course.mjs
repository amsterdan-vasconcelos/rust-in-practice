import { readFile, mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { basename, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Marked, Renderer } from "marked";
import highlight from "highlight.js";
import { glossary } from "../src/glossary.ts";

const output = new URL("../src/generated/course.json", import.meta.url);
const docs = resolve(
  process.env.API01_DOCS_DIR ??
    fileURLToPath(new URL("../../api_01/docs/", import.meta.url)),
);
const repository = resolve(docs, "../..");
const github = "https://github.com/amsterdan-vasconcelos/learn-apis-axum/blob/main";

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const terms = new Map(
  Object.entries(glossary).flatMap(([id, entry]) =>
    entry.aliases.map((alias) => [escapeHtml(alias), id]),
  ),
);
const glossaryMatch = new RegExp(
  "(?<![\\p{L}\\p{N}_])(?:" +
    [...terms.keys()].sort((a, b) => b.length - a.length).map(escapeRegex).join("|") +
    ")(?![\\p{L}\\p{N}_])",
  "gu",
);

function addGlossaryButtons(html) {
  return html.replace(glossaryMatch, (term) => {
    const id = terms.get(term);
    return `<button type="button" class="glossary-trigger" data-glossary="${id}" aria-haspopup="dialog">${term}</button>`;
  });
}

function sectionId(title) {
  switch (title) {
    case "Construção":
      return "construcao";
    case "Arquivos deste checkpoint":
      return "arquivos";
    case "Verificar antes de avançar":
      return "verificacao";
    default:
      return title.normalize("NFD").replace(/\p{Diacritic}/gu, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
}

function sourceLink(href, documentPath, lessonLinks) {
  if (href.startsWith("#")) return href;
  if (/^https?:\/\//i.test(href)) return href;
  if (/^(?:[a-z]+:|\/)/i.test(href)) return null;

  const [path, fragment] = href.split("#");
  const lesson = lessonLinks.get(basename(path));
  if (lesson) return `/api-01/?aula=${lesson}`;

  const file = resolve(dirname(documentPath), path);
  const projectPath = relative(repository, file);
  if (projectPath.startsWith("../") || !existsSync(file)) return null;

  const encodedPath = projectPath.split("/").map(encodeURIComponent).join("/");
  return `${github}/${encodedPath}${fragment ? `#${encodeURIComponent(fragment)}` : ""}`;
}

function lessonMarkdown(documentPath, lessonLinks) {
  let glossEnabled = true;
  const parseLabel = (parser, tokens) => {
    const wasEnabled = glossEnabled;
    glossEnabled = false;
    const value = parser.parseInline(tokens);
    glossEnabled = wasEnabled;
    return value;
  };

  return new Marked({
    gfm: true,
    renderer: {
      html(token) {
        return escapeHtml(token.raw);
      },
      heading(token) {
        const content = parseLabel(this.parser, token.tokens);
        return `<h${token.depth} id="${sectionId(token.text)}">${content}</h${token.depth}>\n`;
      },
      link(token) {
        const content = parseLabel(this.parser, token.tokens);
        const link = sourceLink(token.href, documentPath, lessonLinks);
        return link ? `<a href="${escapeHtml(link)}">${content}</a>` : content;
      },
      text(token) {
        if (token.tokens) return this.parser.parseInline(token.tokens);
        const html = Renderer.prototype.text.call(this, token);
        return glossEnabled ? addGlossaryButtons(html) : html;
      },
      codespan(token) {
        const html = escapeHtml(token.text);
        return `<code>${glossEnabled ? addGlossaryButtons(html) : html}</code>`;
      },
    },
  });
}

function codeBlock(token) {
  const language = token.lang?.split(/\s+/)[0] || "text";
  const code = token.text + "\n";
  const highlighted = highlight.getLanguage(language)
    ? highlight.highlight(code, { language, ignoreIllegals: true }).value
    : escapeHtml(code);
  return { language, code, highlighted };
}

function compileLesson(metadata, markdownText, documentPath, lessonLinks) {
  const markdown = lessonMarkdown(documentPath, lessonLinks);
  const tokens = markdown.lexer(markdownText);
  const blocks = [];
  const sections = [];
  const seenFiles = new Set();
  let prose = "";
  let notes = "";
  let files = [];
  let inObjective = false;
  let inCheckpoint = false;
  let insideFileHeading = false;

  const flushProse = () => {
    if (prose.trim()) blocks.push({ type: "markdown", html: markdown.parse(prose) });
    prose = "";
  };
  const flushFiles = () => {
    if (files.length) blocks.push({ type: "editor", files });
    files = [];
  };

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];

    if (token.type === "heading" && token.depth === 1) continue;
    if (token.type === "heading" && token.depth === 2) {
      flushProse();
      flushFiles();
      insideFileHeading = false;
      inObjective = token.text === "Objetivo";
      inCheckpoint = token.text === "Arquivos deste checkpoint";
      if (!inObjective) {
        sections.push({ id: sectionId(token.text), title: token.text });
        prose += token.raw;
      }
      continue;
    }
    if (inObjective) continue;

    const marker = token.type === "html" && token.raw.trim().match(/^<!-- file: ([^\n]+) -->$/);
    if (marker) {
      const path = marker[1];
      while (tokens[index + 1]?.type === "space") index += 1;
      const fence = tokens[index + 1];
      if (fence?.type !== "code" || seenFiles.has(path)) {
        throw new Error(`Bloco incompleto ou duplicado em ${metadata.id}: ${path}`);
      }
      flushProse();
      files.push({
        path,
        ...codeBlock(fence),
        ...(notes.trim() ? { descriptionHtml: markdown.parse(notes) } : {}),
      });
      seenFiles.add(path);
      notes = "";
      insideFileHeading = false;
      index += 1;
      continue;
    }

    if (inCheckpoint && token.type === "heading" && token.depth === 3) {
      insideFileHeading = true;
      continue;
    }
    if (insideFileHeading) {
      notes += token.raw;
      continue;
    }

    if (token.type === "paragraph" &&
        /^(?:\[Índice da trilha\]|Pré-requisito:|Próxima (?:aula|decisão):)/u.test(token.text)) {
      continue;
    }
    if (token.type === "code") {
      flushProse();
      flushFiles();
      blocks.push({ type: "code", ...codeBlock(token) });
      continue;
    }
    if (token.raw.trim()) flushFiles();
    prose += token.raw;
  }

  flushFiles();
  flushProse();
  if (seenFiles.size !== metadata.files.length || metadata.files.some((path) => !seenFiles.has(path))) {
    throw new Error(`Os arquivos da aula ${metadata.id} divergem do course.json.`);
  }

  return {
    id: metadata.id,
    slug: metadata.slug,
    order: metadata.order,
    title: metadata.title,
    objectives: metadata.learning_objectives,
    expectedTests: metadata.expected_tests,
    dependencies: metadata.dependencies_added,
    sections,
    blocks,
  };
}

const metadata = JSON.parse(await readFile(resolve(docs, "course.json"), "utf8"));
const lessonLinks = new Map(metadata.lessons.map((lesson) => [basename(lesson.document), lesson.slug]));
const lessons = await Promise.all(metadata.lessons.map(async (lesson) => {
  const path = resolve(docs, lesson.document);
  return compileLesson(lesson, await readFile(path, "utf8"), path, lessonLinks);
}));

await mkdir(dirname(fileURLToPath(output)), { recursive: true });
await writeFile(output, JSON.stringify({ lessons }) + "\n");
