const PREFERENCE_STORAGE_KEY = "theme-preference";
const LEGACY_THEME_STORAGE_KEY = "theme";

export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

let bound = false;
let mediaBound = false;

function isEnglish(): boolean {
	return document.documentElement.lang.toLowerCase().startsWith("en");
}

function getSystemTheme(): ResolvedTheme {
	return window.matchMedia("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
}

function isPreference(
	value: string | null | undefined,
): value is ThemePreference {
	return value === "system" || value === "light" || value === "dark";
}

function getStoredPreference(): ThemePreference {
	try {
		const stored = window.localStorage.getItem(PREFERENCE_STORAGE_KEY);
		if (isPreference(stored)) {
			return stored;
		}
		const legacy = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
		if (legacy === "light" || legacy === "dark") {
			return legacy;
		}
	} catch {
		// Storage may be unavailable in restricted browsing modes.
	}
	return "system";
}

function getCurrentPreference(): ThemePreference {
	const declared = document.documentElement.dataset.themePreference;
	if (isPreference(declared)) {
		return declared;
	}
	return getStoredPreference();
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
	return preference === "system" ? getSystemTheme() : preference;
}

function announceTheme(message: string): void {
	const region = document.querySelector<HTMLElement>("[data-live-region]");
	if (!region) return;
	region.textContent = "";
	window.requestAnimationFrame(() => {
		region.textContent = message;
	});
}

function getAnnouncement(preference: ThemePreference): string {
	if (isEnglish()) {
		if (preference === "system") return "System theme enabled.";
		return preference === "dark"
			? "Dark theme enabled."
			: "Light theme enabled.";
	}
	if (preference === "system") return "Tema do sistema ativado.";
	return preference === "dark" ? "Tema escuro ativado." : "Tema claro ativado.";
}

function syncThemeControls(preference: ThemePreference): void {
	const choices = document.querySelectorAll<HTMLButtonElement>(
		"[data-theme-choice]",
	);
	for (const button of choices) {
		const choice = button.dataset.themeChoice;
		if (!isPreference(choice)) continue;
		const isActive = choice === preference;
		if (button.getAttribute("role") === "menuitemradio") {
			button.setAttribute("aria-checked", String(isActive));
		} else {
			button.setAttribute("aria-pressed", String(isActive));
		}
	}

	const triggerIcons = document.querySelectorAll<HTMLElement>(
		"[data-theme-trigger-icon]",
	);
	for (const icon of triggerIcons) {
		const iconKey = icon.dataset.themeTriggerIcon;
		icon.hidden = iconKey !== preference;
	}
}

function applyThemePreference(
	preference: ThemePreference,
	options?: { announce?: boolean; persist?: boolean },
): void {
	const root = document.documentElement;
	const resolved = resolveTheme(preference);

	root.classList.add("theme-switching");
	void root.offsetHeight;

	root.dataset.themePreference = preference;
	root.dataset.theme = resolved;

	if (options?.persist !== false) {
		try {
			window.localStorage.setItem(PREFERENCE_STORAGE_KEY, preference);
			if (preference === "system") {
				window.localStorage.removeItem(LEGACY_THEME_STORAGE_KEY);
			} else {
				window.localStorage.setItem(LEGACY_THEME_STORAGE_KEY, resolved);
			}
		} catch {
			// Storage may be unavailable in restricted browsing modes.
		}
	}

	syncThemeControls(preference);

	window.dispatchEvent(
		new CustomEvent("themechange", {
			detail: { theme: resolved, preference },
		}),
	);

	if (options?.announce !== false) {
		announceTheme(getAnnouncement(preference));
	}

	window.requestAnimationFrame(() => {
		window.requestAnimationFrame(() => {
			root.classList.remove("theme-switching");
		});
	});
}

function initDropdowns(): void {
	const dropdowns = Array.from(
		document.querySelectorAll<HTMLElement>("[data-theme-dropdown]"),
	);

	for (const dropdown of dropdowns) {
		const trigger = dropdown.querySelector<HTMLButtonElement>(
			"[data-theme-trigger]",
		);
		const menu = dropdown.querySelector<HTMLElement>("[data-theme-menu]");
		if (!trigger || !menu) continue;

		const items = Array.from(
			menu.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'),
		);
		if (items.length === 0) continue;

		const isOpen = (): boolean =>
			trigger.getAttribute("aria-expanded") === "true";

		const closeMenu = (restoreFocus: boolean): void => {
			if (!isOpen() && menu.hidden) return;
			trigger.setAttribute("aria-expanded", "false");
			menu.hidden = true;
			if (restoreFocus && document.contains(trigger)) {
				trigger.focus({ preventScroll: true });
			}
		};

		const openMenu = (focusTarget: "checked" | "first" | "last"): void => {
			trigger.setAttribute("aria-expanded", "true");
			menu.hidden = false;

			let target: HTMLButtonElement | undefined;
			if (focusTarget === "first") {
				target = items[0];
			} else if (focusTarget === "last") {
				target = items[items.length - 1];
			} else {
				target =
					items.find((item) => item.getAttribute("aria-checked") === "true") ??
					items[0];
			}

			window.requestAnimationFrame(() => {
				target?.focus({ preventScroll: true });
			});
		};

		trigger.addEventListener("click", (event: MouseEvent) => {
			event.stopPropagation();
			if (isOpen()) {
				closeMenu(false);
			} else {
				openMenu("checked");
			}
		});

		trigger.addEventListener("keydown", (event: KeyboardEvent) => {
			if (event.key === "ArrowDown") {
				event.preventDefault();
				openMenu("checked");
			} else if (event.key === "ArrowUp") {
				event.preventDefault();
				openMenu("last");
			} else if (event.key === "Escape" && isOpen()) {
				event.preventDefault();
				closeMenu(true);
			}
		});

		menu.addEventListener("keydown", (event: KeyboardEvent) => {
			const currentIndex = items.findIndex(
				(item) => item === document.activeElement,
			);

			if (event.key === "ArrowDown") {
				event.preventDefault();
				const nextIndex =
					currentIndex === -1 ? 0 : (currentIndex + 1) % items.length;
				items[nextIndex]?.focus({ preventScroll: true });
			} else if (event.key === "ArrowUp") {
				event.preventDefault();
				const nextIndex =
					currentIndex === -1
						? items.length - 1
						: (currentIndex - 1 + items.length) % items.length;
				items[nextIndex]?.focus({ preventScroll: true });
			} else if (event.key === "Home") {
				event.preventDefault();
				items[0]?.focus({ preventScroll: true });
			} else if (event.key === "End") {
				event.preventDefault();
				items[items.length - 1]?.focus({ preventScroll: true });
			} else if (event.key === "Escape") {
				event.preventDefault();
				closeMenu(true);
			} else if (event.key === "Tab") {
				closeMenu(false);
			}
		});

		for (const item of items) {
			item.addEventListener("click", () => {
				closeMenu(true);
			});
		}

		document.addEventListener("click", (event: MouseEvent) => {
			if (!isOpen()) return;
			const target = event.target;
			if (target instanceof Node && !dropdown.contains(target)) {
				closeMenu(false);
			}
		});

		document.addEventListener("focusin", (event: FocusEvent) => {
			if (!isOpen()) return;
			const target = event.target;
			if (target instanceof Node && !dropdown.contains(target)) {
				closeMenu(false);
			}
		});
	}
}

export function initTheme(): void {
	const buttons = document.querySelectorAll<HTMLButtonElement>(
		"[data-theme-choice]",
	);
	const initialPreference = getCurrentPreference();
	const initialResolved = resolveTheme(initialPreference);

	document.documentElement.dataset.themePreference = initialPreference;
	document.documentElement.dataset.theme = initialResolved;
	syncThemeControls(initialPreference);

	if (!mediaBound) {
		mediaBound = true;
		const mq = window.matchMedia("(prefers-color-scheme: dark)");
		const onSystemChange = (): void => {
			if (getCurrentPreference() !== "system") return;
			applyThemePreference("system", { announce: false, persist: false });
		};

		if (typeof mq.addEventListener === "function") {
			mq.addEventListener("change", onSystemChange);
		} else {
			mq.addListener(onSystemChange);
		}
	}

	if (bound || buttons.length === 0) return;
	bound = true;

	for (const button of buttons) {
		button.addEventListener("click", () => {
			const choice = button.dataset.themeChoice;
			if (!isPreference(choice)) return;
			applyThemePreference(choice, { announce: true, persist: true });
		});
	}

	initDropdowns();
}
