import type { BlogPost, Locale, LocaleDataset } from "../core/types.ts";

export type AppRoute =
	"home" | "portfolio" | "blog" | "blog-post" | "cv" | "not-found";

/** Blog post without its rendered HTML, for indexes and lists. */
export interface BlogPostMeta {
	slug: string;
	locale: Locale;
	frontmatter: BlogPost["frontmatter"];
	readingMinutes: number;
	wordCount: number;
}

/** Everything the client needs to hydrate one page. */
export interface AppData {
	route: AppRoute;
	locale: Locale;
	dataset: LocaleDataset;
	posts: BlogPostMeta[];
	post?: BlogPost;
	alternateHref: string;
	ambientMode: "hero" | "subtle";
}

export function toPostMeta(post: BlogPost): BlogPostMeta {
	return {
		slug: post.slug,
		locale: post.locale,
		frontmatter: post.frontmatter,
		readingMinutes: post.readingMinutes,
		wordCount: post.wordCount,
	};
}

const DATA_ELEMENT_ID = "__APP_DATA__";

let cached: AppData | null = null;

/** Reads the serialized page data that the build embeds in the document. */
export function readAppData(): AppData {
	if (cached) return cached;
	const el = document.getElementById(DATA_ELEMENT_ID);
	if (!el?.textContent) {
		throw new Error("App data not found in document.");
	}
	cached = JSON.parse(el.textContent) as AppData;
	return cached;
}

/** Escapes a JSON payload so it can be embedded inside a <script> tag. */
export function serializeAppData(data: AppData): string {
	return JSON.stringify(data).replaceAll("</", "<\\/");
}
