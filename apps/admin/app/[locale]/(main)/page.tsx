"use client";

import {
  useQuery,
  Authenticated,
  Unauthenticated,
  useMutation,
} from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { SignInButton } from "@clerk/nextjs";
import { Button } from "@workspace/ui/components/button";
import Link from "next/link";

function AuthenticatedContent() {
  const users = useQuery(api.users.getMany);
  const createUser = useMutation(api.users.create);
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Welcome to Admin</h2>
        <p className="text-muted-foreground">
          Manage your application settings and data
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border p-4">
          <h3 className="font-semibold">Users</h3>
          <p className="text-2xl font-bold">{users?.length || 0}</p>
          <p className="text-sm text-muted-foreground">
            {users?.map((user) => user.name).join(", ") || "Loading..."}
          </p>
        </div>

        <div className="rounded-lg border p-4">
          <Button
            onClick={() => {
              createUser({ name: "John Doe", email: "john.doe@example.com" });
            }}
            className="w-full"
          >
            Add User
          </Button>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-4 font-semibold text-xl">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Link href="/assistants">
            <div className="rounded-lg border p-6 transition-colors hover:bg-muted">
              <h3 className="mb-2 font-semibold">AI Assistants</h3>
              <p className="text-muted-foreground text-sm">
                Create and manage AI assistants with custom configurations
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

function Page() {
  return (
    <>
      <Authenticated>
        <AuthenticatedContent />
      </Authenticated>
      <Unauthenticated>
        <div className="flex min-h-svh flex-col items-center justify-center gap-4">
          <h2 className="text-2xl font-bold">apps/admin</h2>
          <div className="text-sm text-gray-500">
            Please sign in to view this page
          </div>
          <SignInButton>
            <Button>Sign In</Button>
          </SignInButton>
        </div>
      </Unauthenticated>
    </>
  );
}

export default Page;
