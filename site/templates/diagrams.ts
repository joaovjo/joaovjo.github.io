import { COPY } from "../core/copy.ts";
import type { Locale } from "../core/types.ts";
import { escapeHtml } from "./document.ts";

export function renderArchitectureDiagram(
	kind: "portal-156" | "meilisearch",
	locale: Locale,
	idSuffix = "portfolio",
): string {
	const copy = COPY[locale];

	if (kind === "portal-156") {
		const d = copy.portfolio.portalDiagram;
		const titleId = `diagram-portal-156-title-${idSuffix}`;
		const descId = `diagram-portal-156-desc-${idSuffix}`;
		const midSub =
			locale === "pt-BR"
				? "Autenticação · Endpoints · Tratamento de Erros"
				: "Auth · Endpoints · Error Handling";
		const leftSub = locale === "pt-BR" ? "Atendimento" : "Citizen Portal";

		return `<figure class="case-diagram">
	<svg viewBox="0 0 760 164" width="100%" role="img" aria-labelledby="${titleId} ${descId}" xmlns="http://www.w3.org/2000/svg">
		<title id="${titleId}">${escapeHtml(d.title)}</title>
		<desc id="${descId}">${escapeHtml(d.caption)}</desc>
		<defs>
			<marker id="arrow-portal-${idSuffix}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="var(--color-accent, #4CC38A)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
			</marker>
		</defs>

		<g stroke="var(--color-border, rgba(238,240,245,0.08))" stroke-width="1">
			<line x1="16" y1="14" x2="744" y2="14" stroke-dasharray="2 6"/>
			<line x1="16" y1="150" x2="744" y2="150" stroke-dasharray="2 6"/>
		</g>

		<g fill="none">
			<rect x="12" y="46" width="136" height="72" rx="10" fill="var(--color-surface, #13161C)" stroke="var(--color-border-strong, rgba(238,240,245,0.16))" stroke-width="1.2"/>
			<rect x="232" y="34" width="296" height="96" rx="10" fill="var(--color-elevated, #1A1E26)" stroke="var(--color-accent, #4CC38A)" stroke-width="1.4"/>
			<rect x="612" y="46" width="136" height="72" rx="10" fill="var(--color-surface, #13161C)" stroke="var(--color-border-strong, rgba(238,240,245,0.16))" stroke-width="1.2"/>
		</g>

		<circle cx="250" cy="52" r="3" fill="var(--color-accent, #4CC38A)"/>

		<g stroke="var(--color-accent, #4CC38A)" stroke-width="1.35" fill="none">
			<line x1="148" y1="82" x2="226" y2="82" marker-end="url(#arrow-portal-${idSuffix})"/>
			<line x1="528" y1="82" x2="606" y2="82" marker-end="url(#arrow-portal-${idSuffix})"/>
		</g>

		<g font-family="var(--font-mono, monospace)" font-size="10" fill="var(--color-text-muted, #767E91)" text-anchor="middle">
			<text x="190" y="70">${escapeHtml(d.links[0])}</text>
			<text x="570" y="70">${escapeHtml(d.links[1])}</text>
		</g>

		<g font-family="var(--font-sans, sans-serif)" text-anchor="middle">
			<text x="80" y="78" font-size="14" font-weight="500" fill="var(--color-text, #EEF0F5)">${escapeHtml(d.nodes[0])}</text>
			<text x="80" y="98" font-family="var(--font-mono, monospace)" font-size="10.5" fill="var(--color-text-muted, #767E91)">${escapeHtml(leftSub)}</text>

			<text x="380" y="68" font-size="14" font-weight="500" fill="var(--color-text, #EEF0F5)">${escapeHtml(d.nodes[1])}</text>
			<text x="380" y="88" font-family="var(--font-mono, monospace)" font-size="10.5" fill="var(--color-accent, #4CC38A)">REST Integration Layer</text>
			<text x="380" y="108" font-family="var(--font-mono, monospace)" font-size="9.5" fill="var(--color-text-secondary, #A1A8B8)">${escapeHtml(midSub)}</text>

			<text x="680" y="78" font-size="14" font-weight="500" fill="var(--color-text, #EEF0F5)">${escapeHtml(d.nodes[2])}</text>
			<text x="680" y="98" font-family="var(--font-mono, monospace)" font-size="10.5" fill="var(--color-text-muted, #767E91)">API v4 REST</text>
		</g>
	</svg>
	<figcaption class="diagram-caption">${escapeHtml(d.caption)}</figcaption>
</figure>`;
	}

	const d = copy.portfolio.meiliDiagram;
	const titleId = `diagram-meilisearch-title-${idSuffix}`;
	const descId = `diagram-meilisearch-desc-${idSuffix}`;
	const syncLabel =
		locale === "pt-BR" ? "Sincronização Automática" : "Automatic Sync";
	const indexSub = locale === "pt-BR" ? "Índices de Busca" : "Search Indexes";

	return `<figure class="case-diagram">
	<svg viewBox="0 0 760 164" width="100%" role="img" aria-labelledby="${titleId} ${descId}" xmlns="http://www.w3.org/2000/svg">
		<title id="${titleId}">${escapeHtml(d.title)}</title>
		<desc id="${descId}">${escapeHtml(d.caption)}</desc>
		<defs>
			<marker id="arrow-meili-${idSuffix}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M 1 1.5 L 8.5 5 L 1 8.5" fill="none" stroke="var(--color-accent, #4CC38A)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
			</marker>
		</defs>

		<g stroke="var(--color-border, rgba(238,240,245,0.08))" stroke-width="1">
			<line x1="16" y1="14" x2="744" y2="14" stroke-dasharray="2 6"/>
			<line x1="16" y1="150" x2="744" y2="150" stroke-dasharray="2 6"/>
		</g>

		<g fill="none">
			<rect x="12" y="46" width="136" height="72" rx="10" fill="var(--color-surface, #13161C)" stroke="var(--color-border-strong, rgba(238,240,245,0.16))" stroke-width="1.2"/>
			<rect x="232" y="34" width="296" height="96" rx="10" fill="var(--color-elevated, #1A1E26)" stroke="var(--color-accent, #4CC38A)" stroke-width="1.4"/>
			<rect x="612" y="46" width="136" height="72" rx="10" fill="var(--color-surface, #13161C)" stroke="var(--color-border-strong, rgba(238,240,245,0.16))" stroke-width="1.2"/>
		</g>

		<circle cx="250" cy="52" r="3" fill="var(--color-accent, #4CC38A)"/>

		<g stroke="var(--color-accent, #4CC38A)" stroke-width="1.35" fill="none">
			<line x1="148" y1="82" x2="226" y2="82" marker-end="url(#arrow-meili-${idSuffix})"/>
			<line x1="528" y1="82" x2="606" y2="82" marker-end="url(#arrow-meili-${idSuffix})"/>
		</g>

		<g font-family="var(--font-mono, monospace)" font-size="10" fill="var(--color-text-muted, #767E91)" text-anchor="middle">
			<text x="190" y="70">Hook</text>
			<text x="570" y="70">HTTP Sync</text>
		</g>

		<g font-family="var(--font-sans, sans-serif)" text-anchor="middle">
			<text x="80" y="78" font-size="14" font-weight="500" fill="var(--color-text, #EEF0F5)">${escapeHtml(d.nodes[0])}</text>
			<text x="80" y="98" font-family="var(--font-mono, monospace)" font-size="10.5" fill="var(--color-text-muted, #767E91)">CMS</text>

			<text x="380" y="68" font-size="14" font-weight="500" fill="var(--color-text, #EEF0F5)">PHP 8.2 Plugin</text>
			<text x="380" y="88" font-family="var(--font-mono, monospace)" font-size="10.5" fill="var(--color-accent, #4CC38A)">ReactPHP + PHP Fibers · Async</text>
			<text x="380" y="108" font-family="var(--font-mono, monospace)" font-size="9.5" fill="var(--color-text-secondary, #A1A8B8)">${escapeHtml(syncLabel)}</text>

			<text x="680" y="78" font-size="14" font-weight="500" fill="var(--color-text, #EEF0F5)">${escapeHtml(d.nodes[3])}</text>
			<text x="680" y="98" font-family="var(--font-mono, monospace)" font-size="10.5" fill="var(--color-text-muted, #767E91)">${escapeHtml(indexSub)}</text>
		</g>
	</svg>
	<figcaption class="diagram-caption">${escapeHtml(d.caption)}</figcaption>
</figure>`;
}
