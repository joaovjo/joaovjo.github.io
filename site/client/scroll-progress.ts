let initialized = false;

interface TimelineController {
	root: HTMLElement;
	fill: HTMLElement | null;
	steps: HTMLElement[];
	dots: HTMLElement[];
	lineStart: number;
	lineEnd: number;
	dotCenters: number[];
	measure: () => void;
	update: (viewportAnchor: number) => void;
}

function clamp01(value: number): number {
	return Math.min(1, Math.max(0, value));
}

function getDocumentCenterY(element: HTMLElement): number {
	const rect = element.getBoundingClientRect();
	return rect.top + window.scrollY + rect.height / 2;
}

function createTimelineController(root: HTMLElement): TimelineController {
	const fill = root.querySelector<HTMLElement>("[data-timeline-fill]");
	const steps = Array.from(
		root.querySelectorAll<HTMLElement>("[data-timeline-step]"),
	);
	const dots = Array.from(
		root.querySelectorAll<HTMLElement>("[data-timeline-dot]"),
	);

	const controller: TimelineController = {
		root,
		fill,
		steps,
		dots,
		lineStart: 0,
		lineEnd: 0,
		dotCenters: [],
		measure() {
			if (dots.length === 0) {
				const rect = root.getBoundingClientRect();
				controller.lineStart = rect.top + window.scrollY;
				controller.lineEnd = controller.lineStart + rect.height;
				controller.dotCenters = [];
				return;
			}

			controller.dotCenters = dots.map((dot) => getDocumentCenterY(dot));
			controller.lineStart = controller.dotCenters[0] ?? 0;
			controller.lineEnd =
				controller.dotCenters[controller.dotCenters.length - 1] ?? 0;
		},
		update(viewportAnchor: number) {
			const span = controller.lineEnd - controller.lineStart;
			const progress =
				span > 0 ? clamp01((viewportAnchor - controller.lineStart) / span) : 1;

			if (fill) {
				fill.style.transform = `scaleY(${progress.toFixed(4)})`;
			}

			let currentIndex = -1;
			const count = Math.max(steps.length, dots.length);

			for (let i = 0; i < count; i += 1) {
				const center = controller.dotCenters[i];
				const reached =
					progress >= 1 ||
					(typeof center === "number" ? viewportAnchor >= center : false);

				const step = steps[i];
				const dot = dots[i];

				if (step) {
					step.classList.toggle("is-active", reached);
				}
				if (dot) {
					dot.classList.toggle("is-active", reached);
				}
				if (reached) {
					currentIndex = i;
				}
			}

			for (let i = 0; i < steps.length; i += 1) {
				const step = steps[i];
				if (!step) continue;
				if (i === currentIndex) {
					step.setAttribute("aria-current", "step");
				} else {
					step.removeAttribute("aria-current");
				}
			}
		},
	};

	return controller;
}

function applyReducedMotionTimelines(roots: NodeListOf<HTMLElement>): void {
	for (const root of roots) {
		const fill = root.querySelector<HTMLElement>("[data-timeline-fill]");
		if (fill) {
			fill.style.transform = "scaleY(1)";
		}
		for (const step of root.querySelectorAll<HTMLElement>(
			"[data-timeline-step]",
		)) {
			step.classList.add("is-active");
			step.removeAttribute("aria-current");
		}
		for (const dot of root.querySelectorAll<HTMLElement>(
			"[data-timeline-dot]",
		)) {
			dot.classList.add("is-active");
		}
	}
}

export function initScrollProgress(): void {
	if (initialized) return;
	initialized = true;

	const scrollBar = document.querySelector<HTMLElement>("[data-scroll-bar]");
	const timelineRoots = document.querySelectorAll<HTMLElement>(
		"[data-scroll-timeline]",
	);

	if (!scrollBar && timelineRoots.length === 0) return;

	const prefersReducedMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	).matches;
	const timelines =
		prefersReducedMotion || timelineRoots.length === 0
			? []
			: Array.from(timelineRoots, (root) => createTimelineController(root));

	if (prefersReducedMotion && timelineRoots.length > 0) {
		applyReducedMotionTimelines(timelineRoots);
	}

	let rafId = 0;

	const updateScrollBar = (): void => {
		if (!scrollBar) return;
		const scrollable =
			document.documentElement.scrollHeight - window.innerHeight;
		const progress = scrollable > 0 ? clamp01(window.scrollY / scrollable) : 0;
		scrollBar.style.transform = `scaleX(${progress.toFixed(4)})`;
	};

	const renderFrame = (): void => {
		rafId = 0;
		updateScrollBar();

		if (timelines.length > 0) {
			const viewportAnchor = window.scrollY + window.innerHeight * 0.65;
			for (const timeline of timelines) {
				timeline.update(viewportAnchor);
			}
		}
	};

	const scheduleUpdate = (): void => {
		if (rafId !== 0) return;
		rafId = window.requestAnimationFrame(renderFrame);
	};

	const remeasure = (): void => {
		for (const timeline of timelines) {
			timeline.measure();
		}
		scheduleUpdate();
	};

	for (const timeline of timelines) {
		timeline.measure();
	}
	renderFrame();

	window.addEventListener("scroll", scheduleUpdate, { passive: true });
	window.addEventListener("resize", remeasure, { passive: true });
	window.addEventListener("orientationchange", remeasure, { passive: true });

	if ("fonts" in document && document.fonts?.ready) {
		document.fonts.ready.then(remeasure).catch(() => {
			// Ignore font readiness errors.
		});
	}
}
