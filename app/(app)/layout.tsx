import { Sidebar } from "@/components/sidebar";
import { AuthProvider } from "@/lib/auth-context";

export const dynamic = "force-dynamic";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-background">
        <Sidebar />
        <main className="md:ml-[72px] pb-20 md:pb-0 min-h-screen">
          {children}
        </main>
      </div>
    </AuthProvider>
  );
}
