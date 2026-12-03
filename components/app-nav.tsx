"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Grid2x2, LogOut, Settings2, X } from "lucide-react";
import { DEPARTMENTS, MY_WORK, departmentForPath, type MenuItem } from "@/lib/menus";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { signOut } from "@/lib/auth-actions";
import { cn } from "@/lib/utils";

const FOLD_KEY = "tfw_nav_folded";
const MIN_W = 260;
const MAX_W = 404;

function isActive(path: string, href: string) {
  return path === href || path.startsWith(href + "/");
}

function NavLink({ item, path, onClick }: { item: MenuItem; path: string; onClick?: () => void }) {
  const active = isActive(path, item.href);
  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-md py-2 pr-2 pl-9 text-sm font-medium transition-colors",
        active ? "bg-brand-soft text-brand-text font-semibold" : "text-foreground/80 hover:bg-accent hover:text-foreground",
      )}
    >
      <Icon name={item.icon} className="size-[18px] shrink-0" />
      <span className="truncate">{item.label}</span>
      {!item.built && <span className="ml-auto text-[0.65rem] font-semibold uppercase text-muted-foreground/70">soon</span>}
    </Link>
  );
}

function useFolded(path: string) {
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const raw = localStorage.getItem(FOLD_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from browser storage after mount
      if (raw) setFolded(JSON.parse(raw));
    } catch {}
  }, []);
  const current = departmentForPath(path);
  // true = folded, false = open; unset = folded (except the current department)
  const isFolded = (key: string) => key !== current && folded[key] !== false;
  const toggle = (key: string) =>
    setFolded((f) => {
      const next = { ...f, [key]: !isFolded(key) };
      try {
        localStorage.setItem(FOLD_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  return { isFolded, toggle };
}

function NavGroups({ path, onNavigate }: { path: string; onNavigate?: () => void }) {
  const { isFolded, toggle } = useFolded(path);
  return (
    <nav className="flex flex-col gap-1" aria-label="Main">
      <p className="px-2 pt-1 pb-1 text-[1.02rem] font-bold">My work</p>
      {MY_WORK.map((i) => (
        <NavLink key={i.key} item={i} path={path} onClick={onNavigate} />
      ))}
      {DEPARTMENTS.map((d) => {
        const folded = isFolded(d.key);
        const deptActive = path.startsWith(`/d/${d.key}`);
        return (
          <div key={d.key} className="mt-2">
            <div className="flex items-center gap-1">
              <Link
                href={`/d/${d.key}`}
                onClick={onNavigate}
                className={cn(
                  "flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-[1.02rem] font-bold hover:bg-accent",
                  deptActive && "text-brand-text",
                )}
              >
                <Icon name={d.icon} className="size-5 text-brand-text" />
                {d.label}
                {folded && (
                  <span className="ml-auto rounded-full bg-muted px-2 text-xs font-semibold text-muted-foreground">{d.items.length}</span>
                )}
              </Link>
              <button
                type="button"
                onClick={() => toggle(d.key)}
                className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
                aria-label={folded ? `Open ${d.label}` : `Fold ${d.label}`}
                aria-expanded={!folded}
              >
                <ChevronDown className={cn("size-4 transition-transform", folded && "-rotate-90")} />
              </button>
            </div>
            {!folded && (
              <div className="mt-0.5 flex flex-col gap-0.5">
                {d.items.map((i) => (
                  <NavLink key={i.key} item={i} path={path} onClick={onNavigate} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

/** Desktop sidebar: sticky, full height, resizable by dragging (cookie side_w). */
export function SideNav({ userName, isAdmin, initialWidth }: { userName: string; isAdmin: boolean; initialWidth: number }) {
  const path = usePathname();
  const [width, setWidth] = useState(initialWidth);
  const dragging = useRef(false);

  const onMove = useCallback((e: PointerEvent) => {
    if (!dragging.current) return;
    setWidth(Math.min(MAX_W, Math.max(MIN_W, e.clientX)));
  }, []);
  const onUp = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = false;
    document.body.style.userSelect = "";
    setWidth((w) => {
      document.cookie = `side_w=${Math.round(w)}; path=/; max-age=31536000; samesite=lax`;
      return w;
    });
  }, []);
  useEffect(() => {
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [onMove, onUp]);

  return (
    <aside
      style={{ width }}
      className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-card lg:flex"
    >
      <div className="p-4 pb-3">
        <Link href="/today" aria-label="Home">
          <Logo />
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <NavGroups path={path} />
      </div>
      <div className="border-t p-3 text-sm">
        <p className="truncate px-2 font-semibold">{userName}</p>
        <div className="mt-1 flex items-center gap-1">
          {isAdmin && (
            <Link href="/soon/console" className="flex items-center gap-1.5 rounded-md px-2 py-1.5 font-semibold text-brand-text hover:bg-accent">
              <Settings2 className="size-4" /> Console →
            </Link>
          )}
          <form action={signOut} className="ml-auto">
            <button className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Sign out">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        onPointerDown={() => {
          dragging.current = true;
          document.body.style.userSelect = "none";
        }}
        className="absolute inset-y-0 -right-1 w-2 cursor-col-resize hover:bg-brand/20"
      />
    </aside>
  );
}

const MOBILE_TABS: MenuItem[] = [
  MY_WORK[0],
  { key: "refilling", label: "Refilling", href: "/refilling", icon: "fire-extinguisher" },
  { key: "service", label: "Service", href: "/d/service", icon: "wrench" },
  { key: "tasks", label: "Tasks", href: "/soon/tasks", icon: "list-checks" },
];

/** Phone bottom tab bar + "More" sheet */
export function MobileNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Quick">
        {MOBILE_TABS.map((t) => {
          const active = isActive(path, t.href);
          return (
            <Link
              key={t.key}
              href={t.href}
              className={cn("flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-semibold", active ? "text-brand-text" : "text-muted-foreground")}
            >
              <Icon name={t.icon} className="size-5" />
              {t.label}
            </Link>
          );
        })}
        <button type="button" onClick={() => setOpen(true)} className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-semibold text-muted-foreground">
          <Grid2x2 className="size-5" />
          More
        </button>
      </nav>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="All menus">
          <button className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-card p-4 pb-10 shadow-raised">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-bold">All menus</p>
              <button onClick={() => setOpen(false)} className="flex size-10 items-center justify-center rounded-md hover:bg-accent" aria-label="Close">
                <X className="size-5" />
              </button>
            </div>
            <NavGroups path={path} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
