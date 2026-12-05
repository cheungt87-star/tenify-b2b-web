import { AccountShell } from "@/components/b2b/account-shell";
import { getAccountContext } from "@/lib/company-auth";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAccountContext();
  if (!ctx) {
    return <>{children}</>;
  }
  return <AccountShell>{children}</AccountShell>;
}
