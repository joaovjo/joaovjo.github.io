import { COPY, getRssPath } from "../core/copy.ts";
import type { Locale, SiteBuildContext } from "../core/types.ts";

export function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

export function escapeAttr(value: string): string {
	return escapeHtml(value);
}

export function formatIsoDate(isoDate: string, locale: Locale): string {
	const parsed = new Date(
		isoDate.length === 10 ? `${isoDate}T12:00:00Z` : isoDate,
	);
	if (Number.isNaN(parsed.getTime())) {
		return isoDate;
	}
	return new Intl.DateTimeFormat(locale, {
		year: "numeric",
		month: "short",
		day: "2-digit",
		timeZone: "UTC",
	}).format(parsed);
}

export function buildFaviconDataUri(): string {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0C0E12"/><text x="30" y="41" text-anchor="middle" font-family="system-ui,sans-serif" font-size="24" font-weight="600" fill="#EEF0F5" letter-spacing="-1">JV</text><circle cx="49" cy="17" r="4" fill="#4CC38A"/></svg>`;
	return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function serializeJsonLd(data: unknown): string {
	return JSON.stringify(data).replaceAll("</", "<\\/");
}

export function renderAmbientFibersSvg(): string {
	return `<svg class="hero-backdrop-svg" aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMid slice" xmlns="http://www.w3.org/2000/svg">
		<g fill="none" stroke="var(--fiber-svg-stroke)" stroke-width="1" opacity="0.55">
			<path d="M 320 205 C 620 185, 860 250, 1180 198 C 1340 172, 1480 218, 1620 204"/>
			<path d="M 300 265 C 640 288, 920 220, 1220 268 C 1380 294, 1500 248, 1620 262"/>
			<path d="M 340 345 C 610 318, 880 390, 1160 338 C 1340 306, 1490 362, 1620 342"/>
			<path d="M 310 420 C 620 456, 910 388, 1200 434 C 1370 462, 1495 408, 1620 422"/>
			<path d="M 330 500 C 650 472, 920 538, 1210 492 C 1380 466, 1500 518, 1620 496"/>
			<path d="M 350 578 C 640 606, 900 544, 1190 584 C 1360 608, 1490 562, 1620 576"/>
		</g>
		<g fill="none" stroke="var(--fiber-svg-stroke)" stroke-width="1.25">
			<path d="M 420 232 C 700 206, 960 278, 1240 224 C 1390 196, 1500 242, 1620 226"/>
			<path d="M 400 308 C 690 334, 940 264, 1230 312 C 1380 338, 1495 292, 1620 306"/>
			<path d="M 430 382 C 710 352, 960 422, 1250 374 C 1400 348, 1505 398, 1620 380"/>
			<path d="M 410 460 C 700 492, 950 422, 1240 468 C 1390 494, 1500 444, 1620 458"/>
			<path d="M 440 536 C 720 510, 970 576, 1260 530 C 1405 506, 1510 554, 1620 534"/>
		</g>
		<g fill="none" stroke="var(--color-accent)" stroke-width="2" stroke-linecap="round" opacity="0.72">
			<path d="M 940 262 C 1030 240, 1110 232, 1200 230"/>
			<path d="M 1110 398 C 1185 384, 1260 372, 1345 368"/>
			<path d="M 1020 454 C 1105 446, 1185 458, 1275 472"/>
		</g>
		<g fill="var(--color-accent)">
			<circle cx="1118" cy="240" r="2.5" opacity="0.82"/>
			<circle cx="1272" cy="372" r="2.5" opacity="0.76"/>
			<circle cx="1182" cy="456" r="2" opacity="0.68"/>
		</g>
	</svg>`;
}

export interface DocumentOptions {
	ctx: SiteBuildContext;
	locale: Locale;
	title: string;
	description: string;
	canonicalPath: string;
	alternatePtPath?: string;
	alternateEnPath?: string;
	ogType?: "website" | "article";
	jsonLd?: unknown[];
	bodyContent: string;
	bodyClass?: string;
	noIndex?: boolean;
	ambientMode?: "hero" | "subtle";
}

const ANTI_FOUC_SCRIPT = `(function(){try{var d=document.documentElement;d.classList.add("js");var p=localStorage.getItem("theme-preference");var old=localStorage.getItem("theme");var pref=p==="system"||p==="light"||p==="dark"?p:(old==="light"||old==="dark"?old:"system");var resolved=pref==="light"||pref==="dark"?pref:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");d.dataset.themePreference=pref;d.dataset.theme=resolved;}catch(e){var d=document.documentElement;d.dataset.themePreference="system";d.dataset.theme="dark";d.classList.add("js");}})();`;

const LIVE_RELOAD_SCRIPT = `(function(){if(!("EventSource" in window))return;var es=new EventSource("/__reload");es.onmessage=function(e){if(e.data==="reload")window.location.reload();};})();`;

export function renderDocument(options: DocumentOptions): string {
	const {
		ctx,
		locale,
		title,
		description,
		canonicalPath,
		alternatePtPath,
		alternateEnPath,
		ogType = "website",
		jsonLd = [],
		bodyContent,
		bodyClass = "",
		noIndex = false,
		ambientMode = "subtle",
	} = options;

	const copy = COPY[locale];
	const baseUrl = ctx.siteUrl.replace(/\/+$/, "");
	const canonicalUrl = `${baseUrl}${canonicalPath}`;
	const rssPath = getRssPath(locale);
	const rssUrl = `${baseUrl}${rssPath}`;
	const siteName = ctx.datasets[locale].profile.name;

	const hreflangTags: string[] = [];
	if (alternatePtPath && alternateEnPath) {
		hreflangTags.push(
			`<link rel="alternate" hreflang="pt-BR" href="${escapeAttr(`${baseUrl}${alternatePtPath}`)}">`,
		);
		hreflangTags.push(
			`<link rel="alternate" hreflang="en" href="${escapeAttr(`${baseUrl}${alternateEnPath}`)}">`,
		);
		hreflangTags.push(
			`<link rel="alternate" hreflang="x-default" href="${escapeAttr(`${baseUrl}${alternatePtPath}`)}">`,
		);
	}

	const jsonLdScripts = jsonLd
		.map(
			(item) =>
				`<script type="application/ld+json">${serializeJsonLd(item)}</script>`,
		)
		.join("\n\t");

	const devReloadTag = ctx.devMode
		? `\n\t<script>${LIVE_RELOAD_SCRIPT}</script>`
		: "";

	const robotsMeta = noIndex
		? `\n\t<meta name="robots" content="noindex, follow">`
		: "";

	return `<!DOCTYPE html>
<html lang="${escapeAttr(copy.langAttr)}" data-theme="dark" data-theme-preference="system">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${escapeHtml(title)}</title>
	<meta name="description" content="${escapeAttr(description)}">${robotsMeta}
	<script>${ANTI_FOUC_SCRIPT}</script>
	<link rel="icon" type="image/svg+xml" href="${escapeAttr(buildFaviconDataUri())}">
	<link rel="canonical" href="${escapeAttr(canonicalUrl)}">
	${hreflangTags.join("\n\t")}
	<link rel="alternate" type="application/rss+xml" title="${escapeAttr(copy.rss.title)}" href="${escapeAttr(rssUrl)}">
	<meta property="og:site_name" content="${escapeAttr(siteName)}">
	<meta property="og:type" content="${ogType}">
	<meta property="og:title" content="${escapeAttr(title)}">
	<meta property="og:description" content="${escapeAttr(description)}">
	<meta property="og:url" content="${escapeAttr(canonicalUrl)}">
	<meta property="og:locale" content="${escapeAttr(copy.ogLocale)}">
	<meta name="twitter:card" content="summary">
	<meta name="twitter:title" content="${escapeAttr(title)}">
	<meta name="twitter:description" content="${escapeAttr(description)}">
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
	<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
	<link rel="stylesheet" href="${escapeAttr(ctx.assets.cssHref)}">
	${jsonLdScripts}
</head>
<body${bodyClass ? ` class="${escapeAttr(bodyClass)}"` : ""}>
	<div class="reading-progress" aria-hidden="true">
		<div class="reading-progress-bar" data-scroll-bar></div>
	</div>
	<a class="skip-link" href="#main-content">${escapeHtml(copy.a11y.skipToContent)}</a>
	<div class="sr-only" role="status" aria-live="polite" aria-atomic="true" data-live-region></div>
	<div class="site-shell">
		<div class="page-ambient-stage" data-hero-webgl data-ambient-mode="${ambientMode}" aria-hidden="true">${renderAmbientFibersSvg()}</div>
		${bodyContent}
	</div>
	<script type="module" src="${escapeAttr(ctx.assets.jsHref)}" defer></script>${devReloadTag}
</body>
</html>
`;
}
