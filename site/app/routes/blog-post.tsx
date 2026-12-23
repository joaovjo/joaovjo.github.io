import { COPY, getRoutePath } from "../../core/copy.ts";
import { formatIsoDate } from "../../core/html.ts";
import { StackTag } from "../components/ui.tsx";
import type { AppData } from "../data.ts";

/** Inline prose styling for markdown output (no global CSS file). */
const prose =
	"max-w-[72ch] text-base leading-prose text-ink-secondary " +
	"[&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-medium [&_h2]:tracking-tight [&_h2]:text-ink " +
	"[&_h3]:mt-8 [&_h3]:mb-2 [&_h3]:text-xl [&_h3]:font-medium [&_h3]:text-ink " +
	"[&_p]:mb-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-1.5 " +
	"[&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2 " +
	"[&_strong]:text-ink [&_em]:italic " +
	"[&_code]:rounded-xs [&_code]:border [&_code]:border-line [&_code]:bg-elevated [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_code]:text-ink " +
	"[&_pre]:mb-4 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-line [&_pre]:bg-elevated [&_pre]:p-4 [&_pre_code]:border-0 [&_pre_code]:bg-transparent [&_pre_code]:p-0 " +
	"[&_blockquote]:mb-4 [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_blockquote]:text-ink-muted " +
	"[&_hr]:my-8 [&_hr]:border-line " +
	"[&_table]:mb-4 [&_table]:w-full [&_table]:text-sm [&_th]:border-b [&_th]:border-line [&_th]:px-2 [&_th]:py-2 [&_th]:text-left [&_th]:text-ink [&_td]:border-b [&_td]:border-line [&_td]:px-2 [&_td]:py-2 " +
	"[&_img]:my-6 [&_img]:rounded-lg [&_img]:border [&_img]:border-line";

export function BlogPostPage({ data }: { data: AppData }) {
	const { post, locale } = data;
	const copy = COPY[locale];
	if (!post) return null;
	const blogHref = getRoutePath(locale, "blog");

	return (
		<main id="main-content" className="relative z-1 w-full flex-1 pt-[108px]">
			<div className="mx-auto w-full max-w-(--container-max) px-(--container-pad)">
				<article className="border-b border-line py-[clamp(3rem,5.5vw,5rem)]">
					<header className="mb-10 flex max-w-[72ch] flex-col gap-4">
						<a
							className="font-mono text-xs text-ink-muted hover:text-ink"
							href={blogHref}
						>
							← {copy.blog.backToBlog}
						</a>
						<h1 className="text-page font-medium leading-tight tracking-tight text-ink">
							{post.frontmatter.title}
						</h1>
						<p className="text-lg leading-body text-ink-secondary">
							{post.frontmatter.description}
						</p>
						<div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-muted">
							<span>
								{copy.blog.publishedLabel}{" "}
								<time dateTime={post.frontmatter.date}>
									{formatIsoDate(post.frontmatter.date, locale)}
								</time>
							</span>
							{post.frontmatter.updated ? (
								<>
									<span aria-hidden="true">·</span>
									<span>
										{copy.blog.updatedLabel}{" "}
										<time dateTime={post.frontmatter.updated}>
											{formatIsoDate(post.frontmatter.updated, locale)}
										</time>
									</span>
								</>
							) : null}
							<span aria-hidden="true">·</span>
							<span>
								{post.readingMinutes} {copy.blog.readingTimeSuffix}
							</span>
						</div>
						{post.frontmatter.tags.length > 0 ? (
							<ul
								className="flex flex-wrap gap-1.5"
								aria-label={copy.blog.tagsLabel}
							>
								{post.frontmatter.tags.map((tag) => (
									<StackTag key={tag}>{tag}</StackTag>
								))}
							</ul>
						) : null}
					</header>

					<div className="grid grid-cols-1 gap-12 lg:grid-cols-[220px_minmax(0,1fr)]">
						{post.headings.length > 0 ? (
							<aside
								className="hidden lg:block"
								aria-label={copy.a11y.tableOfContents}
							>
								<nav className="sticky top-24 flex flex-col gap-3 border-l border-line pl-4">
									<p className="font-mono text-xs font-medium text-ink">
										{copy.blog.tocTitle}
									</p>
									<ol className="flex flex-col gap-2 text-sm">
										{post.headings.map((heading) => (
											<li
												key={heading.id}
												className={
													heading.depth === 3
														? "pl-4 text-ink-muted"
														: "text-ink-secondary"
												}
											>
												<a className="hover:text-ink" href={`#${heading.id}`}>
													{heading.text}
												</a>
											</li>
										))}
									</ol>
								</nav>
							</aside>
						) : null}
						<div
							className={prose}
							// biome-ignore lint/security/noDangerouslySetInnerHtml: trusted markdown rendered at build time
							dangerouslySetInnerHTML={{ __html: post.html }}
						/>
					</div>
				</article>
			</div>
		</main>
	);
}
