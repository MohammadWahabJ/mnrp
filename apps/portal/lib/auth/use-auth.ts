"use client"

import { useConvexAuth } from "convex/react";
import { useAuthError } from "./auth-context";

/**
 * Custom auth hook that extends Convex auth with error handling
 * This hook properly exposes authentication errors from our custom auth provider
 */
export function useAuth() {
  const convexAuth = useConvexAuth();
  const { error } = useAuthError();

  return {
    ...convexAuth,
    error,
  };
}

export type AuthState = ReturnType<typeof useAuth>;