import "../(hub)/hub.css";
import { ListingProvider } from "@/components/ListingContext";

export default function ListPropertyLayout({ children }: { children: React.ReactNode }) {
  return <ListingProvider>{children}</ListingProvider>;
}
