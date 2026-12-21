import { join } from "node:path";
import { LOCALES } from "./copy.ts";
import type {
	EducationData,
	ExperienceData,
	JobItem,
	Locale,
	LocaleDataset,
	PortfolioCase,
	ProfileData,
	ProjectItem,
	SkillsData,
	UiYamlData,
} from "./types.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertString(value: unknown, field: string, context: string): string {
	if (typeof value !== "string" || value.trim().length === 0) {
		throw new Error(`Invalid or missing string field "${field}" in ${context}`);
	}
	return value;
}

function assertStringArray(
	value: unknown,
	field: string,
	context: string,
): string[] {
	if (
		!Array.isArray(value) ||
		!value.every((item) => typeof item === "string")
	) {
		throw new Error(
			`Invalid or missing string[] field "${field}" in ${context}`,
		);
	}
	return value;
}

async function readYamlFile(filePath: string): Promise<unknown> {
	const file = Bun.file(filePath);
	if (!(await file.exists())) {
		throw new Error(`Required data file not found: ${filePath}`);
	}
	const raw = await file.text();
	return Bun.YAML.parse(raw);
}

function validateProfile(data: unknown, context: string): ProfileData {
	if (!isRecord(data)) {
		throw new Error(`Invalid profile object in ${context}`);
	}
	const contact = data.contact;
	if (!isRecord(contact)) {
		throw new Error(`Invalid contact object in ${context}`);
	}
	return {
		name: assertString(data.name, "name", context),
		title: assertString(data.title, "title", context),
		summary: assertString(data.summary, "summary", context).trim(),
		contact: {
			phone: assertString(contact.phone, "contact.phone", context),
			email: assertString(contact.email, "contact.email", context),
			linkedin: assertString(contact.linkedin, "contact.linkedin", context),
			github: assertString(contact.github, "contact.github", context),
		},
	};
}

function validateExperience(data: unknown, context: string): ExperienceData {
	if (!isRecord(data)) {
		throw new Error(`Invalid experience object in ${context}`);
	}
	if (!Array.isArray(data.jobs) || data.jobs.length === 0) {
		throw new Error(`Missing jobs array in ${context}`);
	}
	const jobs: JobItem[] = data.jobs.map((job, idx) => {
		if (!isRecord(job)) {
			throw new Error(`Invalid job[${idx}] in ${context}`);
		}
		const projects = Array.isArray(job.projects)
			? job.projects.map((p, pIdx): ProjectItem => {
					if (!isRecord(p)) {
						throw new Error(
							`Invalid job[${idx}].projects[${pIdx}] in ${context}`,
						);
					}
					return {
						role: assertString(
							p.role,
							`job[${idx}].projects[${pIdx}].role`,
							context,
						),
						period: assertString(
							p.period,
							`job[${idx}].projects[${pIdx}].period`,
							context,
						),
						description: assertString(
							p.description,
							`job[${idx}].projects[${pIdx}].description`,
							context,
						),
						highlights: assertStringArray(
							p.highlights,
							`job[${idx}].projects[${pIdx}].highlights`,
							context,
						),
					};
				})
			: undefined;

		return {
			title: assertString(job.title, `jobs[${idx}].title`, context),
			company: assertString(job.company, `jobs[${idx}].company`, context),
			period: assertString(job.period, `jobs[${idx}].period`, context),
			periodStart: assertString(
				job.periodStart,
				`jobs[${idx}].periodStart`,
				context,
			),
			periodEnd:
				typeof job.periodEnd === "string" || job.periodEnd === null
					? job.periodEnd
					: null,
			type: assertString(job.type, `jobs[${idx}].type`, context),
			stack: assertStringArray(job.stack, `jobs[${idx}].stack`, context),
			...(projects ? { projects } : {}),
			...(typeof job.description === "string"
				? { description: job.description }
				: {}),
			...(Array.isArray(job.highlights)
				? {
						highlights: assertStringArray(
							job.highlights,
							`jobs[${idx}].highlights`,
							context,
						),
					}
				: {}),
		};
	});

	const prev = data.previousExperience;
	if (!isRecord(prev) || !Array.isArray(prev.positions)) {
		throw new Error(`Invalid previousExperience in ${context}`);
	}

	return {
		jobs,
		previousExperience: {
			title: assertString(prev.title, "previousExperience.title", context),
			period: assertString(prev.period, "previousExperience.period", context),
			skillsAcquired: assertString(
				prev.skillsAcquired,
				"previousExperience.skillsAcquired",
				context,
			),
			positions: prev.positions.map((pos, idx) => {
				if (!isRecord(pos)) {
					throw new Error(
						`Invalid previousExperience.positions[${idx}] in ${context}`,
					);
				}
				return {
					title: assertString(pos.title, `positions[${idx}].title`, context),
					company: assertString(
						pos.company,
						`positions[${idx}].company`,
						context,
					),
					period: assertString(pos.period, `positions[${idx}].period`, context),
				};
			}),
		},
	};
}

function validateEducation(data: unknown, context: string): EducationData {
	if (!isRecord(data)) {
		throw new Error(`Invalid education object in ${context}`);
	}
	if (!Array.isArray(data.degrees) || !Array.isArray(data.languages)) {
		throw new Error(`Invalid degrees or languages array in ${context}`);
	}
	return {
		degrees: data.degrees.map((deg, idx) => {
			if (!isRecord(deg)) {
				throw new Error(`Invalid degrees[${idx}] in ${context}`);
			}
			return {
				course: assertString(deg.course, `degrees[${idx}].course`, context),
				institution: assertString(
					deg.institution,
					`degrees[${idx}].institution`,
					context,
				),
				period: assertString(deg.period, `degrees[${idx}].period`, context),
				periodStart: assertString(
					deg.periodStart,
					`degrees[${idx}].periodStart`,
					context,
				),
				...(typeof deg.periodEnd === "string"
					? { periodEnd: deg.periodEnd }
					: {}),
				type: assertString(deg.type, `degrees[${idx}].type`, context),
				status: assertString(deg.status, `degrees[${idx}].status`, context),
			};
		}),
		certifications: assertStringArray(
			data.certifications,
			"certifications",
			context,
		),
		languages: data.languages.map((lang, idx) => {
			if (!isRecord(lang)) {
				throw new Error(`Invalid languages[${idx}] in ${context}`);
			}
			return {
				name: assertString(lang.name, `languages[${idx}].name`, context),
				level: assertString(lang.level, `languages[${idx}].level`, context),
				code: assertString(lang.code, `languages[${idx}].code`, context),
			};
		}),
	};
}

function validateSkills(data: unknown, context: string): SkillsData {
	if (!isRecord(data)) {
		throw new Error(`Invalid skills object in ${context}`);
	}
	const hard = data.hardSkills;
	const soft = data.softSkills;
	if (!isRecord(hard) || !Array.isArray(hard.categories) || !isRecord(soft)) {
		throw new Error(`Invalid hardSkills or softSkills in ${context}`);
	}
	return {
		hardSkills: {
			title: assertString(hard.title, "hardSkills.title", context),
			categories: hard.categories.map((cat, idx) => {
				if (!isRecord(cat) || !Array.isArray(cat.items)) {
					throw new Error(
						`Invalid hardSkills.categories[${idx}] in ${context}`,
					);
				}
				return {
					name: assertString(cat.name, `categories[${idx}].name`, context),
					icon: assertString(cat.icon, `categories[${idx}].icon`, context),
					items: cat.items.map((item, iIdx) => {
						if (!isRecord(item)) {
							throw new Error(
								`Invalid hardSkills.categories[${idx}].items[${iIdx}] in ${context}`,
							);
						}
						return {
							name: assertString(item.name, `items[${iIdx}].name`, context),
							experience: assertString(
								item.experience,
								`items[${iIdx}].experience`,
								context,
							),
						};
					}),
				};
			}),
		},
		softSkills: {
			title: assertString(soft.title, "softSkills.title", context),
			items: assertStringArray(soft.items, "softSkills.items", context),
		},
	};
}

function validateUi(data: unknown, context: string): UiYamlData {
	if (
		!isRecord(data) ||
		!isRecord(data.meta) ||
		!isRecord(data.sections) ||
		!isRecord(data.actions) ||
		!isRecord(data.labels)
	) {
		throw new Error(`Invalid ui.yaml object in ${context}`);
	}
	return {
		meta: {
			title: assertString(data.meta.title, "meta.title", context),
			description: assertString(
				data.meta.description,
				"meta.description",
				context,
			),
		},
		sections: {
			summary: assertString(data.sections.summary, "sections.summary", context),
			skills: assertString(data.sections.skills, "sections.skills", context),
			experience: assertString(
				data.sections.experience,
				"sections.experience",
				context,
			),
			education: assertString(
				data.sections.education,
				"sections.education",
				context,
			),
			certifications: assertString(
				data.sections.certifications,
				"sections.certifications",
				context,
			),
			languages: assertString(
				data.sections.languages,
				"sections.languages",
				context,
			),
		},
		actions: {
			downloadPdf: assertString(
				data.actions.downloadPdf,
				"actions.downloadPdf",
				context,
			),
			switchLang: assertString(
				data.actions.switchLang,
				"actions.switchLang",
				context,
			),
			lightMode: assertString(
				data.actions.lightMode,
				"actions.lightMode",
				context,
			),
			darkMode: assertString(
				data.actions.darkMode,
				"actions.darkMode",
				context,
			),
			viewMore: assertString(
				data.actions.viewMore,
				"actions.viewMore",
				context,
			),
			viewLess: assertString(
				data.actions.viewLess,
				"actions.viewLess",
				context,
			),
		},
		labels: {
			present: assertString(data.labels.present, "labels.present", context),
			previousExperience: assertString(
				data.labels.previousExperience,
				"labels.previousExperience",
				context,
			),
			skillsAcquired: assertString(
				data.labels.skillsAcquired,
				"labels.skillsAcquired",
				context,
			),
			projects: assertString(data.labels.projects, "labels.projects", context),
			stack: assertString(data.labels.stack, "labels.stack", context),
			highlights: assertString(
				data.labels.highlights,
				"labels.highlights",
				context,
			),
			allRightsReserved: assertString(
				data.labels.allRightsReserved,
				"labels.allRightsReserved",
				context,
			),
		},
	};
}

function findProject(job: JobItem, keyword: string): ProjectItem {
	const found = job.projects?.find((p) =>
		p.role.toLowerCase().includes(keyword.toLowerCase()),
	);
	if (!found) {
		throw new Error(`Expected project matching "${keyword}" in ${job.company}`);
	}
	return found;
}

function derivePortfolioCases(
	experience: ExperienceData,
	locale: Locale,
): PortfolioCase[] {
	const cityHallJob = experience.jobs[0];
	const freelanceJob = experience.jobs[1];

	if (!cityHallJob || !freelanceJob) {
		throw new Error(
			`Expected at least 2 jobs in experience.yaml for locale ${locale}`,
		);
	}

	const portal156 = findProject(cityHallJob, "portal 156");
	const meilisearch = findProject(cityHallJob, "meilisearch");
	const support = findProject(
		cityHallJob,
		locale === "en" ? "remote technical support" : "suporte técnico remoto",
	);

	return [
		{
			id: "portal-156",
			index: "01",
			title: portal156.role,
			organization: cityHallJob.company,
			period: portal156.period,
			description: portal156.description,
			highlights: portal156.highlights,
			stack: [
				"Python",
				"Django",
				"PostgreSQL",
				"SuiteCRM",
				"Docker",
				"Portainer CE",
			],
			categories: ["government", "backend"],
			summaryTag: "Django · SuiteCRM v4",
			diagram: "portal-156",
		},
		{
			id: "meilisearch",
			index: "02",
			title: meilisearch.role,
			organization: cityHallJob.company,
			period: meilisearch.period,
			description: meilisearch.description,
			highlights: meilisearch.highlights,
			stack: [
				"PHP",
				"ReactPHP",
				"PHP Fibers",
				"WordPress",
				"Meilisearch",
				"Docker",
			],
			categories: ["government", "backend"],
			summaryTag: "PHP 8.2 · Meilisearch",
			diagram: "meilisearch",
		},
		{
			id: "suporte-tecnico",
			index: "03",
			title: support.role,
			organization: cityHallJob.company,
			period: support.period,
			description: support.description,
			highlights: support.highlights,
			stack: [],
			categories: ["government"],
			summaryTag: locale === "en" ? "N0/N1 Support" : "Suporte N0/N1",
		},
		{
			id: "freelance",
			index: "04",
			title:
				locale === "en"
					? "Freelance Software Development"
					: "Desenvolvimento de Software Autônomo",
			organization:
				locale === "en" ? "Independent / Freelance" : "Autônomo / Freelance",
			period: freelanceJob.period,
			description: freelanceJob.description ?? "",
			highlights: freelanceJob.highlights ?? [],
			stack: [...freelanceJob.stack],
			categories: ["backend", "independent"],
			summaryTag: "PHP · Laravel · Docker",
		},
	];
}

function derivePortfolioStacks(cases: PortfolioCase[]): string[] {
	const seen = new Set<string>();
	const result: string[] = [];
	for (const item of cases) {
		for (const tech of item.stack) {
			if (!seen.has(tech)) {
				seen.add(tech);
				result.push(tech);
			}
		}
	}
	return result;
}

export async function loadLocaleData(
	locale: Locale,
	dataRoot = join(process.cwd(), "data"),
): Promise<LocaleDataset> {
	const dir = join(dataRoot, locale);
	const [profileRaw, experienceRaw, educationRaw, skillsRaw, uiRaw] =
		await Promise.all([
			readYamlFile(join(dir, "profile.yaml")),
			readYamlFile(join(dir, "experience.yaml")),
			readYamlFile(join(dir, "education.yaml")),
			readYamlFile(join(dir, "skills.yaml")),
			readYamlFile(join(dir, "ui.yaml")),
		]);

	const profile = validateProfile(profileRaw, `${locale}/profile.yaml`);
	const experience = validateExperience(
		experienceRaw,
		`${locale}/experience.yaml`,
	);
	const education = validateEducation(educationRaw, `${locale}/education.yaml`);
	const skills = validateSkills(skillsRaw, `${locale}/skills.yaml`);
	const ui = validateUi(uiRaw, `${locale}/ui.yaml`);
	const portfolioCases = derivePortfolioCases(experience, locale);
	const portfolioStacks = derivePortfolioStacks(portfolioCases);

	return {
		locale,
		profile,
		experience,
		education,
		skills,
		ui,
		portfolioCases,
		portfolioStacks,
	};
}

export async function loadSiteData(
	dataRoot = join(process.cwd(), "data"),
): Promise<Record<Locale, LocaleDataset>> {
	const entries = await Promise.all(
		LOCALES.map(
			async (locale) =>
				[locale, await loadLocaleData(locale, dataRoot)] as const,
		),
	);
	return Object.fromEntries(entries) as Record<Locale, LocaleDataset>;
}
