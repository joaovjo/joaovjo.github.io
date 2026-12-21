import { watch } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { buildSite } from "./build.ts";

const previewMode = process.argv.includes("--preview");
const port = Number(process.env.PORT ?? 3000);
const outDir = resolve(process.cwd(), "dist");

const MIME_TYPES: Record<string, string> = {
	".html": "text/html; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".js": "application/javascript; charset=utf-8",
	".mjs": "application/javascript; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".xml": "application/xml; charset=utf-8",
	".txt": "text/plain; charset=utf-8",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".ico": "image/x-icon",
	".woff2": "font/woff2",
};

const reloadClients = new Set<ReadableStreamDefaultController<Uint8Array>>();
const encoder = new TextEncoder();

function broadcastReload(): void {
	const payload = encoder.encode("data: reload\n\n");
	for (const controller of reloadClients) {
		try {
			controller.enqueue(payload);
		} catch {
			reloadClients.delete(controller);
		}
	}
}

const LIVE_RELOAD_SNIPPET = `<script>(() => {
	const es = new EventSource("/__reload");
	es.onmessage = () => location.reload();
})();</script>`;

function injectLiveReload(html: string): string {
	if (previewMode) return html;
	if (html.includes("</body>")) {
		return html.replace("</body>", `${LIVE_RELOAD_SNIPPET}</body>`);
	}
	return `${html}${LIVE_RELOAD_SNIPPET}`;
}

async function resolveStaticFile(pathname: string): Promise<string | null> {
	const decoded = decodeURIComponent(pathname);
	const safeRelative = normalize(decoded)
		.replace(/^(\.\.(\/|\\|$))+/, "")
		.replace(/^[/\\]+/, "");

	const candidates = safeRelative
		? [join(outDir, safeRelative), join(outDir, safeRelative, "index.html")]
		: [join(outDir, "index.html")];

	for (const candidate of candidates) {
		if (!candidate.startsWith(outDir)) continue;
		const file = Bun.file(candidate);
		if ((await file.exists()) && file.size >= 0) {
			try {
				await file.slice(0, 1).arrayBuffer();
				return candidate;
			} catch {
				// Path is likely a directory; continue checking next candidate.
			}
		}
	}
	return null;
}

await buildSite({ outDir, devMode: !previewMode });

const server = Bun.serve({
	port,
	async fetch(req) {
		const url = new URL(req.url);

		if (!previewMode && url.pathname === "/__reload") {
			let clientController: ReadableStreamDefaultController<Uint8Array> | null =
				null;
			const stream = new ReadableStream<Uint8Array>({
				start(controller) {
					clientController = controller;
					reloadClients.add(controller);
					controller.enqueue(encoder.encode(": connected\n\n"));
				},
				cancel() {
					if (clientController) {
						reloadClients.delete(clientController);
					}
				},
			});
			return new Response(stream, {
				headers: {
					"Content-Type": "text/event-stream",
					"Cache-Control": "no-cache",
					Connection: "keep-alive",
				},
			});
		}

		const resolvedPath = await resolveStaticFile(url.pathname);
		if (resolvedPath) {
			const ext = extname(resolvedPath).toLowerCase();
			const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
			const file = Bun.file(resolvedPath);
			if (!previewMode && ext === ".html") {
				const html = injectLiveReload(await file.text());
				return new Response(html, {
					headers: { "Content-Type": contentType },
				});
			}
			return new Response(file, {
				headers: { "Content-Type": contentType },
			});
		}

		const notFoundFile = Bun.file(join(outDir, "404.html"));
		if (await notFoundFile.exists()) {
			const html = previewMode
				? await notFoundFile.text()
				: injectLiveReload(await notFoundFile.text());
			return new Response(html, {
				status: 404,
				headers: { "Content-Type": "text/html; charset=utf-8" },
			});
		}

		return new Response("Not Found", { status: 404 });
	},
});

console.log(
	`${previewMode ? "Preview" : "Dev"} server running at http://localhost:${server.port}/`,
);

if (!previewMode) {
	let timer: ReturnType<typeof setTimeout> | null = null;
	let building = false;
	let pendingRebuild = false;

	const runRebuild = async () => {
		if (building) {
			pendingRebuild = true;
			return;
		}
		building = true;
		try {
			const started = performance.now();
			await buildSite({ outDir, devMode: true });
			console.log(`Rebuilt in ${Math.round(performance.now() - started)}ms`);
			broadcastReload();
		} catch (error) {
			console.error("Rebuild failed:", error);
		} finally {
			building = false;
			if (pendingRebuild) {
				pendingRebuild = false;
				void runRebuild();
			}
		}
	};

	const scheduleRebuild = () => {
		if (timer) clearTimeout(timer);
		timer = setTimeout(() => {
			void runRebuild();
		}, 120);
	};

	for (const dir of ["site", "data", "content"]) {
		try {
			watch(resolve(process.cwd(), dir), { recursive: true }, scheduleRebuild);
		} catch (error) {
			console.warn(`Could not watch "${dir}":`, error);
		}
	}
}
