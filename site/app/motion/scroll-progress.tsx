import {
	motion,
	useMotionValueEvent,
	useReducedMotion,
	useScroll,
	useSpring,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

/** Thin reading-progress bar pinned to the top of the viewport. */
export function ScrollProgressBar({ className }: { className?: string }) {
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll();
	const smooth = useSpring(scrollYProgress, {
		stiffness: 130,
		damping: 30,
		restDelta: 0.001,
	});

	return (
		<div className={className} aria-hidden="true">
			<motion.div
				className="h-full w-full origin-left bg-accent"
				style={reduce ? { scaleX: scrollYProgress } : { scaleX: smooth }}
			/>
		</div>
	);
}

/**
 * Word-by-word scrubbed reveal of a paragraph. The full text stays available
 * to assistive tech through a visually hidden copy; the animated words are
 * aria-hidden.
 */
export function TaglineReveal({
	text,
	className,
}: {
	text: string;
	className?: string;
}) {
	const ref = useRef<HTMLParagraphElement>(null);
	const reduce = useReducedMotion();
	const [armed, setArmed] = useState(false);
	useEffect(() => setArmed(true), []);

	const words = text.trim().split(/\s+/).filter(Boolean);
	const seen = new Map<string, number>();
	const wordItems = words.map((word) => {
		const occurrence = (seen.get(word) ?? 0) + 1;
		seen.set(word, occurrence);
		return { word, key: `${word}-${occurrence}` };
	});
	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ["start 0.85", "end 0.45"],
	});

	if (!armed || reduce) {
		return (
			<p ref={ref} className={className}>
				{text}
			</p>
		);
	}

	return (
		<p ref={ref} className={className}>
			<span className="sr-only">{text}</span>
			<span aria-hidden="true">
				{wordItems.map((item, index) => (
					<TaglineWord
						key={item.key}
						word={item.word}
						index={index}
						total={words.length}
						progress={scrollYProgress}
					/>
				))}
			</span>
		</p>
	);
}

function TaglineWord({
	word,
	index,
	total,
	progress,
}: {
	word: string;
	index: number;
	total: number;
	progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
	const start = total > 1 ? (index / total) * 0.8 : 0;
	const end = Math.min(start + 0.2, 1);
	const ref = useRef<HTMLSpanElement>(null);

	// Dim with color-mix between two theme tokens (both pass WCAG contrast)
	// instead of opacity, which would drop the ratio below 4.5:1.
	const apply = (value: number): void => {
		const span = ref.current;
		if (!span) return;
		const ratio = end > start ? (value - start) / (end - start) : 1;
		const percent = Math.max(0, Math.min(1, ratio)) * 100;
		span.style.setProperty("--reveal", percent.toFixed(1));
	};

	useEffect(() => {
		const span = ref.current;
		if (!span) return;
		const ratio = end > start ? (progress.get() - start) / (end - start) : 1;
		span.style.setProperty(
			"--reveal",
			(Math.max(0, Math.min(1, ratio)) * 100).toFixed(1),
		);
	}, [progress, start, end]);
	useMotionValueEvent(progress, "change", apply);

	return (
		<>
			<span
				ref={ref}
				className="[color:color-mix(in_oklab,var(--c-text-muted),var(--c-text)_calc(var(--reveal,0)*1%))]"
			>
				{word}
			</span>
			{index < total - 1 ? " " : null}
		</>
	);
}
