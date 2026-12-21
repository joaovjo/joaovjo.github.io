import type { HeroWebGLController } from "./hero-webgl.ts";
import { initInteractions } from "./interactions.ts";
import { initMotionEngine } from "./motion-engine.ts";
import { initScrollProgress } from "./scroll-progress.ts";
import { initTheme } from "./theme.ts";

let booted = false;

function boot(): void {
	if (booted) return;
	booted = true;

	let heroController: HeroWebGLController | null = null;
	let pendingScrollY = window.scrollY || 0;
	let pendingDocHeight = Math.max(
		document.documentElement.scrollHeight,
		window.innerHeight,
		1,
	);

	initTheme();
	initInteractions();
	initScrollProgress();
	initMotionEngine({
		onScrollMetrics(scrollY, docHeight) {
			pendingScrollY = scrollY;
			pendingDocHeight = docHeight;
			heroController?.setScrollMetrics(scrollY, docHeight);
		},
	});

	const ambientContainer =
		document.querySelector<HTMLElement>("[data-hero-webgl]");
	const prefersReducedMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	).matches;

	if (ambientContainer && !prefersReducedMotion) {
		import("./hero-webgl.ts")
			.then(({ initHeroWebGL }) => {
				heroController = initHeroWebGL(ambientContainer);
				heroController?.setScrollMetrics(pendingScrollY, pendingDocHeight);
			})
			.catch(() => {
				// Graceful fallback: static SVG backdrop remains visible.
			});

		window.addEventListener(
			"pagehide",
			() => {
				heroController?.dispose();
				heroController = null;
			},
			{ once: true },
		);
	}
}

if (document.readyState === "loading") {
	document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
	boot();
}
