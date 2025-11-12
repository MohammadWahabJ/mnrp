"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { ConvexReactClient, ConvexProvider } from "convex/react"

export function Providers({ children }: { children: React.ReactNode }) {
  const [convex] = React.useState(() => {
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!convexUrl) {
      throw new Error("Missing NEXT_PUBLIC_CONVEX_URL. Set it in your env (e.g. apps/widget/.env.local).");
    }
    return new ConvexReactClient(convexUrl, {
      unsavedChangesWarning: false,
    });
  });

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      enableColorScheme
    >
      <ConvexProvider client={convex}>
        {children}
      </ConvexProvider>
    </NextThemesProvider>
  )
}
