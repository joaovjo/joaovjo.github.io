import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export interface MotionEngineOptions {
	onScrollMetrics?: (scrollY: number, docHeight: number) => void;
}

let initialized = false;

function revealImmediatelyForReducedMotion(): void {
	const selectors = [
		"[data-hero-stagger]",
		"[data-tagline-reveal]",
		"[data-reveal]",
		"[data-reveal-item]",
		"[data-clip-reveal]",
	];

	for (const selector of selectors) {
		const elements = document.querySelectorAll<HTMLElement>(selector);
		for (const el of elements) {
			el.style.opacity = "1";
			el.style.visibility = "visible";
			el.style.transform = "none";
			el.style.clipPath = "none";
		}
	}
}

function splitTaglineWords(element: HTMLElement): HTMLElement[] {
	if (element.dataset.taglineReady === "true") {
		return Array.from(element.querySelectorAll<HTMLElement>(".tagline-word"));
	}

	const text = (element.textContent ?? "").trim();
	if (!text) return [];

	if (!element.hasAttribute("aria-label")) {
		element.setAttribute("aria-label", text);
	}

	const fragment = document.createDocumentFragment();
	const parts = text.split(/(\s+)/);
	const words: HTMLElement[] = [];

	for (const part of parts) {
		if (!part) continue;
		if (!part.trim()) {
			fragment.appendChild(document.createTextNode(part));
			continue;
		}
		const span = document.createElement("span");
		span.className = "tagline-word";
		span.setAttribute("aria-hidden", "true");
		span.textContent = part;
		fragment.appendChild(span);
		words.push(span);
	}

	element.textContent = "";
	element.appendChild(fragment);
	element.dataset.taglineReady = "true";
	return words;
}

function initMagneticButtons(cleanups: Array<() => void>): void {
	if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

	const buttons = document.querySelectorAll<HTMLElement>("[data-magnetic]");
	for (const element of buttons) {
		const parsed = Number(element.dataset.magnetic);
		const strength = Number.isFinite(parsed) && parsed > 0 ? parsed : 0.16;

		const xTo = gsap.quickTo(element, "x", {
			duration: 0.4,
			ease: "power3.out",
		});
		const yTo = gsap.quickTo(element, "y", {
			duration: 0.4,
			ease: "power3.out",
		});

		const onPointerMove = (event: PointerEvent): void => {
			if (event.pointerType === "touch") return;
			const rect = element.getBoundingClientRect();
			const dx = (event.clientX - rect.left - rect.width / 2) * strength;
			const dy = (event.clientY - rect.top - rect.height / 2) * strength;
			xTo(dx);
			yTo(dy);
		};

		const reset = (): void => {
			xTo(0);
			yTo(0);
		};

		element.addEventListener("pointermove", onPointerMove, { passive: true });
		element.addEventListener("pointerleave", reset);
		element.addEventListener("blur", reset);

		cleanups.push(() => {
			element.removeEventListener("pointermove", onPointerMove);
			element.removeEventListener("pointerleave", reset);
			element.removeEventListener("blur", reset);
		});
	}
}

export function initMotionEngine(options?: MotionEngineOptions): void {
	if (initialized) return;
	initialized = true;

	const prefersReducedMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	).matches;
	if (prefersReducedMotion) {
		revealImmediatelyForReducedMotion();
		return;
	}

	gsap.registerPlugin(ScrollTrigger);

	const lenis = new Lenis({
		lerp: 0.085,
		smoothWheel: true,
		wheelMultiplier: 0.95,
		anchors: true,
	});

	const emitScrollMetrics = (): void => {
		options?.onScrollMetrics?.(
			lenis.scroll,
			Math.max(document.documentElement.scrollHeight, window.innerHeight, 1),
		);
	};

	lenis.on("scroll", () => {
		ScrollTrigger.update();
		emitScrollMetrics();
	});

	const onTick = (time: number): void => {
		lenis.raf(time * 1000);
	};
	gsap.ticker.add(onTick);
	gsap.ticker.lagSmoothing(0);

	const cleanups: Array<() => void> = [];

	const ctx = gsap.context(() => {
		// Hero intro staggered
		const heroTargets = document.querySelectorAll<HTMLElement>(
			"[data-hero-stagger]",
		);
		if (heroTargets.length > 0) {
			gsap.from(heroTargets, {
				y: 20,
				opacity: 0,
				duration: 0.75,
				stagger: 0.08,
				ease: "power4.out",
				clearProps: "transform,opacity",
			});
		}

		emitScrollMetrics();

		// Tagline Reveal (scrubbed word opacity)
		const taglines = document.querySelectorAll<HTMLElement>(
			"[data-tagline-reveal]",
		);
		for (const el of taglines) {
			const words = splitTaglineWords(el);
			if (words.length === 0) continue;

			gsap.fromTo(
				words,
				{ opacity: 0.22 },
				{
					opacity: 1,
					stagger: 0.04,
					ease: "none",
					scrollTrigger: {
						trigger: el,
						start: "top 80%",
						end: "bottom 50%",
						scrub: 0.6,
					},
				},
			);
		}

		// Reveal groups
		const groups = document.querySelectorAll<HTMLElement>(
			"[data-reveal-group]",
		);
		for (const group of groups) {
			const items = group.querySelectorAll<HTMLElement>("[data-reveal-item]");
			const targets =
				items.length > 0
					? Array.from(items)
					: Array.from(group.children).filter(
							(child): child is HTMLElement => child instanceof HTMLElement,
						);
			if (targets.length === 0) continue;

			gsap.from(targets, {
				y: 26,
				opacity: 0,
				duration: 0.75,
				stagger: 0.07,
				ease: "power4.out",
				clearProps: "transform,opacity",
				scrollTrigger: {
					trigger: group,
					start: "top 86%",
					once: true,
				},
			});
		}

		// Standalone reveals
		const singles = document.querySelectorAll<HTMLElement>("[data-reveal]");
		for (const el of singles) {
			if (el.closest("[data-reveal-group]")) continue;
			gsap.from(el, {
				y: 26,
				opacity: 0,
				duration: 0.75,
				ease: "power4.out",
				clearProps: "transform,opacity",
				scrollTrigger: {
					trigger: el,
					start: "top 86%",
					once: true,
				},
			});
		}

		// Clip reveals
		const clipTargets =
			document.querySelectorAll<HTMLElement>("[data-clip-reveal]");
		for (const el of clipTargets) {
			gsap.fromTo(
				el,
				{ clipPath: "inset(0 0 12% 0)", opacity: 0.7, y: 20 },
				{
					clipPath: "inset(0 0 0% 0)",
					opacity: 1,
					y: 0,
					duration: 0.85,
					ease: "power4.out",
					clearProps: "clipPath,transform,opacity",
					scrollTrigger: {
						trigger: el,
						start: "top 86%",
						once: true,
					},
				},
			);
		}

		initMagneticButtons(cleanups);
	});

	const refresh = (): void => {
		ScrollTrigger.refresh();
		emitScrollMetrics();
	};

	window.addEventListener("load", refresh, { once: true });
	if ("fonts" in document && document.fonts?.ready) {
		document.fonts.ready.then(refresh).catch(() => {
			// Ignore font readiness errors.
		});
	}

	window.addEventListener(
		"pagehide",
		() => {
			for (const cleanup of cleanups) {
				cleanup();
			}
			gsap.ticker.remove(onTick);
			lenis.destroy();
			ctx.revert();
		},
		{ once: true },
	);
}
