import { auth } from "@/auth";
import { redirect } from "next/navigation";

import DashboardShell from "@/components/dashboard/DashboardShell";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const user = {
    id: session.user.id,
    name: session.user.name || "Syncly User",
    email: session.user.email || "",
    image: session.user.image || null,
  };

  return <DashboardShell user={user} />;
}