"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Textarea } from "@workspace/ui/components/textarea";
import { Label } from "@workspace/ui/components/label";
import { Button } from "@workspace/ui/components/button";

interface FeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feedbackType: "positive" | "negative";
  onSubmit: (comment: string) => void;
  isSubmitting: boolean;
  // i18n props
  positiveTitle: string;
  negativeTitle: string;
  positiveDescription: string;
  negativeDescription: string;
  commentLabel: string;
  commentPlaceholderPositive: string;
  commentPlaceholderNegative: string;
  cancelLabel: string;
  submitLabel: string;
  submittingLabel: string;
}

export function FeedbackDialog({
  open,
  onOpenChange,
  feedbackType,
  onSubmit,
  isSubmitting,
  positiveTitle,
  negativeTitle,
  positiveDescription,
  negativeDescription,
  commentLabel,
  commentPlaceholderPositive,
  commentPlaceholderNegative,
  cancelLabel,
  submitLabel,
  submittingLabel,
}: FeedbackDialogProps) {
  const [comment, setComment] = useState("");

  const handleSubmit = () => {
    onSubmit(comment);
    setComment(""); // Reset after submit
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setComment(""); // Reset when closing
    }
    onOpenChange(open);
  };

  const title = feedbackType === "positive" ? positiveTitle : negativeTitle;
  const description = feedbackType === "positive" ? positiveDescription : negativeDescription;
  const placeholder =
    feedbackType === "positive" ? commentPlaceholderPositive : commentPlaceholderNegative;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="comment">{commentLabel}</Label>
            <Textarea
              id="comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={placeholder}
              rows={4}
              className="resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? submittingLabel : submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
