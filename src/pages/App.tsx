import {
	CaretDown,
	CaretUp,
	EnvelopeSimple,
	FilePdf,
	GithubLogo,
	LinkedinLogo,
	Phone,
} from "@phosphor-icons/react";
import { use, useState } from "react";
import { ModeToggle } from "@/components/mode-toggle";
import { ThemeProvider } from "@/components/theme-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PortfolioContext } from "@/context/portfolio-context";

// ─── Sub-components ──────────────────────────────────────────────────────────

function ContactLink({
	href,
	icon,
	label,
}: {
	href: string;
	icon: React.ReactNode;
	label: string;
}) {
	return (
		<a
			href={href}
			target={href.startsWith("http") ? "_blank" : undefined}
			rel="noopener noreferrer"
			className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
		>
			{icon}
			<span>{label}</span>
		</a>
	);
}

function SectionTitle({ children }: { children: React.ReactNode }) {
	return (
		<h2 className="text-lg font-semibold text-foreground tracking-tight mb-4">
			{children}
		</h2>
	);
}

// Hard skill badge – name bold + years muted
function SkillBadge({ name, years }: { name: string; years?: string }) {
	return (
		<span className="group inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground whitespace-nowrap">
			{name}
			{years && (
				<span className="text-muted-foreground text-[10px] opacity-70">
					({years})
				</span>
			)}
		</span>
	);
}

// Outline badge for certifications / dates
function OutlineBadge({ children }: { children: React.ReactNode }) {
	return (
		<span className="inline-flex items-center rounded-md border border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground whitespace-nowrap">
			{children}
		</span>
	);
}

// Collapsible experience card
function ExperienceCard({ lang }: { lang: "en" | "pt-BR" }) {
	const [openProjects, setOpenProjects] = useState(true);
	const [openPrevious, setOpenPrevious] = useState(false);

	const t = {
		en: {
			role1: "IT Intern",
			company1: "Sorocaba City Hall",
			date1: "September 2024 – October 2025",
			tech1: [
				"Python",
				"Django",
				"PostgreSQL",
				"PHP",
				"SuiteCRM",
				"WordPress",
				"Docker",
				"Portainer CE",
			],
			projects: "Projects",
			proj1Title: "Backend Developer – Portal 156",
			proj1Date: "Dec/2024 – Jun/2025",
			proj1Desc:
				"Responsible for integrating the citizen service system with government CRM for process automation.",
			proj1Bullets: [
				"Development of Django + SuiteCRM API v4 REST integration layer implementing authentication, custom endpoints, and robust error handling.",
				"Integrated system delivered to production automating the citizen service workflow.",
			],
			proj2Title: "WordPress Developer – Meilisearch Plugin",
			proj2Date: "Jul – Oct/2025",
			proj2Desc:
				"Development of custom plugin to implement advanced search overcoming native WordPress limitations.",
			proj2Bullets: [
				"Utilization of PHP 8.2 with ReactPHP and PHP Fibers for asynchronous programming, automatic content synchronization with Meilisearch indexes, and query optimization.",
				"Delivery of solution with significantly superior performance using modern PHP development techniques.",
			],
			proj3Title: "Remote Technical Support",
			proj3Date: "Sep – Nov/2024",
			proj3Desc: "Ticket triage and N0/N1 remote support.",
			role2: "Software Developer",
			company2: "Freelance",
			date2: "2020 – Present",
			tech2: [
				"PHP",
				"Laravel",
				"MySQL",
				"SQL Server",
				"Docker",
				"Git",
				"Linux",
				"HTML",
				"CSS",
				"JavaScript/TypeScript",
				"Bootstrap",
				"Tailwind CSS",
				"C#",
				"Windows Forms",
				"MariaDB",
				"PostgreSQL",
			],
			desc2:
				"Continuous development of practical projects for technical improvement and portfolio building.",
			bullets2: [
				"Creation of complete web applications using PHP 8.x and Laravel framework, implementation of RESTful APIs, relational database architecture design (MySQL/SQL Server), containerization with Docker, and responsive interface development.",
				"Application of agile methodologies, code best practices (SOLID, DRY, KISS), and version control with Git.",
			],
			role3: "Previous Experience in Retail and Customer Service",
			date3: "2016 – 2024",
			bullets3: [
				"CX and Business Specialist | SX Negócios (Jun 2024 – Sep 2024)",
				"Sales Promoter | Dois Cunhados Hortifruti (Aug 2023 – Oct 2023)",
				"Entry and Exit Controller | Valle RH (Aug 2022 – Jul 2023)",
				"Stock Clerk | O Boticário (Sep 2021 – Dec 2021)",
				"Optical Consultant | Óticas Santês (Nov 2020 – May 2021)",
				"Perishables Stocker and Bagger | Comercial Esperança (Feb 2016 – Apr 2020)",
			],
		},
		"pt-BR": {
			role1: "Estagiário de TI",
			company1: "Prefeitura Municipal de Sorocaba",
			date1: "Setembro 2024 – Outubro 2025",
			tech1: [
				"Python",
				"Django",
				"PostgreSQL",
				"PHP",
				"SuiteCRM",
				"WordPress",
				"Docker",
				"Portainer CE",
			],
			projects: "Projetos",
			proj1Title: "Desenvolvedor Backend – Portal 156",
			proj1Date: "Dez/2024 – Jun/2025",
			proj1Desc:
				"Responsável pela integração do sistema de atendimento ao cidadão com CRM governamental para automatização de processos.",
			proj1Bullets: [
				"Desenvolvimento da camada de integração Django + SuiteCRM API v4 REST implementando autenticação, endpoints personalizados e tratamento robusto de erros.",
				"Sistema integrado entregue em produção automatizando o fluxo de atendimento ao cidadão.",
			],
			proj2Title: "Desenvolvedor WordPress – Plugin Meilisearch",
			proj2Date: "Jul – Out/2025",
			proj2Desc:
				"Desenvolvimento de plugin customizado para implementar busca avançada superando limitações nativas do WordPress.",
			proj2Bullets: [
				"Utilização de PHP 8.2 com ReactPHP e PHP Fibers para programação assíncrona, sincronização automática de conteúdo com índices Meilisearch e otimização de queries.",
				"Entrega de solução com performance significativamente superior utilizando técnicas modernas de desenvolvimento PHP.",
			],
			proj3Title: "Suporte Técnico Remoto",
			proj3Date: "Set – Nov/2024",
			proj3Desc: "Triagem de chamados e atendimento remoto N0/N1.",
			role2: "Desenvolvedor de Software",
			company2: "Autônomo",
			date2: "2020 – Presente",
			tech2: [
				"PHP",
				"Laravel",
				"MySQL",
				"SQL Server",
				"Docker",
				"Git",
				"Linux",
				"HTML",
				"CSS",
				"JavaScript/TypeScript",
				"Bootstrap",
				"Tailwind CSS",
				"C#",
				"Windows Forms",
				"MariaDB",
				"PostgreSQL",
			],
			desc2:
				"Desenvolvimento contínuo de projetos práticos para aprimoramento técnico e construção de portfólio.",
			bullets2: [
				"Criação de aplicações web completas utilizando PHP 8.x e Laravel framework, implementação de APIs RESTful, projeto de arquiteturas de bancos relacionais (MySQL/SQL Server), containerização com Docker e desenvolvimento de interfaces responsivas.",
				"Aplicação de metodologias ágeis, boas práticas de código (SOLID, DRY, KISS) e controle de versão com Git.",
			],
			role3: "Experiências Anteriores em Varejo e Atendimento",
			date3: "2016 – 2024",
			bullets3: [
				"CX and Business Specialist | SX Negócios (Jun 2024 – Set 2024)",
				"Promotor de Vendas | Dois Cunhados Hortifruti (Ago 2023 – Out 2023)",
				"Controlador de Entrada e Saída | Valle RH (Ago 2022 – Jul 2023)",
				"Auxiliar de Estoque | O Boticário (Set 2021 – Dez 2021)",
				"Consultor Óptico | Óticas Santês (Nov 2020 – Mai 2021)",
				"Estoquista e Empacotador | Comercial Esperança (Fev 2016 – Abr 2020)",
			],
		},
	}[lang];

	return (
		<div className="relative timeline-container">
			{/* Vertical line */}
			<div className="timeline-line" />

			{/* ── Job 1 ── */}
			<div className="relative mb-6">
				<div className="timeline-dot">
					<div className="timeline-dot-inner" />
				</div>
				<Card className="border border-border bg-card shadow-sm hover:shadow-md hover:border-ring/50 transition-all duration-200">
					<CardContent className="p-5">
						<div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
							<div>
								<h3 className="font-semibold text-card-foreground text-sm">
									{t.role1}
								</h3>
								<p className="text-xs text-muted-foreground mt-0.5">
									{t.company1}
								</p>
							</div>
							<OutlineBadge>{t.date1}</OutlineBadge>
						</div>
						<div className="flex flex-wrap gap-1 mb-3">
							{t.tech1.map((tech) => (
								<SkillBadge key={tech} name={tech} />
							))}
						</div>
						<button
							type="button"
							onClick={() => setOpenProjects(!openProjects)}
							className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mb-3 cursor-pointer"
						>
							{t.projects}
							{openProjects ? <CaretUp size={12} /> : <CaretDown size={12} />}
						</button>
						{openProjects && (
							<div className="space-y-4">
								{/* Project 1 */}
								<div className="project-indent">
									<div className="flex items-start justify-between gap-2 mb-1">
										<h4 className="text-xs font-semibold text-card-foreground">
											{t.proj1Title}
										</h4>
										<span className="text-[10px] text-muted-foreground whitespace-nowrap">
											{t.proj1Date}
										</span>
									</div>
									<p className="text-xs text-muted-foreground mb-1">
										{t.proj1Desc}
									</p>
									<ul className="list-disc list-inside space-y-0.5 text-xs text-muted-foreground">
										{t.proj1Bullets.map((b) => (
											<li key={b}>{b}</li>
										))}
									</ul>
								</div>
								{/* Project 2 */}
								<div className="project-indent">
									<div className="flex items-start justify-between gap-2 mb-1">
										<h4 className="text-xs font-semibold text-card-foreground">
											{t.proj2Title}
										</h4>
										<span className="text-[10px] text-muted-foreground whitespace-nowrap">
											{t.proj2Date}
										</span>
									</div>
									<p className="text-xs text-muted-foreground mb-1">
										{t.proj2Desc}
									</p>
									<ul className="list-disc list-inside space-y-0.5 text-xs text-muted-foreground">
										{t.proj2Bullets.map((b) => (
											<li key={b}>{b}</li>
										))}
									</ul>
								</div>
								{/* Project 3 */}
								<div className="project-indent">
									<div className="flex items-start justify-between gap-2 mb-1">
										<h4 className="text-xs font-semibold text-card-foreground">
											{t.proj3Title}
										</h4>
										<span className="text-[10px] text-muted-foreground whitespace-nowrap">
											{t.proj3Date}
										</span>
									</div>
									<p className="text-xs text-muted-foreground">{t.proj3Desc}</p>
								</div>
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{/* ── Job 2 ── */}
			<div className="relative mb-6">
				<div className="timeline-dot">
					<div className="timeline-dot-inner" />
				</div>
				<Card className="border border-border bg-card shadow-sm hover:shadow-md hover:border-ring/50 transition-all duration-200">
					<CardContent className="p-5">
						<div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
							<div>
								<h3 className="font-semibold text-card-foreground text-sm">
									{t.role2}
								</h3>
								<p className="text-xs text-muted-foreground mt-0.5">
									{t.company2}
								</p>
							</div>
							<OutlineBadge>{t.date2}</OutlineBadge>
						</div>
						<div className="flex flex-wrap gap-1 mb-3">
							{t.tech2.map((tech) => (
								<SkillBadge key={tech} name={tech} />
							))}
						</div>
						<p className="text-xs text-muted-foreground mb-2">{t.desc2}</p>
						<ul className="list-disc list-inside space-y-1 text-xs text-muted-foreground">
							{t.bullets2.map((b) => (
								<li key={b}>{b}</li>
							))}
						</ul>
					</CardContent>
				</Card>
			</div>

			{/* ── Job 3 (collapsible) ── */}
			<div className="relative mb-2">
				<div className="timeline-dot">
					<div className="w-2 h-2 rounded-full bg-muted-foreground/40" />
				</div>
				<Card className="border border-border bg-card shadow-sm hover:shadow-md transition-all duration-200">
					<CardContent className="p-5">
						<button
							type="button"
							onClick={() => setOpenPrevious(!openPrevious)}
							className="w-full flex items-start justify-between gap-2 cursor-pointer text-left"
						>
							<div>
								<h3 className="font-semibold text-card-foreground text-sm">
									{t.role3}
								</h3>
								<p className="text-xs text-muted-foreground mt-0.5">
									{t.date3}
								</p>
							</div>
							{openPrevious ? (
								<CaretUp
									size={14}
									className="text-muted-foreground mt-0.5 shrink-0"
								/>
							) : (
								<CaretDown
									size={14}
									className="text-muted-foreground mt-0.5 shrink-0"
								/>
							)}
						</button>
						{openPrevious && (
							<ul className="mt-3 space-y-1">
								{t.bullets3.map((b) => (
									<li key={b} className="text-xs text-muted-foreground">
										• {b}
									</li>
								))}
							</ul>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

// ─── Skills data (structured, not from markdown) ──────────────────────────────
const hardSkillsData = {
	en: [
		{
			category: "Backend",
			skills: [
				{ name: "PHP", years: "5y" },
				{ name: "Laravel", years: "3y" },
				{ name: "Django", years: "1y" },
				{ name: "Python", years: "2y" },
				{ name: "ReactPHP", years: "1y" },
				{ name: "PHP Fibers", years: "1y" },
				{ name: "REST API", years: "4y" },
				{ name: "Microservices", years: "2y" },
			],
		},
		{
			category: "Databases",
			skills: [
				{ name: "MySQL", years: "5y" },
				{ name: "MariaDB", years: "3y" },
				{ name: "PostgreSQL", years: "2y" },
				{ name: "SQL Server", years: "2y" },
			],
		},
		{
			category: "DevOps",
			skills: [
				{ name: "Docker", years: "3y" },
				{ name: "Portainer CE", years: "1y" },
				{ name: "Git", years: "5y" },
				{ name: "Linux", years: "4y" },
				{ name: "GitLab", years: "2y" },
				{ name: "GitHub", years: "5y" },
			],
		},
		{
			category: "Integration",
			skills: [
				{ name: "SuiteCRM API v4", years: "1y" },
				{ name: "Meilisearch", years: "1y" },
				{ name: "API Development", years: "4y" },
			],
		},
		{
			category: "Frontend",
			skills: [
				{ name: "HTML5", years: "5y" },
				{ name: "CSS3", years: "5y" },
				{ name: "JavaScript", years: "4y" },
				{ name: "Bootstrap", years: "4y" },
				{ name: "Tailwind CSS", years: "2y" },
				{ name: "React", years: "2y" },
			],
		},
		{
			category: "Mobile",
			skills: [
				{ name: "React Native", years: "1y" },
				{ name: "Expo", years: "1y" },
			],
		},
		{ category: "CMS", skills: [{ name: "WordPress", years: "3y" }] },
	],
	"pt-BR": [
		{
			category: "Backend",
			skills: [
				{ name: "PHP", years: "5 anos" },
				{ name: "Laravel", years: "3 anos" },
				{ name: "Django", years: "1 ano" },
				{ name: "Python", years: "2 anos" },
				{ name: "ReactPHP", years: "1 ano" },
				{ name: "PHP Fibers", years: "1 ano" },
				{ name: "REST API", years: "4 anos" },
				{ name: "Microsserviços", years: "2 anos" },
			],
		},
		{
			category: "Bancos de Dados",
			skills: [
				{ name: "MySQL", years: "5 anos" },
				{ name: "MariaDB", years: "3 anos" },
				{ name: "PostgreSQL", years: "2 anos" },
				{ name: "SQL Server", years: "2 anos" },
			],
		},
		{
			category: "DevOps",
			skills: [
				{ name: "Docker", years: "3 anos" },
				{ name: "Portainer CE", years: "1 ano" },
				{ name: "Git", years: "5 anos" },
				{ name: "Linux", years: "4 anos" },
				{ name: "GitLab", years: "2 anos" },
				{ name: "GitHub", years: "5 anos" },
			],
		},
		{
			category: "Integração",
			skills: [
				{ name: "SuiteCRM API v4", years: "1 ano" },
				{ name: "Meilisearch", years: "1 ano" },
				{ name: "API Development", years: "4 anos" },
			],
		},
		{
			category: "Frontend",
			skills: [
				{ name: "HTML5", years: "5 anos" },
				{ name: "CSS3", years: "5 anos" },
				{ name: "JavaScript", years: "4 anos" },
				{ name: "Bootstrap", years: "4 anos" },
				{ name: "Tailwind CSS", years: "2 anos" },
				{ name: "React", years: "2 anos" },
			],
		},
		{
			category: "Mobile",
			skills: [
				{ name: "React Native", years: "1 ano" },
				{ name: "Expo", years: "1 ano" },
			],
		},
		{ category: "CMS", skills: [{ name: "WordPress", years: "3 anos" }] },
	],
};

const softSkillsData = {
	en: [
		"Problem Solving",
		"Communication",
		"Teamwork",
		"Self-taught",
		"Proactivity",
		"Adaptability",
		"Analytical Thinking",
		"Time Management",
	],
	"pt-BR": [
		"Resolução de Problemas",
		"Comunicação",
		"Trabalho em Equipe",
		"Autodidata",
		"Proatividade",
		"Adaptabilidade",
		"Pensamento Analítico",
		"Gestão de Tempo",
	],
};

const educationData = {
	en: [
		{
			degree: "Systems Analysis and Development (Associate Degree)",
			institution: "Faculdade Descomplica",
			period: "2023 – 2025",
		},
		{
			degree: "Postgraduate in Software Engineering",
			institution: "To be defined",
			period: "2025 – Planned",
		},
		{
			degree: "Technical Degree in Systems Development",
			institution: "ETEC Fernando Prestes",
			period: "2021 – 2022",
		},
	],
	"pt-BR": [
		{
			degree: "Análise e Desenvolvimento de Sistemas",
			institution: "Faculdade Descomplica",
			period: "2023 – 2025",
		},
		{
			degree: "Pós-Graduação em Engenharia de Software",
			institution: "A definir",
			period: "2025 – Planejado",
		},
		{
			degree: "Técnico em Desenvolvimento de Sistemas",
			institution: "ETEC Fernando Prestes",
			period: "2021 – 2022",
		},
	],
};

const certificationsData = {
	en: [
		"Digital Governance 4.0",
		"Smart Data Structures",
		"Mobile Developer",
		"Microservices and Containers",
		"Object-Oriented Developer",
		"LGPD",
	],
	"pt-BR": [
		"Governança Digital 4.0",
		"Smart Data Structures",
		"Mobile Developer",
		"Microsserviços e Containers",
		"Object-Oriented Developer",
		"LGPD",
	],
};

const labelsData = {
	en: {
		summary: "Professional Summary",
		skills: "Technical Skills",
		hardSkills: "Hard Skills",
		softSkills: "Soft Skills",
		experience: "Professional Experience",
		education: "Academic Education",
		certifications: "Certifications",
		languages: "Languages",
		download: "Download PDF",
		langToggle: "🇧🇷 PT",
		copyright: "All rights reserved",
		langs: [
			{ name: "Portuguese", level: "Native" },
			{ name: "English", level: "Intermediate B1" },
		],
	},
	"pt-BR": {
		summary: "Resumo Profissional",
		skills: "Competências Técnicas",
		hardSkills: "Hard Skills",
		softSkills: "Soft Skills",
		experience: "Experiência Profissional",
		education: "Formação Acadêmica",
		certifications: "Certificações",
		languages: "Idiomas",
		download: "Baixar PDF",
		langToggle: "🇺🇸 EN",
		copyright: "Todos os direitos reservados",
		langs: [
			{ name: "Português", level: "Nativo" },
			{ name: "Inglês", level: "Intermediário B1" },
		],
	},
};

const summaryData = {
	en: "Software Developer with experience in PHP 8.x, Django and systems integration, with a self-taught background. Skilled in REST API development, microservices architecture, and performance optimization. Proven track record in government systems and private projects using asynchronous programming, containerization, and agile methodologies. Currently pursuing a degree in Systems Analysis and Development.",
	"pt-BR":
		"Desenvolvedor de Software com experiência em PHP 8.x, Django e integração de sistemas, com experiência autodidata. Experiência em desenvolvimento de APIs REST, arquitetura de microsserviços e otimização de performance. Histórico comprovado em sistemas governamentais e projetos privados utilizando programação assíncrona, containerização e metodologias ágeis. Formado em Análise e Desenvolvimento de Sistemas.",
};

// ─── Main App ─────────────────────────────────────────────────────────────────

export function App() {
	const context = use(PortfolioContext);
	if (!context)
		throw new Error("PortfolioContext must be used within a PortfolioProvider");

	const { lang, setLang, current } = context;
	const labels = labelsData[lang];
	const hardSkills = hardSkillsData[lang];
	const softSkills = softSkillsData[lang];
	const education = educationData[lang];
	const certs = certificationsData[lang];
	const summary = summaryData[lang];

	return (
		<ThemeProvider defaultTheme="system" storageKey="bun-ui-theme">
			{/* React 19 – Document Metadata Hoisting */}
			<title>{current.ui.meta.title}</title>
			<meta name="description" content={current.ui.meta.description} />

			<div className="min-h-screen bg-background text-foreground">
				{/* ── Page wrapper ── */}
				<div className="max-w-7xl mx-auto px-6 py-12">
					{/* ── Header ─────────────────────────────────────── */}
					<header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10 no-print">
						{/* Left: Avatar + Name/Title */}
						<div className="flex items-center gap-4">
							<Avatar className="w-14 h-14 shadow-sm">
								<AvatarFallback className="bg-primary text-primary-foreground font-semibold text-lg">
									JV
								</AvatarFallback>
							</Avatar>
							<div>
								<h1 className="text-xl font-semibold text-foreground tracking-tight leading-tight">
									João Vitor de Jesus Oliveira
								</h1>
								<p className="text-sm text-muted-foreground mt-0.5">
									{lang === "en"
										? "Junior Software Developer"
										: "Desenvolvedor de Software Jr."}
								</p>
							</div>
						</div>

						{/* Right: Controls */}
						<div className="flex items-center gap-2 shrink-0">
							<a
								href="/resume.pdf"
								download
								className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-sm font-medium text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground transition-colors no-print"
							>
								<FilePdf size={16} weight="bold" />
								{labels.download}
							</a>
							<Button
								variant="outline"
								size="sm"
								onClick={() => setLang(lang === "en" ? "pt-BR" : "en")}
								className="text-sm font-medium"
							>
								{labels.langToggle}
							</Button>
							<ModeToggle />
						</div>
					</header>

					{/* ── Contact links ────────────────────────────── */}
					<div className="flex flex-wrap gap-4 mb-10">
						<ContactLink
							href="mailto:contato@joaovjo.com.br"
							icon={<EnvelopeSimple size={15} />}
							label="contato@joaovjo.com.br"
						/>
						<ContactLink
							href="https://www.linkedin.com/in/joaovitordejesusoliveira"
							icon={<LinkedinLogo size={15} weight="fill" />}
							label="LinkedIn"
						/>
						<ContactLink
							href="https://github.com/joaovjo"
							icon={<GithubLogo size={15} weight="fill" />}
							label="GitHub"
						/>
						<ContactLink
							href="tel:+5515981452911"
							icon={<Phone size={15} weight="fill" />}
							label="+55 15 981452911"
						/>
					</div>

					<Separator className="mb-10" />

					{/* ── Professional Summary ─────────────────────── */}
					<section className="mb-10">
						<SectionTitle>{labels.summary}</SectionTitle>
						<p className="text-sm text-muted-foreground leading-relaxed max-w-4xl">
							{summary}
						</p>
					</section>

					<Separator className="mb-10" />

					{/* ── Technical Skills ─────────────────────────── */}
					<section className="mb-10">
						<SectionTitle>{labels.skills}</SectionTitle>

						{/* Hard Skills */}
						<p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
							{labels.hardSkills}
						</p>
						<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
							{hardSkills.map((cat) => (
								<Card
									key={cat.category}
									className="border border-border bg-card"
								>
									<CardContent className="p-4">
										<h3 className="text-sm font-semibold text-card-foreground mb-2">
											{cat.category}
										</h3>
										<div className="flex flex-wrap gap-1">
											{cat.skills.map((s) => (
												<SkillBadge
													key={s.name}
													name={s.name}
													years={s.years}
												/>
											))}
										</div>
									</CardContent>
								</Card>
							))}
						</div>

						{/* Soft Skills */}
						<p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
							{labels.softSkills}
						</p>
						<div className="flex flex-wrap gap-2">
							{softSkills.map((skill) => (
								<Badge
									key={skill}
									variant="outline"
									className="text-xs font-medium px-3 py-1 rounded-full"
								>
									{skill}
								</Badge>
							))}
						</div>
					</section>

					<Separator className="mb-10" />

					{/* ── Professional Experience ──────────────────── */}
					<section className="mb-10">
						<SectionTitle>{labels.experience}</SectionTitle>
						<ExperienceCard lang={lang} />
					</section>

					<Separator className="mb-10" />

					{/* ── Education ────────────────────────────────── */}
					<section className="mb-10">
						<SectionTitle>{labels.education}</SectionTitle>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							{education.map((edu) => (
								<Card key={edu.degree} className="border border-border bg-card">
									<CardContent className="p-4">
										<h3 className="text-sm font-medium text-card-foreground mb-1">
											{edu.degree}
										</h3>
										<p className="text-xs text-muted-foreground">
											{edu.institution}
										</p>
										<p className="text-xs text-muted-foreground mt-0.5">
											{edu.period}
										</p>
									</CardContent>
								</Card>
							))}
						</div>
					</section>

					<Separator className="mb-10" />

					{/* ── Certifications ───────────────────────────── */}
					<section className="mb-10">
						<SectionTitle>{labels.certifications}</SectionTitle>
						<div className="flex flex-wrap gap-2">
							{certs.map((cert) => (
								<OutlineBadge key={cert}>{cert}</OutlineBadge>
							))}
						</div>
					</section>

					<Separator className="mb-10" />

					{/* ── Languages ────────────────────────────────── */}
					<section className="mb-10">
						<SectionTitle>{labels.languages}</SectionTitle>
						<div className="flex flex-wrap gap-4">
							{labels.langs.map((l) => (
								<span key={l.name} className="text-sm">
									<span className="font-semibold text-foreground">
										{l.name}
									</span>
									<span className="text-muted-foreground"> – {l.level}</span>
								</span>
							))}
						</div>
					</section>

					{/* ── Footer ───────────────────────────────────── */}
					<Separator className="mb-6" />
					<footer className="text-center text-xs text-muted-foreground">
						{labels.copyright} © {new Date().getFullYear()}
					</footer>
				</div>
			</div>
		</ThemeProvider>
	);
}

export default App;
