let initialized = false;

function isEnglish(): boolean {
	return document.documentElement.lang.toLowerCase().startsWith("en");
}

export function announce(message: string): void {
	const region = document.querySelector<HTMLElement>("[data-live-region]");
	if (!region) return;
	region.textContent = "";
	window.requestAnimationFrame(() => {
		region.textContent = message;
	});
}

function initInspectorTabs(): void {
	const tabs = Array.from(
		document.querySelectorAll<HTMLButtonElement>("[data-inspector-tab]"),
	);
	const panels = Array.from(
		document.querySelectorAll<HTMLElement>("[data-inspector-panel]"),
	);

	if (tabs.length === 0 || panels.length === 0) return;

	const findPanelForTab = (tab: HTMLButtonElement): HTMLElement | undefined => {
		const controlsId = tab.getAttribute("aria-controls");
		if (controlsId) {
			const controlled = document.getElementById(controlsId);
			if (controlled) return controlled;
		}
		const key = tab.dataset.inspectorTab;
		if (!key) return undefined;
		return panels.find((panel) => panel.dataset.inspectorPanel === key);
	};

	const activateTab = (
		targetTab: HTMLButtonElement,
		moveFocus: boolean,
	): void => {
		const targetPanel = findPanelForTab(targetTab);

		for (const tab of tabs) {
			const isSelected = tab === targetTab;
			tab.setAttribute("aria-selected", String(isSelected));
			tab.setAttribute("tabindex", isSelected ? "0" : "-1");
		}

		for (const panel of panels) {
			panel.hidden = panel !== targetPanel;
		}

		if (moveFocus) {
			targetTab.focus();
		}
	};

	for (let i = 0; i < tabs.length; i += 1) {
		const tab = tabs[i];
		if (!tab) continue;

		tab.addEventListener("click", () => {
			activateTab(tab, false);
		});

		tab.addEventListener("keydown", (event: KeyboardEvent) => {
			let nextIndex = -1;
			if (event.key === "ArrowRight") {
				nextIndex = (i + 1) % tabs.length;
			} else if (event.key === "ArrowLeft") {
				nextIndex = (i - 1 + tabs.length) % tabs.length;
			} else if (event.key === "Home") {
				nextIndex = 0;
			} else if (event.key === "End") {
				nextIndex = tabs.length - 1;
			}

			if (nextIndex === -1) return;
			const nextTab = tabs[nextIndex];
			if (!nextTab) return;
			event.preventDefault();
			activateTab(nextTab, true);
		});
	}
}

function initCategoryFilters(): void {
	const filterButtons = Array.from(
		document.querySelectorAll<HTMLButtonElement>("[data-category-filter]"),
	);
	const cards = Array.from(
		document.querySelectorAll<HTMLElement>("[data-project-card]"),
	);
	const countElement = document.querySelector<HTMLElement>(
		"[data-filter-count]",
	);

	if (filterButtons.length === 0 || cards.length === 0) return;

	const total = cards.length;

	const applyFilter = (selected: string): void => {
		const normalized = selected.trim().toLowerCase();
		let visible = 0;

		for (const button of filterButtons) {
			const value = (button.dataset.categoryFilter ?? "").trim().toLowerCase();
			button.setAttribute("aria-pressed", String(value === normalized));
		}

		for (const card of cards) {
			if (normalized === "all") {
				card.hidden = false;
				visible += 1;
				continue;
			}

			const categories = (card.dataset.categories ?? "")
				.split("|")
				.map((item) => item.trim().toLowerCase())
				.filter(Boolean);
			const matches = categories.includes(normalized);
			card.hidden = !matches;
			if (matches) {
				visible += 1;
			}
		}

		const statusText = isEnglish()
			? `Showing ${visible} of ${total} ${total === 1 ? "project" : "projects"}`
			: `Exibindo ${visible} de ${total} ${total === 1 ? "projeto" : "projetos"}`;

		if (countElement) {
			countElement.textContent = statusText;
		}
		announce(statusText);
	};

	for (const button of filterButtons) {
		button.addEventListener("click", () => {
			const filter = button.dataset.categoryFilter ?? "all";
			applyFilter(filter);
		});
	}
}

function initOverlayHeaderScroll(): void {
	const header =
		document.querySelector<HTMLElement>(".floating-nav") ??
		document.querySelector<HTMLElement>(".site-header--overlay");
	if (!header) return;

	let rafId = 0;

	const update = (): void => {
		rafId = 0;
		header.classList.toggle("is-scrolled", window.scrollY > 36);
	};

	const schedule = (): void => {
		if (rafId !== 0) return;
		rafId = window.requestAnimationFrame(update);
	};

	update();
	window.addEventListener("scroll", schedule, { passive: true });
}

function fallbackCopyText(text: string): boolean {
	const textarea = document.createElement("textarea");
	textarea.value = text;
	textarea.readOnly = true;
	textarea.setAttribute("aria-hidden", "true");
	textarea.style.position = "fixed";
	textarea.style.top = "-9999px";
	textarea.style.insetInlineStart = "-9999px";
	textarea.style.opacity = "0";

	const active =
		document.activeElement instanceof HTMLElement
			? document.activeElement
			: null;
	document.body.appendChild(textarea);

	let copied = false;
	try {
		textarea.focus();
		textarea.select();
		textarea.setSelectionRange(0, text.length);
		copied = document.execCommand("copy");
	} catch {
		copied = false;
	} finally {
		textarea.remove();
		active?.focus({ preventScroll: true });
	}

	return copied;
}

async function copyText(text: string): Promise<boolean> {
	if (
		navigator.clipboard &&
		typeof navigator.clipboard.writeText === "function"
	) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			return fallbackCopyText(text);
		}
	}
	return fallbackCopyText(text);
}

function initCopyEmail(): void {
	const buttons =
		document.querySelectorAll<HTMLButtonElement>("[data-copy-email]");
	if (buttons.length === 0) return;

	const timers = new WeakMap<HTMLButtonElement, number>();

	for (const button of buttons) {
		button.addEventListener("click", async () => {
			const email = (button.dataset.copyEmail ?? "").trim();
			if (!email) return;

			const ok = await copyText(email);
			if (!ok) {
				announce(
					isEnglish()
						? "Could not copy email address."
						: "Não foi possível copiar o e-mail.",
				);
				return;
			}

			const existingTimer = timers.get(button);
			if (existingTimer !== undefined) {
				window.clearTimeout(existingTimer);
			}

			button.classList.add("is-copied");
			announce(
				isEnglish()
					? `Email ${email} copied to clipboard.`
					: `E-mail ${email} copiado para a área de transferência.`,
			);

			const timerId = window.setTimeout(() => {
				button.classList.remove("is-copied");
				timers.delete(button);
			}, 2000);
			timers.set(button, timerId);
		});
	}
}

function initMobileMenu(): void {
	const openButton =
		document.querySelector<HTMLButtonElement>("[data-menu-open]");
	const dialog = document.querySelector<HTMLDialogElement>(
		"dialog[data-mobile-menu]",
	);
	if (!openButton || !dialog) return;

	const closeButtons =
		dialog.querySelectorAll<HTMLElement>("[data-menu-close]");
	const navLinks = dialog.querySelectorAll<HTMLAnchorElement>("a[href]");
	let lastTrigger: HTMLElement | null = openButton;

	const openMenu = (): void => {
		lastTrigger = openButton;
		if (!dialog.open) {
			dialog.showModal();
		}
		openButton.setAttribute("aria-expanded", "true");
	};

	const closeMenu = (): void => {
		if (dialog.open) {
			dialog.close();
		}
	};

	openButton.addEventListener("click", openMenu);

	for (const closeButton of closeButtons) {
		closeButton.addEventListener("click", closeMenu);
	}

	for (const link of navLinks) {
		link.addEventListener("click", closeMenu);
	}

	dialog.addEventListener("click", (event: MouseEvent) => {
		if (event.target === dialog) {
			closeMenu();
		}
	});

	dialog.addEventListener("cancel", () => {
		openButton.setAttribute("aria-expanded", "false");
	});

	dialog.addEventListener("close", () => {
		openButton.setAttribute("aria-expanded", "false");
		if (lastTrigger && document.contains(lastTrigger)) {
			lastTrigger.focus({ preventScroll: true });
		}
	});
}

function initPrintButtons(): void {
	const printButtons =
		document.querySelectorAll<HTMLButtonElement>("[data-print-cv]");
	for (const button of printButtons) {
		button.addEventListener("click", () => {
			window.print();
		});
	}
}

export function initInteractions(): void {
	if (initialized) return;
	initialized = true;

	initInspectorTabs();
	initCategoryFilters();
	initOverlayHeaderScroll();
	initCopyEmail();
	initMobileMenu();
	initPrintButtons();
}
