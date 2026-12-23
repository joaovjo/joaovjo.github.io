import { COPY, getBlogPostPath, getRssPath } from "../../core/copy.ts";
import { formatIsoDate } from "../../core/html.ts";
import { Avatar } from "../components/avatar.tsx";
import { Icon } from "../components/icons.tsx";
import {
	btnGhost,
	btnPrimary,
	btnSecondary,
	Container,
	SectionBand,
	StackTag,
} from "../components/ui.tsx";
import type { AppData } from "../data.ts";
import { MagneticLink } from "../motion/magnetic.tsx";
import { Reveal } from "../motion/reveal.tsx";

export function BlogIndexPage({ data }: { data: AppData }) {
	const { dataset, posts, locale } = data;
	const copy = COPY[locale];
	const rssHref = getRssPath(locale);

	return (
		<main id="main-content" className="relative z-1 w-full flex-1 pt-[108px]">
			<SectionBand aria-labelledby="blog-title" lazy intrinsicSize={600}>
				<Container>
					<div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
						<aside className="flex flex-col gap-6">
							<div className="flex flex-col gap-3">
								<h1
									id="blog-title"
									className="text-page font-medium leading-tight tracking-tight text-ink"
								>
									{copy.blog.title}
								</h1>
								<p className="max-w-[65ch] text-base leading-body text-ink-secondary">
									{copy.blog.subtitle}
								</p>
							</div>
							<div className="flex items-center gap-3">
								<Avatar size={44} alt={dataset.profile.name} />
								<div className="flex min-w-0 flex-col gap-0.5">
									<p className="text-sm font-medium text-ink">
										{dataset.profile.name}
									</p>
									<p className="font-mono text-xs text-ink-muted">
										{dataset.profile.title}
									</p>
								</div>
							</div>
							<div className="flex flex-wrap gap-2">
								<a className={btnGhost} href={rssHref}>
									<Icon name="rss" />
									<span>{copy.blog.rssLabel}</span>
								</a>
							</div>
						</aside>

						<div className="min-w-0">
							{posts.length === 0 ? (
								<Reveal className="flex flex-col items-start gap-4 rounded-xl border border-line bg-plate p-8 shadow-plate">
									<span className="flex h-12 w-12 items-center justify-center rounded-lg border border-line bg-elevated text-ink-secondary">
										<Icon name="book" />
									</span>
									<h2 className="text-xl font-medium text-ink">
										{copy.blog.emptyTitle}
									</h2>
									<p className="max-w-[60ch] text-sm leading-body text-ink-secondary">
										{copy.blog.emptyDescription}
									</p>
									<div className="flex flex-wrap gap-2">
										<MagneticLink href="/portfolio/" className={btnPrimary}>
											<span>{copy.blog.emptyAction}</span>
											<Icon name="arrow-up-right" />
										</MagneticLink>
										<a className={btnSecondary} href={rssHref}>
											<Icon name="rss" />
											<span>{copy.blog.rssLabel}</span>
										</a>
									</div>
								</Reveal>
							) : (
								<ul className="flex flex-col">
									{posts.map((post) => (
										<li
											key={post.slug}
											className="border-b border-line py-8 first:pt-0"
										>
											<div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-muted">
												<time dateTime={post.frontmatter.date}>
													{formatIsoDate(post.frontmatter.date, locale)}
												</time>
												<span aria-hidden="true">·</span>
												<span>
													{post.readingMinutes} {copy.blog.readingTimeSuffix}
												</span>
											</div>
											<h2 className="mt-2 text-xl font-medium tracking-tight text-ink">
												<a
													className="hover:underline"
													href={getBlogPostPath(locale, post.slug)}
												>
													{post.frontmatter.title}
												</a>
											</h2>
											<p className="mt-1 max-w-[65ch] text-sm leading-body text-ink-secondary">
												{post.frontmatter.description}
											</p>
											{post.frontmatter.tags.length > 0 ? (
												<ul className="mt-3 flex flex-wrap gap-1.5">
													{post.frontmatter.tags.map((tag) => (
														<StackTag key={tag}>{tag}</StackTag>
													))}
												</ul>
											) : null}
										</li>
									))}
								</ul>
							)}
						</div>
					</div>
				</Container>
			</SectionBand>
		</main>
	);
}
