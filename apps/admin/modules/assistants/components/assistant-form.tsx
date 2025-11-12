"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { Id } from "@workspace/backend/_generated/dataModel";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Textarea } from "@workspace/ui/components/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Loader2 } from "lucide-react";

interface AssistantFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  initialData?: {
    id: Id<"assistants">;
    name: string;
    description?: string;
    baseSystemPrompt: string;
    model: string;
    maxSteps?: number;
  };
}

const AVAILABLE_MODELS = [
  { value: "gpt-4o", label: "GPT-4o" },
  { value: "gpt-4o-mini", label: "GPT-4o Mini" },
  { value: "gpt-4-turbo", label: "GPT-4 Turbo" },
  { value: "gpt-3.5-turbo", label: "GPT-3.5 Turbo" },
];

export function AssistantForm({
  onSuccess,
  onCancel,
  initialData,
}: AssistantFormProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [baseSystemPrompt, setBaseSystemPrompt] = useState(
    initialData?.baseSystemPrompt || ""
  );
  const [model, setModel] = useState(initialData?.model || "gpt-4o-mini");
  const [maxSteps, setMaxSteps] = useState(
    initialData?.maxSteps?.toString() || "10"
  );

  const createAssistant = useMutation(api.admin.assistant.createAssistant);
  const updateAssistant = useMutation(api.admin.assistant.updateAssistant);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (initialData?.id) {
        // Update existing assistant
        await updateAssistant({
          id: initialData.id,
          name,
          description: description || undefined,
          baseSystemPrompt,
          model,
          maxSteps: maxSteps ? parseInt(maxSteps, 10) : undefined,
        });
      } else {
        // Create new assistant
        await createAssistant({
          name,
          description: description || undefined,
          baseSystemPrompt,
          model,
          maxSteps: maxSteps ? parseInt(maxSteps, 10) : undefined,
        });
      }
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save assistant");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>
            {initialData ? "Edit Assistant" : "Create New Assistant"}
          </CardTitle>
          <CardDescription>
            Configure an AI assistant with custom prompts and settings
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <div className="rounded-md border border-destructive bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Funding Assistant"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="Brief description of the assistant's purpose"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="model">Model *</Label>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger id="model">
                <SelectValue placeholder="Select a model" />
              </SelectTrigger>
              <SelectContent>
                {AVAILABLE_MODELS.map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxSteps">Max Steps</Label>
            <Input
              id="maxSteps"
              type="number"
              min="1"
              max="100"
              placeholder="10"
              value={maxSteps}
              onChange={(e) => setMaxSteps(e.target.value)}
            />
            <p className="text-muted-foreground text-xs">
              Maximum number of agent steps (tool calls) per interaction
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="systemPrompt">System Prompt *</Label>
            <Textarea
              id="systemPrompt"
              placeholder="You are a helpful assistant that..."
              value={baseSystemPrompt}
              onChange={(e) => setBaseSystemPrompt(e.target.value)}
              rows={6}
              required
            />
            <p className="text-muted-foreground text-xs">
              This prompt defines the assistant's behavior and personality
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end gap-2">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
            {initialData ? "Update Assistant" : "Create Assistant"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
