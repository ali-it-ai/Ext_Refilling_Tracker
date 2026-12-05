import Link from "next/link";
import { Bell, LogOut, Search } from "lucide-react";
import { logout } from "@/app/login/actions";
import { DisplayMenu } from "@/components/display-menu";
import { LangSwitch } from "@/components/lang-switch";
import { Logo } from "@/components/logo";
import type { Display } from "@/lib/display";
import type { CurrentUser } from "@/lib/session";

function SearchBox({ className }: { className?: string }) {
  return (
    <form action="/refilling/bills" className={className} role="search">
      <label className="relative block">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <span className="sr-only">Search</span>
        <input
          name="q"
          placeholder="Search S. No., client, mobile, technician"
          className="h-10 w-full rounded-full border border-input bg-muted/60 pr-4 pl-10 text-sm outline-none focus:border-brand focus:bg-card focus:ring-[3px] focus:ring-brand/20"
        />
      </label>
    </form>
  );
}

export function AppHeader({ user, display, lang, home, tracker }: { user: CurrentUser; display: Display; lang: "en" | "hi"; home: string; tracker: boolean }) {
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
      <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
        <Link href={home} className="lg:hidden" aria-label="Home">
          <Logo compact className="px-2 py-1.5" />
        </Link>
        {tracker && <SearchBox className="hidden max-w-xl flex-1 lg:block" />}
        <div className="ml-auto flex items-center gap-1">
          {tracker && (
            <Link href="/refilling/bills?status=overdue" className="relative flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Notifications (3)">
              <Bell className="size-5" />
              <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-safety-red px-1 text-[0.65rem] font-bold text-white">3</span>
            </Link>
          )}
          <DisplayMenu initial={display} />
          <LangSwitch lang={lang} />
          <div className="ml-1 flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-full bg-brand text-sm font-bold text-white" title={`${user.name} · ${user.code}`}>
              {initials}
            </span>
            <span className="hidden text-sm leading-tight xl:block">
              <span className="block font-semibold">{user.name}</span>
              <span className="block text-xs text-muted-foreground">{user.designation}</span>
            </span>
            <form action={logout}>
              <button type="submit" className="flex h-10 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Logout">
                <LogOut className="size-4" /> <span className="hidden sm:inline">Logout</span>
              </button>
            </form>
          </div>
        </div>
      </div>
      {tracker && (
        <div className="px-4 pb-3 lg:hidden">
          <SearchBox />
        </div>
      )}
    </header>
  );
}
