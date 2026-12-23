import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
	COPY,
	getBlogPostPath,
	getRoutePath,
	getRssPath,
} from "../../core/copy.ts";
import { formatIsoDate } from "../../core/html.ts";
import type { Locale } from "../../core/types.ts";
import { Avatar } from "../components/avatar.tsx";
import { Diagram } from "../components/diagram.tsx";
import { Icon } from "../components/icons.tsx";
import {
	btnGhost,
	btnPrimary,
	btnSecondary,
	Container,
	SectionBand,
	SignalDot,
	StackTag,
	sectionTitle,
} from "../components/ui.tsx";
import type { AppData } from "../data.ts";
import { MagneticButton, MagneticLink } from "../motion/magnetic.tsx";
import { Reveal, RevealGroup, RevealItem } from "../motion/reveal.tsx";
import { TaglineReveal } from "../motion/scroll-progress.tsx";
import { announce } from "../theme.tsx";
import { cn } from "../utils/cn.ts";

const monoMeta = "font-mono text-xs text-ink-muted";
const cardShell =
	"rounded-xl border border-line bg-plate shadow-plate backdrop-blur-md";

export function HomePage({ data }: { data: AppData }) {
	const { locale, posts } = data;

	return (
		<>
			<Hero data={data} />
			<main id="main-content" className="relative z-1 w-full flex-1">
				<StatementBand data={data} />
				<ShowcaseBand data={data} />
				<CapabilitiesBand data={data} />
				<ClosingBand data={data} posts={posts} locale={locale} />
			</main>
		</>
	);
}

/* ---------------------------------- hero ---------------------------------- */

function Hero({ data }: { data: AppData }) {
	const { dataset, locale } = data;
	const copy = COPY[locale];
	const { profile } = dataset;
	const portfolioHref = getRoutePath(locale, "portfolio");
	const cvHref = getRoutePath(locale, "cv");

	return (
		<section
			className="relative z-1 flex min-h-[min(100svh,1080px)] w-full flex-col justify-between overflow-clip pt-[calc(4rem+clamp(32px,6vh,80px))] text-ink"
			aria-labelledby="hero-title"
		>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 z-1"
				style={{
					background: `linear-gradient(90deg, rgba(var(--hero-scrim-rgb), 0.96) 0%, rgba(var(--hero-scrim-rgb), 0.88) 28%, rgba(var(--hero-scrim-rgb), 0.52) 44%, rgba(var(--hero-scrim-rgb), 0.08) 62%, rgba(var(--hero-scrim-rgb), 0) 100%), linear-gradient(180deg, rgba(var(--hero-scrim-rgb), 0.42) 0%, rgba(var(--hero-scrim-rgb), 0) 22%, rgba(var(--hero-scrim-rgb), 0.14) 70%, rgba(var(--hero-scrim-rgb), 0.92) 100%)`,
				}}
			/>
			<HeroStagger className="relative z-2 flex w-full flex-col items-start py-[clamp(1.5rem,5vh,3rem)]">
				<Container className="flex flex-col items-start">
					<div className="flex w-full max-w-[44rem] flex-col items-start gap-5 lg:max-w-[min(48%,44rem)]">
						<HeroItem index={0}>
							<p className="inline-flex items-center gap-2.5 font-mono text-sm text-ink-secondary">
								<SignalDot />
								<span>
									{profile.name} · {copy.home.heroIdentity}
								</span>
							</p>
						</HeroItem>
						<HeroItem index={1}>
							<h1
								id="hero-title"
								className="bg-gradient-to-r from-title-start to-title-end bg-clip-text text-hero font-medium leading-hero tracking-hero text-transparent forced-colors:text-[CanvasText]"
							>
								{copy.home.heroHeadline}
							</h1>
						</HeroItem>
						<HeroItem index={2}>
							<p className="max-w-[58ch] text-[clamp(1rem,1.25vw,1.1875rem)] leading-body text-ink-secondary">
								{copy.home.heroSubhead}
							</p>
						</HeroItem>
						<HeroItem index={3}>
							<div className="flex flex-wrap items-center gap-3 pt-2">
								<MagneticLink href={portfolioHref} className={btnPrimary}>
									<span>{copy.home.heroCtaPrimary}</span>
									<Icon name="arrow-up-right" />
								</MagneticLink>
								<MagneticLink href={cvHref} className={btnSecondary}>
									<span>{copy.home.heroCtaSecondary}</span>
								</MagneticLink>
							</div>
						</HeroItem>
					</div>
				</Container>
			</HeroStagger>
			<div className="relative z-2 w-full">
				<Container>
					<HeroItem index={4} className="w-full">
						<Inspector data={data} />
					</HeroItem>
				</Container>
			</div>
		</section>
	);
}

/** Mount-only reveal: content stays visible without JS. */
function HeroStagger({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	const reduce = useReducedMotion();
	const [armed, setArmed] = useState(false);
	useEffect(() => setArmed(true), []);
	return (
		<motion.div
			className={className}
			initial={false}
			animate={armed && !reduce ? "shown" : "settled"}
			variants={{
				settled: {},
				shown: { transition: { staggerChildren: 0.08 } },
			}}
		>
			{children}
		</motion.div>
	);
}

function HeroItem({
	children,
	index,
	className,
}: {
	children: ReactNode;
	index: number;
	className?: string;
}) {
	const reduce = useReducedMotion();
	const [armed, setArmed] = useState(false);
	useEffect(() => setArmed(true), []);

	if (!armed || reduce) return <div className={className}>{children}</div>;
	return (
		<motion.div
			className={className}
			variants={{
				settled: {},
				shown: {
					opacity: [0, 1],
					y: [20, 0],
					transition: {
						duration: 0.75,
						ease: [0.22, 1, 0.36, 1],
						delay: index * 0.06,
					},
				},
			}}
		>
			{children}
		</motion.div>
	);
}

function Inspector({ data }: { data: AppData }) {
	const { dataset, locale } = data;
	const copy = COPY[locale];
	const portfolioHref = getRoutePath(locale, "portfolio");
	const cases = [
		{ id: "portal-156" as const, label: copy.home.inspectorTabs.portal156 },
		{ id: "meilisearch" as const, label: copy.home.inspectorTabs.meilisearch },
	].flatMap((entry) => {
		const found = dataset.portfolioCases.find((item) => item.id === entry.id);
		return found ? [{ ...entry, data: found }] : [];
	});
	const [active, setActive] = useState(cases[0]?.id ?? "");
	const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

	if (cases.length === 0) return null;

	const onKeyDown = (event: React.KeyboardEvent, index: number): void => {
		let next = -1;
		if (event.key === "ArrowRight") next = (index + 1) % cases.length;
		else if (event.key === "ArrowLeft")
			next = (index - 1 + cases.length) % cases.length;
		else if (event.key === "Home") next = 0;
		else if (event.key === "End") next = cases.length - 1;
		if (next === -1) return;
		event.preventDefault();
		const target = cases[next];
		if (!target) return;
		setActive(target.id);
		tabRefs.current[next]?.focus();
	};

	return (
		<section
			className={cn(cardShell, "mb-[clamp(1.5rem,4vh,2.5rem)] overflow-hidden")}
			aria-label={copy.home.inspectorLabel}
		>
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 md:px-5">
				<span className="font-mono text-xs uppercase tracking-meta text-ink-muted">
					{copy.home.inspectorLabel}
				</span>
				<div
					className="flex flex-wrap gap-1"
					role="tablist"
					aria-label={copy.home.inspectorLabel}
				>
					{cases.map((item, index) => (
						<button
							key={item.id}
							ref={(el) => {
								tabRefs.current[index] = el;
							}}
							type="button"
							role="tab"
							id={`tab-${item.id}`}
							aria-controls={`panel-${item.id}`}
							aria-selected={active === item.id}
							tabIndex={active === item.id ? 0 : -1}
							className={cn(
								"inline-flex cursor-pointer items-center gap-2 rounded-sm px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink",
								active === item.id && "bg-elevated text-ink",
							)}
							onClick={() => setActive(item.id)}
							onKeyDown={(event) => onKeyDown(event, index)}
						>
							<SignalDot />
							<span>{item.label}</span>
						</button>
					))}
				</div>
			</div>
			{cases.map((item) => (
				<div
					key={item.id}
					role="tabpanel"
					id={`panel-${item.id}`}
					aria-labelledby={`tab-${item.id}`}
					hidden={active !== item.id}
					className="grid grid-cols-1 gap-6 p-4 md:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-start"
				>
					<div className="flex min-w-0 flex-col gap-3">
						<div className="flex flex-wrap items-center gap-x-4 gap-y-1">
							<span className="text-sm font-medium text-ink">
								{item.data.organization}
							</span>
							<span className={monoMeta}>{item.data.period}</span>
						</div>
						<h2 className="text-xl font-medium tracking-tight text-ink">
							{item.data.title}
						</h2>
						<p className="max-w-[60ch] text-sm leading-body text-ink-secondary">
							{item.data.description}
						</p>
						{item.data.highlights.length > 0 ? (
							<ul className="flex flex-col gap-1 text-sm text-ink-secondary">
								{item.data.highlights.slice(0, 2).map((highlight) => (
									<li key={highlight} className="flex gap-2">
										<span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
										<span>{highlight}</span>
									</li>
								))}
							</ul>
						) : null}
						<div className="mt-1 flex flex-wrap items-center justify-between gap-3">
							<ul
								className="flex flex-wrap gap-1.5"
								aria-label={copy.portfolio.stackLabel}
							>
								{item.data.stack.map((tech) => (
									<StackTag key={tech}>{tech}</StackTag>
								))}
							</ul>
							<a
								className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:underline"
								href={`${portfolioHref}#${item.data.id}`}
							>
								<span>{copy.home.featuredCta}</span>
								<Icon name="arrow-up-right" />
							</a>
						</div>
					</div>
					<div className="min-w-0 overflow-x-auto rounded-lg border border-line bg-diagram p-3">
						<Diagram
							kind={item.id}
							locale={locale}
							idSuffix={`hero-${item.id}`}
						/>
					</div>
				</div>
			))}
		</section>
	);
}

/* -------------------------------- statement ------------------------------- */

function StatementBand({ data }: { data: AppData }) {
	const { dataset, locale } = data;
	const copy = COPY[locale];
	return (
		<section
			className="relative z-1 w-full border-b border-line bg-transparent py-[clamp(3rem,5.5vw,5rem)]"
			data-flow-section="statement"
			aria-labelledby="statement-label"
		>
			<Container>
				<p
					id="statement-label"
					className="mb-4 font-mono text-xs uppercase tracking-meta text-ink-muted"
				>
					{copy.home.statementLabel}
				</p>
				<TaglineReveal
					text={dataset.profile.summary.trim()}
					className="max-w-[36ch] text-[clamp(1.4rem,2.6vw,2.1rem)] font-medium leading-snug tracking-tight text-ink sm:max-w-[52ch]"
				/>
			</Container>
		</section>
	);
}

/* -------------------------------- showcase -------------------------------- */

function ShowcaseBand({ data }: { data: AppData }) {
	const { dataset, locale } = data;
	const copy = COPY[locale];
	const portfolioHref = getRoutePath(locale, "portfolio");
	const items = dataset.portfolioCases.filter(
		(item): item is typeof item & { diagram: "portal-156" | "meilisearch" } =>
			item.diagram === "portal-156" || item.diagram === "meilisearch",
	);

	return (
		<SectionBand aria-labelledby="showcase-title" lazy intrinsicSize={760}>
			<Container>
				<div className="mb-8 flex flex-wrap items-end justify-between gap-4">
					<h2 id="showcase-title" className={sectionTitle}>
						{copy.home.showcaseTitle}
					</h2>
					<a className={btnGhost} href={portfolioHref}>
						<span>{copy.home.showcaseLink}</span>
						<Icon name="arrow-up-right" />
					</a>
				</div>
				<RevealGroup className="grid grid-cols-1 gap-6 lg:grid-cols-2">
					{items.map((item) => (
						<RevealItem key={item.id}>
							<article
								className={cn(
									cardShell,
									"flex h-full flex-col overflow-hidden",
								)}
							>
								<div className="flex flex-col gap-3 p-6">
									<div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-ink-secondary">
										<span>{item.organization}</span>
										<span>{item.period}</span>
									</div>
									<h3 className="text-xl font-medium tracking-tight text-ink">
										{item.title}
									</h3>
									{item.summaryTag ? (
										<p className="text-sm text-ink-secondary">
											{item.summaryTag}
										</p>
									) : null}
									<p className="text-sm leading-body text-ink-secondary">
										{item.description}
									</p>
									{item.highlights.length > 0 ? (
										<ul className="flex flex-col gap-1 text-sm text-ink-secondary">
											{item.highlights.map((highlight) => (
												<li key={highlight} className="flex gap-2">
													<span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
													<span>{highlight}</span>
												</li>
											))}
										</ul>
									) : null}
									<div className="mt-1 flex flex-wrap items-center justify-between gap-3">
										<ul
											className="flex flex-wrap gap-1.5"
											aria-label={copy.portfolio.stackLabel}
										>
											{item.stack.map((tech) => (
												<StackTag key={tech}>{tech}</StackTag>
											))}
										</ul>
										<a
											className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:underline"
											href={`${portfolioHref}#${item.id}`}
										>
											<span>{copy.home.showcaseLink}</span>
											<Icon name="arrow-up-right" />
										</a>
									</div>
								</div>
								<div className="mt-auto border-t border-line bg-diagram p-4">
									<p className={cn(monoMeta, "mb-2")}>
										{copy.portfolio.architectureLabel}
									</p>
									<div className="overflow-x-auto">
										<Diagram
											kind={item.diagram}
											locale={locale}
											idSuffix={`showcase-${item.id}`}
										/>
									</div>
								</div>
							</article>
						</RevealItem>
					))}
				</RevealGroup>
			</Container>
		</SectionBand>
	);
}

/* ------------------------------- capabilities ------------------------------ */

function CapabilitiesBand({ data }: { data: AppData }) {
	const { dataset, locale } = data;
	const copy = COPY[locale];
	const { experience, education, skills } = dataset;
	const cvHref = getRoutePath(locale, "cv");

	const journey = [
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

	return (
		<SectionBand aria-labelledby="journey-title" lazy intrinsicSize={900}>
			<Container>
				<div className="mb-8 flex flex-wrap items-end justify-between gap-4">
					<h2 id="journey-title" className={sectionTitle}>
						{copy.home.journeyTitle}
					</h2>
					<a className={btnGhost} href={cvHref}>
						<span>{copy.home.journeyCta}</span>
						<Icon name="arrow-up-right" />
					</a>
				</div>
				<RevealGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
					{journey.map((item) => (
						<RevealItem key={`${item.title}-${item.period}`}>
							<article className="flex h-full flex-col gap-1.5 rounded-lg border border-line bg-plate p-4">
								<p className={monoMeta}>{item.period}</p>
								<h3 className="text-base font-medium text-ink">{item.title}</h3>
								<p className="text-sm text-ink-secondary">{item.org}</p>
								<p className="mt-auto pt-2 font-mono text-[0.7rem] uppercase tracking-meta text-ink-muted">
									{item.kind}
								</p>
							</article>
						</RevealItem>
					))}
				</RevealGroup>

				<div className="mt-12 mb-6">
					<h2 id="skills-title" className={sectionTitle}>
						{copy.home.stackTitle}
					</h2>
				</div>
				<RevealGroup className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
					{skills.hardSkills.categories.map((category) => (
						<RevealItem key={category.name}>
							<div className="flex h-full flex-col gap-3 rounded-lg border border-line bg-plate p-4">
								<h3 className="font-mono text-xs uppercase tracking-meta text-ink-muted">
									{category.name}
								</h3>
								<ul className="flex flex-col gap-2">
									{category.items.map((entry) => (
										<li
											key={entry.name}
											className="flex items-baseline justify-between gap-3 border-b border-line pb-1.5 text-sm last:border-0 last:pb-0"
										>
											<span className="text-ink">{entry.name}</span>
											<span className="font-mono text-xs text-ink-muted">
												{entry.experience}
											</span>
										</li>
									))}
								</ul>
							</div>
						</RevealItem>
					))}
				</RevealGroup>
			</Container>
		</SectionBand>
	);
}

/* --------------------------------- closing -------------------------------- */

function ClosingBand({
	data,
	posts,
	locale,
}: {
	data: AppData;
	posts: AppData["posts"];
	locale: Locale;
}) {
	const { dataset } = data;
	const copy = COPY[locale];
	const { profile } = dataset;
	const blogHref = getRoutePath(locale, "blog");
	const rssHref = getRssPath(locale);
	const phoneHref = `tel:${profile.contact.phone.replace(/\s+/g, "")}`;

	return (
		<SectionBand aria-labelledby="writing-title" lazy intrinsicSize={720}>
			<Container>
				<div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
					<Reveal className="flex min-w-0 flex-col gap-6">
						<h2 id="writing-title" className={sectionTitle}>
							{copy.home.writingTitle}
						</h2>
						{posts.length === 0 ? (
							<div className="flex flex-col items-start gap-4 rounded-xl border border-line bg-plate p-6">
								<span className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-elevated text-ink-secondary">
									<Icon name="book" />
								</span>
								<p className="text-sm text-ink-secondary">
									{copy.home.writingEmpty}
								</p>
								<div className="flex flex-wrap gap-2">
									<a className={btnGhost} href={blogHref}>
										{copy.home.writingCta} <Icon name="arrow-up-right" />
									</a>
									<a className={btnGhost} href={rssHref}>
										<Icon name="rss" /> <span>{copy.blog.rssLabel}</span>
									</a>
								</div>
							</div>
						) : (
							<>
								<ul className="flex flex-col">
									{posts.slice(0, 3).map((post) => (
										<li
											key={post.slug}
											className="border-b border-line py-5 first:pt-0"
										>
											<div className="flex flex-wrap items-center gap-x-3 font-mono text-xs text-ink-muted">
												<time dateTime={post.frontmatter.date}>
													{formatIsoDate(post.frontmatter.date, locale)}
												</time>
												<span>
													{post.readingMinutes} {copy.blog.readingTimeSuffix}
												</span>
											</div>
											<h3 className="mt-1.5 text-lg font-medium text-ink">
												<a
													className="hover:underline"
													href={getBlogPostPath(locale, post.slug)}
												>
													{post.frontmatter.title}
												</a>
											</h3>
											<p className="mt-1 text-sm text-ink-secondary">
												{post.frontmatter.description}
											</p>
										</li>
									))}
								</ul>
								<div className="flex flex-wrap gap-2">
									<a className={btnGhost} href={blogHref}>
										{copy.home.writingCta} <Icon name="arrow-up-right" />
									</a>
									<a className={btnGhost} href={rssHref}>
										<Icon name="rss" /> <span>{copy.blog.rssLabel}</span>
									</a>
								</div>
							</>
						)}
					</Reveal>

					<Reveal className="flex min-w-0 flex-col gap-6" delay={0.05}>
						<div className="flex flex-col gap-2">
							<h2 className={sectionTitle}>{copy.home.contactTitle}</h2>
							<p className="text-base leading-body text-ink-secondary">
								{copy.home.contactDescription}
							</p>
						</div>
						<div className="flex items-center gap-3">
							<Avatar size={44} alt={profile.name} />
							<div className="flex min-w-0 flex-col gap-0.5">
								<p className="text-sm font-medium text-ink">{profile.name}</p>
								<p className="font-mono text-xs text-ink-muted">
									{profile.title}
								</p>
							</div>
						</div>
						<ul className="flex flex-col divide-y divide-line rounded-xl border border-line bg-plate">
							<li className="flex flex-wrap items-center justify-between gap-3 p-4">
								<span className="inline-flex items-center gap-2 text-sm text-ink-secondary">
									<Icon name="email" />
									{copy.home.contactEmailLabel}
								</span>
								<div className="flex flex-wrap items-center gap-3">
									<a
										className="text-sm text-ink hover:underline"
										href={`mailto:${profile.contact.email}`}
									>
										{profile.contact.email}
									</a>
									<CopyEmailButton
										email={profile.contact.email}
										defaultLabel={copy.home.contactCopyLabel}
										copiedLabel={copy.home.contactCopiedLabel}
									/>
								</div>
							</li>
							<li className="flex flex-wrap items-center justify-between gap-3 p-4">
								<span className="inline-flex items-center gap-2 text-sm text-ink-secondary">
									<Icon name="phone" />
									{copy.cv.phoneLabel}
								</span>
								<a
									className="text-sm text-ink hover:underline"
									href={phoneHref}
								>
									{profile.contact.phone}
								</a>
							</li>
							<li className="flex flex-wrap items-center justify-between gap-3 p-4">
								<span className="inline-flex items-center gap-2 text-sm text-ink-secondary">
									<Icon name="linkedin" />
									{copy.cv.linkedinLabel}
								</span>
								<a
									className="inline-flex items-center gap-1 text-sm text-ink hover:underline"
									href={profile.contact.linkedin}
									target="_blank"
									rel="noopener noreferrer"
								>
									linkedin.com/in/joaovitordejesusoliveira{" "}
									<Icon name="arrow-up-right" />
								</a>
							</li>
							<li className="flex flex-wrap items-center justify-between gap-3 p-4">
								<span className="inline-flex items-center gap-2 text-sm text-ink-secondary">
									<Icon name="github" />
									{copy.cv.githubLabel}
								</span>
								<a
									className="inline-flex items-center gap-1 text-sm text-ink hover:underline"
									href={profile.contact.github}
									target="_blank"
									rel="noopener noreferrer"
								>
									github.com/joaovjo <Icon name="arrow-up-right" />
								</a>
							</li>
						</ul>
					</Reveal>
				</div>
			</Container>
		</SectionBand>
	);
}

function CopyEmailButton({
	email,
	defaultLabel,
	copiedLabel,
}: {
	email: string;
	defaultLabel: string;
	copiedLabel: string;
}) {
	const [copied, setCopied] = useState(false);
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(
		() => () => {
			if (timerRef.current) clearTimeout(timerRef.current);
		},
		[],
	);

	const copy = async (): Promise<void> => {
		try {
			await navigator.clipboard.writeText(email);
			setCopied(true);
			announce(`E-mail ${email} copiado para a área de transferência.`);
			if (timerRef.current) clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => setCopied(false), 2000);
		} catch {
			announce("Não foi possível copiar o e-mail.");
		}
	};

	return (
		<MagneticButton
			className={cn(
				btnGhost,
				"gap-1.5 border border-transparent text-xs",
				copied && "text-accent",
			)}
			onClick={() => void copy()}
			aria-label={`Copiar e-mail ${email}`}
		>
			<span
				className="relative inline-flex h-[1.125rem] w-[1.125rem] shrink-0 items-center justify-center"
				aria-hidden="true"
			>
				<Icon
					name="copy"
					className={cn(
						"transition-all duration-200",
						copied && "scale-[0.3] opacity-0",
					)}
				/>
				<Icon
					name="check"
					className={cn(
						"absolute text-accent transition-all duration-200",
						copied ? "scale-100 opacity-100" : "scale-[0.3] opacity-0",
					)}
				/>
			</span>
			<span>{copied ? copiedLabel : defaultLabel}</span>
		</MagneticButton>
	);
}
