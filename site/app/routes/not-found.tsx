import { COPY } from "../../core/copy.ts";
import { MagneticActions } from "../components/shared.tsx";
import {
	Container,
	pageTitle,
	SectionBand,
	sectionLead,
} from "../components/ui.tsx";

export function NotFoundPage() {
	const ptCopy = COPY["pt-BR"];
	const enCopy = COPY.en;

	return (
		<main id="main-content" className="relative z-1 w-full flex-1 pt-[108px]">
			<SectionBand aria-labelledby="not-found-title">
				<Container>
					<p className="font-mono text-sm text-ink-muted">
						{ptCopy.notFound.code}
					</p>
					<h1 id="not-found-title" className={`${pageTitle} mt-2`}>
						{ptCopy.notFound.title}
					</h1>
					<p className={`${sectionLead} mt-4`}>{ptCopy.notFound.description}</p>
					<p className={`${sectionLead} mt-2`} lang="en">
						{enCopy.notFound.title} — {enCopy.notFound.description}
					</p>
					<MagneticActions
						className="mt-8 flex flex-wrap items-center gap-3"
						actions={[
							{
								href: "/",
								label: ptCopy.notFound.backHome,
								variant: "primary",
								arrow: true,
							},
							{
								href: "/en/",
								label: `${enCopy.notFound.backHome} (EN)`,
								variant: "secondary",
								hrefLang: "en",
								lang: "en",
							},
							{
								href: "/portfolio/",
								label: ptCopy.notFound.goPortfolio,
								variant: "ghost",
							},
						]}
					/>
				</Container>
			</SectionBand>
		</main>
	);
}
