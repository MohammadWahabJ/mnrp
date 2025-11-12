import { AuthGuard } from "@/modules/auth/ui/components/auth-guard"
import { AdminSidebar } from "@/components/admin-sidebar"
import { SidebarProvider, SidebarInset } from "@workspace/ui/components/sidebar"
import { ThemeSwitcher } from "@workspace/ui/components/theme-switcher"
import { LanguageSwitcher } from "@workspace/ui/components/language-switcher"
import { UserButton, SignOutButton } from "@clerk/nextjs"
import { Button } from "@workspace/ui/components/button"

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <AuthGuard>
            <SidebarProvider>
                <AdminSidebar />
                <SidebarInset>  
                    {/* Main content */}
                    <main className="p-8">
                        {children}
                    </main>
                </SidebarInset>
            </SidebarProvider>
        </AuthGuard>
    )
}

export default Layout;