"use client";

import { MainContent } from "@/components/MainContent";
import { Sidebar } from "@/components/Sidebar";
import { TopBar } from "@/components/TopBar";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const token = localStorage.getItem("authToken");
    setIsAuthenticated(!!token);
  }, []);

  const isAuthPage = pathname?.startsWith("/auth/");
  const isPaymentCallback = pathname?.startsWith("/payments/callback");
  const isPublicPage = pathname?.startsWith("/pay/");

  if (isAuthPage || isPaymentCallback || isPublicPage) {
    return <>{children}</>;
  }

  if (!mounted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Loading...
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <>
        <TopBar />
        <Sidebar />
        <MainContent>{children}</MainContent>
      </>
    );
  }

  return <>{children}</>;
}
