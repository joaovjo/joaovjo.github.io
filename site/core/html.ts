import type { Locale } from "./types.ts";

export function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

export const escapeAttr = escapeHtml;

export function formatIsoDate(isoDate: string, locale: Locale): string {
	const parsed = new Date(
		isoDate.length === 10 ? `${isoDate}T12:00:00Z` : isoDate,
	);
	if (Number.isNaN(parsed.getTime())) {
		return isoDate;
	}
	return new Intl.DateTimeFormat(locale, {
		year: "numeric",
		month: "short",
		day: "2-digit",
		timeZone: "UTC",
	}).format(parsed);
}
