import { COPY } from "../core/copy.ts";
import type { SiteBuildContext } from "../core/types.ts";
import { renderFooter, renderHeader } from "./chrome.ts";
import { escapeHtml, renderDocument } from "./document.ts";
import { renderIcon } from "./icons.ts";

export function renderNotFoundPage(ctx: SiteBuildContext): string {
	const locale = "pt-BR" as const;
	const dataset = ctx.datasets[locale];
	const ptCopy = COPY["pt-BR"];
	const enCopy = COPY.en;

	const bodyContent = `${renderHeader({ locale, currentRoute: null, alternateHref: "/en/", avatarHref: ctx.assets.avatarImageHref })}
	<main id="main-content" class="page-main">
		<section class="section-band not-found-band" aria-labelledby="not-found-title">
			<div class="container">
				<p class="not-found-code">${escapeHtml(ptCopy.notFound.code)}</p>
				<h1 id="not-found-title" class="page-title">${escapeHtml(ptCopy.notFound.title)}</h1>
				<p class="section-lead">${escapeHtml(ptCopy.notFound.description)}</p>
				<p class="section-lead not-found-en" lang="en">${escapeHtml(enCopy.notFound.title)} — ${escapeHtml(enCopy.notFound.description)}</p>
				<div class="hero-actions">
					<a class="btn btn-primary" href="/" data-magnetic>
						<span>${escapeHtml(ptCopy.notFound.backHome)}</span>
						${renderIcon("arrow-up-right", "btn-arrow")}
					</a>
					<a class="btn btn-secondary" href="/en/" hreflang="en" lang="en">
						<span>${escapeHtml(enCopy.notFound.backHome)} (EN)</span>
					</a>
					<a class="btn btn-ghost" href="/portfolio/">
						<span>${escapeHtml(ptCopy.notFound.goPortfolio)}</span>
					</a>
				</div>
			</div>
		</section>
	</main>
	${renderFooter(locale, dataset)}`;

	return renderDocument({
		ctx,
		locale,
		title: ptCopy.meta.notFoundTitle,
		description: ptCopy.meta.notFoundDescription,
		canonicalPath: "/404.html",
		ogType: "website",
		bodyContent,
		noIndex: true,
	});
}
