# João Vitor de Jesus Oliveira — Site Pessoal

Site estático bilíngue (PT-BR e EN) construído com **Bun SSG**, **TypeScript**, **CSS em camadas nativo** e **interatividade progressiva** com **GSAP**, **Lenis** e **Three.js GLSL** (carregado sob demanda via code splitting apenas na Home).

- Produção: [https://joaovjo.com.br](https://joaovjo.com.br)

## Arquitetura

- **Gerador estático (`site/build.ts`)**: carrega YAML via `Bun.YAML.parse`, processa artigos Markdown via `Bun.markdown.html`, empacota `site/client/main.ts` com `splitting: true` (`app.js` + `chunk-*.js`) e `site/styles/main.css`, copia `site/assets/` e emite HTML semântico em `dist/`.
- **Rotas**:
  - PT-BR: `/`, `/portfolio/`, `/blog/`, `/cv/`
  - EN: `/en/`, `/en/portfolio/`, `/en/blog/`, `/en/cv/`
  - SEO / feeds: `/sitemap.xml`, `/robots.txt`, `/rss.xml`, `/en/rss.xml`, `/404.html`
- **Design System (`site/styles/`)**: CSS puro organizado com `@layer`, variáveis semânticas de tema escuro/claro, tipografia `Instrument Sans` + `IBM Plex Mono`, estilos de impressão A4 para o currículo e respeito a `prefers-reduced-motion`.
- **Interatividade (`site/client/`)**: tema escuro/claro, scroll suave com Lenis, narrativa de scroll com GSAP/ScrollTrigger, cena Hero em shader WebGL/GLSL procedural puro ("Async Fibers", sem foto pesada) em Three.js com fallback SVG estático e carregamento sob demanda apenas na Home, abas do inspetor de sistemas, filtro por 4 categorias no portfólio, cópia de e-mail e menu mobile acessível (`<dialog>`).

## Estrutura

```text
├── .github/workflows/deploy.yml   # Pipeline GitHub Pages
├── content/blog/                  # Artigos em Markdown (pt-BR/ e en/)
├── data/                          # Dados estruturados em YAML (pt-BR/ e en/)
├── site/
│   ├── build.ts                   # Build estático -> dist/
│   ├── dev.ts                     # Servidor local com live reload (--preview sem watcher)
│   ├── core/                      # Tipos, copy, loader YAML, Markdown e feeds/JSON-LD
│   ├── templates/                 # Templates HTML em TypeScript
│   ├── styles/                    # Folhas CSS organizadas em camadas
│   └── client/                    # Interações progressivas em TS vanilla
└── tests/                         # Testes automatizados com bun:test
```

## Comandos

```bash
bun install          # Instala dependências de desenvolvimento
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
