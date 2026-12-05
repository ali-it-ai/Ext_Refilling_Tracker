"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ClipboardList, Grid2x2, Images, LayoutDashboard, PackageCheck, Plus, ReceiptText, Truck, X } from "lucide-react";
import { menuFor, type Access, type MenuItem } from "@/lib/menus";
import { REFILL_TABS } from "@/lib/refilling/tabs";
import { FIELD_TABS, MANAGER_TABS, RECORD_TABS } from "@/lib/refill-record/tabs";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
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
        active ? "bg-brand-soft font-semibold text-brand-text" : "text-foreground/80 hover:bg-accent hover:text-foreground",
      )}
    >
      <Icon name={item.icon} className="size-[18px] shrink-0" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function NavGroups({ path, access, onNavigate }: { path: string; access: Access; onNavigate?: () => void }) {
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try {
      const raw = localStorage.getItem(FOLD_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from browser storage after mount
      if (raw) setFolded(JSON.parse(raw));
    } catch {}
  }, []);
  const toggle = (key: string) =>
    setFolded((f) => {
      const next = { ...f, [key]: !f[key] };
      try {
        localStorage.setItem(FOLD_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

  return (
    <nav className="flex flex-col gap-1" aria-label="Main">
      {menuFor(access).map((d) => {
        const isFolded = Boolean(folded[d.key]);
        return (
          <div key={d.key}>
            <div className="flex items-center gap-1">
              <Link
                href={`/d/${d.key}`}
                onClick={onNavigate}
                className={cn("flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-[1.02rem] font-bold hover:bg-accent", path.startsWith(`/d/${d.key}`) && "text-brand-text")}
              >
                <Icon name={d.icon} className="size-5 text-brand-text" />
                {d.label}
                {isFolded && <span className="ml-auto rounded-full bg-muted px-2 text-xs font-semibold text-muted-foreground">{d.items.length}</span>}
              </Link>
              <button
                type="button"
                onClick={() => toggle(d.key)}
                className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent"
                aria-label={isFolded ? `Open ${d.label}` : `Fold ${d.label}`}
                aria-expanded={!isFolded}
              >
                <ChevronDown className={cn("size-4 transition-transform", isFolded && "-rotate-90")} />
              </button>
            </div>
            {!isFolded && (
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
export function SideNav({ userName, designation, initialWidth, access, home }: { userName: string; designation: string; initialWidth: number; access: Access; home: string }) {
  const path = usePathname();
  const [width, setWidth] = useState(initialWidth);
  const dragging = useRef(false);

  const onMove = useCallback((e: PointerEvent) => {
    if (dragging.current) setWidth(Math.min(MAX_W, Math.max(MIN_W, e.clientX)));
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
    <aside style={{ width }} className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-card lg:flex">
      <div className="p-4 pb-3">
        <Link href={home} aria-label="Home">
          <Logo />
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pt-2 pb-4">
        <NavGroups path={path} access={access} />
      </div>
      <div className="border-t p-3 px-5 text-sm">
        <p className="truncate font-semibold">{userName}</p>
        <p className="truncate text-xs text-muted-foreground">{designation}</p>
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

const MODULES = {
  tracker: {
    title: "Refilling Tracker",
    tabs: REFILL_TABS,
    quick: [
      { label: "Dashboard", href: "/refilling", icon: LayoutDashboard, exact: true },
      { label: "Bills", href: "/refilling/bills", icon: ReceiptText },
      { label: "New", href: "/refilling/bills/new", icon: Plus, exact: true },
      { label: "Photos", href: "/refilling/photos", icon: Images },
    ],
  },
  field: {
    title: "Pickup & Delivery",
    tabs: FIELD_TABS,
    quick: [
      { label: "Pickup", href: "/refilling-record/field/pickup", icon: PackageCheck, exact: false },
      { label: "Delivery", href: "/refilling-record/field/delivery", icon: Truck, exact: false },
    ],
  },
  manager: {
    title: "Refilling Record",
    tabs: MANAGER_TABS,
    quick: [
      { label: "Dashboard", href: "/refilling-record", icon: LayoutDashboard, exact: true },
      { label: "Register", href: "/refilling-record/register", icon: ClipboardList, exact: false },
      { label: "Records", href: "/refilling-record/records", icon: ReceiptText, exact: false },
    ],
  },
  record: {
    title: "Refilling Record",
    tabs: RECORD_TABS,
    quick: [
      { label: "Dashboard", href: "/refilling-record", icon: LayoutDashboard, exact: true },
      { label: "Register", href: "/refilling-record/register", icon: ClipboardList, exact: false },
      { label: "Pickup", href: "/refilling-record/field/pickup", icon: PackageCheck, exact: false },
      { label: "Delivery", href: "/refilling-record/field/delivery", icon: Truck, exact: false },
    ],
  },
};

/** Phone bottom tab bar + "More" sheet */
export function MobileNav({ access }: { access: Access }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const mod = access.record === "field" ? MODULES.field : access.record === "manager" ? MODULES.manager : path.startsWith("/refilling-record") ? MODULES.record : MODULES.tracker;
  const MOBILE_TABS = mod.quick;
  return (
    <>
      <nav style={{ gridTemplateColumns: `repeat(${MOBILE_TABS.length + 1}, minmax(0, 1fr))` }} className="fixed inset-x-0 bottom-0 z-40 grid border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Quick">
        {MOBILE_TABS.map((t) => {
          const active = t.exact ? path === t.href : isActive(path, t.href) && path !== "/refilling/bills/new";
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn("flex min-h-14 flex-col items-center justify-center gap-0.5 text-[0.7rem] font-semibold", active ? "text-brand-text" : "text-muted-foreground")}
            >
              <t.icon className="size-5" />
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
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="All sections">
          <button className="absolute inset-0 bg-black/40" aria-label="Close" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-card p-4 pb-10 shadow-raised">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-bold">{mod.title}</p>
              <button onClick={() => setOpen(false)} className="flex size-10 items-center justify-center rounded-md hover:bg-accent" aria-label="Close">
                <X className="size-5" />
              </button>
            </div>
            <ul className="mb-4 flex flex-col gap-0.5">
              {mod.tabs.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} onClick={() => setOpen(false)} className="block rounded-md px-3 py-3 font-medium hover:bg-accent">
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
            <NavGroups path={path} access={access} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
