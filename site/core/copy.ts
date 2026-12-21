import type { Locale, PortfolioCategory, RouteKey } from "./types.ts";

export const SITE_URL = "https://joaovjo.com.br";
export const LOCALES: readonly Locale[] = ["pt-BR", "en"] as const;

export interface SiteCopy {
	langAttr: string;
	ogLocale: string;
	nav: Record<RouteKey, string>;
	a11y: {
		skipToContent: string;
		mainNav: string;
		footerNav: string;
		mobileNav: string;
		openMenu: string;
		closeMenu: string;
		themeToggle: string;
		themeGroup: string;
		themeMenuLabel: string;
		themeOptionSystem: string;
		themeOptionLight: string;
		themeOptionDark: string;
		themeSystem: string;
		themeLight: string;
		themeDark: string;
		switchedToSystem: string;
		switchedToLight: string;
		switchedToDark: string;
		languageSwitch: string;
		copyEmail: string;
		emailCopied: string;
		emailCopyFailed: string;
		breadcrumb: string;
		tableOfContents: string;
		scrollProgress: string;
		diagramSuffix: string;
	};
	meta: {
		portfolioTitle: string;
		portfolioDescription: string;
		blogTitle: string;
		blogDescription: string;
		cvTitle: string;
		cvDescription: string;
		notFoundTitle: string;
		notFoundDescription: string;
	};
	home: {
		heroIdentity: string;
		heroHeadline: string;
		heroSubhead: string;
		heroCtaPrimary: string;
		heroCtaSecondary: string;
		statementLabel: string;
		showcaseTitle: string;
		showcaseLink: string;
		journeyTitle: string;
		journeyCta: string;
		inspectorLabel: string;
		inspectorTabs: {
			portal156: string;
			meilisearch: string;
		};
		featuredTitle: string;
		featuredCta: string;
		timelineTitle: string;
		stackTitle: string;
		writingTitle: string;
		writingEmpty: string;
		writingCta: string;
		contactTitle: string;
		contactDescription: string;
		contactEmailLabel: string;
		contactCopyLabel: string;
		contactCopiedLabel: string;
	};
	portfolio: {
		title: string;
		subtitle: string;
		filterLabel: string;
		categories: Record<PortfolioCategory, string>;
		filterAll: string;
		showingPrefix: string;
		showingSingular: string;
		showingPlural: string;
		organizationLabel: string;
		periodLabel: string;
		highlightsLabel: string;
		stackLabel: string;
		architectureLabel: string;
		portalDiagram: {
			title: string;
			caption: string;
			nodes: [string, string, string];
			links: [string, string];
		};
		meiliDiagram: {
			title: string;
			caption: string;
			nodes: [string, string, string, string];
			links: [string, string, string];
		};
	};
	blog: {
		title: string;
		subtitle: string;
		emptyTitle: string;
		emptyDescription: string;
		emptyAction: string;
		rssLabel: string;
		backToBlog: string;
		readingTimeSuffix: string;
		publishedLabel: string;
		updatedLabel: string;
		tocTitle: string;
		tagsLabel: string;
	};
	cv: {
		title: string;
		subtitle: string;
		printAction: string;
		printHint: string;
		phoneLabel: string;
		emailLabel: string;
		linkedinLabel: string;
		githubLabel: string;
		previousRetailToggle: string;
		degreesLabel: string;
		certificationsLabel: string;
		languagesLabel: string;
		hardSkillsLabel: string;
		softSkillsLabel: string;
	};
	notFound: {
		code: string;
		title: string;
		description: string;
		backHome: string;
		goPortfolio: string;
	};
	footer: {
		tagline: string;
		navigationLabel: string;
		linksLabel: string;
		rssLabel: string;
		cvLabel: string;
	};
	rss: {
		title: string;
		description: string;
	};
}

export const COPY: Record<Locale, SiteCopy> = {
	"pt-BR": {
		langAttr: "pt-BR",
		ogLocale: "pt_BR",
		nav: {
			home: "Início",
			portfolio: "Portfólio",
			blog: "Artigos",
			cv: "Currículo",
		},
		a11y: {
			skipToContent: "Ir para o conteúdo principal",
			mainNav: "Navegação principal",
			footerNav: "Navegação do rodapé",
			mobileNav: "Menu de navegação móvel",
			openMenu: "Abrir menu",
			closeMenu: "Fechar menu",
			themeToggle: "Alternar tema claro/escuro",
			themeGroup: "Selecionar tema",
			themeMenuLabel: "Tema",
			themeOptionSystem: "Sistema",
			themeOptionLight: "Claro",
			themeOptionDark: "Escuro",
			themeSystem: "Tema do sistema",
			themeLight: "Tema claro",
			themeDark: "Tema escuro",
			switchedToSystem: "Tema automático do sistema ativado",
			switchedToLight: "Tema claro ativado",
			switchedToDark: "Tema escuro ativado",
			languageSwitch: "Alternar idioma para inglês",
			copyEmail: "Copiar endereço de e-mail",
			emailCopied: "E-mail copiado para a área de transferência",
			emailCopyFailed: "Não foi possível copiar o e-mail",
			breadcrumb: "Navegação estrutural",
			tableOfContents: "Sumário do artigo",
			scrollProgress: "Progresso de leitura da página",
			diagramSuffix: "Diagrama de arquitetura",
		},
		meta: {
			portfolioTitle: "Portfólio — João Vitor de Jesus Oliveira",
			portfolioDescription:
				"Projetos e experiências reais em backend, integração de sistemas e busca assíncrona com Django, SuiteCRM, PHP 8.2, ReactPHP, Meilisearch e Docker.",
			blogTitle: "Artigos — João Vitor de Jesus Oliveira",
			blogDescription:
				"Notas técnicas e artigos sobre engenharia de backend, PHP moderno, Django, bancos relacionais e containers.",
			cvTitle: "Currículo — João Vitor de Jesus Oliveira",
			cvDescription:
				"Currículo profissional completo de João Vitor de Jesus Oliveira, Desenvolvedor de Software Jr., otimizado para leitura e impressão em PDF.",
			notFoundTitle: "Página não encontrada — João Vitor de Jesus Oliveira",
			notFoundDescription: "O endereço solicitado não existe neste site.",
		},
		home: {
			heroIdentity: "Desenvolvedor de Software Jr.",
			heroHeadline: "Backend, APIs REST e integração de sistemas em produção",
			heroSubhead:
				"PHP 8.x, Django, Docker e busca assíncrona aplicados em sistemas governamentais e projetos autônomos",
			heroCtaPrimary: "Ver portfólio",
			heroCtaSecondary: "Currículo",
			statementLabel: "Resumo",
			showcaseTitle: "Sistemas entregues em produção",
			showcaseLink: "Ver portfólio completo",
			journeyTitle: "Trajetória e formação",
			journeyCta: "Abrir currículo completo",
			inspectorLabel: "Sistemas em produção",
			inspectorTabs: {
				portal156: "Portal 156",
				meilisearch: "Plugin Meilisearch",
			},
			featuredTitle: "Sistemas em produção",
			featuredCta: "Ver todos os projetos",
			timelineTitle: "Linha do tempo",
			stackTitle: "Base técnica",
			writingTitle: "Artigos",
			writingEmpty:
				"Nenhum artigo publicado ainda. Notas técnicas sobre PHP, Django e integração de sistemas entram aqui quando concluídas",
			writingCta: "Ir para artigos",
			contactTitle: "Contato",
			contactDescription:
				"Aberto a oportunidades como Desenvolvedor de Software Jr. e conversas sobre backend e integração de sistemas",
			contactEmailLabel: "E-mail direto",
			contactCopyLabel: "Copiar",
			contactCopiedLabel: "Copiado",
		},
		portfolio: {
			title: "Portfólio",
			subtitle:
				"Entregas realizadas em sistemas governamentais e desenvolvimento autônomo",
			filterLabel: "Filtrar projetos por categoria",
			categories: {
				all: "Todos",
				government: "Sistemas governamentais",
				backend: "Backend e APIs",
				independent: "Autônomo",
			},
			filterAll: "Todos",
			showingPrefix: "Exibindo",
			showingSingular: "projeto",
			showingPlural: "projetos",
			organizationLabel: "Organização",
			periodLabel: "Período",
			highlightsLabel: "Destaques",
			stackLabel: "Stack",
			architectureLabel: "Fluxo de arquitetura",
			portalDiagram: {
				title: "Integração Portal 156",
				caption:
					"Camada de integração REST entre o sistema de atendimento e o CRM",
				nodes: ["Portal 156", "Django API", "SuiteCRM v4"],
				links: ["REST / Auth", "Sync / Erros"],
			},
			meiliDiagram: {
				title: "Pipeline Plugin Meilisearch",
				caption:
					"Sincronização assíncrona de conteúdo WordPress para índices Meilisearch",
				nodes: ["WordPress", "PHP 8.2 / Fibers", "ReactPHP", "Meilisearch"],
				links: ["Hook / Evento", "Loop assíncrono", "Indexação HTTP"],
			},
		},
		blog: {
			title: "Artigos",
			subtitle: "Notas de arquitetura, integrações e engenharia de software",
			emptyTitle: "Nenhum artigo publicado ainda",
			emptyDescription:
				"Este arquivo ainda não possui textos publicados. Novos artigos em Markdown serão listados aqui automaticamente",
			emptyAction: "Voltar ao portfólio",
			rssLabel: "Assinar feed RSS",
			backToBlog: "Voltar aos artigos",
			readingTimeSuffix: "min de leitura",
			publishedLabel: "Publicado em",
			updatedLabel: "Atualizado em",
			tocTitle: "Nesta página",
			tagsLabel: "Temas",
		},
		cv: {
			title: "Currículo",
			subtitle: "Leitura na web e exportação limpa em PDF",
			printAction: "Imprimir / Salvar PDF",
			printHint: "Use Salvar como PDF no diálogo de impressão",
			phoneLabel: "Telefone",
			emailLabel: "E-mail",
			linkedinLabel: "LinkedIn",
			githubLabel: "GitHub",
			previousRetailToggle: "Histórico anterior em varejo e atendimento",
			degreesLabel: "Formação acadêmica",
			certificationsLabel: "Certificações",
			languagesLabel: "Idiomas",
			hardSkillsLabel: "Hard skills",
			softSkillsLabel: "Soft skills",
		},
		notFound: {
			code: "404",
			title: "Página não encontrada",
			description: "O caminho solicitado não existe ou foi movido",
			backHome: "Voltar ao início",
			goPortfolio: "Abrir portfólio",
		},
		footer: {
			tagline: "Desenvolvimento de software com foco em backend e integração",
			navigationLabel: "Páginas",
			linksLabel: "Canais",
			rssLabel: "Feed RSS",
			cvLabel: "Currículo",
		},
		rss: {
			title: "João Vitor de Jesus Oliveira — Artigos",
			description:
				"Artigos e notas técnicas sobre backend, PHP, Django, bancos de dados e containers.",
		},
	},
	en: {
		langAttr: "en",
		ogLocale: "en_US",
		nav: {
			home: "Home",
			portfolio: "Portfolio",
			blog: "Writing",
			cv: "Resume",
		},
		a11y: {
			skipToContent: "Skip to main content",
			mainNav: "Main navigation",
			footerNav: "Footer navigation",
			mobileNav: "Mobile navigation menu",
			openMenu: "Open menu",
			closeMenu: "Close menu",
			themeToggle: "Toggle light/dark theme",
			themeGroup: "Select theme",
			themeMenuLabel: "Theme",
			themeOptionSystem: "System",
			themeOptionLight: "Light",
			themeOptionDark: "Dark",
			themeSystem: "System theme",
			themeLight: "Light theme",
			themeDark: "Dark theme",
			switchedToSystem: "System theme enabled",
			switchedToLight: "Light theme enabled",
			switchedToDark: "Dark theme enabled",
			languageSwitch: "Switch language to Portuguese",
			copyEmail: "Copy email address",
			emailCopied: "Email copied to clipboard",
			emailCopyFailed: "Could not copy email address",
			breadcrumb: "Breadcrumb navigation",
			tableOfContents: "Table of contents",
			scrollProgress: "Page scroll progress",
			diagramSuffix: "Architecture diagram",
		},
		meta: {
			portfolioTitle: "Portfolio — João Vitor de Jesus Oliveira",
			portfolioDescription:
				"Real-world backend, systems integration, and asynchronous search projects built with Django, SuiteCRM, PHP 8.2, ReactPHP, Meilisearch, and Docker.",
			blogTitle: "Writing — João Vitor de Jesus Oliveira",
			blogDescription:
				"Technical notes and articles on backend engineering, modern PHP, Django, relational databases, and containers.",
			cvTitle: "Resume — João Vitor de Jesus Oliveira",
			cvDescription:
				"Complete resume of João Vitor de Jesus Oliveira, Junior Software Developer, optimized for web reading and PDF printing.",
			notFoundTitle: "Page not found — João Vitor de Jesus Oliveira",
			notFoundDescription: "The requested address does not exist on this site.",
		},
		home: {
			heroIdentity: "Junior Software Developer",
			heroHeadline: "Backend, REST APIs, and production systems integration",
			heroSubhead:
				"PHP 8.x, Django, Docker, and async search applied across government systems and independent work",
			heroCtaPrimary: "View portfolio",
			heroCtaSecondary: "Resume",
			statementLabel: "Overview",
			showcaseTitle: "Production systems delivered",
			showcaseLink: "View full portfolio",
			journeyTitle: "Career and education",
			journeyCta: "Open full resume",
			inspectorLabel: "Systems in production",
			inspectorTabs: {
				portal156: "Portal 156",
				meilisearch: "Meilisearch Plugin",
			},
			featuredTitle: "Systems in production",
			featuredCta: "View all projects",
			timelineTitle: "Timeline",
			stackTitle: "Core stack",
			writingTitle: "Articles",
			writingEmpty:
				"No articles published yet. Technical notes on PHP, Django, and systems integration will appear here once ready",
			writingCta: "Go to writing",
			contactTitle: "Contact",
			contactDescription:
				"Open to Junior Software Developer opportunities and conversations about backend and systems integration",
			contactEmailLabel: "Direct email",
			contactCopyLabel: "Copy",
			contactCopiedLabel: "Copied",
		},
		portfolio: {
			title: "Portfolio",
			subtitle:
				"Deliveries across government systems and freelance software development",
			filterLabel: "Filter projects by category",
			categories: {
				all: "All",
				government: "Government systems",
				backend: "Backend & APIs",
				independent: "Freelance",
			},
			filterAll: "All",
			showingPrefix: "Showing",
			showingSingular: "project",
			showingPlural: "projects",
			organizationLabel: "Organization",
			periodLabel: "Period",
			highlightsLabel: "Highlights",
			stackLabel: "Stack",
			architectureLabel: "Architecture flow",
			portalDiagram: {
				title: "Portal 156 Integration",
				caption:
					"REST integration layer between the citizen service portal and the CRM",
				nodes: ["Portal 156", "Django API", "SuiteCRM v4"],
				links: ["REST / Auth", "Sync / Errors"],
			},
			meiliDiagram: {
				title: "Meilisearch Plugin Pipeline",
				caption:
					"Asynchronous content synchronization from WordPress to Meilisearch indexes",
				nodes: ["WordPress", "PHP 8.2 / Fibers", "ReactPHP", "Meilisearch"],
				links: ["Hook / Event", "Async loop", "HTTP indexing"],
			},
		},
		blog: {
			title: "Writing",
			subtitle: "Architecture notes, integrations, and software engineering",
			emptyTitle: "No articles published yet",
			emptyDescription:
				"This archive does not have published posts yet. New Markdown articles will be listed here automatically",
			emptyAction: "Back to portfolio",
			rssLabel: "Subscribe to RSS feed",
			backToBlog: "Back to writing",
			readingTimeSuffix: "min read",
			publishedLabel: "Published on",
			updatedLabel: "Updated on",
			tocTitle: "On this page",
			tagsLabel: "Topics",
		},
		cv: {
			title: "Resume",
			subtitle: "Web reading and clean PDF export",
			printAction: "Print / Save PDF",
			printHint: "Choose Save as PDF in the print dialog",
			phoneLabel: "Phone",
			emailLabel: "Email",
			linkedinLabel: "LinkedIn",
			githubLabel: "GitHub",
			previousRetailToggle: "Previous retail and customer service background",
			degreesLabel: "Education",
			certificationsLabel: "Certifications",
			languagesLabel: "Languages",
			hardSkillsLabel: "Hard skills",
			softSkillsLabel: "Soft skills",
		},
		notFound: {
			code: "404",
			title: "Page not found",
			description: "The requested path does not exist or was moved",
			backHome: "Back to home",
			goPortfolio: "Open portfolio",
		},
		footer: {
			tagline: "Software development focused on backend and integration",
			navigationLabel: "Pages",
			linksLabel: "Channels",
			rssLabel: "RSS Feed",
			cvLabel: "Resume",
		},
		rss: {
			title: "João Vitor de Jesus Oliveira — Writing",
			description:
				"Articles and technical notes on backend, PHP, Django, databases, and containers.",
		},
	},
};

export function getAlternateLocale(locale: Locale): Locale {
	return locale === "pt-BR" ? "en" : "pt-BR";
}

export function getRoutePath(locale: Locale, route: RouteKey): string {
	const prefix = locale === "en" ? "/en" : "";
	switch (route) {
		case "home":
			return prefix ? `${prefix}/` : "/";
		case "portfolio":
			return `${prefix}/portfolio/`;
		case "blog":
			return `${prefix}/blog/`;
		case "cv":
			return `${prefix}/cv/`;
	}
}

export function getBlogPostPath(locale: Locale, slug: string): string {
	const prefix = locale === "en" ? "/en" : "";
	return `${prefix}/blog/${slug}/`;
}

export function getRssPath(locale: Locale): string {
	return locale === "en" ? "/en/rss.xml" : "/rss.xml";
}
