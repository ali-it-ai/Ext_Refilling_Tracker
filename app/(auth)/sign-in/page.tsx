import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <>
      <div className="mb-6 flex flex-col items-center text-center text-white">
        <Logo />
        <p className="mt-6 text-sm text-white/75">Welcome to</p>
        <p className="text-2xl font-bold">The Fire Wala OS</p>
        <p className="text-sm font-medium text-white/80">Team Performance OS</p>
        <p className="mt-3 text-sm text-white/90">Safety first. Every site, every day.</p>
        <p className="text-xs text-white/65">Suraksha hamara kaam, bharosa hamari pehchaan.</p>
      </div>
      <SignInForm next={next ?? ""} />
    </>
  );
}
