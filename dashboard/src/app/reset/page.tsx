import type { Metadata } from "next";
import { getBranding } from "@/shell/branding/server";
import BrandMark from "@/shell/frame/BrandMark";
import ResetForm from "@/shell/signin/ResetForm";

// The link in the "forgot password" email lands here. The code is only read when the new password is sent, never on opening the
// page, so an email program that previews links cannot use it up. "no-referrer" keeps the code from being passed on to other sites.
export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ c?: string | string[] }> }) {
  const brand = await getBranding();
  const raw = (await searchParams).c;
  const code = typeof raw === "string" ? raw : "";
  return (
    <div className="min-h-dvh bg-sidebar p-2">
      <main className="relative flex min-h-[calc(100dvh-1rem)] flex-col rounded-2xl border border-border bg-background px-4 py-6 sm:px-8">
        <header className="flex items-center gap-2.5">
          <BrandMark name={brand.name} logoUrl={brand.logoUrl} size="sm" />
          <p className="min-w-0 truncate text-[15px] font-semibold tracking-[-0.01em]">{brand.name}</p>
        </header>
        <div className="grid flex-1 place-items-center py-10">
          <div className="grid w-full max-w-[22rem] gap-8">
            <h1 className="text-center text-2xl font-semibold tracking-[-0.015em]">Choose a new password</h1>
            <ResetForm code={code} />
          </div>
        </div>
      </main>
    </div>
  );
}
