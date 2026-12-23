import type { AppRoute } from "./app/data.ts";
import type { Locale } from "./core/types.ts";

export interface RouteMatch {
	route: AppRoute;
	locale: Locale;
	slug?: string;
}

/** Maps a URL pathname (or a built .html path) to a page. */
export function matchRoute(pathname: string): RouteMatch {
	let path = pathname.split("?")[0]?.split("#")[0] ?? "/";
	try {
		path = decodeURIComponent(path);
	} catch {
		// keep the raw path when it is not valid percent-encoding
	}
	if (!path.startsWith("/")) path = `/${path}`;
	if (path.endsWith("/index.html")) {
		path = path.slice(0, -"index.html".length);
	} else if (path.endsWith(".html")) {
		path = path.slice(0, -".html".length);
	}

	const segments = path.split("/").filter(Boolean);
	let locale: Locale = "pt-BR";
	if (segments[0] === "en") {
		locale = "en";
		segments.shift();
	}

	const [head, second] = segments;
	if (!head) return { route: "home", locale };
	if (head === "portfolio") return { route: "portfolio", locale };
	if (head === "cv") return { route: "cv", locale };
	if (head === "blog") {
		return second
			? { route: "blog-post", locale, slug: second }
			: { route: "blog", locale };
	}
	return { route: "not-found", locale: "pt-BR" };
}

/** Relative output path of a page inside the build directory. */
export function outPathForMatch(match: RouteMatch): string {
	if (match.route === "not-found") return "404.html";
	const prefix = match.locale === "en" ? "en/" : "";
	switch (match.route) {
		case "home":
			return `${prefix}index.html`;
		case "portfolio":
			return `${prefix}portfolio/index.html`;
		case "blog":
			return `${prefix}blog/index.html`;
		case "blog-post":
			return `${prefix}blog/${match.slug}/index.html`;
		case "cv":
			return `${prefix}cv/index.html`;
	}
}
