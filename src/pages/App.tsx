import { use } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { PortfolioContext } from "@/context/portfolio-context";

export function App() {
	// Consume PortfolioContext using React 19's native use() hook!
	const context = use(PortfolioContext);
	if (!context) {
		throw new Error("PortfolioContext must be used within a PortfolioProvider");
	}

	const { lang, setLang, darkMode, setDarkMode, current } = context;

	const toggleLanguage = () => {
		setLang(lang === "en" ? "pt-BR" : "en");
	};

	return (
		<ThemeProvider defaultTheme="dark" storageKey="bun-ui-theme">
			<div className="min-h-screen bg-background text-foreground transition-colors duration-300 relative overflow-hidden pb-12">
				{/* React 19 Document Metadata Hoisting */}
				<title>{current.ui.meta.title}</title>
				<meta name="description" content={current.ui.meta.description} />

				{/* Decorative ambient background glows */}
				<div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-zinc-200/40 dark:bg-zinc-800/10 rounded-full blur-[120px] pointer-events-none" />
				<div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-zinc-300/30 dark:bg-zinc-900/20 rounded-full blur-[120px] pointer-events-none" />

				{/* Floating Header Controls */}
				<header className="max-w-6xl mx-auto px-4 pt-6 md:pt-8 flex justify-end gap-3 relative z-20">
					<TooltipProvider>
						<Tooltip>
							<TooltipTrigger
								render={
									<Button
										variant="outline"
										size="sm"
										onClick={toggleLanguage}
										className="glass border border-border/40 font-medium hover:bg-muted/50 rounded-full shadow-sm text-xs px-4 cursor-pointer transition-transform active:scale-95"
									>
										🌐 {lang === "en" ? "Português" : "English"}
									</Button>
								}
							/>
							<TooltipContent>
								{lang === "en" ? "Mudar para Português" : "Switch to English"}
							</TooltipContent>
						</Tooltip>

						<Tooltip>
							<TooltipTrigger
								render={
									<Button
										variant="outline"
										size="sm"
										onClick={() => setDarkMode(!darkMode)}
										className="glass border border-border/40 font-medium hover:bg-muted/50 rounded-full shadow-sm text-xs px-4 cursor-pointer transition-transform active:scale-95"
									>
										{darkMode
											? `☀️ ${current.ui.actions.lightMode}`
											: `🌙 ${current.ui.actions.darkMode}`}
									</Button>
								}
							/>
							<TooltipContent>
								{darkMode ? "Ativar Modo Claro" : "Ativar Modo Escuro"}
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
				</header>

				{/* Main Layout Container */}
				<main className="max-w-6xl mx-auto px-4 mt-6 md:mt-8 space-y-8 relative z-10">
					{/* Profile / Intro Hero Card */}
					<Card className="glass shadow-lg border border-border/40 hover:border-border/60 transition-all duration-300 animate-in fade-in slide-in-from-bottom-6 duration-500">
						<CardContent className="pt-8 pb-8 px-6 md:px-8 flex flex-col md:flex-row gap-6 items-start">
							<Avatar className="w-20 h-20 md:w-24 md:h-24 ring-4 ring-primary/10 shadow-inner shrink-0 bg-gradient-to-br from-zinc-700 via-zinc-800 to-zinc-950 text-white flex items-center justify-center text-2xl font-bold select-none rounded-full">
								<AvatarFallback className="bg-transparent text-white font-mono tracking-wider">
									JO
								</AvatarFallback>
							</Avatar>
							<div className="flex-1 min-w-0">
								<div
									className="markdown-content leading-relaxed"
									dangerouslySetInnerHTML={{ __html: current.profile }}
								/>
							</div>
						</CardContent>
					</Card>

					{/* Two-Column Responsive Layout */}
					<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
						{/* Left / Experience Column (takes 2 cols on lg) */}
						<div className="lg:col-span-2 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-600">
							<Card className="glass shadow-md border border-border/40 h-full">
								<CardHeader className="border-b border-border/30 pb-4">
									<CardTitle className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
										💼 {current.ui.sections.experience}
									</CardTitle>
								</CardHeader>
								<CardContent className="pt-6 px-6 md:px-8">
									<div
										className="markdown-content animate-in fade-in duration-300"
										dangerouslySetInnerHTML={{ __html: current.experience }}
									/>
								</CardContent>
							</Card>
						</div>

						{/* Right / Skills & Education Column (takes 1 col on lg) */}
						<div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-700">
							{/* Skills Card */}
							<Card className="glass shadow-md border border-border/40">
								<CardHeader className="border-b border-border/30 pb-4">
									<CardTitle className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
										🛠️ {current.ui.sections.skills}
									</CardTitle>
								</CardHeader>
								<CardContent className="pt-6 px-6">
									<div
										className="markdown-content"
										dangerouslySetInnerHTML={{ __html: current.skills }}
									/>
								</CardContent>
							</Card>

							{/* Education & Certs Card */}
							<Card className="glass shadow-md border border-border/40">
								<CardHeader className="border-b border-border/30 pb-4">
									<CardTitle className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
										🎓 {current.ui.sections.education}
									</CardTitle>
								</CardHeader>
								<CardContent className="pt-6 px-6">
									<div
										className="markdown-content"
										dangerouslySetInnerHTML={{ __html: current.education }}
									/>
								</CardContent>
							</Card>
						</div>
					</div>
				</main>

				{/* Footer */}
				<footer className="max-w-6xl mx-auto px-4 mt-16 pt-8 border-t border-border/20 text-center text-xs font-mono text-muted-foreground">
					<p>
						© {new Date().getFullYear()} João Vitor de Jesus Oliveira.{" "}
						{current.ui.labels.allRightsReserved}
					</p>
					<p className="mt-2 text-[10px] text-zinc-500/80">
						Built with{" "}
						<span className="font-semibold text-zinc-600 dark:text-zinc-400">
							Bun Macros
						</span>{" "}
						+{" "}
						<span className="font-semibold text-zinc-600 dark:text-zinc-400">
							Bun.markdown
						</span>
					</p>
				</footer>
			</div>
		</ThemeProvider>
	);
}

export default App;
