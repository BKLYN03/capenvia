import type { ReactNode } from "react";
import { PublicHeader } from "@/components/public/public-header";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen capenvia-light-surface bg-capenvia-aurora">
      <PublicHeader />
      {children}
    </div>
  );
}
