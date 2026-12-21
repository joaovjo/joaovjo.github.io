import { readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import type {
	BlogFrontmatter,
	BlogHeading,
	BlogPost,
	Locale,
} from "./types.ts";

const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const HEADING_REGEX =
	/<h([23])(?:\s+[^>]*?id="([^"]+)"[^>]*)?>([\s\S]*?)<\/h\1>/gi;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stripHtmlTags(input: string): string {
	return input
		.replace(/<[^>]+>/g, " ")
		.replace(/&amp;/g, "&")
		.replace(/&lt;/g, "<")
		.replace(/&gt;/g, ">")
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")
		.replace(/\s+/g, " ")
		.trim();
}

function slugifyHeading(text: string): string {
	return text
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, "")
		.trim()
		.replace(/\s+/g, "-");
}

function parseFrontmatter(yamlRaw: string, slug: string): BlogFrontmatter {
	const parsed = Bun.YAML.parse(yamlRaw);
	if (!isRecord(parsed)) {
		throw new Error(`Invalid frontmatter in blog post "${slug}"`);
	}
	if (typeof parsed.title !== "string" || !parsed.title.trim()) {
		throw new Error(`Missing frontmatter "title" in blog post "${slug}"`);
	}
	if (typeof parsed.description !== "string" || !parsed.description.trim()) {
		throw new Error(`Missing frontmatter "description" in blog post "${slug}"`);
	}
	if (typeof parsed.date !== "string" || !parsed.date.trim()) {
		throw new Error(`Missing frontmatter "date" in blog post "${slug}"`);
	}
	const tags = Array.isArray(parsed.tags)
		? parsed.tags.filter((t): t is string => typeof t === "string")
		: [];

	return {
		title: parsed.title.trim(),
		description: parsed.description.trim(),
		date: parsed.date.trim(),
		...(typeof parsed.updated === "string" && parsed.updated.trim()
			? { updated: parsed.updated.trim() }
			: {}),
		tags,
		...(typeof parsed.draft === "boolean" ? { draft: parsed.draft } : {}),
	};
}

function extractHeadings(html: string): BlogHeading[] {
	const headings: BlogHeading[] = [];
	const usedIds = new Set<string>();
	for (const match of html.matchAll(HEADING_REGEX)) {
		const depthNum = Number(match[1]);
		if (depthNum !== 2 && depthNum !== 3) continue;
		const text = stripHtmlTags(match[3] ?? "");
		if (!text) continue;
		const rawId =
			match[2]?.trim() ||
			slugifyHeading(text) ||
			`section-${headings.length + 1}`;
		let id = rawId;
		let counter = 2;
		while (usedIds.has(id)) {
			id = `${rawId}-${counter}`;
			counter += 1;
		}
		usedIds.add(id);
		headings.push({
			depth: depthNum,
			id,
			text,
		});
	}
	return headings;
}

function countWords(text: string): number {
	const plain = stripHtmlTags(text);
	if (!plain) return 0;
	return plain.split(/\s+/).filter(Boolean).length;
}

export function parseMarkdownPost(
	raw: string,
	slug: string,
	locale: Locale,
): BlogPost {
	const match = raw.match(FRONTMATTER_REGEX);
	if (!match) {
		throw new Error(
			`Missing YAML frontmatter delimiters in blog post "${slug}"`,
		);
	}
	const yamlRaw = match[1] ?? "";
	const body = match[2] ?? "";

	const frontmatter = parseFrontmatter(yamlRaw, slug);
	const html = Bun.markdown.html(body, {
		tables: true,
		strikethrough: true,
		tasklists: true,
		autolinks: true,
		headings: { ids: true },
	});

	const headings = extractHeadings(html);
	const wordCount = countWords(html);
	const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));

	return {
		slug,
		locale,
		frontmatter,
		html,
		headings,
		readingMinutes,
		wordCount,
	};
}

export async function loadBlogPosts(
	locale: Locale,
	contentRoot = join(process.cwd(), "content", "blog"),
	options?: { includeDrafts?: boolean },
): Promise<BlogPost[]> {
	const dir = join(contentRoot, locale);
	let entries: string[];
	try {
		entries = await readdir(dir);
	} catch {
		return [];
	}

	const mdFiles = entries.filter((name) => name.endsWith(".md")).sort();
	const posts: BlogPost[] = [];

	for (const fileName of mdFiles) {
		const slug = basename(fileName, ".md");
		const raw = await Bun.file(join(dir, fileName)).text();
		const post = parseMarkdownPost(raw, slug, locale);
		if (post.frontmatter.draft && !options?.includeDrafts) {
			continue;
		}
		posts.push(post);
	}

	return posts.sort((a, b) =>
		b.frontmatter.date.localeCompare(a.frontmatter.date),
	);
}
