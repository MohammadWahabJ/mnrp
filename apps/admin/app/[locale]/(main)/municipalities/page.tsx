"use client";

import { useState } from "react";
import {
    useQuery,
    Authenticated,
    Unauthenticated,
} from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { Id } from "@workspace/backend/_generated/dataModel";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { Badge } from "@workspace/ui/components/badge";
import { Building2, Plus, MapPin, Phone, Mail, Users, Settings } from "lucide-react";
import { AssignAssistantDialog } from "@/components/assign-assistant-dialog";
import AssistantIcon from "@workspace/ui/components/assistant-icon";

function MunicipalitiesContent() {
    const municipalities = useQuery(api.municipalities.getMany);
    const [selectedMunicipality, setSelectedMunicipality] = useState<{
        id: Id<"municipalities">;
        name: string;
    } | null>(null);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Municipalities</h1>
                    <p className="text-muted-foreground">
                        Manage municipality information and assistant assignments
                    </p>
                </div>
                <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Municipality
                </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {municipalities?.map((municipality) => (
                    <MunicipalityCard
                        key={municipality._id}
                        municipality={municipality}
                        onAssignAssistants={() => setSelectedMunicipality({
                            id: municipality._id,
                            name: municipality.municipalityName,
                        })}
                    />
                ))}
            </div>

            {municipalities?.length === 0 && (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-8">
                        <Building2 className="h-8 w-8 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold">No municipalities found</h3>
                        <p className="text-muted-foreground text-center">
                            Get started by adding your first municipality
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Assignment Dialog */}
            {selectedMunicipality && (
                <AssignAssistantDialog
                    municipalityId={selectedMunicipality.id}
                    municipalityName={selectedMunicipality.name}
                    open={!!selectedMunicipality}
                    onOpenChange={(open) => !open && setSelectedMunicipality(null)}
                    onSuccess={() => setSelectedMunicipality(null)}
                />
            )}
        </div>
    );
}

function MunicipalityCard({
    municipality,
    onAssignAssistants
}: {
    municipality: any;
    onAssignAssistants: () => void;
}) {
    const assignedAssistants = useQuery(api.municipalityAssistants.getAssistantsByMunicipality, {
        municipalityId: municipality._id,
    });

    return (
        <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Building2 className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <span className="text-lg font-semibold">{municipality.municipalityName}</span>
                            <p className="text-sm text-muted-foreground font-normal">
                                Municipality #{municipality.municipalityNumber}
                            </p>
                        </div>
                    </div>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={onAssignAssistants}
                        className="h-8"
                    >
                        <Settings className="h-3 w-3 mr-1" />
                        Manage
                    </Button>
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 space-y-4">
                {/* Contact Information */}
                <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <span className="text-sm leading-relaxed">
                            {municipality.municipalityAddress}, {municipality.municipalityCity} {municipality.municipalityZip}
                        </span>
                    </div>
                    <div className="flex items-center space-x-3">
                        <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="text-sm">{municipality.municipalityEmail}</span>
                    </div>
                    {municipality.municipalityPhone && (
                        <div className="flex items-center space-x-3">
                            <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                            <span className="text-sm">{municipality.municipalityPhone}</span>
                        </div>
                    )}
                </div>

                {/* Assigned Assistants */}
                <div className="pt-4 border-t">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                            <AssistantIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Assigned Assistants</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                            {assignedAssistants?.length || 0}
                        </Badge>
                    </div>

                    {assignedAssistants?.length === 0 ? (
                        <div className="flex items-center space-x-2 text-muted-foreground">
                            <AssistantIcon className="h-3 w-3" />
                            <span className="text-xs">No assistants assigned</span>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {assignedAssistants?.slice(0, 2).map((assignment) => (
                                <div key={assignment._id} className="flex items-center space-x-2">
                                    <AssistantIcon className="h-3 w-3 text-primary" />
                                    <span className="text-xs font-medium">{assignment.assistant.name}</span>
                                </div>
                            ))}
                            {assignedAssistants && assignedAssistants.length > 2 && (
                                <p className="text-xs text-muted-foreground">
                                    +{assignedAssistants.length - 2} more assistants
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center pt-4 border-t">
                    <Badge variant="outline" className="text-xs">Active</Badge>
                    <Button
                        size="sm"
                        variant="ghost"
                        onClick={onAssignAssistants}
                        className="h-7 px-3 text-xs hover:bg-primary/10"
                    >
                        <AssistantIcon className="h-3 w-3 mr-1" />
                        Assign
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

function Page() {
    return (
        <>
            <Authenticated>
                <MunicipalitiesContent />
            </Authenticated>
            <Unauthenticated>
                <div className="flex min-h-svh flex-col items-center justify-center gap-4">
                    <h2 className="text-2xl font-bold">Municipalities</h2>
                    <div className="text-sm text-gray-500">
                        Please sign in to view this page
                    </div>
                </div>
            </Unauthenticated>
        </>
    );
}

export default Page;
