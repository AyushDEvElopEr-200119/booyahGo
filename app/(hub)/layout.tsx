import AppSidebar from "@/components/AppSidebar";
import { HubProvider } from "@/components/hub/HubContext";
import "./hub.css";

export default function HubLayout({ children }: { children: React.ReactNode }) {
  return (
    <HubProvider>
      <div className="app">
        <AppSidebar />
        {children}
      </div>
    </HubProvider>
  );
}
