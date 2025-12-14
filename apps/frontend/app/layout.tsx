import "./globals.css";
import {SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./components/app-sidebar";


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen">
        <SidebarProvider>
          <AppSidebar />
          <main className="flex-1 p-6">
            {children}
          </main>
        </SidebarProvider>
      </body>
    </html>
  );
}


