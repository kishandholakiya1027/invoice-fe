"use client";

import { useMediaQuery, useTheme } from "@mui/material";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

interface SidebarContextType {
  open: boolean;
  collapsed: boolean;
  toggleSidebar: () => void;
  toggleCollapse: () => void;
  closeSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mounted, setMounted] = useState(false);

  const [open, setOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setMounted(true);
    setOpen(!isMobile);
  }, [isMobile]);

  const toggleSidebar = () => {
    setOpen(!open);
  };

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  const closeSidebar = () => {
    if (isMobile) {
      setOpen(false);
    }
  };

  if (!mounted) {
    return (
      <SidebarContext.Provider
        value={{
          open: true,
          collapsed: false,
          toggleSidebar,
          toggleCollapse,
          closeSidebar,
        }}
      >
        {children}
      </SidebarContext.Provider>
    );
  }

  return (
    <SidebarContext.Provider
      value={{
        open,
        collapsed,
        toggleSidebar,
        toggleCollapse,
        closeSidebar,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
