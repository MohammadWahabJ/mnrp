import {
    Sidebar,
    SidebarInset,
    SidebarProvider,
} from "@workspace/ui/components/sidebar";
import { ConversationsSidebar } from "../components/conversations-sidebar";

export const AssistantLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <SidebarProvider>
            <Sidebar>
                <ConversationsSidebar />
            </Sidebar>
            <SidebarInset>
                {children}
            </SidebarInset>
        </SidebarProvider>
    )
}
