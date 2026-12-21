import {
	copyFile,
	mkdir,
	readdir,
	readFile,
	rm,
	writeFile,
} from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { SITE_URL } from "./core/copy.ts";
import { buildRobotsTxt, buildRssXml, buildSitemapXml } from "./core/feeds.ts";
import { loadSiteData } from "./core/loader.ts";
import { loadBlogPosts } from "./core/markdown.ts";
import type { SiteBuildContext } from "./core/types.ts";
import {
	renderBlogIndexPage,
	renderBlogPostPage,
	renderCvPage,
	renderHomePage,
	renderNotFoundPage,
	renderPortfolioPage,
} from "./templates/index.ts";

export interface BuildOptions {
	outDir?: string;
	devMode?: boolean;
	dataRoot?: string;
	contentRoot?: string;
}

const CSS_IMPORT_RE =
	/@import\s+(?:url\(\s*)?["']([^"']+)["']\s*\)?(?:\s+layer\(\s*([^)]+)\s*\))?\s*;/g;

async function inlineCssImports(
	filePath: string,
	visited = new Set<string>(),
): Promise<string> {
	const absPath = resolve(filePath);
	if (visited.has(absPath)) {
		return "";
	}
	visited.add(absPath);

	const raw = await readFile(absPath, "utf8");
	const dir = dirname(absPath);

	let result = "";
	let lastIndex = 0;
	for (const match of raw.matchAll(CSS_IMPORT_RE)) {
		const index = match.index ?? 0;
		const specifier = match[1];
		const layerName = match[2]?.trim();
		result += raw.slice(lastIndex, index);

		if (
			specifier &&
			!specifier.startsWith("http://") &&
			!specifier.startsWith("https://") &&
			!specifier.startsWith("//")
		) {
			const childContent = await inlineCssImports(
				join(dir, specifier),
				visited,
			);
			result += layerName
				? `@layer ${layerName} {\n${childContent}\n}\n`
				: `${childContent}\n`;
		} else {
			result += match[0];
		}
		lastIndex = index + match[0].length;
	}
	result += raw.slice(lastIndex);
	return result;
}

async function bundleCss(
	entryCss: string,
	outFile: string,
	devMode: boolean,
): Promise<void> {
	const inlined = await inlineCssImports(entryCss);
	await mkdir(dirname(outFile), { recursive: true });

	if (devMode) {
		await writeFile(outFile, inlined, "utf8");
		return;
	}

	const tmpInput = join(dirname(outFile), ".app.source.css");
	await writeFile(tmpInput, inlined, "utf8");
	try {
		const cssBuild = await Bun.build({
			entrypoints: [tmpInput],
			minify: true,
		});
		if (!cssBuild.success) {
			const messages = cssBuild.logs.map((l) => l.message).join("\n");
			throw new Error(`CSS build failed:\n${messages}`);
		}
		const output = cssBuild.outputs[0];
		if (!output) {
			throw new Error("CSS build produced no output artifact.");
		}
		await writeFile(outFile, await output.text(), "utf8");
	} finally {
		await rm(tmpInput, { force: true });
	}
}

async function bundleJs(
	entryJs: string,
	outDir: string,
	devMode: boolean,
): Promise<void> {
	await mkdir(outDir, { recursive: true });
	const jsBuild = await Bun.build({
		entrypoints: [entryJs],
		outdir: outDir,
		splitting: true,
		naming: {
			entry: "app.js",
			chunk: "chunk-[hash].js",
		},
		target: "browser",
		format: "esm",
		minify: !devMode,
		sourcemap: devMode ? "inline" : "none",
	});
	if (!jsBuild.success) {
		const messages = jsBuild.logs.map((l) => l.message).join("\n");
		throw new Error(`Client JS build failed:\n${messages}`);
	}
	if (jsBuild.outputs.length === 0) {
		throw new Error("Client JS build produced no output artifact.");
	}
}

async function emitFile(filePath: string, content: string): Promise<void> {
	await mkdir(dirname(filePath), { recursive: true });
	await writeFile(filePath, content, "utf8");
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

export async function buildSite(options: BuildOptions = {}): Promise<void> {
	const rootDir = process.cwd();
	const outDir = resolve(options.outDir ?? join(rootDir, "dist"));
	const devMode = options.devMode ?? false;
	const dataRoot = options.dataRoot ?? join(rootDir, "data");
	const contentRoot = options.contentRoot ?? join(rootDir, "content", "blog");

	await rm(outDir, { recursive: true, force: true });
	await mkdir(join(outDir, "assets"), { recursive: true });

	const [datasets, ptPosts, enPosts] = await Promise.all([
		loadSiteData(dataRoot),
		loadBlogPosts("pt-BR", contentRoot, { includeDrafts: devMode }),
		loadBlogPosts("en", contentRoot, { includeDrafts: devMode }),
	]);

	await Promise.all([
		bundleCss(
			join(rootDir, "site", "styles", "main.css"),
			join(outDir, "assets", "app.css"),
			devMode,
		),
		bundleJs(
			join(rootDir, "site", "client", "main.ts"),
			join(outDir, "assets"),
			devMode,
		),
		copyStaticAssets(join(rootDir, "site", "assets"), join(outDir, "assets")),
	]);

	const ctx: SiteBuildContext = {
		siteUrl: SITE_URL,
		datasets,
		posts: {
			"pt-BR": ptPosts,
			en: enPosts,
		},
		assets: {
			cssHref: "/assets/app.css",
			jsHref: "/assets/app.js",
			avatarImageHref: "/assets/avatar.jpg",
		},
		devMode,
	};

	const writes: Promise<void>[] = [
		// pt-BR routes
		emitFile(join(outDir, "index.html"), renderHomePage(ctx, "pt-BR")),
		emitFile(
			join(outDir, "portfolio", "index.html"),
			renderPortfolioPage(ctx, "pt-BR"),
		),
		emitFile(
			join(outDir, "blog", "index.html"),
			renderBlogIndexPage(ctx, "pt-BR"),
		),
		emitFile(join(outDir, "cv", "index.html"), renderCvPage(ctx, "pt-BR")),

		// en routes
		emitFile(join(outDir, "en", "index.html"), renderHomePage(ctx, "en")),
		emitFile(
			join(outDir, "en", "portfolio", "index.html"),
			renderPortfolioPage(ctx, "en"),
		),
		emitFile(
			join(outDir, "en", "blog", "index.html"),
			renderBlogIndexPage(ctx, "en"),
		),
		emitFile(join(outDir, "en", "cv", "index.html"), renderCvPage(ctx, "en")),

		// 404
		emitFile(join(outDir, "404.html"), renderNotFoundPage(ctx)),

		// SEO & feeds
		emitFile(join(outDir, "sitemap.xml"), buildSitemapXml(ctx)),
		emitFile(join(outDir, "robots.txt"), buildRobotsTxt(ctx.siteUrl)),
		emitFile(
			join(outDir, "rss.xml"),
			buildRssXml("pt-BR", ctx.posts["pt-BR"], ctx.siteUrl),
		),
		emitFile(
			join(outDir, "en", "rss.xml"),
			buildRssXml("en", ctx.posts.en, ctx.siteUrl),
		),
	];

	for (const post of ptPosts) {
		writes.push(
			emitFile(
				join(outDir, "blog", post.slug, "index.html"),
				renderBlogPostPage(ctx, "pt-BR", post),
			),
		);
	}
	for (const post of enPosts) {
		writes.push(
			emitFile(
				join(outDir, "en", "blog", post.slug, "index.html"),
				renderBlogPostPage(ctx, "en", post),
			),
		);
	}

	const cnameSource = Bun.file(join(rootDir, "CNAME"));
	if (await cnameSource.exists()) {
		writes.push(emitFile(join(outDir, "CNAME"), await cnameSource.text()));
	}

	await Promise.all(writes);
}

if (import.meta.main) {
	const startedAt = performance.now();
	await buildSite();
	const elapsed = Math.round(performance.now() - startedAt);
	console.log(`Built static site into dist/ in ${elapsed}ms`);
}
