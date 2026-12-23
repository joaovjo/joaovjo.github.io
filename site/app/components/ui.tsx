import type { ReactNode } from "react";
import { cn } from "../utils/cn.ts";

/** Ultrawide page container, matching the original layout token. */
export function Container({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<div
			className={cn(
				"mx-auto w-full max-w-(--container-max) px-(--container-pad)",
				className,
			)}
		>
			{children}
		</div>
	);
}

/** Full-width band separated by a hairline. */
export function SectionBand({
	children,
	className,
	id,
	lazy = false,
	intrinsicSize = 700,
	"aria-labelledby": labelledBy,
	"aria-label": label,
}: {
	children: ReactNode;
	className?: string;
	id?: string;
	/** Skips layout/style/paint of the band until it approaches the viewport. */
	lazy?: boolean;
	/** Estimated height used while a lazy band is skipped. */
	intrinsicSize?: number;
	"aria-labelledby"?: string;
	"aria-label"?: string;
}) {
	return (
		<section
			id={id}
			aria-labelledby={labelledBy}
			aria-label={label}
			style={
				lazy ? { containIntrinsicSize: `auto ${intrinsicSize}px` } : undefined
			}
			className={cn(
				"w-full border-b border-line py-[clamp(3rem,5.5vw,5rem)] last:border-b-0",
				lazy && "[content-visibility:auto]",
				className,
			)}
		>
			{children}
		</section>
	);
}

export const btnBase =
	"inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2 rounded-md border border-transparent text-sm font-medium leading-tight whitespace-nowrap cursor-pointer transition-colors duration-150 ease-standard";
export const btnPrimary = cn(
	btnBase,
	"bg-cta text-cta-ink border-cta hover:bg-cta-hover hover:border-cta-hover",
);
export const btnSecondary = cn(
	btnBase,
	"bg-elevated text-ink border-line-strong shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:bg-control",
);
export const btnGhost = cn(
	btnBase,
	"min-h-9 px-3 bg-transparent text-ink-secondary border-transparent hover:bg-elevated hover:text-ink",
);
export const iconBtn =
	"inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary transition-colors duration-150 ease-standard hover:bg-elevated hover:text-ink hover:border-line-strong";

export const sectionTitle =
	"font-sans text-2xl font-medium tracking-tight text-ink md:text-3xl";
export const pageTitle =
	"font-sans text-page font-medium leading-tight tracking-tight text-ink";
export const sectionLead =
	"max-w-[65ch] text-base leading-body text-ink-secondary";

export function StackTag({ children }: { children: ReactNode }) {
	return (
		<li className="inline-flex items-center rounded-sm border border-line bg-elevated px-2 py-0.5 font-mono text-xs text-ink-secondary">
			{children}
		</li>
	);
}

export function SignalDot({ className }: { className?: string }) {
	return (
		<span
			aria-hidden="true"
			className={cn(
				"inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent",
				className,
			)}
		/>
	);
}
