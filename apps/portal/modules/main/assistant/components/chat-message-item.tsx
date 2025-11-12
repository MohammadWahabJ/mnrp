"use client";

import {
  Message,
  MessageContent,
  MessageAvatar,
} from "@workspace/ui/components/ai-elements/message";
import { Response } from "@workspace/ui/components/ai-elements/response";
import { FileAttachments, type FileAttachmentInfo } from "@workspace/ui/components/ai-elements/file-attachment";
import { ChatMessageActions } from "./chat-message-actions";
import { UIMessage } from "@convex-dev/agent";

interface ChatMessageItemProps {
  message: UIMessage;
  userPrompt: string; // The user's question that the assistant is responding to
  activeFeedback: "positive" | "negative" | null;
  isCopied: boolean;
  onCopy: (content: string, messageId: string) => void;
  onFeedback: (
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

export function ChatMessageItem({
  message,
  userPrompt,
  activeFeedback,
  isCopied,
  onCopy,
  onFeedback,
  copiedLabel,
  copyLabel,
  goodResponseLabel,
  badResponseLabel,
}: ChatMessageItemProps) {
  // Extract files from message parts
  const messageParts = message.parts || [];
  const messageFiles: FileAttachmentInfo[] = messageParts
    .filter((part: any) => part.type === "file" || part.type === "image")
    .map((part: any) => ({
      fileId: part.fileId || part.url,
      url: part.url,
      filename: part.filename || "Unknown",
      mimeType: part.mediaType || part.mimeType || "application/octet-stream",
    }));

  return (
    <div className="flex flex-col gap-1">
      <Message from={message.role === "user" ? "user" : "assistant"}>
        <MessageContent>
          {/* Display file attachments first */}
          {messageFiles.length > 0 && (
            <FileAttachments files={messageFiles} className="mb-3" />
          )}
          {/* Display message text */}
          <Response>{message.text}</Response>
        </MessageContent>
        <MessageAvatar
          src={
            message.role === "user"
              ? "https://avatar.vercel.sh/user"
              : "https://avatar.vercel.sh/assistant"
          }
          name={message.role === "user" ? "You" : "AI"}
        />
      </Message>

      {/* Actions outside message box */}
      <ChatMessageActions
        messageId={message.id}
        messageText={message.text}
        role={message.role as "user" | "assistant"}
        userPrompt={userPrompt}
        assistantResponse={message.text}
        activeFeedback={activeFeedback}
        isCopied={isCopied}
        onCopy={onCopy}
        onFeedback={onFeedback}
        copiedLabel={copiedLabel}
        copyLabel={copyLabel}
        goodResponseLabel={goodResponseLabel}
        badResponseLabel={badResponseLabel}
      />
    </div>
  );
}
