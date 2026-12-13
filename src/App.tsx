import { useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AboutPage } from "./pages/AboutPage";
import { HomePage } from "./pages/HomePage";
import { ResumesPage } from "./pages/ResumesPage";
import { WorkspacePage } from "./pages/WorkspacePage";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import {
  BrandMark,
  COLOR_MODES,
  LanguageSwitch,
  ModeSwitch,
  ShellProvider,
  type ColorMode,
} from "@/components/shell-controls";
import type { Language } from "./types";

const LANGUAGE_STORAGE_KEY = "minimal-resume:language";
const MODE_STORAGE_KEY = "minimal-resume:mode";

const navCopy = {
  zh: { home: "首页", library: "我的简历", about: "关于" },
  en: { home: "Home", library: "My Resumes", about: "About" },
} satisfies Record<Language, Record<string, string>>;

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "rounded-md px-3 py-1.5 text-sm transition-colors",
    isActive
      ? "bg-muted font-medium text-foreground"
      : "text-muted-foreground hover:text-foreground",
  );

const loadColorMode = (): ColorMode => {
  const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
  return saved && COLOR_MODES.includes(saved as ColorMode) ? (saved as ColorMode) : "auto";
};

const applyColorMode = (mode: ColorMode) => {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = mode === "dark" || (mode === "auto" && prefersDark);
  document.documentElement.classList.toggle("dark", dark);
};

const SiteLayout = () => {
  const location = useLocation();
  const [language, setLanguage] = useState<Language>(() => {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return saved === "en" ? "en" : "zh";
  });
  const [mode, setMode] = useState<ColorMode>(loadColorMode);

  useEffect(() => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.title =
      language === "zh"
        ? "极简历｜精简有力，简历好看更耐看"
        : "Minimal Resume｜Concise, sharp, built to last";
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  }, [language]);

  useEffect(() => {
    applyColorMode(mode);
    window.localStorage.setItem(MODE_STORAGE_KEY, mode);
    if (mode !== "auto") {
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyColorMode("auto");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [mode]);

  // 页面切换时回到顶部，避免从 About / 工作台返回时继承上一页滚动位置
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const isWorkspace = location.pathname.startsWith("/workspace");

  return (
    <ShellProvider value={{ language, setLanguage, mode, setMode }}>
      <div className="flex min-h-dvh flex-col bg-background text-foreground">
        {isWorkspace ? null : (
          <header className="app-chrome sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md print:hidden">
            <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4">
              <div className="flex min-w-0 items-center gap-6">
                <BrandMark language={language} />
                <nav className="hidden items-center gap-1 md:flex">
                  {[
                    { to: "/", label: navCopy[language].home, end: true },
                    { to: "/resumes", label: navCopy[language].library, end: false },
                  ].map((item) => (
                    <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
                      {item.label}
                    </NavLink>
                  ))}
                </nav>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <NavLink
                  to="/about"
                  end
                  className={({ isActive }) =>
                    cn(navLinkClass({ isActive }), "hidden md:inline-flex")
                  }
                >
                  {navCopy[language].about}
                </NavLink>
                <span className="hidden h-5 w-px bg-border md:block" />
                <LanguageSwitch />
                <ModeSwitch />
              </div>
            </div>

            {/* 移动端导航：首页 / 我的简历 / 关于 */}
            <div className="border-t md:hidden">
              <nav className="mx-auto grid w-full max-w-6xl grid-cols-3 gap-1 px-4 py-1.5">
                {[
                  { to: "/", label: navCopy[language].home, end: true },
                  { to: "/resumes", label: navCopy[language].library, end: false },
                  { to: "/about", label: navCopy[language].about, end: false },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(navLinkClass({ isActive }), "flex items-center justify-center")
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </header>
        )}

        <Routes>
          <Route path="/" element={<HomePage language={language} />} />
          <Route path="/resumes" element={<ResumesPage language={language} />} />
          <Route path="/workspace" element={<Navigate to="/resumes" replace />} />
          <Route
            path="/workspace/:resumeId"
            element={<WorkspacePage language={language} />}
          />
          <Route path="/about" element={<AboutPage language={language} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <Toaster position="top-center" />
      </div>
    </ShellProvider>
  );
};

export default function App() {
  return <SiteLayout />;
}
