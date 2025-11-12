"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { ConvexAuthWrapper } from "../lib/auth/convex-auth-wrapper";
import { Toaster } from "@workspace/ui/components/sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      enableColorScheme
    >
      <ConvexAuthWrapper>
        {children}
        <Toaster />
      </ConvexAuthWrapper>
    </NextThemesProvider>
  )
}
