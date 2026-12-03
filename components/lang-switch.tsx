"use client";

import { useRouter } from "next/navigation";

/** हिं / EN switch — saved in the tfw_lang cookie. Hindi dictionary comes later. */
export function LangSwitch({ lang }: { lang: "en" | "hi" }) {
  const router = useRouter();
  const next = lang === "hi" ? "en" : "hi";
  return (
    <button
      type="button"
      onClick={() => {
        document.cookie = `tfw_lang=${next}; path=/; max-age=31536000; samesite=lax`;
        router.refresh();
      }}
      className="flex h-10 items-center rounded-full px-2.5 text-sm font-semibold text-muted-foreground hover:bg-accent hover:text-foreground"
      aria-label={lang === "hi" ? "Switch to English" : "हिंदी में बदलें"}
    >
      {lang === "hi" ? "EN" : "हिं"}
    </button>
  );
}
