import { COPY, getRoutePath, getRssPath } from "../../core/copy.ts";
import type { Locale, LocaleDataset, RouteKey } from "../../core/types.ts";
import { Icon } from "./icons.tsx";
import { SignalDot } from "./ui.tsx";

const NAV_ROUTES: readonly RouteKey[] = ["home", "portfolio", "blog", "cv"];

export function Footer({
	locale,
	dataset,
}: {
	locale: Locale;
	dataset: LocaleDataset;
}) {
	const copy = COPY[locale];
	const { profile, ui } = dataset;
	const year = new Date().getFullYear();

	return (
		<footer className="relative z-1 bg-[linear-gradient(180deg,rgba(var(--hero-scrim-rgb),0.64)_0%,rgba(var(--hero-scrim-rgb),0.9)_100%)] backdrop-blur-[10px] [content-visibility:auto] [contain-intrinsic-size:auto_320px]">
			<div className="mx-auto grid w-full max-w-(--container-max) grid-cols-1 items-start gap-8 px-(--container-pad) py-12 text-sm text-ink-muted md:grid-cols-[minmax(0,1.5fr)_minmax(0,0.7fr)_minmax(0,0.8fr)]">
				<div className="flex flex-col gap-2">
					<p className="inline-flex items-center gap-2 text-base font-semibold text-ink">
						<SignalDot />
						<span>{profile.name}</span>
					</p>
					<p className="max-w-[44ch] text-ink-secondary">
						{copy.footer.tagline}
					</p>
					<p className="font-mono text-xs text-ink-muted">
						Bun SSG · React 19 · Tailwind CSS v4
					</p>
				</div>
				<nav aria-label={copy.a11y.footerNav}>
					<p className="mb-3 font-mono text-xs font-medium tracking-meta text-ink">
						{copy.footer.navigationLabel}
					</p>
					<ul className="flex flex-col gap-2">
						{NAV_ROUTES.map((route) => (
							<li key={route}>
								<a
									className="inline-flex items-center gap-2 text-ink-secondary transition-colors duration-150 hover:text-ink"
									href={getRoutePath(locale, route)}
								>
									{copy.nav[route]}
								</a>
							</li>
						))}
					</ul>
				</nav>
				<div>
					<p className="mb-3 font-mono text-xs font-medium tracking-meta text-ink">
						{copy.footer.linksLabel}
					</p>
					<ul className="flex flex-col gap-2">
						<li>
							<a
								className="inline-flex items-center gap-2 text-ink-secondary transition-colors duration-150 hover:text-ink"
								href={profile.contact.github}
								target="_blank"
								rel="noopener noreferrer"
							>
								GitHub <Icon name="arrow-up-right" />
							</a>
						</li>
						<li>
							<a
								className="inline-flex items-center gap-2 text-ink-secondary transition-colors duration-150 hover:text-ink"
								href={profile.contact.linkedin}
								target="_blank"
								rel="noopener noreferrer"
							>
								LinkedIn <Icon name="arrow-up-right" />
							</a>
						</li>
						<li>
							<a
								className="inline-flex items-center gap-2 text-ink-secondary transition-colors duration-150 hover:text-ink"
								href={`mailto:${profile.contact.email}`}
							>
								{profile.contact.email}
							</a>
						</li>
						<li>
							<a
								className="inline-flex items-center gap-2 text-ink-secondary transition-colors duration-150 hover:text-ink"
								href={getRssPath(locale)}
							>
								<Icon name="rss" /> {copy.footer.rssLabel}
							</a>
						</li>
					</ul>
				</div>
			</div>
			<div className="mx-auto w-full max-w-(--container-max) border-t border-line px-(--container-pad) pt-4 pb-6 font-mono text-xs text-ink-muted">
				<p>
					© {year} {profile.name} · {ui.labels.allRightsReserved}
				</p>
			</div>
		</footer>
	);
}
