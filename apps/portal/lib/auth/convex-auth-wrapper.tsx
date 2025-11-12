"use client"

import * as React from "react"
import { ConvexReactClient, ConvexProviderWithAuth } from "convex/react"
import { useCustomAuth } from "./use-custom-auth";
import { AuthErrorProvider } from "./auth-context";

export function ConvexAuthWrapper({ children }: { children: React.ReactNode }) {
  const [convex] = React.useState(() => {
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!convexUrl) {
      throw new Error("Missing NEXT_PUBLIC_CONVEX_URL. Set it in your env (e.g. apps/widget/.env.local).");
    }
    return new ConvexReactClient(convexUrl, {
      unsavedChangesWarning: false,
    });
  });

  // Create a custom auth hook that captures error state
  const authWithError = useCustomAuth();

  return (
    <ConvexProviderWithAuth client={convex} useAuth={useCustomAuth}>
      <AuthErrorProvider error={authWithError.error}>
        {children}
      </AuthErrorProvider>
    </ConvexProviderWithAuth>
  );
}