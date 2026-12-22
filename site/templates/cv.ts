import { COPY, getAlternateLocale, getRoutePath } from "../core/copy.ts";
import { buildPersonJsonLd } from "../core/feeds.ts";
import type { Locale, SiteBuildContext } from "../core/types.ts";
import { renderFooter, renderHeader } from "./chrome.ts";
import { escapeAttr, escapeHtml, renderDocument } from "./document.ts";
import { renderIcon } from "./icons.ts";

export function renderCvPage(ctx: SiteBuildContext, locale: Locale): string {
	const dataset = ctx.datasets[locale];
	const copy = COPY[locale];
	const { profile, experience, education, skills, ui } = dataset;

	const canonicalPath = getRoutePath(locale, "cv");
	const altPath = getRoutePath(getAlternateLocale(locale), "cv");
	const ptPath = getRoutePath("pt-BR", "cv");
	const enPath = getRoutePath("en", "cv");
	const altLocaleLabel =
		locale === "pt-BR" ? "View in English (EN)" : "Ver em Português (PT)";

	const jobsHtml = experience.jobs
		.map((job, idx) => {
			const projectsHtml = job.projects?.length
				? `<div class="job-projects">
						${job.projects
							.map(
								(project) => `<article class="job-project">
								<div class="job-project-head">
									<h4>${escapeHtml(project.role)}</h4>
									<span class="case-period">${escapeHtml(project.period)}</span>
								</div>
								<p>${escapeHtml(project.description)}</p>
								${
									project.highlights.length > 0
										? `<ul class="highlight-list">
											${project.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("\n\t\t\t\t\t\t\t\t\t\t\t")}
										</ul>`
										: ""
								}
							</article>`,
							)
							.join("\n\t\t\t\t\t\t")}
					</div>`
				: "";

			const descriptionHtml = job.description
				? `<p class="job-description">${escapeHtml(job.description)}</p>`
				: "";

			const highlightsHtml = job.highlights?.length
				? `<ul class="highlight-list">
						${job.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("\n\t\t\t\t\t\t")}
					</ul>`
				: "";

			const stackHtml = job.stack
				.map((tech) => `<li class="stack-tag">${escapeHtml(tech)}</li>`)
				.join("");

			return `<li class="timeline-step${idx === 0 ? " is-active" : ""}" data-timeline-step>
				<span class="timeline-dot" data-timeline-dot aria-hidden="true"></span>
				<article class="tech-card job-card">
					<header class="job-header">
						<div>
							<h3 class="job-title">${escapeHtml(job.title)}</h3>
							<p class="job-company">${escapeHtml(job.company)}</p>
						</div>
						<p class="case-period">${escapeHtml(job.period)}</p>
					</header>
					${descriptionHtml}
					${projectsHtml}
					${highlightsHtml}
					<ul class="stack-list" aria-label="${escapeAttr(ui.labels.stack)}">
						${stackHtml}
					</ul>
				</article>
			</li>`;
		})
		.join("\n\t\t\t");

	const prev = experience.previousExperience;
	const previousHtml = `<details class="details-panel">
		<summary class="details-summary">
			<span class="details-summary-main">
				<span class="details-title">${escapeHtml(prev.title)}</span>
				<span class="case-period">${escapeHtml(prev.period)}</span>
			</span>
			${renderIcon("chevron", "details-chevron")}
		</summary>
		<div class="details-body">
			<p class="details-skills"><strong>${escapeHtml(ui.labels.skillsAcquired)}:</strong> ${escapeHtml(prev.skillsAcquired)}</p>
			<ul class="previous-list">
				${prev.positions
					.map(
						(pos) => `<li class="previous-row">
							<div>
								<span class="previous-role">${escapeHtml(pos.title)}</span>
								<span class="previous-company">${escapeHtml(pos.company)}</span>
							</div>
							<span class="case-period">${escapeHtml(pos.period)}</span>
						</li>`,
					)
					.join("\n\t\t\t\t")}
			</ul>
		</div>
	</details>`;

	const hardSkillsHtml = skills.hardSkills.categories
		.map(
			(cat) => `<div class="skill-group">
				<h3 class="skill-group-title">${escapeHtml(cat.name)}</h3>
				<ul class="skill-list">
					${cat.items
						.map(
							(entry) => `<li class="skill-row">
								<span class="skill-name">${escapeHtml(entry.name)}</span>
								<span class="skill-years">${escapeHtml(entry.experience)}</span>
							</li>`,
						)
						.join("")}
				</ul>
			</div>`,
		)
		.join("\n\t\t\t");

	const softSkillsHtml = skills.softSkills.items
		.map((item) => `<li class="stack-tag">${escapeHtml(item)}</li>`)
		.join("");

	const degreesHtml = education.degrees
		.map(
			(degree) => `<li class="cv-degree-item">
				<p class="degree-course">${escapeHtml(degree.course)}</p>
				<p class="degree-institution">${escapeHtml(degree.institution)}</p>
				<p class="case-period">${escapeHtml(degree.period)} · ${escapeHtml(degree.status)}</p>
			</li>`,
		)
		.join("\n\t\t\t\t\t");

	const certificationsHtml = education.certifications
		.map((cert) => `<li>${escapeHtml(cert)}</li>`)
		.join("\n\t\t\t\t\t");

	const languagesHtml = education.languages
		.map(
			(lang) => `<li class="skill-row">
				<span class="skill-name">${escapeHtml(lang.name)}</span>
				<span class="skill-years">${escapeHtml(lang.level)}</span>
			</li>`,
		)
		.join("\n\t\t\t\t\t");

	const bodyContent = `${renderHeader({ locale, currentRoute: "cv", alternateHref: altPath, avatarHref: ctx.assets.avatarImageHref })}
	<main id="main-content" class="page-main">
		<div class="container">
			<div class="cv-sheet">
				<header class="cv-print-header">
					<div class="cv-print-identity cv-identity-row">
						<img class="cv-print-avatar" src="${escapeAttr(ctx.assets.avatarImageHref)}" alt="" width="48" height="48">
						<div>
							<p class="cv-print-name">${escapeHtml(profile.name)}</p>
							<p class="cv-print-role">${escapeHtml(profile.title)}</p>
						</div>
					</div>
					<ul class="cv-print-contacts">
						<li>${escapeHtml(profile.contact.email)}</li>
						<li>${escapeHtml(profile.contact.phone)}</li>
						<li>linkedin.com/in/joaovitordejesusoliveira</li>
						<li>github.com/joaovjo</li>
						<li>joaovjo.com.br</li>
					</ul>
				</header>

				<div class="cv-layout">
					<aside class="cv-sidebar" aria-labelledby="cv-title">
						<div class="cv-sidebar-head">
							<div class="cv-identity-row">
								<img class="cv-avatar" src="${escapeAttr(ctx.assets.avatarImageHref)}" alt="${escapeAttr(profile.name)}" width="64" height="64" decoding="async">
								<div>
									<h1 id="cv-title" class="cv-name" data-hero-stagger>${escapeHtml(profile.name)}</h1>
									<p class="hero-role">${escapeHtml(profile.title)}</p>
								</div>
							</div>
							<div class="cv-actions">
								<button type="button" class="btn btn-primary" data-print-cv data-magnetic>
									${renderIcon("printer")}
									<span>${escapeHtml(copy.cv.printAction)}</span>
								</button>
								<a class="btn btn-secondary" href="${escapeAttr(altPath)}" hreflang="${escapeAttr(getAlternateLocale(locale))}">
									${escapeHtml(altLocaleLabel)}
								</a>
							</div>
						</div>

						<ul class="cv-contact-strip">
							<li><a href="mailto:${escapeAttr(profile.contact.email)}">${renderIcon("email")} <span>${escapeHtml(profile.contact.email)}</span></a></li>
							<li><a href="tel:${escapeAttr(profile.contact.phone.replace(/\s+/g, ""))}">${renderIcon("phone")} <span>${escapeHtml(profile.contact.phone)}</span></a></li>
							<li><a href="${escapeAttr(profile.contact.linkedin)}" target="_blank" rel="noopener noreferrer">${renderIcon("linkedin")} <span>LinkedIn</span></a></li>
							<li><a href="${escapeAttr(profile.contact.github)}" target="_blank" rel="noopener noreferrer">${renderIcon("github")} <span>GitHub</span></a></li>
						</ul>

						<section class="cv-side-section" aria-labelledby="cv-summary-title">
							<h2 id="cv-summary-title" class="cv-side-title">${escapeHtml(ui.sections.summary)}</h2>
							<p class="cv-summary-text">${escapeHtml(profile.summary.trim())}</p>
						</section>

						<section class="cv-side-section" aria-labelledby="cv-education-title">
							<h2 id="cv-education-title" class="cv-side-title">${escapeHtml(ui.sections.education)}</h2>
							<ul class="cv-degree-list">
								${degreesHtml}
							</ul>
						</section>

						<section class="cv-side-section" aria-labelledby="cv-certifications-title">
							<h2 id="cv-certifications-title" class="cv-side-title">${escapeHtml(ui.sections.certifications)}</h2>
							<ul class="cert-list">
								${certificationsHtml}
							</ul>
						</section>

						<section class="cv-side-section" aria-labelledby="cv-languages-title">
							<h2 id="cv-languages-title" class="cv-side-title">${escapeHtml(ui.sections.languages)}</h2>
							<ul class="skill-list">
								${languagesHtml}
							</ul>
						</section>
					</aside>

					<div class="cv-main">
						<section class="cv-section" aria-labelledby="cv-experience-title">
							<h2 id="cv-experience-title" class="section-title">${escapeHtml(ui.sections.experience)}</h2>
							<div class="timeline-container" data-scroll-timeline>
								<div class="timeline-track" aria-hidden="true">
									<div class="timeline-fill" data-timeline-fill></div>
								</div>
								<ol class="timeline-list">
									${jobsHtml}
								</ol>
							</div>
							<div class="cv-previous-wrap">
								${previousHtml}
							</div>
						</section>

						<section class="cv-section" aria-labelledby="cv-skills-title">
							<h2 id="cv-skills-title" class="section-title">${escapeHtml(ui.sections.skills)}</h2>
							<div class="skills-matrix skills-matrix--cv">
								${hardSkillsHtml}
							</div>
							<div class="soft-skills-block">
								<h3 class="skill-group-title">${escapeHtml(skills.softSkills.title)}</h3>
								<ul class="stack-list">
									${softSkillsHtml}
								</ul>
							</div>
						</section>
					</div>
				</div>
			</div>
		</div>
	</main>
	${renderFooter(locale, dataset)}`;

	return renderDocument({
		ctx,
		locale,
		title: copy.meta.cvTitle,
		description: copy.meta.cvDescription,
		canonicalPath,
		alternatePtPath: ptPath,
		alternateEnPath: enPath,
		ogType: "website",
		jsonLd: [buildPersonJsonLd(dataset, ctx.siteUrl)],
		bodyContent,
		bodyClass: "page-cv",
	});
}
