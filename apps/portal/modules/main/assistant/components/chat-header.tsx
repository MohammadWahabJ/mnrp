"use client";

import { Button } from "@workspace/ui/components/button";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { EditIcon, Trash2Icon } from "lucide-react";

interface ChatHeaderProps {
  title?: string;
  isLoading?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  emptyStateLabel: string;
}

export function ChatHeader({
  title,
  isLoading = false,
  onEdit,
  onDelete,
  emptyStateLabel,
}: ChatHeaderProps) {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-6 py-3">
      {isLoading ? (
        <Skeleton className="h-7 w-48" />
      ) : (
        <h1 className="font-semibold text-lg">{title || emptyStateLabel}</h1>
      )}
      <div className="flex items-center gap-2">
        <Button
          onClick={onEdit}
          size="icon"
          variant="ghost"
          className="size-8"
          disabled={isLoading}
        >
          <EditIcon className="size-4" />
        </Button>
        <Button
          onClick={onDelete}
          size="icon"
          variant="ghost"
          className="size-8"
          disabled={isLoading}
        >
          <Trash2Icon className="size-4" />
        </Button>
      </div>
    </div>
  );
}
