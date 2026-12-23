import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { type ReactNode, useRef } from "react";
import { COPY, getAlternateLocale, getRoutePath } from "../../core/copy.ts";
import { Avatar } from "../components/avatar.tsx";
import { Icon } from "../components/icons.tsx";
import {
	btnPrimary,
	btnSecondary,
	Container,
	StackTag,
} from "../components/ui.tsx";
import type { AppData } from "../data.ts";
import { MagneticButton, MagneticLink } from "../motion/magnetic.tsx";
import { cn } from "../utils/cn.ts";

const sideTitle =
	"mb-3 font-mono text-xs font-medium uppercase tracking-meta text-ink-muted";
const contactLink =
	"inline-flex items-center gap-2 text-sm text-ink-secondary transition-colors hover:text-ink";

export function CvPage({ data }: { data: AppData }) {
	const { dataset, locale } = data;
	const copy = COPY[locale];
	const { profile, experience, education, skills, ui } = dataset;
	const altLocale = getAlternateLocale(locale);
	const altPath = getRoutePath(altLocale, "cv");
	const altLocaleLabel =
		locale === "pt-BR" ? "View in English (EN)" : "Ver em Português (PT)";
	const phoneHref = `tel:${profile.contact.phone.replace(/\s+/g, "")}`;

	return (
		<main id="main-content" className="relative z-1 w-full flex-1 pt-[108px]">
			<Container>
				<div className="my-[clamp(2rem,4vw,3.5rem)] rounded-2xl border border-line bg-surface/80 shadow-plate backdrop-blur-md">
					<header className="hidden items-start justify-between gap-6 border-b border-line p-6 print:flex">
						<div className="flex items-center gap-3">
							<Avatar size={48} />
							<div>
								<p className="font-semibold text-ink">{profile.name}</p>
								<p className="font-mono text-xs text-ink-muted">
									{profile.title}
								</p>
							</div>
						</div>
						<ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
							<li>{profile.contact.email}</li>
							<li>{profile.contact.phone}</li>
							<li>linkedin.com/in/joaovitordejesusoliveira</li>
							<li>github.com/joaovjo</li>
							<li>joaovjo.com.br</li>
						</ul>
					</header>

					<div className="grid grid-cols-1 gap-10 p-6 md:p-10 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-14">
						<aside
							className="flex min-w-0 flex-col gap-8"
							aria-labelledby="cv-title"
						>
							<div className="flex flex-col gap-5">
								<div className="flex items-center gap-3">
									<Avatar size={64} alt={profile.name} />
									<div className="min-w-0">
										<h1
											id="cv-title"
											className="text-2xl font-medium tracking-tight text-ink"
										>
											{profile.name}
										</h1>
										<p className="font-mono text-sm text-ink-muted">
											{profile.title}
										</p>
									</div>
								</div>
								<div className="flex flex-wrap items-center gap-2">
									<MagneticButton
										className={btnPrimary}
										onClick={() => window.print()}
									>
										<Icon name="printer" />
										<span>{copy.cv.printAction}</span>
									</MagneticButton>
									<MagneticLink
										href={altPath}
										className={btnSecondary}
										hrefLang={altLocale}
									>
										{altLocaleLabel}
									</MagneticLink>
								</div>
							</div>

							<ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
								<li>
									<a
										className={contactLink}
										href={`mailto:${profile.contact.email}`}
									>
										<Icon name="email" /> <span>{profile.contact.email}</span>
									</a>
								</li>
								<li>
									<a className={contactLink} href={phoneHref}>
										<Icon name="phone" /> <span>{profile.contact.phone}</span>
									</a>
								</li>
								<li>
									<a
										className={contactLink}
										href={profile.contact.linkedin}
										target="_blank"
										rel="noopener noreferrer"
									>
										<Icon name="linkedin" /> <span>LinkedIn</span>
									</a>
								</li>
								<li>
									<a
										className={contactLink}
										href={profile.contact.github}
										target="_blank"
										rel="noopener noreferrer"
									>
										<Icon name="github" /> <span>GitHub</span>
									</a>
								</li>
							</ul>

							<section aria-labelledby="cv-summary-title">
								<h2 id="cv-summary-title" className={sideTitle}>
									{ui.sections.summary}
								</h2>
								<p className="text-sm leading-body text-ink-secondary">
									{profile.summary.trim()}
								</p>
							</section>

							<section aria-labelledby="cv-education-title">
								<h2 id="cv-education-title" className={sideTitle}>
									{ui.sections.education}
								</h2>
								<ul className="flex flex-col gap-4">
									{education.degrees.map((degree) => (
										<li key={degree.course} className="flex flex-col gap-0.5">
											<p className="text-sm font-medium text-ink">
												{degree.course}
											</p>
											<p className="text-sm text-ink-secondary">
												{degree.institution}
											</p>
											<p className="font-mono text-xs text-ink-muted">
												{degree.period} · {degree.status}
											</p>
										</li>
									))}
								</ul>
							</section>

							<section aria-labelledby="cv-certifications-title">
								<h2 id="cv-certifications-title" className={sideTitle}>
									{ui.sections.certifications}
								</h2>
								<ul className="flex flex-col gap-1.5 text-sm text-ink-secondary">
									{education.certifications.map((cert) => (
										<li key={cert}>{cert}</li>
									))}
								</ul>
							</section>

							<section aria-labelledby="cv-languages-title">
								<h2 id="cv-languages-title" className={sideTitle}>
									{ui.sections.languages}
								</h2>
								<ul className="flex flex-col gap-1.5">
									{education.languages.map((language) => (
										<li
											key={language.code}
											className="flex items-center justify-between gap-3 text-sm"
										>
											<span className="text-ink">{language.name}</span>
											<span className="font-mono text-xs text-ink-muted">
												{language.level}
											</span>
										</li>
									))}
								</ul>
							</section>
						</aside>

						<div className="flex min-w-0 flex-col gap-10">
							<section
								aria-labelledby="cv-experience-title"
								className="flex flex-col gap-6"
							>
								<h2
									id="cv-experience-title"
									className="text-xl font-medium tracking-tight text-ink"
								>
									{ui.sections.experience}
								</h2>
								<CvTimeline>
									{experience.jobs.map((job) => (
										<li
											key={`${job.company}-${job.period}`}
											className="relative pl-8"
										>
											<span
												aria-hidden="true"
												className="absolute left-[3px] top-2 h-2.5 w-2.5 rounded-full border-2 border-accent bg-canvas"
											/>
											<article className="rounded-lg border border-line bg-elevated/40 p-5">
												<header className="flex flex-wrap items-start justify-between gap-2">
													<div>
														<h3 className="text-base font-medium text-ink">
															{job.title}
														</h3>
														<p className="text-sm text-ink-secondary">
															{job.company}
														</p>
													</div>
													<p className="font-mono text-xs text-ink-muted">
														{job.period}
													</p>
												</header>
												{job.description ? (
													<p className="mt-2 text-sm leading-body text-ink-secondary">
														{job.description}
													</p>
												) : null}
												{job.projects?.length ? (
													<div className="mt-4 flex flex-col gap-3 border-l border-line pl-4">
														{job.projects.map((project) => (
															<div key={`${project.role}-${project.period}`}>
																<div className="flex flex-wrap items-baseline justify-between gap-2">
																	<h4 className="text-sm font-medium text-ink">
																		{project.role}
																	</h4>
																	<span className="font-mono text-xs text-ink-muted">
																		{project.period}
																	</span>
																</div>
																<p className="text-sm text-ink-secondary">
																	{project.description}
																</p>
																{project.highlights.length > 0 ? (
																	<ul className="mt-1 flex list-disc flex-col gap-1 pl-5 text-sm text-ink-secondary">
																		{project.highlights.map((highlight) => (
																			<li key={highlight}>{highlight}</li>
																		))}
																	</ul>
																) : null}
															</div>
														))}
													</div>
												) : null}
												{job.highlights?.length ? (
													<ul className="mt-3 flex list-disc flex-col gap-1 pl-5 text-sm text-ink-secondary">
														{job.highlights.map((highlight) => (
															<li key={highlight}>{highlight}</li>
														))}
													</ul>
												) : null}
												<ul
													className="mt-3 flex flex-wrap gap-1.5"
													aria-label={ui.labels.stack}
												>
													{job.stack.map((tech) => (
														<StackTag key={tech}>{tech}</StackTag>
													))}
												</ul>
											</article>
										</li>
									))}
								</CvTimeline>

								<details className="group rounded-lg border border-line bg-elevated/40">
									<summary className="flex cursor-pointer items-center justify-between gap-3 p-4 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
										<span className="flex flex-wrap items-baseline gap-2">
											<span>{experience.previousExperience.title}</span>
											<span className="font-mono text-xs font-normal text-ink-muted">
												{experience.previousExperience.period}
											</span>
										</span>
										<Icon
											name="chevron"
											className="transition-transform group-open:rotate-180"
										/>
									</summary>
									<div className="border-t border-line p-4">
										<p className="text-sm text-ink-secondary">
											<strong className="text-ink">
												{ui.labels.skillsAcquired}:
											</strong>{" "}
											{experience.previousExperience.skillsAcquired}
										</p>
										<ul className="mt-3 flex flex-col gap-2">
											{experience.previousExperience.positions.map(
												(position) => (
													<li
														key={`${position.title}-${position.period}`}
														className="flex flex-wrap items-baseline justify-between gap-2 text-sm"
													>
														<span>
															<span className="text-ink">{position.title}</span>{" "}
															<span className="text-ink-secondary">
																{position.company}
															</span>
														</span>
														<span className="font-mono text-xs text-ink-muted">
															{position.period}
														</span>
													</li>
												),
											)}
										</ul>
									</div>
								</details>
							</section>

							<section
								aria-labelledby="cv-skills-title"
								className="flex flex-col gap-5"
							>
								<h2
									id="cv-skills-title"
									className="text-xl font-medium tracking-tight text-ink"
								>
									{ui.sections.skills}
								</h2>
								<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
									{skills.hardSkills.categories.map((category) => (
										<div key={category.name}>
											<h3 className="mb-2 text-sm font-medium text-ink">
												{category.name}
											</h3>
											<ul className="flex flex-col gap-1.5">
												{category.items.map((entry) => (
													<li
														key={entry.name}
														className="flex items-center justify-between gap-3 text-sm"
													>
														<span className="text-ink-secondary">
															{entry.name}
														</span>
														<span className="font-mono text-xs text-ink-muted">
															{entry.experience}
														</span>
													</li>
												))}
											</ul>
										</div>
									))}
								</div>
								<div>
									<h3 className="mb-2 text-sm font-medium text-ink">
										{skills.softSkills.title}
									</h3>
									<ul className="flex flex-wrap gap-1.5">
										{skills.softSkills.items.map((item) => (
											<StackTag key={item}>{item}</StackTag>
										))}
									</ul>
								</div>
							</section>
						</div>
					</div>
				</div>
			</Container>
		</main>
	);
}

/** Experience list with a scroll-linked progress line. */
function CvTimeline({ children }: { children: ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ["start 0.75", "end 0.55"],
	});
	const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

	return (
		<div ref={ref} className="relative">
			<div
				aria-hidden="true"
				className="absolute bottom-0 left-2 top-0 w-px bg-line"
			/>
			<motion.div
				aria-hidden="true"
				className={cn(
					"absolute bottom-0 left-2 top-0 w-px origin-top bg-accent",
				)}
				style={reduce ? undefined : { scaleY }}
			/>
			<ol className="relative flex flex-col gap-6">{children}</ol>
		</div>
	);
}
