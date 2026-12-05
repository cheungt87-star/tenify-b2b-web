"use client";

import { usePathname, useRouter } from "next/navigation";
import { ToastProvider } from "@/components/b2b/toast";

export function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    await fetch("/api/b2b/logout", { method: "POST" });
    router.push("/account/login");
    router.refresh();
  }

  if (pathname === "/account/login") {
    return <>{children}</>;
  }

  return (
    <ToastProvider>
      <header className="flex items-center justify-between gap-3 border-b border-neutral-200 px-4 py-4 md:px-8">
        <div className="text-[22px] font-extrabold tracking-tight text-navy-900">
          Tenify
          <small className="ml-2 text-xs font-bold tracking-[1.5px] text-neutral-600">
            FOR BUSINESS
          </small>
        </div>
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex min-h-10 items-center justify-center rounded-full border border-neutral-300 bg-true-white px-[18px] text-sm font-bold text-navy-900 hover:bg-panel-grey"
        >
          Sign out
        </button>
      </header>
      <main className="mx-auto flex w-full max-w-[880px] flex-1 flex-col px-5 py-8 pb-[120px] max-[760px]:px-3.5 max-[760px]:py-5">
        {children}
      </main>
    </ToastProvider>
  );
}
