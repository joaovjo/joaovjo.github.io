import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { COPY, getAlternateLocale, getRoutePath } from "../../core/copy.ts";
import type { Locale, RouteKey } from "../../core/types.ts";
import { announce, type ThemeChoice, useTheme } from "../theme.tsx";
import { cn } from "../utils/cn.ts";
import { Avatar } from "./avatar.tsx";
import { Icon } from "./icons.tsx";
import { iconBtn } from "./ui.tsx";

const NAV_ROUTES: readonly RouteKey[] = ["home", "portfolio", "blog", "cv"];

const navLink =
	"relative inline-flex items-center min-h-9 py-1 px-3 rounded-sm text-sm font-medium text-ink-secondary whitespace-nowrap transition-colors duration-150 ease-standard hover:text-ink hover:bg-elevated";
const navLinkCurrent =
	"text-ink after:absolute after:inset-x-3 after:bottom-0.5 after:h-[1.5px] after:bg-accent";

const langSwitch =
	"inline-flex items-center gap-1 min-h-9 py-1 px-3 rounded-md border border-line bg-surface font-mono text-xs tabular-nums text-ink-muted whitespace-nowrap shrink-0 transition-colors duration-150 ease-standard hover:text-ink hover:bg-elevated hover:border-line-strong";

export function Header({
	locale,
	currentRoute,
	alternateHref,
}: {
	locale: Locale;
	currentRoute: RouteKey | null;
	alternateHref: string;
}) {
	const copy = COPY[locale];
	const altLocale = getAlternateLocale(locale);
	const [menuOpen, setMenuOpen] = useState(false);

	return (
		<>
			<header className="pointer-events-none fixed inset-x-0 top-4 z-50">
				<div className="pointer-events-auto mx-auto flex w-fit max-w-[calc(100%-24px)] items-center gap-[clamp(10px,2vw,24px)] rounded-[14px] border border-nav-line bg-nav py-1.5 pr-2.5 pl-3 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_32px_rgba(0,0,0,0.28)] backdrop-blur-[18px] transition-colors duration-200 ease-standard max-[30rem]:w-[calc(100%-20px)] max-[30rem]:max-w-[calc(100%-20px)] max-[30rem]:justify-between max-[30rem]:gap-2">
					<a
						className="inline-flex shrink-0 items-center gap-2.5 rounded-xs py-1 text-[1.0625rem] font-semibold tracking-[-0.02em] whitespace-nowrap text-ink transition-opacity duration-150 hover:opacity-85 max-[30rem]:gap-2 max-[30rem]:text-[0.9375rem]"
						href={getRoutePath(locale, "home")}
					>
						<Avatar size={28} />
						<span>João Vitor</span>
					</a>
					<nav
						className="hidden items-center gap-1 md:flex"
						aria-label={copy.a11y.mainNav}
					>
						{NAV_ROUTES.map((route) => (
							<a
								key={route}
								className={cn(
									navLink,
									currentRoute === route && navLinkCurrent,
								)}
								href={getRoutePath(locale, route)}
								aria-current={currentRoute === route ? "page" : undefined}
							>
								{copy.nav[route]}
							</a>
						))}
					</nav>
					<div className="flex shrink-0 items-center gap-2">
						<a
							className={langSwitch}
							href={alternateHref}
							hrefLang={altLocale}
							lang={altLocale}
						>
							<span className="sr-only">{copy.a11y.languageSwitch}</span>
							<span className="font-medium text-ink" aria-hidden="true">
								{locale === "pt-BR" ? "PT" : "EN"}
							</span>
							<span className="opacity-45" aria-hidden="true">
								/
							</span>
							<span aria-hidden="true">{locale === "pt-BR" ? "EN" : "PT"}</span>
						</a>
						<ThemeMenu locale={locale} />
						<button
							type="button"
							className={cn(iconBtn, "md:hidden")}
							onClick={() => setMenuOpen(true)}
							aria-haspopup="dialog"
							aria-controls="mobile-nav-dialog"
							aria-label={copy.a11y.openMenu}
						>
							<Icon name="menu" />
						</button>
					</div>
				</div>
			</header>
			<MobileNav
				locale={locale}
				open={menuOpen}
				onClose={() => setMenuOpen(false)}
				alternateHref={alternateHref}
			/>
		</>
	);
}

function ThemeMenu({ locale }: { locale: Locale }) {
	const { choice, setChoice } = useTheme();
	const menu = COPY[locale];
	const [open, setOpen] = useState(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!open) return;
		const onPointerDown = (event: PointerEvent): void => {
			if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
		};
		const onKeyDown = (event: KeyboardEvent): void => {
			if (event.key === "Escape") {
				setOpen(false);
				triggerRef.current?.focus();
			}
		};
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [open]);

	const options: {
		value: ThemeChoice;
		icon: "monitor" | "sun" | "moon";
		label: string;
	}[] = [
		{ value: "system", icon: "monitor", label: menu.a11y.themeOptionSystem },
		{ value: "light", icon: "sun", label: menu.a11y.themeOptionLight },
		{ value: "dark", icon: "moon", label: menu.a11y.themeOptionDark },
	];
	const active = options.find((option) => option.value === choice);
	const activeIcon = active?.icon ?? "monitor";

	const choose = (value: ThemeChoice): void => {
		setChoice(value);
		setOpen(false);
		const message =
			value === "system"
				? menu.a11y.switchedToSystem
				: value === "light"
					? menu.a11y.switchedToLight
					: menu.a11y.switchedToDark;
		announce(message);
	};

	return (
		<div ref={rootRef} className="relative inline-flex shrink-0 items-center">
			<button
				ref={triggerRef}
				type="button"
				className="inline-flex min-h-9 cursor-pointer items-center justify-center gap-1 rounded-md border border-line-strong bg-surface px-2.5 py-1 pr-2 text-ink-secondary transition-colors duration-150 ease-standard hover:bg-elevated hover:text-ink active:scale-95"
				aria-haspopup="menu"
				aria-expanded={open}
				aria-controls="theme-menu-popover"
				aria-label={menu.a11y.themeGroup}
				title={menu.a11y.themeMenuLabel}
				onClick={() => setOpen((value) => !value)}
			>
				<span aria-hidden="true" className="flex items-center text-ink">
					<Icon name={activeIcon} />
				</span>
				<Icon
					name="chevron"
					className={cn(
						"h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform duration-200",
						open && "rotate-180",
					)}
				/>
			</button>
			<AnimatePresence>
				{open && (
					<motion.div
						id="theme-menu-popover"
						role="menu"
						aria-label={menu.a11y.themeMenuLabel}
						className="absolute top-[calc(100%+8px)] right-0 z-60 flex min-w-[152px] origin-top-right flex-col gap-0.5 rounded-lg border border-line-strong bg-plate p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_32px_rgba(0,0,0,0.28)] backdrop-blur-[18px]"
						initial={{ opacity: 0, y: -4, scale: 0.97 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: -4, scale: 0.97 }}
						transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
					>
						{options.map((option) => (
							<button
								key={option.value}
								type="button"
								role="menuitemradio"
								aria-checked={choice === option.value}
								className={cn(
									"flex min-h-9 w-full cursor-pointer items-center justify-between gap-3 rounded-sm px-3 py-1 text-start text-sm font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink",
									choice === option.value && "bg-elevated text-ink",
								)}
								onClick={() => choose(option.value)}
							>
								<span className="flex items-center gap-2">
									<Icon name={option.icon} />
									<span>{option.label}</span>
								</span>
								{choice === option.value ? (
									<Icon name="check" className="text-accent" />
								) : null}
							</button>
						))}
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

function MobileNav({
	locale,
	open,
	onClose,
	alternateHref,
}: {
	locale: Locale;
	open: boolean;
	onClose: () => void;
	alternateHref: string;
}) {
	const copy = COPY[locale];
	const dialogRef = useRef<HTMLDialogElement>(null);
	const altLocale = getAlternateLocale(locale);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog
			ref={dialogRef}
			id="mobile-nav-dialog"
			className="fixed inset-0 m-0 ml-auto mr-3 my-3 w-[min(22rem,calc(100%-1.5rem))] max-w-none rounded-xl border border-line-strong bg-elevated p-6 text-ink shadow-lift backdrop:bg-backdrop backdrop:backdrop-blur-[4px] open:flex"
			aria-label={copy.a11y.mobileNav}
			onClose={onClose}
			onKeyDown={(event) => {
				if (event.key === "Escape") onClose();
			}}
			onClick={(event) => {
				if (event.target === dialogRef.current) onClose();
			}}
		>
			<div className="flex w-full flex-col gap-6">
				<div className="flex w-full items-center justify-between gap-4 border-b border-line pb-4">
					<span className="inline-flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.02em]">
						<Avatar size={28} />
						<span>João Vitor</span>
					</span>
					<button
						type="button"
						className={iconBtn}
						onClick={onClose}
						aria-label={copy.a11y.closeMenu}
					>
						<Icon name="close" />
					</button>
				</div>
				<nav
					className="flex w-full flex-col gap-1"
					aria-label={copy.a11y.mobileNav}
				>
					{NAV_ROUTES.map((route) => (
						<a
							key={route}
							className="flex w-full items-center rounded-md px-3 py-3 text-base font-medium text-ink-secondary hover:bg-control hover:text-ink"
							href={getRoutePath(locale, route)}
						>
							{copy.nav[route]}
						</a>
					))}
				</nav>
				<div className="border-t border-line pt-4">
					<MobileThemeSwitcher locale={locale} />
					<a
						className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-line-strong bg-elevated px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-control"
						href={alternateHref}
						hrefLang={altLocale}
						lang={altLocale}
					>
						{locale === "pt-BR" ? "English (EN)" : "Português (PT)"}
					</a>
				</div>
			</div>
		</dialog>
	);
}

function MobileThemeSwitcher({ locale }: { locale: Locale }) {
	const { choice, setChoice } = useTheme();
	const copy = COPY[locale];
	const options: {
		value: ThemeChoice;
		icon: "monitor" | "sun" | "moon";
		label: string;
	}[] = [
		{ value: "system", icon: "monitor", label: copy.a11y.themeSystem },
		{ value: "light", icon: "sun", label: copy.a11y.themeLight },
		{ value: "dark", icon: "moon", label: copy.a11y.themeDark },
	];

	return (
		<fieldset
			className="mb-3 inline-flex w-fit items-center gap-0.5 rounded-md border border-line-strong bg-surface p-0.5"
			aria-label={copy.a11y.themeGroup}
		>
			<legend className="sr-only">{copy.a11y.themeGroup}</legend>
			{options.map((option) => (
				<button
					key={option.value}
					type="button"
					className={cn(
						"relative inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[6px] border border-transparent text-ink-muted transition-colors duration-150 hover:bg-control hover:text-ink",
						choice === option.value &&
							"border-line-strong bg-elevated text-ink shadow-[inset_0_-1.5px_0_var(--color-accent)]",
					)}
					aria-pressed={choice === option.value}
					aria-label={option.label}
					title={option.label}
					onClick={() => setChoice(option.value)}
				>
					<Icon name={option.icon} />
				</button>
			))}
		</fieldset>
	);
}
