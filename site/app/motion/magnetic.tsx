import {
	motion,
	useMotionValue,
	useReducedMotion,
	useSpring,
} from "motion/react";
import type { PointerEvent, ReactNode } from "react";

const SPRING = { stiffness: 320, damping: 28, mass: 0.6 };

function useMagnet(strength: number) {
	const reduce = useReducedMotion();
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const sx = useSpring(x, SPRING);
	const sy = useSpring(y, SPRING);

	const onPointerMove = (event: PointerEvent<HTMLElement>): void => {
		if (reduce || event.pointerType === "touch") return;
		const rect = event.currentTarget.getBoundingClientRect();
		x.set((event.clientX - rect.left - rect.width / 2) * strength);
		y.set((event.clientY - rect.top - rect.height / 2) * strength);
	};

	const reset = (): void => {
		x.set(0);
		y.set(0);
	};

	return {
		style: { x: sx, y: sy },
		onPointerMove,
		onPointerLeave: reset,
		onBlur: reset,
	};
}

export function MagneticLink({
	href,
	className,
	children,
	strength = 0.16,
	...rest
}: {
	href: string;
	className?: string;
	children: ReactNode;
	strength?: number;
	"aria-label"?: string;
	lang?: string;
	hrefLang?: string;
	target?: string;
	rel?: string;
}) {
	const magnet = useMagnet(strength);
	return (
		<motion.a href={href} className={className} {...magnet} {...rest}>
			{children}
		</motion.a>
	);
}

export function MagneticButton({
	className,
	children,
	onClick,
	strength = 0.16,
	...rest
}: {
	className?: string;
	children: ReactNode;
	onClick?: () => void;
	strength?: number;
	type?: "button" | "submit";
	"aria-label"?: string;
}) {
	const magnet = useMagnet(strength);
	return (
		<motion.button
			type="button"
			className={className}
			onClick={onClick}
			{...magnet}
			{...rest}
		>
			{children}
		</motion.button>
	);
}
