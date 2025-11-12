"use client"

import React, { createContext, useContext, ReactNode } from 'react';

interface AuthErrorContextType {
  error: string | null;
}

const AuthErrorContext = createContext<AuthErrorContextType>({ error: null });

export function AuthErrorProvider({
  children,
  error
}: {
  children: ReactNode;
  error: string | null;
}) {
  return (
    <AuthErrorContext.Provider value={{ error }}>
      {children}
    </AuthErrorContext.Provider>
  );
}

export function useAuthError() {
  const context = useContext(AuthErrorContext);
  if (context === undefined) {
    throw new Error('useAuthError must be used within an AuthErrorProvider');
  }
  return context;
}