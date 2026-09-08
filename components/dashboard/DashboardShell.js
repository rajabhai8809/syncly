import DashboardTopbar from "@/components/dashboard/DashboardTopbar";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardMobileNav from "@/components/dashboard/DashboardMobileNav";
import DashboardHome from "@/components/dashboard/DashboardHome";

export default function DashboardShell({ user }) {
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-300px] h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[#a6ff00]/[0.04] blur-[140px]" />

        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <DashboardSidebar />

        {/* Main application */}
        <div className="min-w-0 flex-1">
          <DashboardTopbar user={user} />

          <main className="px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
            <div className="mx-auto max-w-[1500px]">
              <DashboardHome user={user} />
            </div>
          </main>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <DashboardMobileNav />
    </div>
  );
}