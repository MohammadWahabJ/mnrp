"use client";

import {
    useQuery,
    Authenticated,
    Unauthenticated,
    useMutation,
} from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { Badge } from "@workspace/ui/components/badge";
import { Users, Plus, Mail, Building2 } from "lucide-react";

function UsersContent() {
    const users = useQuery(api.users.getMany);
    const createUser = useMutation(api.users.create);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Users</h1>
                    <p className="text-muted-foreground">
                        Manage system users and their permissions
                    </p>
                </div>
                <Button onClick={() => {}}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add User
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {users?.map((user) => (
                    <Card key={user._id}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{user.name}</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                    <Mail className="h-3 w-3 text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">{user.email}</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Building2 className="h-3 w-3 text-muted-foreground" />
                                    <Badge variant="secondary" className="text-xs">
                                        Active
                                    </Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {users?.length === 0 && (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-8">
                        <Users className="h-8 w-8 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold">No users found</h3>
                        <p className="text-muted-foreground text-center">
                            Get started by creating your first user
                        </p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

function Page() {
    return (
        <>
            <Authenticated>
                <UsersContent />
            </Authenticated>
            <Unauthenticated>
                <div className="flex min-h-svh flex-col items-center justify-center gap-4">
                    <h2 className="text-2xl font-bold">Users</h2>
                    <div className="text-sm text-gray-500">
                        Please sign in to view this page
                    </div>
                </div>
            </Unauthenticated>
        </>
    );
}

export default Page;
