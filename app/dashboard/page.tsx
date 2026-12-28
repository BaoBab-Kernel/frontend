import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { isAllowedEmail } from "@/lib/access";
import { getBackendOverview } from "@/lib/api-client";
import { DashboardPanel } from "@/components/dashboard-panel";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email || !isAllowedEmail(email)) redirect("/auth/login");
  const overview = await getBackendOverview();

  return (
    <main className="container py-8">
      <div className="mb-8 flex flex-col gap-2">
        <p className="font-mono text-sm uppercase text-cyan-200">Propylee backend</p>
        <h1 className="text-3xl font-semibold text-white">Dashboard</h1>
        <p className="text-muted-foreground">
          Connecté en REST au backend. Session active: {email}.
        </p>
      </div>
      <DashboardPanel overview={overview} />
    </main>
  );
}
