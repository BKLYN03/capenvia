import { AdminSidebar } from "./_components/admin-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AdminSidebar />

        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/85 px-6 backdrop-blur supports-[backdrop-filter]:bg-background/70">
            <SidebarTrigger className="-ml-1" />

            <div className="h-5 w-px bg-border" />

            <div>
              <p className="text-sm font-medium">Administration CapEnvia</p>
              <p className="text-xs text-muted-foreground">
                Contenu, destinations, avis et signaux IA
              </p>
            </div>
          </header>

          <main className="min-h-[calc(100vh-3.5rem)] p-6 lg:p-10">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
