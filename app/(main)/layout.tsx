import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import TopAppBar from "@/components/TopAppBar";
import BottomNavBar from "@/components/BottomNavBar";
import DesktopSidebar from "@/components/DesktopSidebar";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const me = {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar_url: user.avatar_url,
  };

  return (
    <div className="has-sidebar flex flex-col min-h-screen">
      <TopAppBar me={me} />
      <DesktopSidebar />
      {children}
      <BottomNavBar />
    </div>
  );
}
