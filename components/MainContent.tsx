"use client";

import { Box, useMediaQuery, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import { useSidebar } from "./SidebarContext";

interface MainContentProps {
  children: React.ReactNode;
}

export function MainContent({ children }: MainContentProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { collapsed } = useSidebar();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const width = mounted
    ? isMobile
      ? "100%"
      : `calc(100% - ${collapsed ? 64 : 240}px)`
    : "calc(100% - 240px)";
  const marginLeft = mounted
    ? isMobile
      ? 0
      : collapsed
      ? "64px"
      : "240px"
    : "240px";

  return (
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        p: 3,
        width,
        ml: marginLeft,
        mt: "64px",
        transition: theme.transitions.create(["width", "margin"], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.leavingScreen,
        }),
        minHeight: "calc(100vh - 64px)",
        backgroundColor: theme.palette.background.default,
      }}
    >
      {children}
    </Box>
  );
}
