import {
	COPY,
	getAlternateLocale,
	getRoutePath,
	getRssPath,
} from "../core/copy.ts";
import type { Locale, LocaleDataset, RouteKey } from "../core/types.ts";
import { escapeAttr, escapeHtml } from "./document.ts";
import { renderIcon } from "./icons.ts";

const NAV_ROUTES: readonly RouteKey[] = ["home", "portfolio", "blog", "cv"];

export interface HeaderOptions {
	locale: Locale;
	currentRoute: RouteKey | null;
	alternateHref: string;
	avatarHref: string;
	overlay?: boolean;
}

function renderThemeDropdown(locale: Locale): string {
	const copy = COPY[locale];
	const announcedAttrs = `data-label-system="${escapeAttr(copy.a11y.switchedToSystem)}" data-label-light="${escapeAttr(copy.a11y.switchedToLight)}" data-label-dark="${escapeAttr(copy.a11y.switchedToDark)}"`;

	return `<div class="theme-dropdown" data-theme-dropdown ${announcedAttrs}>
				<button type="button" class="theme-trigger" data-theme-trigger aria-haspopup="menu" aria-expanded="false" aria-controls="theme-menu-popover" aria-label="${escapeAttr(copy.a11y.themeGroup)}" title="${escapeAttr(copy.a11y.themeMenuLabel)}">
					<span class="theme-trigger-icons" aria-hidden="true">
						<span class="theme-trigger-icon" data-theme-trigger-icon="system">${renderIcon("monitor")}</span>
						<span class="theme-trigger-icon" data-theme-trigger-icon="light">${renderIcon("sun")}</span>
						<span class="theme-trigger-icon" data-theme-trigger-icon="dark">${renderIcon("moon")}</span>
					</span>
					${renderIcon("chevron", "theme-trigger-chevron")}
				</button>
				<div id="theme-menu-popover" class="theme-menu" role="menu" aria-label="${escapeAttr(copy.a11y.themeMenuLabel)}" data-theme-menu hidden>
					<button type="button" class="theme-menu-item" role="menuitemradio" aria-checked="true" data-theme-choice="system">
						${renderIcon("monitor")}
						<span>${escapeHtml(copy.a11y.themeOptionSystem)}</span>
						${renderIcon("check", "theme-item-check")}
					</button>
					<button type="button" class="theme-menu-item" role="menuitemradio" aria-checked="false" data-theme-choice="light">
						${renderIcon("sun")}
						<span>${escapeHtml(copy.a11y.themeOptionLight)}</span>
						${renderIcon("check", "theme-item-check")}
					</button>
					<button type="button" class="theme-menu-item" role="menuitemradio" aria-checked="false" data-theme-choice="dark">
						${renderIcon("moon")}
						<span>${escapeHtml(copy.a11y.themeOptionDark)}</span>
						${renderIcon("check", "theme-item-check")}
					</button>
				</div>
			</div>`;
}

function renderMobileThemeSwitcher(locale: Locale): string {
	const copy = COPY[locale];
	const announcedAttrs = `data-label-system="${escapeAttr(copy.a11y.switchedToSystem)}" data-label-light="${escapeAttr(copy.a11y.switchedToLight)}" data-label-dark="${escapeAttr(copy.a11y.switchedToDark)}"`;

	return `<div class="theme-switcher" role="group" aria-label="${escapeAttr(copy.a11y.themeGroup)}" data-theme-group ${announcedAttrs}>
				<button type="button" class="theme-option" data-theme-choice="system" aria-pressed="true" aria-label="${escapeAttr(copy.a11y.themeSystem)}" title="${escapeAttr(copy.a11y.themeOptionSystem)}">
					${renderIcon("monitor")}
				</button>
				<button type="button" class="theme-option" data-theme-choice="light" aria-pressed="false" aria-label="${escapeAttr(copy.a11y.themeLight)}" title="${escapeAttr(copy.a11y.themeOptionLight)}">
					${renderIcon("sun")}
				</button>
				<button type="button" class="theme-option" data-theme-choice="dark" aria-pressed="false" aria-label="${escapeAttr(copy.a11y.themeDark)}" title="${escapeAttr(copy.a11y.themeOptionDark)}">
					${renderIcon("moon")}
				</button>
			</div>`;
}

export function renderHeader(options: HeaderOptions): string {
	const { locale, currentRoute, alternateHref, avatarHref } = options;
	const copy = COPY[locale];
	const altLocale = getAlternateLocale(locale);
	const homeHref = getRoutePath(locale, "home");

	const navLinks = NAV_ROUTES.map((route) => {
		const href = getRoutePath(locale, route);
		const isCurrent = currentRoute === route;
		return `<a class="nav-link" href="${escapeAttr(href)}"${isCurrent ? ' aria-current="page"' : ""}>${escapeHtml(copy.nav[route])}</a>`;
	}).join("\n\t\t\t\t");

	const mobileNavLinks = NAV_ROUTES.map((route, idx) => {
		const href = getRoutePath(locale, route);
		const isCurrent = currentRoute === route;
		return `<a class="mobile-nav-link" style="--item-index: ${idx}" href="${escapeAttr(href)}"${isCurrent ? ' aria-current="page"' : ""}>${escapeHtml(copy.nav[route])}</a>`;
	}).join("\n\t\t\t\t");

	const langLabel = locale === "pt-BR" ? "EN" : "PT";
	const currentLangShort = locale === "pt-BR" ? "PT" : "EN";

	return `<header class="floating-nav">
		<div class="floating-nav-inner">
			<a class="brand-link" href="${escapeAttr(homeHref)}">
				<img class="brand-avatar" src="${escapeAttr(avatarHref)}" alt="" width="28" height="28" decoding="async">
				<span>João Vitor</span>
			</a>
			<nav class="site-nav" aria-label="${escapeAttr(copy.a11y.mainNav)}">
				${navLinks}
			</nav>
			<div class="header-actions">
				<a class="lang-switch" href="${escapeAttr(alternateHref)}" hreflang="${escapeAttr(altLocale)}" lang="${escapeAttr(altLocale)}" aria-label="${escapeAttr(copy.a11y.languageSwitch)}">
					<span class="lang-current" aria-hidden="true">${currentLangShort}</span>
					<span class="lang-sep" aria-hidden="true">/</span>
					<span class="lang-target" aria-hidden="true">${langLabel}</span>
				</a>
				${renderThemeDropdown(locale)}
				<button type="button" class="icon-btn menu-toggle" data-menu-open aria-haspopup="dialog" aria-controls="mobile-nav-dialog" aria-label="${escapeAttr(copy.a11y.openMenu)}">
					${renderIcon("menu")}
				</button>
			</div>
		</div>
	</header>
	<dialog id="mobile-nav-dialog" class="mobile-nav-dialog" data-mobile-menu aria-label="${escapeAttr(copy.a11y.mobileNav)}">
		<div class="mobile-nav-panel">
			<div class="mobile-nav-head">
				<span class="brand-link">
					<img class="brand-avatar" src="${escapeAttr(avatarHref)}" alt="" width="28" height="28" decoding="async">
					<span>João Vitor</span>
				</span>
				<button type="button" class="icon-btn" data-menu-close aria-label="${escapeAttr(copy.a11y.closeMenu)}">
					${renderIcon("close")}
				</button>
			</div>
			<nav class="mobile-nav-links" aria-label="${escapeAttr(copy.a11y.mobileNav)}">
				${mobileNavLinks}
			</nav>
			<div class="mobile-nav-footer">
				${renderMobileThemeSwitcher(locale)}
				<a class="btn btn-secondary" href="${escapeAttr(alternateHref)}" hreflang="${escapeAttr(altLocale)}" lang="${escapeAttr(altLocale)}">${escapeHtml(locale === "pt-BR" ? "English (EN)" : "Português (PT)")}</a>
			</div>
		</div>
	</dialog>`;
}

export function renderFooter(locale: Locale, dataset: LocaleDataset): string {
	const copy = COPY[locale];
	const { profile, ui } = dataset;
	const year = new Date().getFullYear();

	const navLinks = NAV_ROUTES.map((route) => {
		const href = getRoutePath(locale, route);
		return `<li><a href="${escapeAttr(href)}">${escapeHtml(copy.nav[route])}</a></li>`;
	}).join("\n\t\t\t\t\t");

	return `<footer class="site-footer">
		<div class="footer-inner container">
			<div class="footer-brand">
				<p class="footer-name">
					<span class="signal-dot" aria-hidden="true"></span>
					<span>${escapeHtml(profile.name)}</span>
				</p>
				<p class="footer-tagline">${escapeHtml(copy.footer.tagline)}</p>
				<p class="footer-colophon">Bun SSG · HTML / CSS / TypeScript</p>
			</div>
			<nav class="footer-col" aria-label="${escapeAttr(copy.a11y.footerNav)}">
				<p class="footer-heading">${escapeHtml(copy.footer.navigationLabel)}</p>
				<ul class="footer-list">
					${navLinks}
				</ul>
			</nav>
			<div class="footer-col">
				<p class="footer-heading">${escapeHtml(copy.footer.linksLabel)}</p>
				<ul class="footer-list">
					<li><a href="${escapeAttr(profile.contact.github)}" target="_blank" rel="noopener noreferrer">GitHub ${renderIcon("arrow-up-right", "btn-arrow")}</a></li>
					<li><a href="${escapeAttr(profile.contact.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn ${renderIcon("arrow-up-right", "btn-arrow")}</a></li>
					<li><a href="mailto:${escapeAttr(profile.contact.email)}">${escapeHtml(profile.contact.email)}</a></li>
					<li><a href="${escapeAttr(getRssPath(locale))}">${renderIcon("rss")} ${escapeHtml(copy.footer.rssLabel)}</a></li>
				</ul>
			</div>
		</div>
		<div class="footer-bottom container">
			<p>© ${year} ${escapeHtml(profile.name)} · ${escapeHtml(ui.labels.allRightsReserved)}</p>
		</div>
	</footer>`;
}
