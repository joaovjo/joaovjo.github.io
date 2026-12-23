import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";

export type ThemeChoice = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
	choice: ThemeChoice;
	resolved: ResolvedTheme;
	setChoice: (choice: ThemeChoice) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "theme-preference";
const LEGACY_KEY = "theme";

function resolveTheme(choice: ThemeChoice): ResolvedTheme {
	if (choice === "light" || choice === "dark") return choice;
	return window.matchMedia("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
}

function applyTheme(choice: ThemeChoice, resolved: ResolvedTheme): void {
	const root = document.documentElement;
	root.dataset.themePreference = choice;
	root.dataset.theme = resolved;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
	// Deterministic first render (matches the server): the real preference is
	// adopted from the pre-hydration bootstrap script in an effect.
	const [choice, setChoiceState] = useState<ThemeChoice>("system");
	const [resolved, setResolved] = useState<ResolvedTheme>("dark");
	const [hydrated, setHydrated] = useState(false);

	useEffect(() => {
		const attr = document.documentElement.dataset.themePreference;
		setChoiceState(attr === "light" || attr === "dark" ? attr : "system");
		setResolved(
			document.documentElement.dataset.theme === "light" ? "light" : "dark",
		);
		setHydrated(true);
	}, []);

	useEffect(() => {
		if (!hydrated) return;
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const sync = (): void => {
			const next = resolveTheme(choice);
			setResolved(next);
			applyTheme(choice, next);
		};
		sync();
		if (choice !== "system") return;
		media.addEventListener("change", sync);
		return () => media.removeEventListener("change", sync);
	}, [choice, hydrated]);

	const setChoice = useCallback((next: ThemeChoice) => {
		const nextResolved = resolveTheme(next);
		localStorage.setItem(STORAGE_KEY, next);
		localStorage.setItem(LEGACY_KEY, nextResolved);
		applyTheme(next, nextResolved);
		setChoiceState(next);
		setResolved(nextResolved);
	}, []);

	const value = useMemo(
		() => ({ choice, resolved, setChoice }),
		[choice, resolved, setChoice],
	);

	return <ThemeContext value={value}>{children}</ThemeContext>;
}

export function useTheme(): ThemeContextValue {
	const ctx = useContext(ThemeContext);
	if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
	return ctx;
}

/** Announces a message through the page's polite live region. */
export function announce(message: string): void {
	const region = document.querySelector<HTMLElement>("[data-live-region]");
	if (!region) return;
	region.textContent = "";
	window.requestAnimationFrame(() => {
		region.textContent = message;
	});
}
