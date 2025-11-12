"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { Id } from "@workspace/backend/_generated/dataModel";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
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
import { Database, Globe, Search, WrenchIcon, PlusIcon, Trash2Icon, Loader2 } from "lucide-react";
import { Badge } from "@workspace/ui/components/badge";

const toolTypeIcons = {
  qdrant: Database,
  web: Globe,
  search: Search,
  default: WrenchIcon,
};

const toolTypeColors = {
  qdrant: "bg-blue-100 text-blue-800",
  web: "bg-green-100 text-green-800", 
  search: "bg-purple-100 text-purple-800",
  default: "bg-gray-100 text-gray-800",
};

interface AssignToolDialogProps {
  assistant: {
    _id: Id<"assistants">;
    name: string;
    description?: string;
  };
  onSuccess: () => void;
  onCancel: () => void;
}

export function AssignToolDialog({ assistant, onSuccess, onCancel }: AssignToolDialogProps) {
  const [selectedToolId, setSelectedToolId] = useState<Id<"tools"> | "">("");
  const [collectionName, setCollectionName] = useState("");
  const [defaultLimit, setDefaultLimit] = useState<number>(5);
  const [defaultFilter, setDefaultFilter] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingAssignmentId, setDeletingAssignmentId] = useState<Id<"assistantTools"> | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const tools = useQuery(api.admin.tools.getAllTools);
  const assistantTools = useQuery(api.admin.tools.getToolsByAssistant, {
    assistantId: assistant._id,
  });
  const assignTool = useMutation(api.admin.tools.assignToolToAssistant);
  const removeTool = useMutation(api.admin.tools.removeToolFromAssistant);

  const handleAssignTool = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedToolId || !collectionName.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await assignTool({
        assistantId: assistant._id,
        toolId: selectedToolId as Id<"tools">,
        collectionName: collectionName.trim(),
        defaultLimit: defaultLimit || undefined,
        defaultFilter: defaultFilter.trim() || undefined,
      });
      
      // Reset form
      setSelectedToolId("");
      setCollectionName("");
      setDefaultLimit(5);
      setDefaultFilter("");
    } catch (error) {
      console.error("Failed to assign tool:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveTool = async () => {
    if (!deletingAssignmentId) return;

    setIsDeleting(true);
    try {
      await removeTool({
        assistantToolId: deletingAssignmentId,
      });
      setDeletingAssignmentId(null);
    } catch (error) {
      console.error("Failed to remove tool:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const selectedTool = tools?.find(tool => tool._id === selectedToolId);

  return (
    <div className="space-y-6">
      {/* Current Tools */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Current Tools</h3>
        {!assistantTools ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="size-4 animate-spin text-muted-foreground" />
          </div>
        ) : assistantTools.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-8">
              <WrenchIcon className="mb-2 size-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No tools assigned</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {assistantTools.map((assignment: any) => {
              const IconComponent = toolTypeIcons[assignment.tool.type as keyof typeof toolTypeIcons] || toolTypeIcons.default;
              const colorClass = toolTypeColors[assignment.tool.type as keyof typeof toolTypeColors] || toolTypeColors.default;
              
              return (
                <Card key={assignment._id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <IconComponent className="size-4 text-muted-foreground" />
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{assignment.tool.name}</span>
                            <Badge className={colorClass}>
                              {assignment.tool.type}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Collection: {assignment.collectionName}
                            {assignment.defaultLimit && ` • Limit: ${assignment.defaultLimit}`}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-8"
                        onClick={() => setDeletingAssignmentId(assignment._id)}
                      >
                        <Trash2Icon className="size-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Assign New Tool */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Assign New Tool</h3>
        <form onSubmit={handleAssignTool} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tool">Select Tool</Label>
            <Select
              value={selectedToolId}
              onValueChange={(value) => setSelectedToolId(value as Id<"tools">)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a tool to assign" />
              </SelectTrigger>
              <SelectContent>
                {tools?.map((tool) => {
                  const IconComponent = toolTypeIcons[tool.type as keyof typeof toolTypeIcons] || toolTypeIcons.default;
                  return (
                    <SelectItem key={tool._id} value={tool._id}>
                      <div className="flex items-center space-x-2">
                        <IconComponent className="size-4" />
                        <span>{tool.name}</span>
                        <Badge className={toolTypeColors[tool.type as keyof typeof toolTypeColors] || toolTypeColors.default}>
                          {tool.type}
                        </Badge>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {selectedTool && (
            <>
              <div className="space-y-2">
                <Label htmlFor="collectionName">Collection Name</Label>
                <Input
                  id="collectionName"
                  value={collectionName}
                  onChange={(e) => setCollectionName(e.target.value)}
                  placeholder="e.g., vienna, salzburg, tyrol"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  The Qdrant collection name this tool will search in
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="defaultLimit">Default Limit</Label>
                  <Input
                    id="defaultLimit"
                    type="number"
                    min="1"
                    max="100"
                    value={defaultLimit}
                    onChange={(e) => setDefaultLimit(parseInt(e.target.value) || 5)}
                    placeholder="5"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="defaultFilter">Default Filter (JSON)</Label>
                  <Input
                    id="defaultFilter"
                    value={defaultFilter}
                    onChange={(e) => setDefaultFilter(e.target.value)}
                    placeholder='{"category": "government"}'
                  />
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              Close
            </Button>
            <Button type="submit" disabled={isSubmitting || !selectedToolId || !collectionName.trim()}>
              {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
              <PlusIcon className="mr-2 size-4" />
              Assign Tool
            </Button>
          </div>
        </form>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deletingAssignmentId}
        onOpenChange={(open) => !open && setDeletingAssignmentId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Tool Assignment</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the tool assignment from the assistant. The tool itself will not be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveTool}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting && <Loader2 className="mr-2 size-4 animate-spin" />}
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
