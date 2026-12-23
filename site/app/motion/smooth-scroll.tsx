import Lenis from "lenis";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useEffect } from "react";

/**
 * Smooth scrolling with Lenis, driven by an rAF loop that stops as soon as
 * scrolling settles, so an idle page costs no frames.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
	const reduce = useReducedMotion();

	useEffect(() => {
		if (reduce) return;
		const lenis = new Lenis({
			lerp: 0.085,
			smoothWheel: true,
			wheelMultiplier: 0.95,
			anchors: true,
			autoRaf: false,
		});

		let rafId = 0;
		const loop = (time: number): void => {
			lenis.raf(time);
			rafId = lenis.isScrolling ? requestAnimationFrame(loop) : 0;
		};
		const start = (): void => {
			if (rafId === 0) rafId = requestAnimationFrame(loop);
		};

		lenis.on("scroll", start);
		window.addEventListener("wheel", start, { passive: true });
		window.addEventListener("touchstart", start, { passive: true });
		start();

		return () => {
			if (rafId !== 0) cancelAnimationFrame(rafId);
			window.removeEventListener("wheel", start);
			window.removeEventListener("touchstart", start);
			lenis.destroy();
		};
	}, [reduce]);

	return <>{children}</>;
}
