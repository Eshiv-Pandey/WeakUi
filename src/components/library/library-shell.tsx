"use client";
import { IntentLink as Link } from "./intent-link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { DocsNavigation } from "./docs-navigation";
import { APPEARANCES, isAppearance, parseAppearance, type Appearance } from "../ui/appearance";
import { Button } from "../ui/button";
import { Sheet } from "../ui/sheet";
import { ThemeToggle } from "../landing/theme-toggle";
import "../../styles/portal-controls.css";
import { CommandSearch } from "./command-search";
import { ThemeTools } from "./theme-tools";
import packageInfo from "../../../package.json";
import "../../styles/library.css";
import "../../styles/launch-docs.css";
import "../../styles/component-workbench.css";
import "../../styles/library-navigation.css";
import "../../styles/library-workspace.css";
import "../../styles/catalogue-layout.css";

const { version } = packageInfo;

const AppearanceContext = createContext<{ appearance: Appearance; href: (path: string) => string; chooseAppearance: (appearance: Appearance) => void }>({ appearance: "polished", href: (path) => path, chooseAppearance: () => {} });
export const useLibrary = () => useContext(AppearanceContext);
function subscribe(callback: () => void) { window.addEventListener("weakui-appearance", callback); return () => window.removeEventListener("weakui-appearance", callback); }
function storedAppearance(): Appearance { try { return parseAppearance(localStorage.getItem("weakui-appearance")); } catch { return "polished"; } }
function subscribeSidebar(callback: () => void) { window.addEventListener("weakui-sidebar", callback); return () => window.removeEventListener("weakui-sidebar", callback); }
function storedSidebar() { try { return localStorage.getItem("weakui-sidebar") === "collapsed"; } catch { return false; } }

function Brand() {
  return <Link href="/" className="wordmark" aria-label="WeakUi home">{/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/icon.svg" alt="" width={28} height={28} /><span>weakui</span></Link>;
}
function PanelIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3.5" width="14" height="13" rx="2" /><path d="M8 4v12" /></svg>;
}

/** Isolate the URL-dependent hook so the docs and CSS canvas fallback prerender. */
function AppearanceQuery({ onChange }: { onChange: (appearance: string | null) => void }) {
  const search = useSearchParams(), requested = search.get("style");
  useEffect(() => onChange(requested), [requested, onChange]);
  return null;
}

export function LibraryShell({ children }: { children: ReactNode }) {
  const pathname = usePathname(), router = useRouter();
  const [requested, setRequested] = useState<string | null>(null);
  const stored = useSyncExternalStore(subscribe, storedAppearance, () => "polished" as Appearance);
  const collapsed = useSyncExternalStore(subscribeSidebar, storedSidebar, () => false);
  const appearance = (pathname.startsWith("/blocks") || pathname.startsWith("/stickers")) ? "polished" : isAppearance(requested) ? requested : stored;
  const hideAppearance = pathname.startsWith("/blocks") || pathname.startsWith("/stickers");
  const [menu, setMenu] = useState(false), [localCollapsed, setLocalCollapsed] = useState<boolean>();
  const isCollapsed = localCollapsed ?? collapsed;
  const href = (path: string) => {
    const destination = new URL(path, "https://weakui.local");
    if ((destination.pathname.startsWith("/components") || destination.pathname === "/docs") && !destination.searchParams.has("style")) {
      destination.searchParams.set("style", appearance);
    }
    return destination.pathname + destination.search + destination.hash;
  };
  function choose(next: Appearance) {
    setRequested(next);
    try { localStorage.setItem("weakui-appearance", next); window.dispatchEvent(new Event("weakui-appearance")); } catch { /* Direct URLs also preserve appearance. */ }
    const destination = new URL(window.location.href);
    destination.searchParams.set("style", next);
    router.replace(destination.pathname + destination.search + destination.hash, { scroll: false });
  }
  function toggleSidebar() {
    setLocalCollapsed(!isCollapsed);
    try { localStorage.setItem("weakui-sidebar", isCollapsed ? "expanded" : "collapsed"); window.dispatchEvent(new Event("weakui-sidebar")); } catch { /* The mounted control works without storage. */ }
  }
  const workspace = pathname.startsWith("/components/");
  const settings = <>
    <label className="header-appearance" hidden={hideAppearance}>
      <span className="sr-only">Component appearance</span>
      <select value={appearance} onChange={event => choose(parseAppearance(event.target.value))}>
        {APPEARANCES.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
    </label>
    <ThemeTools appearance={appearance} />
  </>;
  const mobileMenu = <div className="library-mobile-menu">
    <Sheet open={menu} onOpenChange={setMenu} side="left" trigger={<Button variant="secondary" aria-label="Open documentation navigation"><PanelIcon /></Button>} title="WeakUi navigation">
      <Link href="/docs" className="library-mobile-docs" onClick={() => setMenu(false)}>docs</Link>
      <DocsNavigation close={() => setMenu(false)} />
    </Sheet>
  </div>;
  return <AppearanceContext.Provider value={{ appearance, href, chooseAppearance: choose }}><div className="library-shell library-navigation-shell" data-layout={workspace ? "workspace" : "catalogue"} data-sidebar={isCollapsed ? "collapsed" : "expanded"} onClickCapture={(event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin === window.location.origin && destination.pathname === pathname && pathname.startsWith("/components/") && !destination.hash) {
      window.dispatchEvent(new Event("weakui:open-playground"));
    }
  }}>
    <Suspense fallback={null}><AppearanceQuery onChange={setRequested} /></Suspense>
    <a href="#library-main" className="skip-link">Skip to content</a>
    {!workspace && <header className="library-header dp-bar">
      <Brand />
      <nav aria-label="Main navigation">
        <Link href={href("/components")} aria-current={pathname === "/components" ? "page" : undefined}>Components</Link>
        <Link href="/blocks" aria-current={pathname.startsWith("/blocks") ? "page" : undefined}>Blocks</Link>
        <Link href="/docs">Docs</Link>
        <Link href="/stickers" aria-current={pathname.startsWith("/stickers") ? "page" : undefined}>Stickers</Link>
        <div className="library-mobile-search"><CommandSearch /></div>
        <ThemeToggle />
        <a className="cta" href="https://github.com/Eshiv-Pandey/WeakUi">github</a>
      </nav>
      {mobileMenu}
    </header>}
    <aside className="library-sidebar" aria-label="Documentation sidebar">
      <div className="library-sidebar-head">
        <div className="library-sidebar-brand">{workspace && <Brand />}<button className="sidebar-collapse" type="button" onClick={toggleSidebar} aria-expanded={!isCollapsed} aria-controls="desktop-component-navigation" aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"} title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}><PanelIcon /></button></div>
        <CommandSearch className="sidebar-search" />
      </div>
      <div id="desktop-component-navigation" className="library-sidebar-scroll" hidden={isCollapsed}><DocsNavigation /></div>
      {workspace && <div className="library-sidebar-footer"><a href="https://github.com/Eshiv-Pandey/WeakUi" aria-label="WeakUi on GitHub">GitHub</a><Link href="/docs">v{version}</Link></div>}
    </aside>
    <div className="library-content-column">
      {workspace && <header className="library-header">
        <div className="library-mobile-brand"><Brand /></div>
        <div className="library-header-actions">
          <Link className="header-getting-started" href="/docs/getting-started" aria-label="Getting started" title="Getting started">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 5v12M10 5C7 3 4 3 2.5 4v12c1.5-1 4.5-1 7.5 1 3-2 6-2 7.5-1V4C16 3 13 3 10 5Z" /></svg>
          </Link>
          <div className="library-mobile-search"><CommandSearch /></div>
          {settings}<ThemeToggle />{mobileMenu}
        </div>
      </header>}
      <div className="library-layout"><main id="library-main" className="library-main">
        {!workspace && <div className="catalogue-context">
          <span><Link href="/docs">docs</Link> / {pathname.startsWith("/blocks") ? "page blocks" : pathname.startsWith("/stickers") ? "stickers" : "components"}</span>
          <div className="library-header-actions">{settings}</div>
        </div>}
        {children}<footer className="library-footer"><span>A pixel soul. A polished finish.</span><Link prefetch={false} href="/report-issue">Report an issue</Link><Link prefetch={false} href="/sponsors">Sponsors</Link><Link prefetch={false} href="/privacy">Privacy</Link><Link href="/">Back to the little orange</Link></footer></main></div>
    </div>
  </div></AppearanceContext.Provider>;
}
