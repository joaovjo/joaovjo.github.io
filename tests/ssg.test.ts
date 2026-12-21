import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtemp, readdir, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { buildSite } from "../site/build.ts";
import { loadSiteData } from "../site/core/loader.ts";
import { parseMarkdownPost } from "../site/core/markdown.ts";

const EXPECTED_FILES = [
	"index.html",
	"portfolio/index.html",
	"blog/index.html",
	"cv/index.html",
	"en/index.html",
	"en/portfolio/index.html",
	"en/blog/index.html",
	"en/cv/index.html",
	"404.html",
	"sitemap.xml",
	"robots.txt",
	"rss.xml",
	"en/rss.xml",
	"CNAME",
	"assets/app.css",
	"assets/app.js",
	"assets/avatar.jpg",
] as const;

const EXPECTED_HTML_PAGES = [
	"index.html",
	"portfolio/index.html",
	"blog/index.html",
	"cv/index.html",
	"en/index.html",
	"en/portfolio/index.html",
	"en/blog/index.html",
	"en/cv/index.html",
	"404.html",
] as const;

const EMOJI_PATTERN = /(?![©®™])\p{Extended_Pictographic}/u;

const FORBIDDEN_PATTERNS: Array<{ label: string; regex: RegExp }> = [
	{ label: "alpinejs", regex: /alpinejs/i },
	{ label: "x-data", regex: /\bx-data\s*=/i },
	{ label: "tailwindcss", regex: /tailwindcss/i },
	{ label: "src/global.css", regex: /src\/global\.css/i },
	{ label: "src/compiled.css", regex: /src\/compiled\.css/i },
	{ label: "src/server.ts", regex: /src\/server\.ts/i },
	{ label: "src/index.ts", regex: /src\/index\.ts/i },
	{ label: "src/pages/", regex: /src\/pages\//i },
	{ label: "Sorocaba, SP", regex: /Sorocaba,\s*SP/i },
	{ label: "Newsreader", regex: /Newsreader/i },
	{ label: "corner-frame", regex: /corner-frame/i },
	{ label: "flashlight-layer", regex: /flashlight-layer/i },
	{ label: "hero-patchpanel", regex: /hero-patchpanel/i },
	{ label: 'data-surface="cinema"', regex: /data-surface\s*=\s*"cinema"/i },
];

async function pathExists(filePath: string): Promise<boolean> {
	try {
		await stat(filePath);
		return true;
	} catch {
		return false;
	}
}

async function listFilesRecursive(dir: string): Promise<string[]> {
	const results: string[] = [];
	const entries = await readdir(dir, { withFileTypes: true });
	for (const entry of entries) {
		const fullPath = join(dir, entry.name);
		if (entry.isDirectory()) {
			const nested = await listFilesRecursive(fullPath);
			results.push(...nested);
		} else if (entry.isFile()) {
			results.push(fullPath);
		}
	}
	return results;
}

function extractInternalLinks(html: string): string[] {
	const links: string[] = [];
	const attrRegex = /\b(?:href|src)\s*=\s*"([^"]+)"/g;
	for (const match of html.matchAll(attrRegex)) {
		const raw = match[1];
		if (!raw) continue;
		if (!raw.startsWith("/")) continue;
		if (raw.startsWith("//")) continue;
		if (raw.startsWith("/__")) continue;
		const clean = raw.split("#")[0]?.split("?")[0] ?? "";
		if (!clean) continue;
		links.push(clean);
	}
	return links;
}

describe("datasets (pt-BR e en)", () => {
	test("carrega datasets com schema esperado e dados corrigidos", async () => {
		const data = await loadSiteData();
		const pt = data["pt-BR"];
		const en = data.en;

		expect(pt.locale).toBe("pt-BR");
		expect(en.locale).toBe("en");

		expect(en.profile.summary).toContain(
			"Graduated in Systems Analysis and Development.",
		);
		expect(en.profile.summary).not.toContain("Currently pursuing");

		expect(pt.profile.contact.email).toBe("contato@joaovjo.com.br");
		expect(en.profile.contact.email).toBe("contato@joaovjo.com.br");

		for (const dataset of [pt, en]) {
			expect(dataset.education.degrees.length).toBeGreaterThanOrEqual(2);
			for (const degree of dataset.education.degrees) {
				expect(degree.course.toLowerCase()).not.toContain("pós-graduação");
				expect(degree.course.toLowerCase()).not.toContain("postgraduate");
				expect(degree.institution.toLowerCase()).not.toContain("a definir");
				expect(degree.institution.toLowerCase()).not.toContain("to be defined");
				expect(degree.period.toLowerCase()).not.toContain("planejado");
				expect(degree.period.toLowerCase()).not.toContain("planned");
			}

			expect(dataset.portfolioCases.length).toBeGreaterThanOrEqual(4);
			expect(dataset.portfolioStacks.length).toBeGreaterThan(0);

			const uniqueStacks = new Set(dataset.portfolioStacks);
			expect(uniqueStacks.size).toBe(dataset.portfolioStacks.length);

			const diagrams = dataset.portfolioCases
				.map((c) => c.diagram)
				.filter((d): d is NonNullable<typeof d> => d !== undefined);
			expect(diagrams).toContain("portal-156");
			expect(diagrams).toContain("meilisearch");

			const caseIndexes = dataset.portfolioCases.map((c) => c.index);
			expect(caseIndexes).toContain("01");
			expect(caseIndexes).toContain("02");
			expect(caseIndexes).toContain("03");
			expect(caseIndexes).toContain("04");
		}
	});

	test("education.yaml não contém pós-graduação planejada nem 'A definir'", async () => {
		const root = resolve(import.meta.dir, "..");
		const ptEducation = await readFile(
			join(root, "data/pt-BR/education.yaml"),
			"utf8",
		);
		const enEducation = await readFile(
			join(root, "data/en/education.yaml"),
			"utf8",
		);

		expect(ptEducation).not.toMatch(/pós-graduação/i);
		expect(ptEducation).not.toMatch(/a definir/i);
		expect(ptEducation).not.toMatch(/planejado/i);

		expect(enEducation).not.toMatch(/postgraduate/i);
		expect(enEducation).not.toMatch(/to be defined/i);
		expect(enEducation).not.toMatch(/planned/i);
	});
});

describe("parseMarkdownPost", () => {
	test("interpreta frontmatter YAML, headings h2/h3, tabela, código e links", () => {
		const raw = [
			"---",
			'title: "Integração Django e SuiteCRM"',
			'description: "Notas técnicas sobre API v4 REST e resiliência."',
			'date: "2026-01-15"',
			'tags: ["Django", "API"]',
			"draft: false",
			"---",
			"",
			"Introdução ao fluxo de integração com [SuiteCRM](https://suitecrm.com) em produção.",
			"",
			"## Arquitetura",
			"",
			"Detalhes sobre autenticação e tratamento de erros em serviços REST.",
			"",
			"### Contratos REST",
			"",
			"| Endpoint | Método | Função |",
			"| --- | --- | --- |",
			"| /api/cases | POST | Cria chamado |",
			"| /api/status | GET | Consulta status |",
			"",
			"```ts",
			"export const timeoutMs = 5000;",
			"```",
			"",
			"Texto adicional para garantir contagem consistente de palavras e tempo estimado de leitura.",
		].join("\n");

		const post = parseMarkdownPost(raw, "integracao-django-suitecrm", "pt-BR");

		expect(post.slug).toBe("integracao-django-suitecrm");
		expect(post.locale).toBe("pt-BR");
		expect(post.frontmatter.title).toBe("Integração Django e SuiteCRM");
		expect(post.frontmatter.description).toBe(
			"Notas técnicas sobre API v4 REST e resiliência.",
		);
		expect(post.frontmatter.tags).toEqual(["Django", "API"]);
		expect(post.frontmatter.draft).toBe(false);

		expect(post.html).toContain("<h2");
		expect(post.html).toContain("<h3");
		expect(post.html).toContain("<table");
		expect(post.html).toContain("<pre");
		expect(post.html).toContain("<code");
		expect(post.html).toContain('href="https://suitecrm.com"');

		expect(post.headings.length).toBe(2);
		expect(post.headings[0]?.depth).toBe(2);
		expect(post.headings[0]?.text).toBe("Arquitetura");
		expect(post.headings[0]?.id.length).toBeGreaterThan(0);

		expect(post.headings[1]?.depth).toBe(3);
		expect(post.headings[1]?.text).toBe("Contratos REST");
		expect(post.headings[1]?.id.length).toBeGreaterThan(0);

		expect(post.wordCount).toBeGreaterThan(20);
		expect(post.readingMinutes).toBeGreaterThanOrEqual(1);
	});
});

describe("buildSite e invariantes de saída (Awwwards 21:9)", () => {
	let outDir = "";

	beforeAll(async () => {
		outDir = await mkdtemp(join(tmpdir(), "joaovjo-ssg-"));
		await buildSite({ outDir, devMode: false });
	});

	afterAll(async () => {
		if (outDir) {
			await rm(outDir, { recursive: true, force: true });
		}
	});

	test("gera todos os arquivos obrigatórios sem hero-patchpanel.jpg, com avatar.jpg e chunk Three.js separado", async () => {
		for (const relPath of EXPECTED_FILES) {
			const fullPath = join(outDir, relPath);
			expect(
				await pathExists(fullPath),
				`Arquivo obrigatório ausente: ${relPath}`,
			).toBe(true);
		}

		expect(
			await pathExists(join(outDir, "assets/hero-patchpanel.jpg")),
			"hero-patchpanel.jpg não deve mais existir em dist/assets/",
		).toBe(false);

		const avatarStat = await stat(join(outDir, "assets/avatar.jpg"));
		expect(avatarStat.size).toBeGreaterThan(10240);

		const assetFiles = await readdir(join(outDir, "assets"));
		const chunks = assetFiles.filter(
			(f) => f.startsWith("chunk-") && f.endsWith(".js"),
		);
		expect(
			chunks.length,
			"Deve existir ao menos um chunk separado dist/assets/chunk-*.js para o WebGL/Three.js",
		).toBeGreaterThanOrEqual(1);

		for (const internalPage of [
			"portfolio/index.html",
			"blog/index.html",
			"cv/index.html",
			"en/portfolio/index.html",
			"en/blog/index.html",
			"en/cv/index.html",
			"404.html",
		]) {
			const html = await readFile(join(outDir, internalPage), "utf8");
			expect(
				html,
				`${internalPage} não deve importar chunk WebGL via <script src>`,
			).not.toMatch(/<script[^>]+src="[^"]*chunk-/i);
		}
	});

	test("não contém referências legadas, Newsreader, corner-frame, flashlight-layer ou Sorocaba, SP", async () => {
		const files = await listFilesRecursive(outDir);
		for (const file of files) {
			if (
				!file.endsWith(".html") &&
				!file.endsWith(".css") &&
				!file.endsWith(".js") &&
				!file.endsWith(".xml") &&
				!file.endsWith(".txt")
			) {
				continue;
			}
			const content = await readFile(file, "utf8");
			for (const { label, regex } of FORBIDDEN_PATTERNS) {
				expect(regex.test(content), `${file} não deve conter ${label}`).toBe(
					false,
				);
			}
		}
	});

	test("usa tipografia Instrument Sans + IBM Plex Mono, dropdown de tema (system) e floating-nav", async () => {
		const css = await readFile(join(outDir, "assets/app.css"), "utf8");
		expect(css).toContain("Instrument Sans");
		expect(css).toContain("IBM Plex Mono");

		for (const page of EXPECTED_HTML_PAGES) {
			const html = await readFile(join(outDir, page), "utf8");
			const isHome = page === "index.html" || page === "en/index.html";
			const expectedMode = isHome ? "hero" : "subtle";

			expect(html).toContain('data-theme="dark"');
			expect(html).toContain('data-theme-preference="system"');
			expect(html).toContain("theme-dropdown");
			expect(html).toContain("data-theme-trigger");
			expect(html).toContain("data-theme-menu");

			const menuRadioMatches = html.match(/role="menuitemradio"/g) ?? [];
			expect(
				menuRadioMatches.length,
				`${page} deve conter 3 opções role="menuitemradio" no dropdown`,
			).toBe(3);

			expect(html).toContain('data-theme-choice="system"');
			expect(html).toContain('data-theme-choice="light"');
			expect(html).toContain('data-theme-choice="dark"');

			expect(
				html,
				`${page} deve conter .page-ambient-stage[data-hero-webgl] com data-ambient-mode="${expectedMode}"`,
			).toContain("page-ambient-stage");
			expect(html).toContain("data-hero-webgl");
			expect(html).toContain(`data-ambient-mode="${expectedMode}"`);
			expect(html).toContain("hero-backdrop-svg");

			expect(html).toContain("Instrument+Sans");
			expect(html).toContain("IBM+Plex+Mono");
			expect(html, `${page} deve usar .floating-nav`).toContain("floating-nav");
			expect(html, `${page} deve exibir o avatar real no header`).toContain(
				"/assets/avatar.jpg",
			);
		}
	});

	test("contém contratos Awwwards: 5 capítulos na Home, .page-ambient-stage[data-hero-webgl], data-tagline-reveal, data-clip-reveal, data-magnetic", async () => {
		for (const homePage of ["index.html", "en/index.html"]) {
			const html = await readFile(join(outDir, homePage), "utf8");
			expect(html).toContain("page-ambient-stage");
			expect(html).toContain("data-hero-webgl");
			expect(html).toContain("data-tagline-reveal");
			expect(html).toContain("data-clip-reveal");
			expect(html).toContain("data-magnetic");
			expect(html).toContain("hero-stage");
			expect(html).toContain("statement-band");
			expect(html).toContain("showcase-band");
			expect(html).toContain("capabilities-band");
			expect(html).toContain("split-band");
			expect(html).toContain("hero-backdrop-svg");

			const tabMatches = html.match(/data-inspector-tab=/g) ?? [];
			expect(
				tabMatches.length,
				`${homePage} deve conter 2 abas do inspetor`,
			).toBe(2);
			expect(html).toContain("data-inspector-panel");
		}

		for (const portfolioPage of [
			"portfolio/index.html",
			"en/portfolio/index.html",
		]) {
			const html = await readFile(join(outDir, portfolioPage), "utf8");
			const filterMatches = html.match(/data-category-filter=/g) ?? [];
			expect(
				filterMatches.length,
				`${portfolioPage} deve conter exatamente 4 filtros de categoria`,
			).toBe(4);
			expect(html).toContain("data-categories=");
		}

		for (const cvPage of ["cv/index.html", "en/cv/index.html"]) {
			const html = await readFile(join(outDir, cvPage), "utf8");
			expect(html).toContain("cv-layout");
		}
	});

	test("não contém emojis na UI gerada", async () => {
		for (const page of EXPECTED_HTML_PAGES) {
			const html = await readFile(join(outDir, page), "utf8");
			expect(
				EMOJI_PATTERN.test(html),
				`${page} não deve conter emojis na UI`,
			).toBe(false);
		}
	});

	test("todos os links internos absolutos resolvem para arquivos existentes", async () => {
		for (const page of EXPECTED_HTML_PAGES) {
			const html = await readFile(join(outDir, page), "utf8");
			const links = extractInternalLinks(html);
			for (const href of links) {
				const stripped = href.replace(/^\/+/, "");
				const candidates = href.endsWith("/")
					? [join(outDir, stripped, "index.html")]
					: [join(outDir, stripped), join(outDir, stripped, "index.html")];

				let found = false;
				for (const candidate of candidates) {
					if (await pathExists(candidate)) {
						found = true;
						break;
					}
				}
				expect(
					found,
					`Link interno "${href}" em ${page} deve resolver em dist/`,
				).toBe(true);
			}
		}
	});

	test("páginas HTML possuem skip-link, live region, <main> e único <h1>", async () => {
		for (const page of EXPECTED_HTML_PAGES) {
			const html = await readFile(join(outDir, page), "utf8");
			expect(html, `${page} precisa de skip-link`).toContain("skip-link");
			expect(html, `${page} precisa de role="status"`).toContain(
				'role="status"',
			);
			expect(html, `${page} precisa de data-live-region`).toContain(
				"data-live-region",
			);
			expect(html, `${page} precisa de <main>`).toMatch(/<main[\s>]/i);

			const h1Matches = html.match(/<h1[\s>]/gi) ?? [];
			expect(h1Matches.length, `${page} deve ter exatamente 1 <h1>`).toBe(1);
		}
	});

	test("/blog/ e /en/blog/ têm estado vazio honesto e RSS 2.0 válido sem <item>", async () => {
		const ptBlog = await readFile(join(outDir, "blog/index.html"), "utf8");
		const enBlog = await readFile(join(outDir, "en/blog/index.html"), "utf8");

		expect(ptBlog).toContain("blog-empty");
		expect(enBlog).toContain("blog-empty");

		for (const rssFile of ["rss.xml", "en/rss.xml"]) {
			const xml = await readFile(join(outDir, rssFile), "utf8");
			expect(xml).toContain('<?xml version="1.0"');
			expect(xml).toContain('<rss version="2.0"');
			expect(xml).toContain("<channel>");
			expect(xml).toContain("<title>");
			expect(xml).toContain("<link>");
			expect(xml).toContain("<description>");
			expect(xml).not.toContain("<item>");
		}
	});

	test("assets/app.css contém @layer, temas claro/escuro, @media print e prefers-reduced-motion", async () => {
		const css = await readFile(join(outDir, "assets/app.css"), "utf8");
		expect(css).toContain("@layer");
		expect(css).toMatch(/\[data-theme=["']?light["']?\]/);
		expect(css).toMatch(/\[data-theme=["']?dark["']?\]/);
		expect(css).toMatch(/@media\s+print/i);
		expect(css).toContain("prefers-reduced-motion");
	});
});
