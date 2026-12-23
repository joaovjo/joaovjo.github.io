import { motion, useInView, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
	children: ReactNode;
	className?: string;
	delay?: number;
	y?: number;
	once?: boolean;
}

/**
 * Scroll reveal that never hides content without JS: the server output is
 * visible, and the animation is armed only after hydration.
 */
export function Reveal({
	children,
	className,
	delay = 0,
	y = 26,
	once = true,
}: RevealProps) {
	const reduce = useReducedMotion();
	const [armed, setArmed] = useState(false);
	useEffect(() => setArmed(true), []);

	if (!armed || reduce) {
		return <div className={className}>{children}</div>;
	}

	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once, amount: 0.2 }}
			transition={{ duration: 0.75, ease: EASE, delay }}
		>
			{children}
		</motion.div>
	);
}

/** Staggered group: each direct child (or marked item) reveals in sequence. */
export function RevealGroup({
	children,
	className,
	stagger = 0.07,
}: {
	children: ReactNode;
	className?: string;
	stagger?: number;
}) {
	const ref = useRef<HTMLDivElement>(null);
	const inView = useInView(ref, { once: true, amount: 0.15 });
	const reduce = useReducedMotion();
	const [armed, setArmed] = useState(false);
	useEffect(() => setArmed(true), []);

	const animate = armed && !reduce;

	return (
		<motion.div
			ref={ref}
			className={className}
			initial={false}
			animate={animate && inView ? "shown" : "hidden"}
			variants={{
				hidden: {},
				shown: { transition: { staggerChildren: stagger } },
			}}
		>
			{children}
		</motion.div>
	);
}

export function RevealItem({
	children,
	className,
	y = 26,
}: {
	children: ReactNode;
	className?: string;
	y?: number;
}) {
	const reduce = useReducedMotion();
	const [armed, setArmed] = useState(false);
	useEffect(() => setArmed(true), []);

	if (!armed || reduce) {
		return <div className={className}>{children}</div>;
	}

	return (
		<motion.div
			className={className}
			variants={{
				hidden: { opacity: 0, y },
				shown: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
			}}
		>
			{children}
		</motion.div>
	);
}
