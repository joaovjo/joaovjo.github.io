import {
	COPY,
	getAlternateLocale,
	getBlogPostPath,
	getRoutePath,
	getRssPath,
} from "../core/copy.ts";
import { buildPersonJsonLd } from "../core/feeds.ts";
import type { Locale, SiteBuildContext } from "../core/types.ts";
import { renderFooter, renderHeader } from "./chrome.ts";
import { renderArchitectureDiagram } from "./diagrams.ts";
import {
	escapeAttr,
	escapeHtml,
	formatIsoDate,
	renderDocument,
} from "./document.ts";
import { renderIcon } from "./icons.ts";

export function renderHomePage(ctx: SiteBuildContext, locale: Locale): string {
	const dataset = ctx.datasets[locale];
	const posts = ctx.posts[locale];
	const copy = COPY[locale];
	const { profile, experience, education, skills, portfolioCases } = dataset;

	const canonicalPath = getRoutePath(locale, "home");
	const altPath = getRoutePath(getAlternateLocale(locale), "home");
	const ptPath = getRoutePath("pt-BR", "home");
	const enPath = getRoutePath("en", "home");
	const portfolioHref = getRoutePath(locale, "portfolio");
	const cvHref = getRoutePath(locale, "cv");
	const blogHref = getRoutePath(locale, "blog");
	const rssHref = getRssPath(locale);

	const portalCase = portfolioCases.find((c) => c.id === "portal-156");
	const meiliCase = portfolioCases.find((c) => c.id === "meilisearch");
	const inspectorCases = [
		{
			id: "portal-156" as const,
			label: copy.home.inspectorTabs.portal156,
			data: portalCase,
		},
		{
			id: "meilisearch" as const,
			label: copy.home.inspectorTabs.meilisearch,
			data: meiliCase,
		},
	].filter(
		(
			item,
		): item is {
			id: "portal-156" | "meilisearch";
			label: string;
			data: NonNullable<typeof portalCase>;
		} => Boolean(item.data),
	);

	const inspectorTabsHtml = inspectorCases
		.map((item, idx) => {
			const isActive = idx === 0;
			return `<button type="button" class="inspector-tab" role="tab" id="tab-${item.id}" aria-controls="panel-${item.id}" aria-selected="${isActive ? "true" : "false"}" tabindex="${isActive ? "0" : "-1"}" data-inspector-tab="${item.id}">
				<span class="signal-dot" aria-hidden="true"></span>
				<span>${escapeHtml(item.label)}</span>
			</button>`;
		})
		.join("\n\t\t\t\t\t");

	const inspectorPanelsHtml = inspectorCases
		.map((item, idx) => {
			const isActive = idx === 0;
			const c = item.data;
			const tagsHtml = c.stack
				.map((tech) => `<li class="stack-tag">${escapeHtml(tech)}</li>`)
				.join("");
			const highlightsHtml = c.highlights
				.slice(0, 2)
				.map((h) => `<li>${escapeHtml(h)}</li>`)
				.join("");

			return `<div class="inspector-panel" role="tabpanel" id="panel-${item.id}" aria-labelledby="tab-${item.id}" data-inspector-panel="${item.id}"${isActive ? "" : " hidden"}>
				<div class="inspector-info">
					<div class="inspector-meta">
						<span class="inspector-org">${escapeHtml(c.organization)}</span>
						<span class="case-period">${escapeHtml(c.period)}</span>
					</div>
					<h3 class="inspector-title">${escapeHtml(c.title)}</h3>
					<p class="inspector-desc">${escapeHtml(c.description)}</p>
					${highlightsHtml ? `<ul class="highlight-list">${highlightsHtml}</ul>` : ""}
					<div class="inspector-footer">
						<ul class="stack-list" aria-label="${escapeAttr(copy.portfolio.stackLabel)}">
							${tagsHtml}
						</ul>
						<a class="case-card-link" href="${escapeAttr(`${portfolioHref}#${c.id}`)}">
							<span>${escapeHtml(copy.home.featuredCta)}</span>
							${renderIcon("arrow-up-right", "btn-arrow")}
						</a>
					</div>
				</div>
				<div class="inspector-diagram">
					${renderArchitectureDiagram(item.id, locale, `hero-${item.id}`)}
				</div>
			</div>`;
		})
		.join("\n\t\t\t\t");

	const showcasePlatesHtml = inspectorCases
		.map((item) => {
			const c = item.data;
			const tagsHtml = c.stack
				.map((tech) => `<li class="stack-tag">${escapeHtml(tech)}</li>`)
				.join("");
			const highlightsHtml = c.highlights
				.map((h) => `<li>${escapeHtml(h)}</li>`)
				.join("");

			return `<article class="showcase-plate" data-clip-reveal>
				<div class="case-plate-body">
					<div class="case-card-meta">
						<span class="case-org">${escapeHtml(c.organization)}</span>
						<span class="case-period">${escapeHtml(c.period)}</span>
					</div>
					<h3 class="case-card-title">${escapeHtml(c.title)}</h3>
					${c.summaryTag ? `<p class="case-summary-tag">${escapeHtml(c.summaryTag)}</p>` : ""}
					<p class="case-desc">${escapeHtml(c.description)}</p>
					${highlightsHtml ? `<ul class="highlight-list">${highlightsHtml}</ul>` : ""}
					<div class="inspector-footer">
						<ul class="stack-list" aria-label="${escapeAttr(copy.portfolio.stackLabel)}">
							${tagsHtml}
						</ul>
						<a class="case-card-link" href="${escapeAttr(`${portfolioHref}#${c.id}`)}">
							<span>${escapeHtml(copy.home.showcaseLink)}</span>
							${renderIcon("arrow-up-right", "btn-arrow")}
						</a>
					</div>
				</div>
				<div class="case-plate-media">
					<p class="case-subhead">${escapeHtml(copy.portfolio.architectureLabel)}</p>
					${renderArchitectureDiagram(item.id, locale, `showcase-${item.id}`)}
				</div>
			</article>`;
		})
		.join("\n\t\t\t\t");

	const journeyItems: {
		title: string;
		org: string;
		period: string;
		kind: string;
	}[] = [
		...experience.jobs.map((job) => ({
			title: job.title,
			org: job.company,
			period: job.period,
			kind: dataset.ui.sections.experience,
		})),
		...education.degrees.map((degree) => ({
			title: degree.course,
			org: degree.institution,
			period: `${degree.period} · ${degree.status}`,
			kind: dataset.ui.sections.education,
		})),
	];

	const journeyHtml = journeyItems
		.map(
			(item) => `<article class="journey-item" data-reveal-item>
				<p class="journey-period">${escapeHtml(item.period)}</p>
				<h3 class="journey-title">${escapeHtml(item.title)}</h3>
				<p class="journey-org">${escapeHtml(item.org)}</p>
			</article>`,
		)
		.join("\n\t\t\t\t");

	const skillGroupsHtml = skills.hardSkills.categories
		.map((cat) => {
			const rowsHtml = cat.items
				.map(
					(entry) => `<li class="skill-row">
						<span class="skill-name">${escapeHtml(entry.name)}</span>
						<span class="skill-years">${escapeHtml(entry.experience)}</span>
					</li>`,
				)
				.join("");

			return `<div class="skill-group" data-reveal-item>
				<h3 class="skill-group-title">${escapeHtml(cat.name)}</h3>
				<ul class="skill-list">
					${rowsHtml}
				</ul>
			</div>`;
		})
		.join("\n\t\t\t");

	const writingHtml =
		posts.length === 0
			? `<div class="blog-empty">
				<div class="blog-empty-icon">${renderIcon("book")}</div>
				<p>${escapeHtml(copy.home.writingEmpty)}</p>
				<div class="blog-empty-actions">
					<a class="btn btn-ghost" href="${escapeAttr(blogHref)}">${escapeHtml(copy.home.writingCta)} ${renderIcon("arrow-up-right", "btn-arrow")}</a>
					<a class="btn btn-ghost" href="${escapeAttr(rssHref)}">${renderIcon("rss")} <span>${escapeHtml(copy.blog.rssLabel)}</span></a>
				</div>
			</div>`
			: `<ul class="blog-list">
				${posts
					.slice(0, 3)
					.map((post) => {
						const postUrl = getBlogPostPath(locale, post.slug);
						return `<li class="blog-item">
							<div class="blog-item-meta">
								<time datetime="${escapeAttr(post.frontmatter.date)}">${escapeHtml(formatIsoDate(post.frontmatter.date, locale))}</time>
								<span>${post.readingMinutes} ${escapeHtml(copy.blog.readingTimeSuffix)}</span>
							</div>
							<h3 class="blog-item-title"><a href="${escapeAttr(postUrl)}">${escapeHtml(post.frontmatter.title)}</a></h3>
							<p class="blog-item-desc">${escapeHtml(post.frontmatter.description)}</p>
						</li>`;
					})
					.join("\n\t\t\t\t")}
			</ul>
			<div class="section-footer-action">
				<a class="btn btn-ghost" href="${escapeAttr(blogHref)}">${escapeHtml(copy.home.writingCta)} ${renderIcon("arrow-up-right", "btn-arrow")}</a>
				<a class="btn btn-ghost" href="${escapeAttr(rssHref)}">${renderIcon("rss")} <span>${escapeHtml(copy.blog.rssLabel)}</span></a>
			</div>`;

	const phoneHref = `tel:${profile.contact.phone.replace(/\s+/g, "")}`;

	const bodyContent = `${renderHeader({ locale, currentRoute: "home", alternateHref: altPath, avatarHref: ctx.assets.avatarImageHref })}
	<section class="hero-stage" data-flow-section="hero" aria-labelledby="hero-title">
		<div class="hero-scrim" aria-hidden="true"></div>
		<div class="hero-content container">
			<div class="hero-copy">
				<p class="hero-identity" data-hero-stagger>
					<span class="signal-dot" aria-hidden="true"></span>
					<span>${escapeHtml(profile.name)} · ${escapeHtml(copy.home.heroIdentity)}</span>
				</p>
				<h1 id="hero-title" class="hero-title" data-hero-stagger>${escapeHtml(copy.home.heroHeadline)}</h1>
				<p class="hero-subhead" data-hero-stagger>${escapeHtml(copy.home.heroSubhead)}</p>
				<div class="hero-actions" data-hero-stagger>
					<a class="btn btn-primary" href="${escapeAttr(portfolioHref)}" data-magnetic>
						<span>${escapeHtml(copy.home.heroCtaPrimary)}</span>
						${renderIcon("arrow-up-right", "btn-arrow")}
					</a>
					<a class="btn btn-secondary" href="${escapeAttr(cvHref)}" data-magnetic>
						<span>${escapeHtml(copy.home.heroCtaSecondary)}</span>
					</a>
				</div>
			</div>
		</div>
		<div class="hero-inspector-wrap container" data-hero-stagger>
			<section class="hero-inspector" aria-label="${escapeAttr(copy.home.inspectorLabel)}">
				<div class="inspector-bar">
					<span class="inspector-label">${escapeHtml(copy.home.inspectorLabel)}</span>
					<div class="inspector-tablist" role="tablist" aria-label="${escapeAttr(copy.home.inspectorLabel)}">
						${inspectorTabsHtml}
					</div>
				</div>
				<div class="inspector-panels">
					${inspectorPanelsHtml}
				</div>
			</section>
		</div>
	</section>

	<main id="main-content" class="page-main">
		<section class="statement-band" data-flow-section="statement" aria-labelledby="statement-label">
			<div class="container">
				<p id="statement-label" class="statement-label">${escapeHtml(copy.home.statementLabel)}</p>
				<p class="statement-text" data-tagline-reveal>${escapeHtml(profile.summary.trim())}</p>
			</div>
		</section>

		<section class="showcase-band section-band" data-flow-section="showcase" aria-labelledby="showcase-title">
			<div class="container">
				<div class="showcase-head">
					<h2 id="showcase-title" class="section-title">${escapeHtml(copy.home.showcaseTitle)}</h2>
					<a class="btn btn-ghost" href="${escapeAttr(portfolioHref)}">
						<span>${escapeHtml(copy.home.showcaseLink)}</span>
						${renderIcon("arrow-up-right", "btn-arrow")}
					</a>
				</div>
				<div class="showcase-grid">
					${showcasePlatesHtml}
				</div>
			</div>
		</section>

		<section class="capabilities-band section-band" data-flow-section="capabilities" aria-labelledby="journey-title">
			<div class="container">
				<div class="showcase-head">
					<h2 id="journey-title" class="section-title">${escapeHtml(copy.home.journeyTitle)}</h2>
					<a class="btn btn-ghost" href="${escapeAttr(cvHref)}">
						<span>${escapeHtml(copy.home.journeyCta)}</span>
						${renderIcon("arrow-up-right", "btn-arrow")}
					</a>
				</div>
				<div class="journey-strip" data-reveal-group>
					${journeyHtml}
				</div>

				<div class="section-header capabilities-skills-head">
					<h2 id="skills-title" class="section-title">${escapeHtml(copy.home.stackTitle)}</h2>
				</div>
				<div class="skills-matrix" data-reveal-group>
					${skillGroupsHtml}
				</div>
			</div>
		</section>

		<section class="section-band" data-flow-section="closing" aria-labelledby="writing-title">
			<div class="container">
				<div class="split-band" data-reveal-group>
					<div class="writing-column" data-reveal-item>
						<div class="section-header">
							<h2 id="writing-title" class="section-title">${escapeHtml(copy.home.writingTitle)}</h2>
						</div>
						${writingHtml}
					</div>
					<div class="contact-column" id="contato" data-reveal-item>
						<div class="section-header">
							<h2 class="section-title">${escapeHtml(copy.home.contactTitle)}</h2>
							<p class="section-lead">${escapeHtml(copy.home.contactDescription)}</p>
						</div>
						<div class="author-chip">
							<img class="author-avatar" src="${escapeAttr(ctx.assets.avatarImageHref)}" alt="${escapeAttr(profile.name)}" width="44" height="44" loading="lazy" decoding="async">
							<div class="author-chip-meta">
								<p class="author-chip-name">${escapeHtml(profile.name)}</p>
								<p class="author-chip-role">${escapeHtml(profile.title)}</p>
							</div>
						</div>
						<ul class="contact-list">
							<li class="contact-item">
								<div class="contact-item-label">
									${renderIcon("email")}
									<span>${escapeHtml(copy.home.contactEmailLabel)}</span>
								</div>
								<div class="contact-item-value">
									<a href="mailto:${escapeAttr(profile.contact.email)}">${escapeHtml(profile.contact.email)}</a>
									<button type="button" class="btn btn-ghost btn-copy" data-copy-email="${escapeAttr(profile.contact.email)}" data-magnetic aria-label="${escapeAttr(copy.a11y.copyEmail)}" data-label-copied="${escapeAttr(copy.a11y.emailCopied)}" data-label-failed="${escapeAttr(copy.a11y.emailCopyFailed)}" data-text-default="${escapeAttr(copy.home.contactCopyLabel)}" data-text-copied="${escapeAttr(copy.home.contactCopiedLabel)}">
										<span class="icon-wrap" aria-hidden="true">
											${renderIcon("copy", "icon-copy")}
											${renderIcon("check", "icon-check")}
										</span>
										<span data-copy-label>${escapeHtml(copy.home.contactCopyLabel)}</span>
									</button>
								</div>
							</li>
							<li class="contact-item">
								<div class="contact-item-label">
									${renderIcon("phone")}
									<span>${escapeHtml(copy.cv.phoneLabel)}</span>
								</div>
								<div class="contact-item-value">
									<a href="${escapeAttr(phoneHref)}">${escapeHtml(profile.contact.phone)}</a>
								</div>
							</li>
							<li class="contact-item">
								<div class="contact-item-label">
									${renderIcon("linkedin")}
									<span>${escapeHtml(copy.cv.linkedinLabel)}</span>
								</div>
								<div class="contact-item-value">
									<a href="${escapeAttr(profile.contact.linkedin)}" target="_blank" rel="noopener noreferrer">linkedin.com/in/joaovitordejesusoliveira ${renderIcon("arrow-up-right", "btn-arrow")}</a>
								</div>
							</li>
							<li class="contact-item">
								<div class="contact-item-label">
									${renderIcon("github")}
									<span>${escapeHtml(copy.cv.githubLabel)}</span>
								</div>
								<div class="contact-item-value">
									<a href="${escapeAttr(profile.contact.github)}" target="_blank" rel="noopener noreferrer">github.com/joaovjo ${renderIcon("arrow-up-right", "btn-arrow")}</a>
								</div>
							</li>
						</ul>
					</div>
				</div>
			</div>
		</section>
	</main>
	${renderFooter(locale, dataset)}`;

	return renderDocument({
		ctx,
		locale,
		title: dataset.ui.meta.title,
		description: dataset.ui.meta.description,
		canonicalPath,
		alternatePtPath: ptPath,
		alternateEnPath: enPath,
		ogType: "website",
		jsonLd: [buildPersonJsonLd(dataset, ctx.siteUrl)],
		bodyContent,
		bodyClass: "page-home",
		ambientMode: "hero",
	});
}
