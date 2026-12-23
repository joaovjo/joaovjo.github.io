import { copyFile, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import tailwind from "bun-plugin-tailwind";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { App } from "./app/app.tsx";
import { type AppData, type BlogPostMeta, toPostMeta } from "./app/data.ts";
import { Document } from "./app/root.tsx";
import {
	COPY,
	getBlogPostPath,
	getRoutePath,
	getRssPath,
	SITE_URL,
} from "./core/copy.ts";
import {
	buildBlogPostingJsonLd,
	buildPersonJsonLd,
	buildRobotsTxt,
	buildRssXml,
	buildSitemapXml,
} from "./core/feeds.ts";
import { loadSiteData } from "./core/loader.ts";
import { loadBlogPosts } from "./core/markdown.ts";
import type {
	BlogPost,
	Locale,
	LocaleDataset,
	SiteBuildContext,
} from "./core/types.ts";
import { outPathForMatch, type RouteMatch } from "./routes.ts";

const ROOT = process.cwd();

export interface BuildOptions {
	outDir?: string;
	devMode?: boolean;
	dataRoot?: string;
	contentRoot?: string;
}

export interface ProjectData {
	datasets: Record<Locale, LocaleDataset>;
	posts: Record<Locale, BlogPost[]>;
}

export async function loadProjectData(
	options: Pick<BuildOptions, "dataRoot" | "contentRoot" | "devMode"> = {},
): Promise<ProjectData> {
	const dataRoot = options.dataRoot ?? join(ROOT, "data");
	const contentRoot = options.contentRoot ?? join(ROOT, "content", "blog");
	const [datasets, ptPosts, enPosts] = await Promise.all([
		loadSiteData(dataRoot),
		loadBlogPosts("pt-BR", contentRoot, { includeDrafts: options.devMode }),
		loadBlogPosts("en", contentRoot, { includeDrafts: options.devMode }),
	]);
	return { datasets, posts: { "pt-BR": ptPosts, en: enPosts } };
}

interface DocContext {
	project: ProjectData;
	cssText: string;
	jsHref: string;
	devMode: boolean;
}

function buildContext(project: ProjectData): SiteBuildContext {
	return {
		siteUrl: SITE_URL,
		datasets: project.datasets,
		posts: project.posts,
		assets: {
			cssHref: "/assets/app.css",
			jsHref: "/assets/app.js",
			avatarImageHref: "/assets/avatar.jpg",
		},
		devMode: false,
	};
}

function alternateHrefFor(match: RouteMatch, project: ProjectData): string {
	const altLocale: Locale = match.locale === "pt-BR" ? "en" : "pt-BR";
	if (match.route === "not-found") return "/en/";
	if (match.route === "blog-post" && match.slug) {
		const altHasPost = project.posts[altLocale].some(
			(p) => p.slug === match.slug,
		);
		return altHasPost
			? getBlogPostPath(altLocale, match.slug)
			: getRoutePath(altLocale, "blog");
	}
	const routeKey =
		match.route === "home" ||
		match.route === "portfolio" ||
		match.route === "blog" ||
		match.route === "cv"
			? match.route
			: "blog";
	return getRoutePath(altLocale, routeKey);
}

function appDataFor(match: RouteMatch, project: ProjectData): AppData {
	const post =
		match.route === "blog-post" && match.slug
			? project.posts[match.locale].find((p) => p.slug === match.slug)
			: undefined;
	const posts: BlogPostMeta[] = project.posts[match.locale].map(toPostMeta);
	return {
		route: match.route,
		locale: match.locale,
		dataset: project.datasets[match.locale],
		posts,
		post,
		alternateHref: alternateHrefFor(match, project),
		ambientMode: match.route === "home" ? "hero" : "subtle",
	};
}

function documentFor(
	match: RouteMatch,
	project: ProjectData,
	doc: Omit<DocContext, "project">,
): { html: string; data: AppData } {
	const data = appDataFor(match, project);
	const copy = COPY[match.locale];
	const dataset = project.datasets[match.locale];
	const baseUrl = SITE_URL.replace(/\/+$/, "");
	const post = data.post;

	const canonicalPath =
		match.route === "not-found"
			? "/404.html"
			: match.route === "blog-post" && match.slug
				? getBlogPostPath(match.locale, match.slug)
				: getRoutePath(
						match.locale,
						match.route === "home" ||
							match.route === "portfolio" ||
							match.route === "blog"
							? match.route
							: "cv",
					);

	let title = dataset.ui.meta.title;
	let description = dataset.ui.meta.description;
	let ogType: "website" | "article" = "website";
	let jsonLd: unknown[] = [buildPersonJsonLd(dataset, SITE_URL)];
	let noIndex = false;

	if (match.route === "portfolio") {
		title = copy.meta.portfolioTitle;
		description = copy.meta.portfolioDescription;
	} else if (match.route === "blog") {
		title = copy.meta.blogTitle;
		description = copy.meta.blogDescription;
	} else if (match.route === "cv") {
		title = copy.meta.cvTitle;
		description = copy.meta.cvDescription;
	} else if (match.route === "blog-post" && post) {
		title = post.frontmatter.title;
		description = post.frontmatter.description;
		ogType = "article";
		jsonLd = [buildBlogPostingJsonLd(post, dataset.profile, SITE_URL)];
	} else if (match.route === "not-found") {
		title = copy.meta.notFoundTitle;
		description = copy.meta.notFoundDescription;
		jsonLd = [];
		noIndex = true;
	}

	const alternatePtUrl =
		match.route !== "not-found"
			? `${baseUrl}${match.route === "blog-post" && match.slug ? (project.posts["pt-BR"].some((p) => p.slug === match.slug) ? getBlogPostPath("pt-BR", match.slug) : getRoutePath("pt-BR", "blog")) : getRoutePath("pt-BR", match.route === "home" || match.route === "portfolio" || match.route === "blog" ? match.route : "cv")}`
			: undefined;
	const alternateEnUrl =
		match.route !== "not-found"
			? `${baseUrl}${match.route === "blog-post" && match.slug ? (project.posts.en.some((p) => p.slug === match.slug) ? getBlogPostPath("en", match.slug) : getRoutePath("en", "blog")) : getRoutePath("en", match.route === "home" || match.route === "portfolio" || match.route === "blog" ? match.route : "cv")}`
			: undefined;

	const tree = createElement(
		Document,
		{
			locale: match.locale,
			langAttr: copy.langAttr,
			title,
			description,
			canonicalUrl: `${baseUrl}${canonicalPath}`,
			alternatePtUrl,
			alternateEnUrl,
			rssUrl: `${baseUrl}${getRssPath(match.locale)}`,
			rssTitle: copy.rss.title,
			siteName: dataset.profile.name,
			ogLocale: copy.ogLocale,
			ogType,
			jsonLd,
			noIndex,
			cssText: doc.cssText,
			appData: data,
			jsHref: doc.jsHref,
			devMode: doc.devMode,
		},
		createElement(App, { data }),
	);

	const html = `<!DOCTYPE html>\n${renderToString(tree)}\n`;
	return { html, data };
}

/** Renders one page (used by the dev server, per request). */
export function renderPage(
	match: RouteMatch,
	project: ProjectData,
	doc: Omit<DocContext, "project">,
): string {
	return documentFor(match, project, doc).html;
}

async function copyStaticAssets(
	sourceDir: string,
	targetDir: string,
): Promise<void> {
	let entries: string[];
	try {
		entries = await readdir(sourceDir);
	} catch {
		return;
	}
	await mkdir(targetDir, { recursive: true });
	await Promise.all(
		entries.map((entry) =>
			copyFile(join(sourceDir, entry), join(targetDir, entry)),
		),
	);
}

async function emitFile(filePath: string, content: string): Promise<void> {
	await mkdir(dirname(filePath), { recursive: true });
	await writeFile(filePath, content, "utf8");
}

export interface BuildOutput {
	project: ProjectData;
	cssText: string;
	jsHref: string;
}

export async function buildSite(
	options: BuildOptions = {},
): Promise<BuildOutput> {
	const outDir = resolve(options.outDir ?? join(ROOT, "dist"));
	const devMode = options.devMode ?? false;

	await rm(outDir, { recursive: true, force: true });
	await mkdir(join(outDir, "assets"), { recursive: true });

	const project = await loadProjectData(options);

	const jsBuild = await Bun.build({
		entrypoints: [join(ROOT, "site", "app", "entry.client.tsx")],
		outdir: join(outDir, "assets"),
		splitting: true,
		// Content-hashed names allow immutable caching of every asset.
		naming: {
			entry: "app-[hash].[ext]",
			chunk: "chunk-[hash].[ext]",
			asset: "asset-[hash].[ext]",
		},
		target: "browser",
		format: "esm",
		minify: !devMode,
		sourcemap: devMode ? "inline" : "none",
		plugins: [tailwind],
		define: {
			"process.env.NODE_ENV": devMode ? '"development"' : '"production"',
		},
	});
	if (!jsBuild.success) {
		const messages = jsBuild.logs.map((log) => log.message).join("\n");
		throw new Error(`Client build failed:\n${messages}`);
	}

	const jsEntry = jsBuild.outputs.find(
		(output) => output.kind === "entry-point" && output.path.endsWith(".js"),
	);
	if (!jsEntry) {
		throw new Error("Client build produced no JS entry artifact.");
	}
	const jsHref = `/assets/${jsEntry.path.split(/[\\/]/).pop()}`;

	const cssArtifact = jsBuild.outputs.find((output) =>
		output.path.endsWith(".css"),
	);
	if (!cssArtifact) {
		throw new Error("Client build produced no CSS artifact.");
	}
	const cssText = await cssArtifact.text();

	await copyStaticAssets(join(ROOT, "site", "assets"), join(outDir, "assets"));

	const doc = { cssText, jsHref, devMode };
	const writes: Promise<void>[] = [];

	const routes: RouteMatch[] = [];
	for (const locale of ["pt-BR", "en"] as const) {
		routes.push(
			{ route: "home", locale },
			{ route: "portfolio", locale },
			{ route: "blog", locale },
			{ route: "cv", locale },
		);
		for (const post of project.posts[locale]) {
			routes.push({ route: "blog-post", locale, slug: post.slug });
		}
	}
	routes.push({ route: "not-found", locale: "pt-BR" });

	for (const match of routes) {
		const { html } = documentFor(match, project, doc);
		writes.push(emitFile(join(outDir, outPathForMatch(match)), html));
	}

	const ctx = buildContext(project);
	writes.push(
		emitFile(join(outDir, "sitemap.xml"), buildSitemapXml(ctx)),
		emitFile(join(outDir, "robots.txt"), buildRobotsTxt(SITE_URL)),
		emitFile(
			join(outDir, "rss.xml"),
			buildRssXml("pt-BR", project.posts["pt-BR"], SITE_URL),
		),
		emitFile(
			join(outDir, "en", "rss.xml"),
			buildRssXml("en", project.posts.en, SITE_URL),
		),
	);

	const cnameSource = Bun.file(join(ROOT, "CNAME"));
	if (await cnameSource.exists()) {
		writes.push(emitFile(join(outDir, "CNAME"), await cnameSource.text()));
	}

	await Promise.all(writes);
	return { project, cssText, jsHref: doc.jsHref };
}

if (import.meta.main) {
	await buildSite();
}
