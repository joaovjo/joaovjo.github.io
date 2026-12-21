import {
	COPY,
	getAlternateLocale,
	getBlogPostPath,
	getRoutePath,
	getRssPath,
} from "../core/copy.ts";
import { buildBlogPostingJsonLd } from "../core/feeds.ts";
import type { BlogPost, Locale, SiteBuildContext } from "../core/types.ts";
import { renderFooter, renderHeader } from "./chrome.ts";
import {
	escapeAttr,
	escapeHtml,
	formatIsoDate,
	renderDocument,
} from "./document.ts";
import { renderIcon } from "./icons.ts";

export function renderBlogIndexPage(
	ctx: SiteBuildContext,
	locale: Locale,
): string {
	const dataset = ctx.datasets[locale];
	const posts = ctx.posts[locale];
	const copy = COPY[locale];

	const canonicalPath = getRoutePath(locale, "blog");
	const altPath = getRoutePath(getAlternateLocale(locale), "blog");
	const ptPath = getRoutePath("pt-BR", "blog");
	const enPath = getRoutePath("en", "blog");
	const portfolioHref = getRoutePath(locale, "portfolio");
	const rssHref = getRssPath(locale);

	const contentHtml =
		posts.length === 0
			? `<div class="blog-empty blog-empty-page" data-reveal>
				<div class="blog-empty-icon">${renderIcon("book")}</div>
				<h2 class="blog-empty-title">${escapeHtml(copy.blog.emptyTitle)}</h2>
				<p class="blog-empty-desc">${escapeHtml(copy.blog.emptyDescription)}</p>
				<div class="blog-empty-actions">
					<a class="btn btn-primary" href="${escapeAttr(portfolioHref)}" data-magnetic>
						<span>${escapeHtml(copy.blog.emptyAction)}</span>
						${renderIcon("arrow-up-right", "btn-arrow")}
					</a>
					<a class="btn btn-secondary" href="${escapeAttr(rssHref)}">
						${renderIcon("rss")}
						<span>${escapeHtml(copy.blog.rssLabel)}</span>
					</a>
				</div>
			</div>`
			: `<ul class="blog-list blog-list-page">
				${posts
					.map((post) => {
						const postPath = getBlogPostPath(locale, post.slug);
						const tagsHtml = post.frontmatter.tags
							.map((tag) => `<li class="stack-tag">${escapeHtml(tag)}</li>`)
							.join("");
						return `<li class="blog-item" data-reveal>
							<div class="blog-item-meta">
								<time datetime="${escapeAttr(post.frontmatter.date)}">${escapeHtml(formatIsoDate(post.frontmatter.date, locale))}</time>
								<span aria-hidden="true">·</span>
								<span>${post.readingMinutes} ${escapeHtml(copy.blog.readingTimeSuffix)}</span>
							</div>
							<h2 class="blog-item-title"><a href="${escapeAttr(postPath)}">${escapeHtml(post.frontmatter.title)}</a></h2>
							<p class="blog-item-desc">${escapeHtml(post.frontmatter.description)}</p>
							${tagsHtml ? `<ul class="stack-list">${tagsHtml}</ul>` : ""}
						</li>`;
					})
					.join("\n\t\t\t\t")}
			</ul>`;

	const bodyContent = `${renderHeader({ locale, currentRoute: "blog", alternateHref: altPath, avatarHref: ctx.assets.avatarImageHref })}
	<main id="main-content" class="page-main">
		<section class="section-band" aria-labelledby="blog-title">
			<div class="container">
				<div class="blog-shell">
					<aside class="blog-sidebar">
						<h1 id="blog-title" class="page-title" data-hero-stagger>${escapeHtml(copy.blog.title)}</h1>
						<p class="section-lead">${escapeHtml(copy.blog.subtitle)}</p>
						<div class="author-chip">
							<img class="author-avatar" src="${escapeAttr(ctx.assets.avatarImageHref)}" alt="${escapeAttr(dataset.profile.name)}" width="44" height="44" loading="lazy" decoding="async">
							<div class="author-chip-meta">
								<p class="author-chip-name">${escapeHtml(dataset.profile.name)}</p>
								<p class="author-chip-role">${escapeHtml(dataset.profile.title)}</p>
							</div>
						</div>
						<div class="blog-sidebar-links">
							<a class="btn btn-ghost" href="${escapeAttr(rssHref)}">
								${renderIcon("rss")}
								<span>${escapeHtml(copy.blog.rssLabel)}</span>
							</a>
						</div>
					</aside>
					<div class="blog-content">
						${contentHtml}
					</div>
				</div>
			</div>
		</section>
	</main>
	${renderFooter(locale, dataset)}`;

	return renderDocument({
		ctx,
		locale,
		title: copy.meta.blogTitle,
		description: copy.meta.blogDescription,
		canonicalPath,
		alternatePtPath: ptPath,
		alternateEnPath: enPath,
		ogType: "website",
		bodyContent,
		bodyClass: "page-blog",
	});
}

export function renderBlogPostPage(
	ctx: SiteBuildContext,
	locale: Locale,
	post: BlogPost,
): string {
	const dataset = ctx.datasets[locale];
	const copy = COPY[locale];
	const blogHref = getRoutePath(locale, "blog");
	const altLocale = getAlternateLocale(locale);
	const altHasPost = ctx.posts[altLocale].some((p) => p.slug === post.slug);
	const altPath = altHasPost
		? getBlogPostPath(altLocale, post.slug)
		: getRoutePath(altLocale, "blog");
	const canonicalPath = getBlogPostPath(locale, post.slug);

	const ptPath =
		locale === "pt-BR"
			? canonicalPath
			: altHasPost
				? getBlogPostPath("pt-BR", post.slug)
				: undefined;
	const enPath =
		locale === "en"
			? canonicalPath
			: altHasPost
				? getBlogPostPath("en", post.slug)
				: undefined;

	const tocHtml =
		post.headings.length > 0
			? `<aside class="article-toc" aria-label="${escapeAttr(copy.a11y.tableOfContents)}">
				<p class="article-toc-title">${escapeHtml(copy.blog.tocTitle)}</p>
				<ol class="article-toc-list">
					${post.headings
						.map(
							(h) =>
								`<li class="toc-item toc-depth-${h.depth}"><a href="#${escapeAttr(h.id)}">${escapeHtml(h.text)}</a></li>`,
						)
						.join("\n\t\t\t\t\t")}
				</ol>
			</aside>`
			: "";

	const tagsHtml = post.frontmatter.tags
		.map((tag) => `<li class="stack-tag">${escapeHtml(tag)}</li>`)
		.join("");

	const updatedHtml = post.frontmatter.updated
		? `<span aria-hidden="true">·</span>
				<span>${escapeHtml(copy.blog.updatedLabel)} <time datetime="${escapeAttr(post.frontmatter.updated)}">${escapeHtml(formatIsoDate(post.frontmatter.updated, locale))}</time></span>`
		: "";

	const bodyContent = `${renderHeader({ locale, currentRoute: "blog", alternateHref: altPath, avatarHref: ctx.assets.avatarImageHref })}
	<main id="main-content" class="page-main">
		<div class="container">
			<article class="section-band article-shell">
				<header class="article-header">
					<a class="article-back" href="${escapeAttr(blogHref)}">← ${escapeHtml(copy.blog.backToBlog)}</a>
					<h1 class="article-title">${escapeHtml(post.frontmatter.title)}</h1>
					<p class="article-lead">${escapeHtml(post.frontmatter.description)}</p>
					<div class="article-meta">
						<span>${escapeHtml(copy.blog.publishedLabel)} <time datetime="${escapeAttr(post.frontmatter.date)}">${escapeHtml(formatIsoDate(post.frontmatter.date, locale))}</time></span>
						${updatedHtml}
						<span aria-hidden="true">·</span>
						<span>${post.readingMinutes} ${escapeHtml(copy.blog.readingTimeSuffix)}</span>
					</div>
					${tagsHtml ? `<ul class="stack-list" aria-label="${escapeAttr(copy.blog.tagsLabel)}">${tagsHtml}</ul>` : ""}
				</header>
				<div class="article-layout">
					${tocHtml}
					<div class="article-prose">
						${post.html}
					</div>
				</div>
			</article>
		</div>
	</main>
	${renderFooter(locale, dataset)}`;

	return renderDocument({
		ctx,
		locale,
		title: `${post.frontmatter.title} — ${dataset.profile.name}`,
		description: post.frontmatter.description,
		canonicalPath,
		alternatePtPath: ptPath,
		alternateEnPath: enPath,
		ogType: "article",
		jsonLd: [buildBlogPostingJsonLd(post, dataset.profile, ctx.siteUrl)],
		bodyContent,
		bodyClass: "page-article",
	});
}
