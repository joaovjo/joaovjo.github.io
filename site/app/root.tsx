import type { ReactNode } from "react";
import type { AppData } from "./data.ts";
import { serializeAppData } from "./data.ts";

const ANTI_FOUC_SCRIPT = `(function(){try{var d=document.documentElement;d.classList.add("js");var p=localStorage.getItem("theme-preference");var old=localStorage.getItem("theme");var pref=p==="system"||p==="light"||p==="dark"?p:(old==="light"||old==="dark"?old:"system");var resolved=pref==="light"||pref==="dark"?pref:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");d.dataset.themePreference=pref;d.dataset.theme=resolved;}catch(e){var d=document.documentElement;d.dataset.themePreference="system";d.dataset.theme="dark";d.classList.add("js");}})();`;

const LIVE_RELOAD_SCRIPT = `(function(){if(!("EventSource" in window))return;var es=new EventSource("/__reload");es.onmessage=function(e){if(e.data==="reload")window.location.reload();};})();`;

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#0C0E12"/><text x="30" y="41" text-anchor="middle" font-family="system-ui,sans-serif" font-size="24" font-weight="600" fill="#EEF0F5" letter-spacing="-1">JV</text><circle cx="49" cy="17" r="4" fill="#4CC38A"/></svg>`;
const FAVICON_URI = `data:image/svg+xml,${encodeURIComponent(FAVICON_SVG)}`;

function serializeJsonLd(value: unknown): string {
	return JSON.stringify(value).replaceAll("</", "<\\/");
}

const FONTS_HREF =
	"https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600&display=swap";

export interface DocumentProps {
	locale: "pt-BR" | "en";
	langAttr: string;
	title: string;
	description: string;
	canonicalUrl: string;
	alternatePtUrl?: string;
	alternateEnUrl?: string;
	rssUrl: string;
	rssTitle: string;
	siteName: string;
	ogLocale: string;
	ogType?: "website" | "article";
	jsonLd?: unknown[];
	noIndex?: boolean;
	cssText: string;
	appData: AppData;
	jsHref: string;
	devMode?: boolean;
	children?: ReactNode;
}

/**
 * The full HTML shell. Only the #app subtree hydrates; the head (inline CSS,
 * meta, theme bootstrap) is static output.
 */
export function Document({
	locale,
	langAttr,
	title,
	description,
	canonicalUrl,
	alternatePtUrl,
	alternateEnUrl,
	rssUrl,
	rssTitle,
	siteName,
	ogLocale,
	ogType = "website",
	jsonLd = [],
	noIndex = false,
	cssText,
	appData,
	jsHref,
	devMode = false,
	children,
}: DocumentProps) {
	const hreflang =
		alternatePtUrl && alternateEnUrl ? (
			<>
				<link rel="alternate" hrefLang="pt-BR" href={alternatePtUrl} />
				<link rel="alternate" hrefLang="en" href={alternateEnUrl} />
				<link rel="alternate" hrefLang="x-default" href={alternatePtUrl} />
			</>
		) : null;

	return (
		<html lang={langAttr} data-theme="dark" data-theme-preference="system">
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<title>{title}</title>
				<meta name="description" content={description} />
				{noIndex ? <meta name="robots" content="noindex, follow" /> : null}
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: trusted static bootstrap */}
				<script dangerouslySetInnerHTML={{ __html: ANTI_FOUC_SCRIPT }} />
				<link rel="icon" type="image/svg+xml" href={FAVICON_URI} />
				<link rel="canonical" href={canonicalUrl} />
				{hreflang}
				<link
					rel="alternate"
					type="application/rss+xml"
					title={rssTitle}
					href={rssUrl}
				/>
				<meta property="og:site_name" content={siteName} />
				<meta property="og:type" content={ogType} />
				<meta property="og:title" content={title} />
				<meta property="og:description" content={description} />
				<meta property="og:url" content={canonicalUrl} />
				<meta property="og:locale" content={ogLocale} />
				<meta name="twitter:card" content="summary" />
				<meta name="twitter:title" content={title} />
				<meta name="twitter:description" content={description} />
				<link rel="preconnect" href="https://fonts.googleapis.com" />
				<link
					rel="preconnect"
					href="https://fonts.gstatic.com"
					crossOrigin="anonymous"
				/>
				{/* Fonts load without blocking the first paint. */}
				<link id="font-css" rel="stylesheet" href={FONTS_HREF} media="print" />
				<script
					// biome-ignore lint/security/noDangerouslySetInnerHtml: static trusted snippet
					dangerouslySetInnerHTML={{
						__html: "document.getElementById('font-css').media='all';",
					}}
				/>
				<noscript>
					<link rel="stylesheet" href={FONTS_HREF} />
				</noscript>
				{/* biome-ignore lint/security/noDangerouslySetInnerHtml: generated Tailwind bundle */}
				<style dangerouslySetInnerHTML={{ __html: cssText }} />
				{jsonLd.map((item) => (
					<script
						key={serializeJsonLd(item)}
						type="application/ld+json"
						// biome-ignore lint/security/noDangerouslySetInnerHtml: trusted JSON-LD payload
						dangerouslySetInnerHTML={{ __html: serializeJsonLd(item) }}
					/>
				))}
			</head>
			<body data-locale={locale}>
				<div id="app">{children}</div>
				<script
					id="__APP_DATA__"
					type="application/json"
					// biome-ignore lint/security/noDangerouslySetInnerHtml: serialized page data
					dangerouslySetInnerHTML={{ __html: serializeAppData(appData) }}
				/>
				<script type="module" src={jsHref} />
				{devMode ? (
					// biome-ignore lint/security/noDangerouslySetInnerHtml: dev-only reload helper
					<script dangerouslySetInnerHTML={{ __html: LIVE_RELOAD_SCRIPT }} />
				) : null}
			</body>
		</html>
	);
}
