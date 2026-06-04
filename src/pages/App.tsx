import {
  CaretDown,
  CaretUp,
  DownloadSimple,
  EnvelopeSimple,
  GithubLogo,
  LinkedinLogo,
  MoonIcon,
  Phone,
  SunIcon,
} from "@phosphor-icons/react";
import { use, useMemo, useState } from "react";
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
  const isExternal = href.startsWith("http");
  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
    >
      {icon}
      <span>{label}</span>
    </a>
  );
}

function SectionTitle({
  children,
  className = "",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <h2 id={id} className={`text-lg font-semibold tracking-tight ${className}`}>
      {children}
    </h2>
  );
}

// Hard skill badge – name bold + years muted
function SkillBadge({ name, years }: { name: string; years?: string }) {
  return (
    <span className="group inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground print:bg-gray-100 print:text-gray-800 whitespace-nowrap">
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
    <span className="inline-flex items-center rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground whitespace-nowrap print:border-gray-300 print:px-1.5 print:py-0.5">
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
    <div className="relative">
      <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border print:bg-gray-300" />

      <div className="space-y-6 print:space-y-3">
        <article className="relative pl-8 print:pl-6">
          <div className="absolute left-0 top-2 w-[23px] h-[23px] rounded-full border-2 border-border bg-background flex items-center justify-center print:border-gray-400 print:bg-white">
            <div className="w-2 h-2 rounded-full bg-primary print:bg-gray-800" />
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-sm print:p-3 print:shadow-none print:border-gray-300">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3 print:mb-2">
              <div>
                <h3 className="font-semibold text-card-foreground print:text-sm">
                  {t.role1}
                </h3>
                <p className="text-sm text-muted-foreground print:text-xs">
                  {t.company1}
                </p>
              </div>
              <time className="inline-flex items-center rounded-md border border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground whitespace-nowrap print:border-gray-300">
                {t.date1}
              </time>
            </div>

            <div className="flex flex-wrap gap-1 mb-3 print:mb-2">
              {t.tech1.map((tech) => (
                <SkillBadge key={tech} name={tech} />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOpenProjects(!openProjects)}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 print:hidden"
            >
              {t.projects}
              {openProjects ? (
                <CaretUp size={12} className="h-3 w-3 shrink-0" />
              ) : (
                <CaretDown size={12} className="h-3 w-3 shrink-0" />
              )}
            </button>

            <div
              className={`space-y-3 print:space-y-2 ${
                openProjects ? "block" : "hidden print:block"
              }`}
            >
              <div className="pl-3 border-l-2 border-border print:border-gray-300">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                  <h4 className="font-medium text-sm text-card-foreground print:text-xs">
                    {t.proj1Title}
                  </h4>
                  <span className="text-xs text-muted-foreground">
                    {t.proj1Date}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-2 print:mb-1">
                  {t.proj1Desc}
                </p>
                <ul className="list-disc list-inside space-y-1">
                  {t.proj1Bullets.map((b) => (
                    <li
                      key={b}
                      className="text-xs text-muted-foreground print:text-[10px]"
                    >
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pl-3 border-l-2 border-border print:border-gray-300">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                  <h4 className="font-medium text-sm text-card-foreground print:text-xs">
                    {t.proj2Title}
                  </h4>
                  <span className="text-xs text-muted-foreground">
                    {t.proj2Date}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-2 print:mb-1">
                  {t.proj2Desc}
                </p>
                <ul className="list-disc list-inside space-y-1">
                  {t.proj2Bullets.map((b) => (
                    <li
                      key={b}
                      className="text-xs text-muted-foreground print:text-[10px]"
                    >
                      {b}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pl-3 border-l-2 border-border print:border-gray-300">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-1">
                  <h4 className="font-medium text-sm text-card-foreground print:text-xs">
                    {t.proj3Title}
                  </h4>
                  <span className="text-xs text-muted-foreground">
                    {t.proj3Date}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{t.proj3Desc}</p>
              </div>
            </div>
          </div>
        </article>

        <article className="relative pl-8 print:pl-6">
          <div className="absolute left-0 top-2 w-[23px] h-[23px] rounded-full border-2 border-border bg-background flex items-center justify-center print:border-gray-400 print:bg-white">
            <div className="w-2 h-2 rounded-full bg-primary print:bg-gray-800" />
          </div>

          <div className="rounded-lg border border-border bg-card p-5 shadow-sm print:p-3 print:shadow-none print:border-gray-300">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3 print:mb-2">
              <div>
                <h3 className="font-semibold text-card-foreground print:text-sm">
                  {t.role2}
                </h3>
                <p className="text-sm text-muted-foreground print:text-xs">
                  {t.company2}
                </p>
              </div>
              <time className="inline-flex items-center rounded-md border border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground whitespace-nowrap print:border-gray-300">
                {t.date2}
              </time>
            </div>

            <div className="flex flex-wrap gap-1 mb-3 print:mb-2">
              {t.tech2.map((tech) => (
                <SkillBadge key={tech} name={tech} />
              ))}
            </div>
            <p className="text-sm text-muted-foreground mb-3 print:text-xs print:mb-2">
              {t.desc2}
            </p>
            <ul className="list-disc list-inside space-y-1">
              {t.bullets2.map((b) => (
                <li
                  key={b}
                  className="text-xs text-muted-foreground print:text-[10px]"
                >
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </article>

        <div className="relative pl-8 print:pl-6 mt-6 print:mt-3">
          <div className="absolute left-0 top-2 w-[23px] h-[23px] rounded-full border-2 border-border bg-background flex items-center justify-center print:border-gray-400 print:bg-white">
            <div className="w-2 h-2 rounded-full bg-muted-foreground print:bg-gray-500" />
          </div>

          <div className="rounded-lg border border-border bg-card/50 p-4 print:p-2 print:border-gray-300">
            <button
              type="button"
              onClick={() => setOpenPrevious(!openPrevious)}
              className="w-full flex items-center justify-between text-left print:pointer-events-none"
            >
              <div>
                <h3 className="font-medium text-sm text-card-foreground print:text-xs">
                  {t.role3}
                </h3>
                <p className="text-xs text-muted-foreground">{t.date3}</p>
              </div>
              {openPrevious ? (
                <CaretUp
                  size={16}
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform print:hidden"
                />
              ) : (
                <CaretDown
                  size={16}
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform print:hidden"
                />
              )}
            </button>

            <div
              className={`mt-3 print:mt-2 ${
                openPrevious ? "block" : "hidden print:block"
              }`}
            >
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 print:grid-cols-2 print:gap-1">
                {t.bullets3.map((b) => (
                  <li
                    key={b}
                    className="text-xs text-muted-foreground print:text-[10px]"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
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

  const { lang, setLang, darkMode, setDarkMode, current } = context;
  const labels = labelsData[lang];
  const hardSkills = hardSkillsData[lang];
  const softSkills = softSkillsData[lang];
  const education = educationData[lang];
  const certs = certificationsData[lang];
  const summary = summaryData[lang];

  const toggleLabel = useMemo(
    () => (lang === "en" ? "Português" : "English"),
    [lang],
  );

  return (
    <>
      {/* React 19 – Document Metadata Hoisting */}
      <title>{current.ui.meta.title}</title>
      <meta name="description" content={current.ui.meta.description} />

      <div className="min-h-screen bg-background text-foreground transition-colors duration-300 print:bg-white print:text-black">
        <div className="max-w-7xl mx-auto px-6 py-12 print:px-0 print:py-0">
          <header className="flex items-center justify-between mb-12 print:mb-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-semibold text-lg shadow-sm print:bg-gray-800 print:text-white">
                JV
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight">
                  João Vitor de Jesus Oliveira
                </h1>
                <p className="text-sm text-muted-foreground">
                  {lang === "en"
                    ? "Junior Software Developer"
                    : "Desenvolvedor de Software Jr."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center rounded-md h-9 px-3 border border-border bg-background hover:bg-accent hover:text-accent-foreground transition-colors text-sm font-medium gap-2"
                title={labels.download}
              >
                <DownloadSimple size={16} className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{labels.download}</span>
              </button>

              <button
                type="button"
                onClick={() => setLang(lang === "pt-BR" ? "en" : "pt-BR")}
                className="inline-flex items-center justify-center rounded-md h-9 px-3 border border-border bg-background hover:bg-accent hover:text-accent-foreground transition-colors text-sm font-medium"
                title={toggleLabel}
              >
                {labels.langToggle}
              </button>

              <button
                type="button"
                onClick={() => setDarkMode(!darkMode)}
                className="inline-flex items-center justify-center rounded-md h-9 w-9 border border-border bg-background hover:bg-accent hover:text-accent-foreground transition-colors"
                title={darkMode ? "Light mode" : "Dark mode"}
              >
                {darkMode ? (
                  <SunIcon size={16} className="h-4 w-4 shrink-0" />
                ) : (
                  <MoonIcon size={16} className="h-4 w-4 shrink-0" />
                )}
              </button>
            </div>

            <address className="hidden print:flex print:flex-col print:text-right print:text-xs print:not-italic">
              <a href="mailto:contato@joaovjo.com.br">contato@joaovjo.com.br</a>
              <a href="https://wa.me/5515981452911">+55 15 981452911</a>
              <a href="https://www.linkedin.com/in/joaovitordejesusoliveira">
                linkedin.com/in/joaovitordejesusoliveira
              </a>
              <a href="https://github.com/joaovjo">github.com/joaovjo</a>
            </address>
          </header>

          <nav
            className="flex flex-wrap gap-3 mb-10 print:hidden"
            aria-label="Contact links"
          >
            <ContactLink
              href="mailto:contato@joaovjo.com.br"
              icon={<EnvelopeSimple size={16} className="h-4 w-4" />}
              label="contato@joaovjo.com.br"
            />
            <ContactLink
              href="https://www.linkedin.com/in/joaovitordejesusoliveira"
              icon={<LinkedinLogo size={16} weight="fill" />}
              label="LinkedIn"
            />
            <ContactLink
              href="https://github.com/joaovjo"
              icon={<GithubLogo size={16} weight="fill" />}
              label="GitHub"
            />
            <ContactLink
              href="https://wa.me/5515981452911"
              icon={<Phone size={16} weight="fill" />}
              label="+55 15 981452911"
            />
          </nav>

          <main>
            <section
              className="mb-10 print:mb-6"
              aria-labelledby="summary-title"
            >
              <SectionTitle id="summary-title" className="mb-3 print:text-base">
                {labels.summary}
              </SectionTitle>
              <p className="text-sm text-muted-foreground leading-relaxed print:text-xs">
                {summary}
              </p>
            </section>

            <section
              className="mb-10 print:mb-6"
              aria-labelledby="skills-title"
            >
              <SectionTitle id="skills-title" className="mb-4 print:text-base">
                {labels.skills}
              </SectionTitle>

              <div className="mb-6 print:mb-4">
                <p className="text-sm font-medium text-muted-foreground mb-3 print:text-xs print:mb-2">
                  {labels.hardSkills}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 print:grid-cols-3 print:gap-2">
                  {hardSkills.map((cat) => (
                    <div
                      key={cat.category}
                      className="rounded-lg border border-border bg-card p-4 print:p-2 print:border-gray-300"
                    >
                      <h3 className="font-medium text-sm mb-2 text-card-foreground print:text-xs">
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
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground mb-3 print:text-xs print:mb-2">
                  {labels.softSkills}
                </p>
                <div className="flex flex-wrap gap-2 print:gap-1">
                  {softSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary print:bg-gray-200 print:text-gray-800 print:text-xs print:px-2 print:py-0.5"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            <section
              className="mb-10 print:mb-6 print:break-before-page"
              aria-labelledby="experience-title"
            >
              <SectionTitle
                id="experience-title"
                className="mb-6 print:text-base print:mb-3"
              >
                {labels.experience}
              </SectionTitle>
              <ExperienceCard lang={lang} />
            </section>

            <section
              className="mb-10 print:mb-6"
              aria-labelledby="education-title"
            >
              <SectionTitle
                id="education-title"
                className="mb-4 print:text-base print:mb-2"
              >
                {labels.education}
              </SectionTitle>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 print:gap-2">
                {education.map((edu) => (
                  <div
                    key={edu.degree}
                    className="rounded-lg border border-border bg-card p-4 print:p-2 print:border-gray-300"
                  >
                    <h3 className="font-medium text-sm text-card-foreground print:text-xs">
                      {edu.degree}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {edu.institution}
                    </p>
                    <time className="text-xs text-muted-foreground">
                      {edu.period}
                    </time>
                  </div>
                ))}
              </div>
            </section>

            <section
              className="mb-10 print:mb-6"
              aria-labelledby="certifications-title"
            >
              <SectionTitle
                id="certifications-title"
                className="mb-3 print:text-base print:mb-2"
              >
                {labels.certifications}
              </SectionTitle>
              <div className="flex flex-wrap gap-2 print:gap-1">
                {certs.map((cert) => (
                  <OutlineBadge key={cert}>{cert}</OutlineBadge>
                ))}
              </div>
            </section>

            <section
              className="mb-10 print:mb-6"
              aria-labelledby="languages-title"
            >
              <SectionTitle
                id="languages-title"
                className="mb-3 print:text-base print:mb-2"
              >
                {labels.languages}
              </SectionTitle>
              <div className="flex flex-wrap gap-4 print:gap-2">
                {labels.langs.map((l) => (
                  <div
                    key={l.name}
                    className="text-sm text-muted-foreground print:text-xs"
                  >
                    <span className="font-medium text-foreground">
                      {l.name}
                    </span>
                    <span> – {l.level}</span>
                  </div>
                ))}
              </div>
            </section>
          </main>

          <footer className="pt-8 border-t border-border text-center text-sm text-muted-foreground print:pt-4 print:text-xs print:border-gray-300">
            {labels.copyright} © {new Date().getFullYear()}
          </footer>
        </div>
      </div>
    </>
  );
}

export default App;
