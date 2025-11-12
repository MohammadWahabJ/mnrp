"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { Id } from "@workspace/backend/_generated/dataModel";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog";
import { AssistantForm } from "@/modules/assistants/components/assistant-form";
import { DeleteAssistantDialog } from "@/modules/assistants/components/delete-assistant-dialog";
import { PlusIcon, EditIcon, Trash2Icon, BotIcon, Loader2, Building2 } from "lucide-react";
import { Badge } from "@workspace/ui/components/badge";

function AssistantCard({
  assistant,
  onEdit,
  onDelete
}: {
  assistant: any;
  onEdit: (assistant: any) => void;
  onDelete: (id: Id<"assistants">) => void;
}) {
  const assignedMunicipalities = useQuery(api.municipalityAssistants.getMunicipalitiesByAssistant, {
    assistantId: assistant._id,
  });

  // Check if assistant has any dependencies that prevent deletion
  const hasDependencies = assignedMunicipalities && assignedMunicipalities.length > 0;
  const dependencyReason = hasDependencies 
    ? "Cannot delete: Assistant is assigned to municipalities"
    : "Delete assistant";

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <BotIcon className="size-5 text-muted-foreground" />
            <CardTitle className="text-lg">{assistant.name}</CardTitle>
          </div>
          <div className="flex gap-1">
            <Button
              size="icon"
              variant="ghost"
              className="size-8"
              onClick={() => onEdit(assistant)}
            >
              <EditIcon className="size-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="size-8"
              onClick={() => onDelete(assistant._id)}
              title={hasDependencies ? "Delete assistant (has dependencies - force delete available)" : "Delete assistant"}
            >
              <Trash2Icon className="size-4" />
            </Button>
          </div>
        </div>
        {assistant.description && (
          <CardDescription>{assistant.description}</CardDescription>
        )}
      </CardHeader>
      <CardContent className="flex-1">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Model:</span>
            <span className="font-medium">{assistant.model}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Max Steps:</span>
            <span className="font-medium">{assistant.maxSteps || 10}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created:</span>
            <span className="font-medium">
              {new Date(assistant._creationTime).toLocaleDateString()}
            </span>
          </div>
        </div>

        {/* Municipality Assignments */}
        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-1">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Assigned to Municipalities</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge 
                variant={(assignedMunicipalities?.length ?? 0) > 0 ? "destructive" : "secondary"} 
                className="text-xs"
              >
                {assignedMunicipalities?.length || 0}
              </Badge>
              {(assignedMunicipalities?.length ?? 0) > 0 && (
                <span className="text-xs text-destructive font-medium">
                  Cannot delete
                </span>
              )}
            </div>
          </div>

          {assignedMunicipalities?.length === 0 ? (
            <p className="text-xs text-muted-foreground">Not assigned to any municipality</p>
          ) : (
            <div className="space-y-1">
              {assignedMunicipalities?.slice(0, 2).map((assignment: any) => (
                <div key={assignment._id} className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span className="text-xs">{assignment.municipality.municipalityName}</span>
                </div>
              ))}
              {assignedMunicipalities && assignedMunicipalities.length > 2 && (
                <p className="text-xs text-muted-foreground">
                  +{assignedMunicipalities.length - 2} more
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-4">
          <p className="text-muted-foreground text-xs">System Prompt:</p>
          <p className="mt-1 line-clamp-3 text-sm">
            {assistant.baseSystemPrompt}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AssistantsPage() {
  const assistants = useQuery(api.admin.assistant.getAllAssistants);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingAssistant, setEditingAssistant] = useState<{
    id: Id<"assistants">;
    name: string;
    description?: string;
    baseSystemPrompt: string;
    model: string;
    maxSteps?: number;
  } | null>(null);
  const [deletingAssistant, setDeletingAssistant] = useState<{
    id: Id<"assistants">;
    name: string;
  } | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Assistants</h1>
          <p className="text-muted-foreground">
            Create and manage AI assistants with custom configurations
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <PlusIcon className="mr-2 size-4" />
          Create Assistant
        </Button>
      </div>

      {/* Assistants List */}
      {!assistants ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      ) : assistants.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BotIcon className="mb-4 size-12 text-muted-foreground" />
            <h3 className="mb-2 font-semibold text-lg">No assistants yet</h3>
            <p className="mb-4 text-center text-muted-foreground text-sm">
              Create your first AI assistant to get started
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <PlusIcon className="mr-2 size-4" />
              Create Assistant
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {assistants.map((assistant) => (
            <AssistantCard
              key={assistant._id}
              assistant={assistant}
              onEdit={(assistant) => setEditingAssistant({
                id: assistant._id,
                name: assistant.name,
                description: assistant.description,
                baseSystemPrompt: assistant.baseSystemPrompt,
                model: assistant.model,
                maxSteps: assistant.maxSteps,
              })}
              onDelete={(id) => {
                const assistant = assistants.find(a => a._id === id);
                setDeletingAssistant(assistant ? { id, name: assistant.name } : null);
              }}
            />
          ))}
        </div>
      )}

      {/* Create Assistant Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create New Assistant</DialogTitle>
            <DialogDescription>
              Configure a new AI assistant with custom settings
            </DialogDescription>
          </DialogHeader>
          <AssistantForm
            onSuccess={() => setIsCreateDialogOpen(false)}
            onCancel={() => setIsCreateDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Assistant Dialog */}
      <Dialog
        open={!!editingAssistant}
        onOpenChange={(open) => !open && setEditingAssistant(null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Assistant</DialogTitle>
            <DialogDescription>
              Update the assistant's configuration
            </DialogDescription>
          </DialogHeader>
          {editingAssistant && (
            <AssistantForm
              initialData={editingAssistant}
              onSuccess={() => setEditingAssistant(null)}
              onCancel={() => setEditingAssistant(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Assistant Dialog */}
      <DeleteAssistantDialog
        assistantId={deletingAssistant?.id || null}
        assistantName={deletingAssistant?.name}
        onClose={() => setDeletingAssistant(null)}
        onSuccess={() => {
          // Optional: Add success feedback here
        }}
      />
    </div>
  );
}
