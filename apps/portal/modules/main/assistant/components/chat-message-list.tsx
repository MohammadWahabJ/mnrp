"use client";

import {
  Conversation as ConversationContainer,
  ConversationContent,
  ConversationScrollButton,
  ConversationEmptyState,
} from "@workspace/ui/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageAvatar,
} from "@workspace/ui/components/ai-elements/message";
import { MessageSquareIcon } from "lucide-react";
import { Loader } from "@workspace/ui/components/ai-elements/loader";
import { ChatMessageItem } from "./chat-message-item";
import { UIMessage } from "@convex-dev/agent";


interface ChatMessageListProps {
  messages: UIMessage[];
  isLoading?: boolean;
  copiedMessages: Set<string>;
  activeFeedback: Map<string, "positive" | "negative">; // messageId -> feedbackType
  onCopy: (content: string, messageId: string) => void;
  onFeedback: (
    messageId: string,
    feedback: "positive" | "negative",
    userPrompt: string,
    assistantResponse: string
  ) => void;
  noMessagesTitle: string;
  noMessagesDescription: string;
  copiedLabel: string;
  copyLabel: string;
  goodResponseLabel: string;
  badResponseLabel: string;
}

export function ChatMessageList({
  messages,
  isLoading = false,
  copiedMessages,
  activeFeedback,
  onCopy,
  onFeedback,
  noMessagesTitle,
  noMessagesDescription,
  copiedLabel,
  copyLabel,
  goodResponseLabel,
  badResponseLabel,
}: ChatMessageListProps) {
  return (
    <ConversationContainer
      className="flex-1 overflow-hidden"
      initial="smooth"
      resize="smooth"
    >
      <ConversationContent>
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader size={24} />
          </div>
        ) : (
          <div className="mx-auto w-full max-w-3xl space-y-4">
            {messages.length === 0 ? (
              <ConversationEmptyState
                title={noMessagesTitle}
                description={noMessagesDescription}
                icon={<MessageSquareIcon className="size-12" />}
              />
            ) : (
              messages.map((message, index) => {
                // Show loader with AI avatar instead of message when pending
                if (message.status === "pending") {
                  return (
                    <Message key={message.id} from="assistant">
                      <MessageContent>
                        <div className="flex items-center gap-2">
                          <Loader size={16} />
                        </div>
                      </MessageContent>
                      <MessageAvatar
                        src="https://avatar.vercel.sh/assistant"
                        name="AI"
                      />
                    </Message>
                  );
                }

                // Find the previous user message (for assistant messages only)
                let userPrompt = "";
                if (message.role === "assistant") {
                  // Look backwards from current index to find the previous user message
                  for (let i = index - 1; i >= 0; i--) {
                    if (messages[i]?.role === "user") {
                      userPrompt = messages[i]?.text || "";
                      break;
                    }
                  }
                }

                // Show actual message for all other statuses
                return (
                  <ChatMessageItem
                    key={message.id}
                    message={message}
                    userPrompt={userPrompt}
                    activeFeedback={activeFeedback.get(message.id) || null}
                    isCopied={copiedMessages.has(message.id)}
                    onCopy={onCopy}
                    onFeedback={onFeedback}
                    copiedLabel={copiedLabel}
                    copyLabel={copyLabel}
                    goodResponseLabel={goodResponseLabel}
                    badResponseLabel={badResponseLabel}
                  />
                );
              })
            )}
          </div>
        )}
      </ConversationContent>
      <ConversationScrollButton className="absolute bottom-4 left-[50%] translate-x-[-50%] rounded-full" />
    </ConversationContainer>
  );
}
