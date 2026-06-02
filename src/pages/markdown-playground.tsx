import React, { useState } from "react";
import { getRawMarkdown, getMarkdownHtml } from "@/src/macros/markdown-macro.ts" with { type: "macro" };
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

interface MarkdownPlaygroundProps {
  currentLang: "en" | "pt-BR";
  onClose: () => void;
}

export function MarkdownPlayground({ currentLang, onClose }: MarkdownPlaygroundProps) {
  // Pre-load all raw markdown and compiled HTML at build-time using macros!
  const sectionsData = {
    en: {
      profile: {
        raw: getRawMarkdown("en", "profile"),
        html: getMarkdownHtml("en", "profile"),
      },
      experience: {
        raw: getRawMarkdown("en", "experience"),
        html: getMarkdownHtml("en", "experience"),
      },
      skills: {
        raw: getRawMarkdown("en", "skills"),
        html: getMarkdownHtml("en", "skills"),
      },
      education: {
        raw: getRawMarkdown("en", "education"),
        html: getMarkdownHtml("en", "education"),
      },
    },
    "pt-BR": {
      profile: {
        raw: getRawMarkdown("pt-BR", "profile"),
        html: getMarkdownHtml("pt-BR", "profile"),
      },
      experience: {
        raw: getRawMarkdown("pt-BR", "experience"),
        html: getMarkdownHtml("pt-BR", "experience"),
      },
      skills: {
        raw: getRawMarkdown("pt-BR", "skills"),
        html: getMarkdownHtml("pt-BR", "skills"),
      },
      education: {
        raw: getRawMarkdown("pt-BR", "education"),
        html: getMarkdownHtml("pt-BR", "education"),
      },
    },
  };

  const [activeTab, setActiveTab] = useState<"profile" | "experience" | "skills" | "education">("profile");

  const currentData = sectionsData[currentLang][activeTab];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
      <Card className="w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl glass overflow-hidden border border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b border-border">
          <div>
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <span className="text-zinc-500 font-mono text-lg">&lt;/&gt;</span>
              {currentLang === "en" ? "Bun.markdown Showcase" : "Demonstração Bun.markdown"}
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              {currentLang === "en" 
                ? "This showcase demonstrates Bun's native Markdown compiler executing at compile-time via Bun Macros." 
                : "Esta demonstração exibe o compilador nativo Markdown do Bun executando em tempo de compilação via Bun Macros."}
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="rounded-full w-8 h-8 p-0 text-muted-foreground hover:text-foreground">
            ✕
          </Button>
        </CardHeader>
        
        <div className="p-4 border-b border-border bg-muted/30 flex justify-center">
          <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as any)} className="w-full max-w-md">
            <TabsList className="grid grid-cols-4">
              <TabsTrigger value="profile" className="text-xs">Profile</TabsTrigger>
              <TabsTrigger value="experience" className="text-xs">Experience</TabsTrigger>
              <TabsTrigger value="skills" className="text-xs">Skills</TabsTrigger>
              <TabsTrigger value="education" className="text-xs">Education</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-2">
          {/* Left Column: Raw Markdown Code Block */}
          <div className="flex flex-col border-r border-border h-full overflow-hidden bg-zinc-950 text-zinc-300">
            <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-900 text-xs font-mono text-zinc-400">
              <span>📄 {activeTab}.md (Raw Source)</span>
              <span className="text-emerald-500">Read-Only</span>
            </div>
            <pre className="flex-1 p-6 font-mono text-sm overflow-auto select-text leading-relaxed whitespace-pre-wrap">
              {currentData.raw}
            </pre>
          </div>

          {/* Right Column: Compiled HTML Live Render */}
          <div className="flex flex-col h-full overflow-hidden bg-background">
            <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/40 text-xs font-mono text-muted-foreground">
              <span>🖥️ Compiled HTML (Bun.markdown.html)</span>
              <span className="text-blue-500 font-semibold">Rendered in DOM</span>
            </div>
            <div className="flex-1 p-8 overflow-auto select-text">
              <div 
                className="markdown-content prose dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: currentData.html }}
              />
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-border bg-muted/20 text-xs font-mono text-muted-foreground text-center">
          {currentLang === "en"
            ? "⚡ Compiled instantly in microseconds by Bun's native Zig-based markdown engine."
            : "⚡ Compilado instantaneamente em microssegundos pelo motor nativo de Markdown em Zig do Bun."}
        </div>
      </Card>
    </div>
  );
}
