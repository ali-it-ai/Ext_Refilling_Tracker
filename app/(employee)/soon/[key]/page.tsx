import type { Metadata } from "next";
import { Construction } from "lucide-react";
import { PageHeader } from "@/components/page";
import { LinkButton } from "@/components/ui/button";
import { findMenuItem } from "@/lib/menus";

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const { key } = await params;
  return { title: findMenuItem(key)?.label ?? "Coming soon" };
}

export default async function SoonPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const item = findMenuItem(key);
  return (
    <>
      <PageHeader title={item?.label ?? "Coming soon"} description={item?.blurb} />
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-14 text-center">
        <span className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
          <Construction className="size-6" />
        </span>
        <p className="font-semibold">Yeh module demo me abhi nahi hai.</p>
        <p className="max-w-md text-sm text-muted-foreground">Is demo me sirf Refilling tracker banaya gaya hai. Baaki modules isi pattern par aayenge.</p>
        <LinkButton href="/refilling">Refilling tracker kholiye →</LinkButton>
      </div>
    </>
  );
}
