import React, { createContext, useState, useEffect, use } from "react";
import { getMarkdownHtml, getUiJson } from "@/src/macros/markdown-macro.ts" with { type: "macro" };

export type Language = "en" | "pt-BR";

export interface PortfolioData {
  profile: string;
  experience: string;
  skills: string;
  education: string;
  ui: Record<string, any>;
}

interface PortfolioContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  darkMode: boolean;
  setDarkMode: (darkMode: boolean) => void;
  showPlayground: boolean;
  setShowPlayground: (showPlayground: boolean) => void;
  current: PortfolioData;
}

// Pre-load all compiled HTML sections and UI strings at compile-time using Bun macros!
const portfolioData: Record<Language, PortfolioData> = {
  en: {
    profile: getMarkdownHtml("en", "profile"),
    experience: getMarkdownHtml("en", "experience"),
    skills: getMarkdownHtml("en", "skills"),
    education: getMarkdownHtml("en", "education"),
    ui: getUiJson("en"),
  },
  "pt-BR": {
    profile: getMarkdownHtml("pt-BR", "profile"),
    experience: getMarkdownHtml("pt-BR", "experience"),
    skills: getMarkdownHtml("pt-BR", "skills"),
    education: getMarkdownHtml("pt-BR", "education"),
    ui: getUiJson("pt-BR"),
  },
};

export const PortfolioContext = createContext<PortfolioContextType | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("pt-BR");
  const [darkMode, setDarkModeState] = useState<boolean>(true);
  const [showPlayground, setShowPlayground] = useState<boolean>(false);

  // Initialize lang and theme preferences
  useEffect(() => {
    // 1. Language detection
    const savedLang = localStorage.getItem("lang") as Language | null;
    if (savedLang && (savedLang === "en" || savedLang === "pt-BR")) {
      setLangState(savedLang);
    } else {
      const browserLang = navigator.language;
      setLangState(browserLang.startsWith("pt") ? "pt-BR" : "en");
    }

    // 2. Dark mode detection
    const savedDarkMode = localStorage.getItem("darkMode");
    if (savedDarkMode) {
      setDarkModeState(savedDarkMode === "true");
    } else {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setDarkModeState(prefersDark);
    }
  }, []);

  // Update HTML class list on dark mode changes
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  const setLang = (nextLang: Language) => {
    setLangState(nextLang);
    localStorage.setItem("lang", nextLang);
  };

  const setDarkMode = (nextDarkMode: boolean) => {
    setDarkModeState(nextDarkMode);
  };

  const current = portfolioData[lang];

  return (
    <PortfolioContext.Provider
      value={{
        lang,
        setLang,
        darkMode,
        setDarkMode,
        showPlayground,
        setShowPlayground,
        current,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

/**
 * Custom hook to safely consume the PortfolioContext.
 * In React 19, you can consume this either by calling `use(PortfolioContext)` 
 * inside your component, or using this convenience hook.
 */
export function usePortfolio() {
  const context = use(PortfolioContext);
  if (!context) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return context;
}
