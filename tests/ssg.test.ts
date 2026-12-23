import { beforeAll, describe, expect, test } from "bun:test";
import {
	loadProjectData,
	type ProjectData,
	renderPage,
} from "../site/build.ts";
import { COPY, SITE_URL } from "../site/core/copy.ts";
import {
	buildRobotsTxt,
	buildRssXml,
	buildSitemapXml,
} from "../site/core/feeds.ts";
import type { Locale, SiteBuildContext } from "../site/core/types.ts";
import { matchRoute, outPathForMatch } from "../site/routes.ts";

const DOC = {
	cssText: ".test{}",
	jsHref: "/assets/entry.client.js",
	devMode: false,
};

let project: ProjectData;

beforeAll(async () => {
	project = await loadProjectData();
});

function page(pathname: string): string {
	const match = matchRoute(pathname);
	return renderPage(match, project, DOC);
}

/** Visible heading levels in document order. */
function headingLevels(html: string): number[] {
	return [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
}

describe("route resolution", () => {
	const cases: Array<[string, string, string | undefined]> = [
		["/", "home", undefined],
		["/index.html", "home", undefined],
		["/en/", "home", undefined],
		["/portfolio/", "portfolio", undefined],
		["/en/portfolio/index.html", "portfolio", undefined],
		["/blog/", "blog", undefined],
		["/blog/meu-post/", "blog-post", "meu-post"],
		["/en/cv/", "cv", undefined],
		["/qualquer/coisa/", "not-found", undefined],
	];
	for (const [path, route, slug] of cases) {
		test(`${path} -> ${route}`, () => {
			const match = matchRoute(path);
			expect(match.route).toBe(route as never);
			expect(match.slug).toBe(slug);
		});
	}

	test("output paths", () => {
		expect(outPathForMatch(matchRoute("/"))).toBe("index.html");
		expect(outPathForMatch(matchRoute("/en/"))).toBe("en/index.html");
		expect(outPathForMatch(matchRoute("/blog/x/"))).toBe("blog/x/index.html");
		expect(outPathForMatch(matchRoute("/404.html"))).toBe("404.html");
	});
});

describe("rendered pages", () => {
	const routes = [
		"/",
		"/en/",
		"/portfolio/",
		"/blog/",
		"/cv/",
		"/en/cv/",
		"/404.html",
	];

	for (const path of routes) {
		test(`${path} renders a complete document`, () => {
			const html = page(path);
			expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
			expect(html).toContain("<html ");
			expect(html).toContain('id="app"');
			expect(html).toContain('id="__APP_DATA__"');
			expect(html).toContain('href="#main-content"');
			expect(html).toContain("<footer");
			expect(html).toContain("data-live-region");
			// Exactly one h1 per page.
			expect(headingLevels(html).filter((level) => level === 1).length).toBe(1);
		});
	}

	test("english home uses the en locale", () => {
		const html = page("/en/");
		expect(html).toContain('<html lang="en"');
		expect(html.toLowerCase()).toContain('hreflang="pt-br"');
		expect(html).toContain(COPY.en.home.heroHeadline);
	});

	test("404 is noindex and in portuguese", () => {
		const html = page("/404.html");
		expect(html).toContain('name="robots" content="noindex, follow"');
		expect(html).toContain(COPY["pt-BR"].notFound.title);
	});

	test("home embeds data for hydration", () => {
		const html = page("/");
		const match = html.match(
			/<script id="__APP_DATA__" type="application\/json">([\s\S]*?)<\/script>/,
		);
		expect(match).toBeTruthy();
		const data = JSON.parse(match?.[1] ?? "{}");
		expect(data.route).toBe("home");
		expect(data.locale).toBe("pt-BR");
		expect(data.dataset.profile.name).toBeTruthy();
	});

	test("accessibility regressions stay fixed", () => {
		for (const path of routes) {
			const html = page(path);
			// aria-label is not allowed on generic <p> without a role.
			expect(html).not.toMatch(/<p[^>]*aria-label=/);
		}
	});

	test("heading order descends without skipping", () => {
		for (const path of routes) {
			const levels = headingLevels(page(path));
			for (let i = 1; i < levels.length; i += 1) {
				const prev = levels[i - 1] ?? 1;
				const current = levels[i] ?? 1;
				expect(current - prev).toBeLessThanOrEqual(1);
			}
		}
	});
});

describe("feeds and seo", () => {
	function context(): SiteBuildContext {
		return {
			siteUrl: SITE_URL,
			datasets: project.datasets,
			posts: project.posts,
			assets: {
				cssHref: "/assets/app.css",
				jsHref: "/assets/app.js",
				avatarImageHref: "/assets/avatar.jpg",
			},
		};
	}

	test("sitemap lists every route", () => {
		const xml = buildSitemapXml(context());
		expect(xml).toContain(`${SITE_URL}/`);
		expect(xml).toContain(`${SITE_URL}/en/`);
		expect(xml).toContain(`${SITE_URL}/portfolio/`);
		expect(xml).toContain(`${SITE_URL}/cv/`);
	});

	test("rss feeds per locale", () => {
		for (const locale of ["pt-BR", "en"] as Locale[]) {
			const xml = buildRssXml(locale, project.posts[locale], SITE_URL);
			expect(xml).toContain("<rss");
			expect(xml).toContain(COPY[locale].rss.title);
		}
	});

	test("robots points at the sitemap", () => {
		expect(buildRobotsTxt(SITE_URL)).toContain("Sitemap:");
	});
});
