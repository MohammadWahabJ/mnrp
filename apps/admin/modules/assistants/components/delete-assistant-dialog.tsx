"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { Id } from "@workspace/backend/_generated/dataModel";
import { ConvexError } from "convex/values";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Button } from "@workspace/ui/components/button";
import { Loader2, AlertTriangle, Trash2, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "@workspace/ui/components/alert";
import { Badge } from "@workspace/ui/components/badge";

interface DeleteAssistantDialogProps {
  assistantId: Id<"assistants"> | null;
  assistantName?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export function DeleteAssistantDialog({
  assistantId,
  assistantName,
  onClose,
  onSuccess,
}: DeleteAssistantDialogProps) {
  const deleteAssistant = useMutation(api.admin.assistant.deleteAssistant);
  const forceDeleteAssistant = useMutation(api.admin.assistant.forceDeleteAssistant);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForceDelete, setShowForceDelete] = useState(false);
  const [deletionResult, setDeletionResult] = useState<{
    deletedAssistant: boolean;
    deletedMunicipalityAssignments: number;
    deletedConversations: number;
    deletedToolConfigurations: number;
  } | null>(null);

  const handleDelete = async () => {
    if (!assistantId) return;

    setIsDeleting(true);
    setError(null);

    try {
      await deleteAssistant({ id: assistantId });
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Failed to delete assistant:", err);
      
      if (err instanceof ConvexError) {
        setError(err.message);
        setShowForceDelete(true);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleForceDelete = async () => {
    if (!assistantId) return;

    setIsDeleting(true);
    setError(null);

    try {
      const result = await forceDeleteAssistant({ id: assistantId });
      setDeletionResult(result);
      onSuccess?.();
      // Auto-close after 3 seconds to show the result
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (err) {
      console.error("Failed to force delete assistant:", err);
      setError("An unexpected error occurred during force deletion. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClose = () => {
    if (!isDeleting) {
      setError(null);
      onClose();
    }
  };

  const handleOpenChange = (open: boolean) => {
    // Only close if explicitly requested and no error/deleting
    if (!open && !isDeleting && !error) {
      setError(null);
      onClose();
    }
  };

  return (
    <Dialog open={!!assistantId} onOpenChange={(open) => {
      // Only allow closing if no error and not deleting
      if (!open && !error && !isDeleting) {
        onClose();
      }
    }}>
      <DialogContent className="sm:max-w-[425px]" onPointerDownOutside={(e) => {
        // Prevent closing on outside click when there's an error
        if (error || isDeleting) {
          e.preventDefault();
        }
      }}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Delete Assistant
          </DialogTitle>
          <DialogDescription>
            {assistantName ? (
              <>
                Are you sure you want to delete <strong>"{assistantName}"</strong>? 
                This action cannot be undone.
              </>
            ) : (
              "Are you sure you want to delete this assistant? This action cannot be undone."
            )}
            <div className="mt-2 p-2 bg-muted rounded text-xs">
              <div className="font-medium text-muted-foreground">Before deleting, make sure:</div>
              <ul className="mt-1 space-y-1 text-muted-foreground">
                <li>• Assistant is not assigned to any municipalities</li>
                <li>• No active conversations exist</li>
                <li>• Tool configurations are removed</li>
              </ul>
            </div>
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {deletionResult && (
          <Alert className="mt-4 border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              <div className="space-y-2">
                <div className="font-medium">Assistant successfully deleted!</div>
                <div className="text-sm space-y-1">
                  {deletionResult.deletedMunicipalityAssignments > 0 && (
                    <div>• Removed {deletionResult.deletedMunicipalityAssignments} municipality assignment(s)</div>
                  )}
                  {deletionResult.deletedConversations > 0 && (
                    <div>• Removed {deletionResult.deletedConversations} conversation(s)</div>
                  )}
                  {deletionResult.deletedToolConfigurations > 0 && (
                    <div>• Removed {deletionResult.deletedToolConfigurations} tool configuration(s)</div>
                  )}
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {showForceDelete && !deletionResult && (
          <Alert className="mt-4 border-orange-200 bg-orange-50">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              <div className="space-y-2">
                <div className="font-medium">Assistant has dependencies that prevent deletion</div>
                <div className="text-sm">
                  You can force delete the assistant, which will remove all associated data including:
                </div>
                <ul className="text-sm list-disc list-inside space-y-1">
                  <li>Municipality assignments</li>
                  <li>All conversations and chat history</li>
                  <li>Tool configurations</li>
                </ul>
                <div className="text-sm font-medium text-red-600">
                  ⚠️ This action cannot be undone!
                </div>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between items-center mt-6">
          {error && !showForceDelete && (
            <div className="flex gap-2">
              {error.includes('municipality') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Navigate to municipality assignments
                    window.open('/municipalities', '_blank');
                  }}
                  className="text-xs"
                >
                  View Assignments
                </Button>
              )}
              {error.includes('conversation') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Navigate to conversations
                    window.open('/conversations', '_blank');
                  }}
                  className="text-xs"
                >
                  View Conversations
                </Button>
              )}
              {error.includes('tool') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Navigate to assistant tools
                    window.open(`/assistants/${assistantId}/tools`, '_blank');
                  }}
                  className="text-xs"
                >
                  View Tools
                </Button>
              )}
            </div>
          )}
          
          <div className="flex gap-2 ml-auto">
            {deletionResult ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setDeletionResult(null);
                  onClose();
                }}
              >
                Close
              </Button>
            ) : showForceDelete ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowForceDelete(false);
                    setError(null);
                  }}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleForceDelete}
                  disabled={isDeleting}
                >
                  {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Trash2 className="mr-2 h-4 w-4" />
                  Force Delete
                </Button>
              </>
            ) : error ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setError(null);
                  onClose();
                }}
              >
                Close
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  onClick={handleClose}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Delete
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
