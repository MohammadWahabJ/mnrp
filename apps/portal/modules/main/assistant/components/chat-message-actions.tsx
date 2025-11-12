"use client";

import { Action, Actions } from "@workspace/ui/components/ai-elements/actions";
import { CopyIcon, ThumbsUpIcon, ThumbsDownIcon, CheckIcon } from "lucide-react";

interface ChatMessageActionsProps {
  messageId: string;
  messageText: string;
  role: "user" | "assistant";
  userPrompt: string;
  assistantResponse: string;
  activeFeedback: "positive" | "negative" | null;
  isCopied: boolean;
  onCopy: (content: string, messageId: string) => void;
  onFeedback?: (
    messageId: string,
    feedback: "positive" | "negative",
    userPrompt: string,
    assistantResponse: string
  ) => void;
  copiedLabel: string;
  copyLabel: string;
  goodResponseLabel: string;
  badResponseLabel: string;
}

export function ChatMessageActions({
  messageId,
  messageText,
  role,
  userPrompt,
  assistantResponse,
  activeFeedback,
  isCopied,
  onCopy,
  onFeedback,
  copiedLabel,
  copyLabel,
  goodResponseLabel,
  badResponseLabel,
}: ChatMessageActionsProps) {
  if (role === "assistant") {
    return (
      <Actions className="ml-10">
        <Action
          tooltip={goodResponseLabel}
          label="Thumbs up"
          onClick={() => onFeedback?.(messageId, "positive", userPrompt, assistantResponse)}
        >
          <ThumbsUpIcon
            className={`size-4 ${
              activeFeedback === "positive" ? "fill-current text-green-600" : ""
            }`}
          />
        </Action>
        <Action
          tooltip={badResponseLabel}
          label="Thumbs down"
          onClick={() => onFeedback?.(messageId, "negative", userPrompt, assistantResponse)}
        >
          <ThumbsDownIcon
            className={`size-4 ${
              activeFeedback === "negative" ? "fill-current text-red-600" : ""
            }`}
          />
        </Action>
        <Action
          tooltip={isCopied ? copiedLabel : copyLabel}
          label={isCopied ? copiedLabel : copyLabel}
          onClick={() => onCopy(messageText, messageId)}
          disabled={isCopied}
        >
          {isCopied ? (
            <CheckIcon className="size-4 text-green-600" />
          ) : (
            <CopyIcon className="size-4" />
          )}
        </Action>
      </Actions>
    );
  }

  // User message actions
  return (
    <Actions className="mr-10 justify-end">
      <Action
        tooltip={isCopied ? copiedLabel : copyLabel}
        label={isCopied ? copiedLabel : copyLabel}
        onClick={() => onCopy(messageText, messageId)}
        disabled={isCopied}
      >
        {isCopied ? (
          <CheckIcon className="size-4 text-green-600" />
        ) : (
          <CopyIcon className="size-4" />
        )}
      </Action>
    </Actions>
  );
}
