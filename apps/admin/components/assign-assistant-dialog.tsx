"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { Id } from "@workspace/backend/_generated/dataModel";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog";
import { Button } from "@workspace/ui/components/button";
import { Badge } from "@workspace/ui/components/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { Check, Plus, X } from "lucide-react";
import { cn } from "@workspace/ui/lib/utils";
import AssistantIcon from "@workspace/ui/components/assistant-icon";

interface AssignAssistantDialogProps {
    municipalityId: Id<"municipalities">;
    municipalityName: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function AssignAssistantDialog({
    municipalityId,
    municipalityName,
    open,
    onOpenChange,
    onSuccess,
}: AssignAssistantDialogProps) {
    const [selectedAssistantId, setSelectedAssistantId] = useState<Id<"assistants"> | null>(null);

    const assistants = useQuery(api.admin.assistant.getAllAssistants);
    const assignedAssistants = useQuery(api.municipalityAssistants.getAssistantsByMunicipality, {
        municipalityId,
    });
    const assignAssistant = useMutation(api.municipalityAssistants.assignAssistantToMunicipality);
    const removeAssignment = useMutation(api.municipalityAssistants.removeAssignment);

    const handleAssign = async (assistantId: Id<"assistants">) => {
        try {
            await assignAssistant({
                municipalityId,
                assistantId,
            });
            onSuccess?.();
        } catch (error) {
            console.error("Failed to assign assistant:", error);
        }
    };

    const handleRemove = async (assignmentId: Id<"municipalityAssistants">) => {
        try {
            await removeAssignment({ assignmentId });
            onSuccess?.();
        } catch (error) {
            console.error("Failed to remove assignment:", error);
        }
    };

    // Get assistants that are not already assigned
    const availableAssistants = assistants?.filter(
        (assistant) => !assignedAssistants?.some(
            (assignment: any) => assignment.assistantId === assistant._id
        )
    ) || [];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader className="space-y-4">
                    
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Assign Assistants</h2>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onOpenChange(false)}
                            className="h-8 w-8"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                    
                </DialogHeader>

                {/* Main Content Area */}
                <div className="flex-1 min-h-[300px]">
                    {assistants?.length === 0 ? (
                        <div className="flex items-center justify-center h-full min-h-[300px] border-2 border-dashed border-muted rounded-lg">
                            <div className="text-center space-y-3">
                                <AssistantIcon className="h-12 w-12 text-muted-foreground mx-auto" />
                                <p className="text-muted-foreground font-medium">NO assistant available</p>
                                <p className="text-sm text-muted-foreground">No assistants found in the system</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium text-muted-foreground">All Assistants</h3>
                            <div className="space-y-3">
                                {assistants?.map((assistant) => {
                                    const isAssigned = assignedAssistants?.some(
                                        (assignment: any) => assignment.assistantId === assistant._id
                                    );
                                    const assignment = assignedAssistants?.find(
                                        (assignment: any) => assignment.assistantId === assistant._id
                                    );

                                    return (
                                        <Card
                                            key={assistant._id}
                                            className={cn(
                                                "transition-all hover:shadow-md",
                                                isAssigned ? "border-green-200 bg-green-50/50" : "border-muted"
                                            )}
                                        >
                                            <CardHeader className="pb-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <AssistantIcon className="h-4 w-4" />
                                                        <CardTitle className="text-base">{assistant.name}</CardTitle>
                                                    </div>
                                                    {isAssigned && assignment ? (
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            onClick={() => handleRemove(assignment._id)}
                                                            className="h-8 px-3"
                                                        >
                                                            <X className="h-3 w-3 mr-1" />
                                                            Unassign
                                                        </Button>
                                                    ) : (
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handleAssign(assistant._id)}
                                                            className="h-8 px-3"
                                                        >
                                                            <Plus className="h-3 w-3 mr-1" />
                                                            Assign
                                                        </Button>
                                                    )}
                                                </div>
                                                {assistant.description && (
                                                    <CardDescription className="text-sm line-clamp-2">
                                                        {assistant.description}
                                                    </CardDescription>
                                                )}
                                            </CardHeader>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex justify-end pt-4 border-t">
                    <Button
                        onClick={() => onOpenChange(false)}
                        className="min-w-[100px]"
                    >
                        Close
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
