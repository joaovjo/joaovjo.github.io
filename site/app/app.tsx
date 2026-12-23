import { AmbientStage } from "./components/ambient-stage.tsx";
import { Footer } from "./components/footer.tsx";
import { Header } from "./components/header.tsx";
import type { AppData } from "./data.ts";
import { ScrollProgressBar } from "./motion/scroll-progress.tsx";
import { SmoothScroll } from "./motion/smooth-scroll.tsx";
import { BlogIndexPage } from "./routes/blog.tsx";
import { BlogPostPage } from "./routes/blog-post.tsx";
import { CvPage } from "./routes/cv.tsx";
import { HomePage } from "./routes/home.tsx";
import { NotFoundPage } from "./routes/not-found.tsx";
import { PortfolioPage } from "./routes/portfolio.tsx";
import { ThemeProvider } from "./theme.tsx";

function routeElement(data: AppData) {
	switch (data.route) {
		case "home":
			return <HomePage data={data} />;
		case "portfolio":
			return <PortfolioPage data={data} />;
		case "blog":
			return <BlogIndexPage data={data} />;
		case "blog-post":
			return <BlogPostPage data={data} />;
		case "cv":
			return <CvPage data={data} />;
		default:
			return <NotFoundPage />;
	}
}

export function App({ data }: { data: AppData }) {
	return (
		<ThemeProvider>
			<SmoothScroll>
				<div className="relative flex min-h-dvh w-full flex-col bg-canvas">
					<AmbientStage mode={data.ambientMode} />
					<ScrollProgressBar className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5" />
					<a
						className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-cta focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-cta-ink"
						href="#main-content"
					>
						Pular para o conteúdo
					</a>
					<div
						className="sr-only"
						role="status"
						aria-live="polite"
						aria-atomic="true"
						data-live-region=""
					/>
					<div className="relative flex min-h-dvh w-full flex-col">
						<Header
							locale={data.locale}
							currentRoute={
								data.route === "home"
									? "home"
									: data.route === "portfolio"
										? "portfolio"
										: data.route === "blog" || data.route === "blog-post"
											? "blog"
											: data.route === "cv"
												? "cv"
												: null
							}
							alternateHref={data.alternateHref}
						/>
						{routeElement(data)}
						<Footer locale={data.locale} dataset={data.dataset} />
					</div>
				</div>
			</SmoothScroll>
		</ThemeProvider>
	);
}
