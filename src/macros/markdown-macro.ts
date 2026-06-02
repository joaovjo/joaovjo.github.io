import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

/**
 * Bun Macro that compiles a Markdown file to HTML at build-time.
 * The call to this function will be inlined with the HTML string in the final bundle.
 */
export function getMarkdownHtml(lang: string, section: string): string {
  const filePath = path.join(process.cwd(), "data", lang, `${section}.md`);
  if (!existsSync(filePath)) {
    console.warn(`⚠️ [Macro Warning] Markdown file not found: ${filePath}`);
    return "";
  }
  
  try {
    const mdContent = readFileSync(filePath, "utf-8");
    // Compile using native Bun.markdown.html
    return Bun.markdown.html(mdContent);
  } catch (error) {
    console.error(`❌ [Macro Error] Failed to read or parse Markdown at ${filePath}:`, error);
    return "";
  }
}

/**
 * Bun Macro that reads a raw Markdown file as a plain string at build-time.
 * The call to this function will be inlined with the raw Markdown string in the final bundle.
 */
export function getRawMarkdown(lang: string, section: string): string {
  const filePath = path.join(process.cwd(), "data", lang, `${section}.md`);
  if (!existsSync(filePath)) {
    console.warn(`⚠️ [Macro Warning] Raw Markdown file not found: ${filePath}`);
    return "";
  }
  
  try {
    return readFileSync(filePath, "utf-8");
  } catch (error) {
    console.error(`❌ [Macro Error] Failed to read raw Markdown at ${filePath}:`, error);
    return "";
  }
}

/**
 * Bun Macro that loads a JSON translation file at build-time.
 * The call to this function will be inlined with the JSON object in the final bundle.
 */
export function getUiJson(lang: string): Record<string, any> {
  const filePath = path.join(process.cwd(), "data", lang, "ui.json");
  if (!existsSync(filePath)) {
    console.warn(`⚠️ [Macro Warning] UI translation file not found: ${filePath}`);
    return {};
  }

  try {
    const jsonContent = readFileSync(filePath, "utf-8");
    return JSON.parse(jsonContent);
  } catch (error) {
    console.error(`❌ [Macro Error] Failed to read or parse UI JSON at ${filePath}:`, error);
    return {};
  }
}
