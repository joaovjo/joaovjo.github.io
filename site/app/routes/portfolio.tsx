import { useState } from "react";
import { COPY } from "../../core/copy.ts";
import { Diagram } from "../components/diagram.tsx";
import { PageIntro } from "../components/shared.tsx";
import { Container, SectionBand, StackTag } from "../components/ui.tsx";
import type { AppData } from "../data.ts";
import { announce } from "../theme.tsx";
import { cn } from "../utils/cn.ts";

export function PortfolioPage({ data }: { data: AppData }) {
	const { dataset, locale } = data;
	const copy = COPY[locale];
	const cases = dataset.portfolioCases;
	const [active, setActive] = useState<string>("all");

	const visible =
		active === "all"
			? cases
			: cases.filter((item) => item.categories.includes(active as never));

	const total = cases.length;
	const countText = `${copy.portfolio.showingPrefix} ${visible.length} ${
		visible.length === 1
			? copy.portfolio.showingSingular
			: copy.portfolio.showingPlural
	}`;

	const select = (value: string): void => {
		setActive(value);
		const count =
			value === "all"
				? total
				: cases.filter((item) => item.categories.includes(value as never))
						.length;
		announce(
			`${copy.portfolio.showingPrefix} ${count} ${
				count === 1
					? copy.portfolio.showingSingular
					: copy.portfolio.showingPlural
			}`,
		);
	};

	return (
		<main id="main-content" className="relative z-1 w-full flex-1 pt-[108px]">
			<PageIntro
				title={copy.portfolio.title}
				lead={copy.portfolio.subtitle}
				labelledBy="portfolio-title"
			>
				<div className="mt-8 flex flex-wrap items-center justify-between gap-4">
					<fieldset
						className="inline-flex flex-wrap items-center gap-1 rounded-md border border-line bg-surface p-1"
						aria-label={copy.portfolio.filterLabel}
					>
						<legend className="sr-only">{copy.portfolio.filterLabel}</legend>
						{(["all", "government", "backend", "independent"] as const).map(
							(category) => (
								<button
									key={category}
									type="button"
									className={cn(
										"cursor-pointer rounded-sm px-3 py-1.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink",
										active === category &&
											"bg-elevated text-ink shadow-[inset_0_-1.5px_0_var(--color-accent)]",
									)}
									aria-pressed={active === category}
									onClick={() => select(category)}
								>
									{copy.portfolio.categories[category]}
								</button>
							),
						)}
					</fieldset>
					<p className="font-mono text-xs text-ink-muted" aria-live="polite">
						{countText}
					</p>
				</div>
			</PageIntro>

			<SectionBand aria-label={copy.portfolio.title} lazy intrinsicSize={1200}>
				<Container>
					<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
						{visible.map((item) => (
							<article
								key={item.id}
								id={item.id}
								className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-plate shadow-plate backdrop-blur-md"
							>
								<div className="flex flex-col gap-3 p-6">
									<div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-ink-secondary">
										<span>{item.organization}</span>
										<span>{item.period}</span>
									</div>
									<h2 className="text-xl font-medium tracking-tight text-ink">
										{item.title}
									</h2>
									{item.summaryTag ? (
										<p className="text-sm text-ink-secondary">
											{item.summaryTag}
										</p>
									) : null}
									<p className="text-sm leading-body text-ink-secondary">
										{item.description}
									</p>
									{item.highlights.length > 0 ? (
										<div>
											<p className="mb-1.5 font-mono text-xs text-ink-muted">
												{copy.portfolio.highlightsLabel}
											</p>
											<ul className="flex flex-col gap-1 text-sm text-ink-secondary">
												{item.highlights.map((highlight) => (
													<li key={highlight} className="flex gap-2">
														<span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
														<span>{highlight}</span>
													</li>
												))}
											</ul>
										</div>
									) : null}
									<div className="mt-1">
										<p className="mb-1.5 font-mono text-xs text-ink-muted">
											{copy.portfolio.stackLabel}
										</p>
										<ul className="flex flex-wrap gap-1.5">
											{item.stack.map((tech) => (
												<StackTag key={tech}>{tech}</StackTag>
											))}
										</ul>
									</div>
								</div>
								{item.diagram ? (
									<div className="border-t border-line bg-diagram p-4">
										<p className="mb-2 font-mono text-xs text-ink-muted">
											{copy.portfolio.architectureLabel}
										</p>
										<Diagram
											kind={item.diagram}
											locale={locale}
											idSuffix={item.id}
											className="overflow-x-auto"
										/>
									</div>
								) : (
									<div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-line bg-elevated/40 px-6 py-4">
										<dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
											<div>
												<dt className="font-mono text-xs text-ink-muted">
													{copy.portfolio.organizationLabel}
												</dt>
												<dd className="text-ink">{item.organization}</dd>
											</div>
											<div>
												<dt className="font-mono text-xs text-ink-muted">
													{copy.portfolio.periodLabel}
												</dt>
												<dd className="text-ink">{item.period}</dd>
											</div>
										</dl>
										{item.summaryTag ? (
											<p className="text-sm text-ink-secondary">
												{item.summaryTag}
											</p>
										) : null}
									</div>
								)}
							</article>
						))}
					</div>
				</Container>
			</SectionBand>
		</main>
	);
}
