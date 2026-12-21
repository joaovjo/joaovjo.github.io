import { COPY, getBlogPostPath, getRoutePath, getRssPath } from "./copy.ts";
import type {
	BlogPost,
	Locale,
	LocaleDataset,
	ProfileData,
	RouteKey,
	SiteBuildContext,
} from "./types.ts";

function escapeXml(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&apos;");
}

function normalizeSiteUrl(siteUrl: string): string {
	return siteUrl.replace(/\/+$/, "");
}

export function buildSitemapXml(ctx: SiteBuildContext): string {
	const base = normalizeSiteUrl(ctx.siteUrl);
	const routes: RouteKey[] = ["home", "portfolio", "blog", "cv"];
	const urlEntries: string[] = [];

	for (const route of routes) {
		const ptPath = getRoutePath("pt-BR", route);
		const enPath = getRoutePath("en", route);
		const ptUrl = `${base}${ptPath}`;
		const enUrl = `${base}${enPath}`;

		const alternates = [
			`    <xhtml:link rel="alternate" hreflang="pt-BR" href="${escapeXml(ptUrl)}" />`,
			`    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enUrl)}" />`,
			`    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(ptUrl)}" />`,
		].join("\n");

		urlEntries.push(
			`  <url>\n    <loc>${escapeXml(ptUrl)}</loc>\n${alternates}\n  </url>`,
		);
		urlEntries.push(
			`  <url>\n    <loc>${escapeXml(enUrl)}</loc>\n${alternates}\n  </url>`,
		);
	}

	const ptSlugs = new Set(ctx.posts["pt-BR"].map((p) => p.slug));
	const enSlugs = new Set(ctx.posts.en.map((p) => p.slug));

	for (const locale of ["pt-BR", "en"] as const) {
		for (const post of ctx.posts[locale]) {
			const loc = `${base}${getBlogPostPath(locale, post.slug)}`;
			const lastmod = post.frontmatter.updated ?? post.frontmatter.date;
			const links: string[] = [];
			if (ptSlugs.has(post.slug)) {
				links.push(
					`    <xhtml:link rel="alternate" hreflang="pt-BR" href="${escapeXml(`${base}${getBlogPostPath("pt-BR", post.slug)}`)}" />`,
				);
			}
			if (enSlugs.has(post.slug)) {
				links.push(
					`    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(`${base}${getBlogPostPath("en", post.slug)}`)}" />`,
				);
			}
			const alternateBlock = links.length > 0 ? `\n${links.join("\n")}` : "";
			urlEntries.push(
				`  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>${alternateBlock}\n  </url>`,
			);
		}
	}

	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
		...urlEntries,
		"</urlset>",
		"",
	].join("\n");
}

export function buildRobotsTxt(siteUrl: string): string {
	const base = normalizeSiteUrl(siteUrl);
	return [
		"User-agent: *",
		"Allow: /",
		"",
		`Sitemap: ${base}/sitemap.xml`,
		"",
	].join("\n");
}

export function buildRssXml(
	locale: Locale,
	posts: BlogPost[],
	siteUrl: string,
): string {
	const base = normalizeSiteUrl(siteUrl);
	const copy = COPY[locale];
	const feedUrl = `${base}${getRssPath(locale)}`;
	const blogUrl = `${base}${getRoutePath(locale, "blog")}`;

	const items = posts.map((post) => {
		const postUrl = `${base}${getBlogPostPath(locale, post.slug)}`;
		const pubDate = new Date(
			`${post.frontmatter.date}T00:00:00Z`,
		).toUTCString();
		const categories = post.frontmatter.tags
			.map((tag) => `      <category>${escapeXml(tag)}</category>`)
			.join("\n");
		return [
			"    <item>",
			`      <title>${escapeXml(post.frontmatter.title)}</title>`,
			`      <link>${escapeXml(postUrl)}</link>`,
			`      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>`,
			`      <description>${escapeXml(post.frontmatter.description)}</description>`,
			`      <pubDate>${escapeXml(pubDate)}</pubDate>`,
			...(categories ? [categories] : []),
			"    </item>",
		].join("\n");
	});

	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
		"  <channel>",
		`    <title>${escapeXml(copy.rss.title)}</title>`,
		`    <link>${escapeXml(blogUrl)}</link>`,
		`    <description>${escapeXml(copy.rss.description)}</description>`,
		`    <language>${escapeXml(locale.toLowerCase())}</language>`,
		`    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
		...items,
		"  </channel>",
		"</rss>",
		"",
	].join("\n");
}

export function buildPersonJsonLd(
	dataset: LocaleDataset,
	siteUrl: string,
): Record<string, unknown> {
	const base = normalizeSiteUrl(siteUrl);
	const { profile, education, skills, locale } = dataset;
	const url = `${base}${getRoutePath(locale, "home")}`;
	const alumniOf = education.degrees.map((degree) => ({
		"@type": "EducationalOrganization",
		name: degree.institution,
	}));
	const knowsAbout = skills.hardSkills.categories.flatMap((cat) =>
		cat.items.map((item) => item.name),
	);

	return {
		"@context": "https://schema.org",
		"@type": "Person",
		name: profile.name,
		jobTitle: profile.title,
		description: profile.summary,
		url,
		image: `${base}/assets/avatar.jpg`,
		email: `mailto:${profile.contact.email}`,
		telephone: profile.contact.phone,
		sameAs: [profile.contact.linkedin, profile.contact.github],
		alumniOf,
		knowsAbout,
		inLanguage: locale,
	};
}

export function buildBlogPostingJsonLd(
	post: BlogPost,
	profile: ProfileData,
	siteUrl: string,
): Record<string, unknown> {
	const base = normalizeSiteUrl(siteUrl);
	const url = `${base}${getBlogPostPath(post.locale, post.slug)}`;
	return {
		"@context": "https://schema.org",
		"@type": "BlogPosting",
		headline: post.frontmatter.title,
		description: post.frontmatter.description,
		datePublished: post.frontmatter.date,
		dateModified: post.frontmatter.updated ?? post.frontmatter.date,
		inLanguage: post.locale,
		wordCount: post.wordCount,
		keywords: post.frontmatter.tags.join(", "),
		url,
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": url,
		},
		author: {
			"@type": "Person",
			name: profile.name,
			url: base,
		},
	};
}
