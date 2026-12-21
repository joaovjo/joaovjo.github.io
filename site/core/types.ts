export type Locale = "pt-BR" | "en";

export type RouteKey = "home" | "portfolio" | "blog" | "cv";

export type PortfolioCategory =
	"all" | "government" | "backend" | "independent";

export interface ProfileContact {
	phone: string;
	email: string;
	linkedin: string;
	github: string;
}

export interface ProfileData {
	name: string;
	title: string;
	contact: ProfileContact;
	summary: string;
}

export interface ProjectItem {
	role: string;
	period: string;
	description: string;
	highlights: string[];
}

export interface JobItem {
	title: string;
	company: string;
	period: string;
	periodStart: string;
	periodEnd: string | null;
	type: string;
	stack: string[];
	projects?: ProjectItem[];
	description?: string;
	highlights?: string[];
}

export interface PreviousPosition {
	title: string;
	company: string;
	period: string;
}

export interface PreviousExperience {
	title: string;
	period: string;
	skillsAcquired: string;
	positions: PreviousPosition[];
}

export interface ExperienceData {
	jobs: JobItem[];
	previousExperience: PreviousExperience;
}

export interface DegreeItem {
	course: string;
	institution: string;
	period: string;
	periodStart: string;
	periodEnd?: string;
	type: string;
	status: string;
}

export interface LanguageItem {
	name: string;
	level: string;
	code: string;
}

export interface EducationData {
	degrees: DegreeItem[];
	certifications: string[];
	languages: LanguageItem[];
}

export interface SkillEntry {
	name: string;
	experience: string;
}

export interface SkillCategory {
	name: string;
	icon: string;
	items: SkillEntry[];
}

export interface SkillsData {
	hardSkills: {
		title: string;
		categories: SkillCategory[];
	};
	softSkills: {
		title: string;
		items: string[];
	};
}

export interface UiYamlData {
	meta: {
		title: string;
		description: string;
	};
	sections: {
		summary: string;
		skills: string;
		experience: string;
		education: string;
		certifications: string;
		languages: string;
	};
	actions: {
		downloadPdf: string;
		switchLang: string;
		lightMode: string;
		darkMode: string;
		viewMore: string;
		viewLess: string;
	};
	labels: {
		present: string;
		previousExperience: string;
		skillsAcquired: string;
		projects: string;
		stack: string;
		highlights: string;
		allRightsReserved: string;
	};
}

export interface PortfolioCase {
	id: string;
	index: string;
	title: string;
	organization: string;
	period: string;
	description: string;
	highlights: string[];
	stack: string[];
	categories: Exclude<PortfolioCategory, "all">[];
	summaryTag?: string;
	diagram?: "portal-156" | "meilisearch";
}

export interface LocaleDataset {
	locale: Locale;
	profile: ProfileData;
	experience: ExperienceData;
	education: EducationData;
	skills: SkillsData;
	ui: UiYamlData;
	portfolioCases: PortfolioCase[];
	portfolioStacks: string[];
}

export interface BlogFrontmatter {
	title: string;
	description: string;
	date: string;
	updated?: string;
	tags: string[];
	draft?: boolean;
}

export interface BlogHeading {
	depth: 2 | 3;
	id: string;
	text: string;
}

export interface BlogPost {
	slug: string;
	locale: Locale;
	frontmatter: BlogFrontmatter;
	html: string;
	headings: BlogHeading[];
	readingMinutes: number;
	wordCount: number;
}

export interface SiteBuildContext {
	siteUrl: string;
	datasets: Record<Locale, LocaleDataset>;
	posts: Record<Locale, BlogPost[]>;
	assets: {
		cssHref: string;
		jsHref: string;
		avatarImageHref: string;
	};
	devMode?: boolean;
}
