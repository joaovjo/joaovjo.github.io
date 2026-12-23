import type { ReactNode } from "react";
import { Icon, type IconName } from "../components/icons.tsx";
import {
	btnGhost,
	btnPrimary,
	btnSecondary,
	Container,
	pageTitle,
	sectionLead,
} from "../components/ui.tsx";
import { MagneticLink } from "../motion/magnetic.tsx";

export interface ActionSpec {
	href: string;
	label: string;
	variant: "primary" | "secondary" | "ghost";
	arrow?: boolean;
	icon?: IconName;
	lang?: string;
	hrefLang?: string;
	target?: string;
	rel?: string;
}

const BTN = { primary: btnPrimary, secondary: btnSecondary, ghost: btnGhost };

export function MagneticActions({
	actions,
	className,
}: {
	actions: ActionSpec[];
	className?: string;
}) {
	return (
		<div className={className}>
			{actions.map((action) => (
				<MagneticLink
					key={`${action.href}-${action.label}`}
					href={action.href}
					className={BTN[action.variant]}
					lang={action.lang}
					hrefLang={action.hrefLang}
					target={action.target}
					rel={action.rel}
				>
					{action.icon ? <Icon name={action.icon} /> : null}
					<span>{action.label}</span>
					{action.arrow ? <Icon name="arrow-up-right" /> : null}
				</MagneticLink>
			))}
		</div>
	);
}

export function PageIntro({
	title,
	lead,
	children,
	labelledBy = "page-title",
}: {
	title: string;
	lead?: string;
	children?: ReactNode;
	labelledBy?: string;
}) {
	return (
		<section
			className="w-full border-b border-line pb-[clamp(2rem,3.5vw,3rem)] pt-[clamp(2.5rem,4.5vw,4rem)]"
			aria-labelledby={labelledBy}
		>
			<Container>
				<div className="flex flex-col gap-3">
					<h1 id={labelledBy} className={pageTitle}>
						{title}
					</h1>
					{lead ? <p className={sectionLead}>{lead}</p> : null}
				</div>
				{children}
			</Container>
		</section>
	);
}

export { Container };
