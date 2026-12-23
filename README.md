# João Vitor de Jesus Oliveira — Site Pessoal

Site estático bilíngue (PT-BR e EN) construído com **Bun** + **React 19**, **Tailwind CSS v4**, **Motion** e **vGPU** (WebGPU).

- Produção: [https://joaovjo.com.br](https://joaovjo.com.br)

## Arquitetura

- **SSG com React 19 (`site/build.ts`)**: cada rota é renderizada no build com `renderToString` e hidratada no cliente (`hydrateRoot`). Os dados da página viajam junto no documento (`#__APP_DATA__`), então a hidratação reconstrói exatamente a mesma árvore.
- **Bundler**: `Bun.build` com `splitting` e `minify`, plugin oficial `bun-plugin-tailwind`. O CSS do Tailwind é gerado a partir de `site/styles.css` e **inlined no `<head>`** de cada página (nenhum CSS de componente separado; tudo é utilitário inline no JSX).
- **Dev server (`site/dev.ts`)**: SSR por requisição, rebuild em watch, live reload via SSE e `--preview` para servir o build de produção. Respostas comprimidas com gzip.
- **Rotas**:
  - PT-BR: `/`, `/portfolio/`, `/blog/`, `/cv/`
  - EN: `/en/`, `/en/portfolio/`, `/en/blog/`, `/en/cv/`
  - SEO / feeds: `/sitemap.xml`, `/robots.txt`, `/rss.xml`, `/en/rss.xml`, `/404.html`
- **Design system (`site/styles.css`)**: único arquivo CSS, contendo apenas `@import "tailwindcss"`, os tokens do tema em `@theme` (cores claro/escuro/alto contraste, tipografia, espaçamento, raios, motion) e a base mínima. Todo o restante é utilitário Tailwind no JSX.
- **Interatividade (`site/app/`)**: componentes React com Motion para reveals e magnetismo, Lenis para smooth scroll, abas do inspetor de sistemas, filtro do portfólio, cópia de e-mail, troca de tema (sistema/claro/escuro), menu mobile em `<dialog>` e o backdrop do hero em shader WebGPU via vGPU, carregado sob demanda e pausado fora da tela (fallback SVG estático, respeitando `prefers-reduced-motion`).

## Estrutura

```text
├── .github/workflows/deploy.yml   # Pipeline GitHub Pages
├── content/blog/                  # Artigos em Markdown (pt-BR/ e en/)
├── data/                          # Dados estruturados em YAML (pt-BR/ e en/)
├── site/
│   ├── build.ts                   # Build estático -> dist/
│   ├── dev.ts                     # Servidor local com live reload (--preview sem watcher)
│   ├── routes.ts                  # Resolução de rotas e caminhos de saída
│   ├── styles.css                 # Entrada Tailwind v4 (@theme + base mínima)
│   ├── core/                      # Tipos, copy, loader YAML, Markdown e feeds/JSON-LD
│   └── app/
│       ├── app.tsx                # Shell do app e roteamento de páginas
│       ├── root.tsx               # Documento <html>, head/SEO e bootstrap
│       ├── entry.client.tsx       # Ponto de hidratação
│       ├── routes/                # Páginas React (home, portfolio, blog, cv, 404)
│       ├── components/            # Header, footer, ícones, avatar, diagramas, UI
│       ├── motion/                # Primitivas Motion (reveal, magnetic, scroll, Lenis)
│       └── hero/                  # Backdrop WebGPU (vGPU) com fallback
└── tests/                         # Testes automatizados com bun:test
```

## Comandos

```bash
bun install          # Instala dependências
bun run dev          # Servidor de desenvolvimento com rebuild + live reload
bun run build        # Gera o site estático em dist/
bun run preview      # Serve dist/ localmente sem watcher
bun test             # Executa a suíte de testes
bun run typecheck    # Verifica tipos TypeScript
bun run lint         # Verifica estilo e lint com Biome
bun run lint:fix     # Corrige formatação/lint automaticamente
```

## Adicionando artigos ao blog

Crie arquivos `.md` em `content/blog/pt-BR/<slug>.md` e/ou `content/blog/en/<slug>.md` seguindo o schema documentado em [content/blog/README.md](content/blog/README.md).
