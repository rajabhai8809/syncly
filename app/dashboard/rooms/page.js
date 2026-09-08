import { auth } from "@/auth";
import { redirect } from "next/navigation";
import RoomsPageClient from "@/components/dashboard/RoomsPageClient";

export const metadata = {
  title: "My Rooms — Syncly",
  description: "Manage your Syncly listening rooms.",
};

export default async function RoomsPage() {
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

  return <RoomsPageClient user={user} />;
}