"use client"

import * as React from "react"
import { useCallback, useState, useMemo } from "react";
import { getCookie, clearCookie, setCookie } from "./cookie-utils";

// Custom auth hook for JWT authentication
export function useCustomAuth() {
  const [mounted, setMounted] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authState, setAuthState] = useState({
    isLoading: true,
    isAuthenticated: false,
    error: null as string | null,
  });

  const fetchAccessToken = useCallback(async () => {
    return authToken;
  }, [authToken]);

  const logout = useCallback(() => {
    clearCookie('ki_auth_token');
    setAuthToken(null);
    setAuthState({ isLoading: false, isAuthenticated: false, error: null });
  }, []);

  // Verify JWT token function
  const verifyToken = useCallback(async (token: string): Promise<{ isValid: boolean; error?: string }> => {
    try {
      // Import the JWT utils dynamically to avoid SSR issues
      const { verifyJWTToken, validateJWTPayload } = await import('./jwt-utils');

      const verificationResult = await verifyJWTToken(token);

      if (!verificationResult.isValid) {
        const errorMsg = verificationResult.error || 'Token verification failed';
        return { isValid: false, error: errorMsg };
      }

      if (!verificationResult.payload) {
        const errorMsg = 'Token payload is missing';
        return { isValid: false, error: errorMsg };
      }

      const validationResult = validateJWTPayload(verificationResult.payload);

      if (!validationResult.isValid) {
        const errorMsg = validationResult.error || 'Invalid token format';
        return { isValid: false, error: errorMsg };
      }

      return { isValid: true };

    } catch (error) {

      const errorMessage = error instanceof Error
        ? `Authentication error: ${error.message}`
        : 'Authentication system error';
      return { isValid: false, error: errorMessage };
    }
  }, []);

  // Check auth on mount
  React.useLayoutEffect(() => {
    if (mounted) return;

    setMounted(true);

    const checkAuth = async () => {
      setAuthState({ isLoading: true, isAuthenticated: false, error: null });

      try {
        // Check URL for token parameter first
        const urlParams = new URLSearchParams(window.location.search);
        const urlToken = urlParams.get('token');

        if (urlToken) {
          const result = await verifyToken(urlToken);

          if (result.isValid) {
            // Store token in cookie
            setCookie('ki_auth_token', urlToken, 60 * 60 * 24 * 7);
            setAuthToken(urlToken);
            setAuthState({ isLoading: false, isAuthenticated: true, error: null });

            // Clean URL
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete('token');
            window.history.replaceState({}, '', newUrl.toString());
          } else {
            // Invalid token, remove from URL and show error
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete('token');
            window.history.replaceState({}, '', newUrl.toString());
            setAuthState({
              isLoading: false,
              isAuthenticated: false,
              error: result.error || 'The provided authentication token is invalid'
            });
          }
          return;
        }

        // Check existing cookie
        const cookieToken = getCookie('ki_auth_token');
        if (cookieToken) {
          const result = await verifyToken(cookieToken);

          if (result.isValid) {
            setAuthToken(cookieToken);
            setAuthState({ isLoading: false, isAuthenticated: true, error: null });
          } else {
            // Invalid token, clear cookie
            clearCookie('ki_auth_token');
            setAuthState({
              isLoading: false,
              isAuthenticated: false,
              error: result.error || 'Your authentication session has expired'
            });
          }
        } else {
          setAuthState({ isLoading: false, isAuthenticated: false, error: null });
        }

      } catch (error) {
        // Handle any unexpected errors during the auth check process
        const errorMessage = error instanceof Error ? error.message : 'Unknown authentication error';
        setAuthState({
          isLoading: false,
          isAuthenticated: false,
          error: `Authentication system error: ${errorMessage}`
        });
      }
    };

    checkAuth();
  }, [mounted, verifyToken]);

  return useMemo(
    () => ({
      isLoading: authState.isLoading,
      isAuthenticated: authState.isAuthenticated,
      error: authState.error,
      fetchAccessToken,
      logout,
    }),
    [authState.isLoading, authState.isAuthenticated, authState.error, fetchAccessToken, logout]
  );
}