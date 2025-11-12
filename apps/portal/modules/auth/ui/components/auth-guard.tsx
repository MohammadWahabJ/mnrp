"use client"

import { Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { PortalAuthLayout } from "../layouts/auth-layout";
import { SignInView } from "../views/sign-in-view";
import { AuthLoadingView } from "./auth-loading";

export const AuthGuard = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <AuthLoading>
        <AuthLoadingView />
      </AuthLoading>
      <Authenticated>{children}</Authenticated>
      <Unauthenticated>
        <PortalAuthLayout>
          <SignInView />
        </PortalAuthLayout>
      </Unauthenticated>
    </>
  );
};
