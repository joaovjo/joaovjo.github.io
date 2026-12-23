import { watch } from "node:fs";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { gzip } from "node:zlib";
import { type BuildOutput, buildSite, renderPage } from "./build.ts";
import { matchRoute } from "./routes.ts";

const gzipAsync = promisify(gzip);

const previewMode = process.argv.includes("--preview");
const port = Number(process.env.PORT ?? 3000);
const root = process.cwd();
const outDir = resolve(join(root, previewMode ? "dist" : ".dev-dist"));

let state: BuildOutput | null = null;
let building: Promise<void> | null = null;
const clients = new Set<ReadableStreamDefaultController<Uint8Array>>();
const encoder = new TextEncoder();

const TEXT_TYPES = /\.(html|js|mjs|css|json|xml|txt|svg|map)$/i;

/** Responds with gzip when the client accepts it, like the production host. */
async function compressible(
	request: Request,
	body: string | Uint8Array,
	headers: Record<string, string>,
): Promise<Response> {
	const accept = request.headers.get("accept-encoding") ?? "";
	if (!accept.includes("gzip"))
		return new Response(body as BodyInit, { headers });
	const bytes = typeof body === "string" ? encoder.encode(body) : body;
	const compressed = await gzipAsync(bytes);
	return new Response(new Uint8Array(compressed), {
		headers: {
			...headers,
			"Content-Encoding": "gzip",
			Vary: "Accept-Encoding",
		},
	});
}

async function serveAsset(request: Request, path: string): Promise<Response> {
	const file = Bun.file(path);
	if (!(await file.exists())) return new Response("Not found", { status: 404 });
	const cache = { "Cache-Control": "public, max-age=31536000, immutable" };
	if (!TEXT_TYPES.test(path)) return new Response(file, { headers: cache });
	const bytes = new Uint8Array(await file.arrayBuffer());
	return compressible(request, bytes, {
		"Content-Type": file.type,
		...cache,
	});
}

function broadcastReload(): void {
	const payload = encoder.encode("data: reload\n\n");
	for (const controller of clients) {
		try {
			controller.enqueue(payload);
		} catch {
			clients.delete(controller);
		}
	}
}

async function rebuild(): Promise<void> {
	if (building) return building;
	building = (async () => {
		state = await buildSite({ outDir, devMode: !previewMode });
	})()
		.catch((error: unknown) => {
			console.error("[dev] build failed:", error);
		})
		.finally(() => {
			building = null;
		});
	return building;
}

await rebuild();

if (!previewMode) {
	const keepAlive = setInterval(() => {
		const ping = encoder.encode(": ping\n\n");
		for (const controller of clients) {
			try {
				controller.enqueue(ping);
			} catch {
				clients.delete(controller);
			}
		}
	}, 15000);
	keepAlive.unref?.();
	let timer: ReturnType<typeof setTimeout> | null = null;
	let watcher: ReturnType<typeof watch> | null = null;
	try {
		watcher = watch(
			root,
			{ recursive: true },
			(_event: string, filename: string | Buffer | null) => {
				const name = String(filename ?? "");
				if (
					!name.startsWith("site") &&
					!name.startsWith("data") &&
					!name.startsWith("content")
				) {
					return;
				}
				if (name.includes("node_modules")) return;
				if (timer) clearTimeout(timer);
				timer = setTimeout(async () => {
					await rebuild();
					broadcastReload();
				}, 140);
			},
		);
	} catch (error) {
		console.error("[dev] file watching unavailable:", error);
	}
	process.on("SIGINT", () => watcher?.close());
}

const server = Bun.serve({
	port,
	idleTimeout: 0,
	async fetch(request) {
		const url = new URL(request.url);
		const pathname = url.pathname;

		if (!previewMode && pathname === "/__reload") {
			let controller: ReadableStreamDefaultController<Uint8Array> | null = null;
			const stream = new ReadableStream<Uint8Array>({
				start(c) {
					controller = c;
					clients.add(c);
					c.enqueue(encoder.encode("retry: 500\n\n"));
				},
				cancel() {
					if (controller) clients.delete(controller);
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

		if (pathname.startsWith("/assets/")) {
			return serveAsset(request, join(outDir, pathname));
		}

		if (building) await building;

		if (previewMode) {
			const asIndex = pathname.endsWith("/")
				? `${pathname}index.html`
				: pathname;
			const candidates = [asIndex, `${asIndex}/index.html`, pathname];
			for (const candidate of candidates) {
				const file = Bun.file(join(outDir, candidate));
				if (await file.exists())
					return serveAsset(request, join(outDir, candidate));
			}
			const notFound = Bun.file(join(outDir, "404.html"));
			return compressible(
				request,
				new Uint8Array(await notFound.arrayBuffer()),
				{ "Content-Type": "text/html; charset=utf-8" },
			);
		}

		if (!state) return new Response("Build unavailable", { status: 503 });
		const match = matchRoute(pathname);
		const html = renderPage(match, state.project, {
			cssText: state.cssText,
			jsHref: state.jsHref,
			devMode: true,
		});
		return compressible(request, html, {
			"Content-Type": "text/html; charset=utf-8",
			"Cache-Control": "no-store",
		});
	},
});

console.log(
	`${previewMode ? "Preview" : "Dev"} server running at http://localhost:${server.port}/`,
);
