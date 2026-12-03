export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[linear-gradient(180deg,#0c5eb2_0%,#00285c_100%)] px-4 py-10">
      <div className="w-full max-w-sm">{children}</div>
      <p className="mt-8 text-center text-xs text-white/60">Confidential company system · access is recorded</p>
    </div>
  );
}
