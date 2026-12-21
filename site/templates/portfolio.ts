import { COPY, getAlternateLocale, getRoutePath } from "../core/copy.ts";
import type {
	Locale,
	PortfolioCategory,
	SiteBuildContext,
} from "../core/types.ts";
import { renderFooter, renderHeader } from "./chrome.ts";
import { renderArchitectureDiagram } from "./diagrams.ts";
import { escapeAttr, escapeHtml, renderDocument } from "./document.ts";

const CATEGORY_ORDER: readonly PortfolioCategory[] = [
	"all",
	"government",
	"backend",
	"independent",
];

export function renderPortfolioPage(
	ctx: SiteBuildContext,
	locale: Locale,
): string {
	const dataset = ctx.datasets[locale];
	const copy = COPY[locale];
	const { portfolioCases } = dataset;

	const canonicalPath = getRoutePath(locale, "portfolio");
	const altPath = getRoutePath(getAlternateLocale(locale), "portfolio");
	const ptPath = getRoutePath("pt-BR", "portfolio");
	const enPath = getRoutePath("en", "portfolio");

	const filterButtonsHtml = CATEGORY_ORDER.map((cat) => {
		const isAll = cat === "all";
		return `<button type="button" class="filter-btn" data-category-filter="${cat}" aria-pressed="${isAll ? "true" : "false"}">${escapeHtml(copy.portfolio.categories[cat])}</button>`;
	}).join("\n\t\t\t\t\t");

	const countText = `${copy.portfolio.showingPrefix} ${portfolioCases.length} ${portfolioCases.length === 1 ? copy.portfolio.showingSingular : copy.portfolio.showingPlural}`;

	const platesHtml = portfolioCases
		.map((item) => {
			const categoriesAttr = item.categories.join("|");
			const highlightsHtml =
				item.highlights.length > 0
					? `<div class="case-highlights">
						<p class="case-subhead">${escapeHtml(copy.portfolio.highlightsLabel)}</p>
						<ul class="highlight-list">
							${item.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("\n\t\t\t\t\t\t\t")}
						</ul>
					</div>`
					: "";

			const stackTagsHtml = item.stack
				.map((tech) => `<li class="stack-tag">${escapeHtml(tech)}</li>`)
				.join("");

			const mediaHtml = item.diagram
				? `<div class="case-plate-media">
						<p class="case-subhead">${escapeHtml(copy.portfolio.architectureLabel)}</p>
						${renderArchitectureDiagram(item.diagram, locale, item.id)}
					</div>`
				: `<div class="case-plate-media case-plate-summary">
						<dl class="case-meta-grid">
							<div>
								<dt>${escapeHtml(copy.portfolio.organizationLabel)}</dt>
								<dd>${escapeHtml(item.organization)}</dd>
							</div>
							<div>
								<dt>${escapeHtml(copy.portfolio.periodLabel)}</dt>
								<dd class="case-period">${escapeHtml(item.period)}</dd>
							</div>
						</dl>
						${item.summaryTag ? `<p class="case-summary-tag">${escapeHtml(item.summaryTag)}</p>` : ""}
					</div>`;

			return `<article id="${escapeAttr(item.id)}" class="case-plate${item.diagram ? "" : " case-plate--compact"}" data-project-card data-categories="${escapeAttr(categoriesAttr)}" data-reveal-item>
				<div class="case-plate-body">
					<div class="case-card-meta">
						<span class="case-org">${escapeHtml(item.organization)}</span>
						<span class="case-period">${escapeHtml(item.period)}</span>
					</div>
					<h2 class="case-card-title">${escapeHtml(item.title)}</h2>
					${item.summaryTag ? `<p class="case-summary-tag">${escapeHtml(item.summaryTag)}</p>` : ""}
					<p class="case-desc">${escapeHtml(item.description)}</p>
					${highlightsHtml}
					<div class="case-stack-wrap">
						<p class="case-subhead">${escapeHtml(copy.portfolio.stackLabel)}</p>
						<ul class="stack-list">
							${stackTagsHtml}
						</ul>
					</div>
				</div>
				${mediaHtml}
			</article>`;
		})
		.join("\n\t\t\t");

	const bodyContent = `${renderHeader({ locale, currentRoute: "portfolio", alternateHref: altPath, avatarHref: ctx.assets.avatarImageHref })}
	<main id="main-content" class="page-main">
		<section class="section-band page-intro" aria-labelledby="portfolio-title">
			<div class="container">
				<div class="section-header">
					<h1 id="portfolio-title" class="page-title" data-hero-stagger>${escapeHtml(copy.portfolio.title)}</h1>
					<p class="section-lead">${escapeHtml(copy.portfolio.subtitle)}</p>
				</div>
				<div class="filter-panel">
					<div class="segmented-filter" role="group" aria-label="${escapeAttr(copy.portfolio.filterLabel)}">
						${filterButtonsHtml}
					</div>
					<p class="filter-count" data-filter-count data-prefix="${escapeAttr(copy.portfolio.showingPrefix)}" data-singular="${escapeAttr(copy.portfolio.showingSingular)}" data-plural="${escapeAttr(copy.portfolio.showingPlural)}">${escapeHtml(countText)}</p>
				</div>
			</div>
		</section>

		<section class="section-band" aria-label="${escapeAttr(copy.portfolio.title)}">
			<div class="container">
				<div class="portfolio-list" data-reveal-group>
					${platesHtml}
				</div>
			</div>
		</section>
	</main>
	${renderFooter(locale, dataset)}`;

	return renderDocument({
		ctx,
		locale,
		title: copy.meta.portfolioTitle,
		description: copy.meta.portfolioDescription,
		canonicalPath,
		alternatePtPath: ptPath,
		alternateEnPath: enPath,
		ogType: "website",
		bodyContent,
		bodyClass: "page-portfolio",
	});
}
