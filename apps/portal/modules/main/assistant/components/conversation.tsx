"use client";

import { useRef, useState } from "react";
import { Button } from "@workspace/ui/components/button";
import {
  Conversation as ConversationContainer,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@workspace/ui/components/ai-elements/conversation";
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@workspace/ui/components/ai-elements/message";
import {
  PromptInput,
  PromptInputAttachments,
  PromptInputAttachment,
  PromptInputBody,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputSubmit,
  PromptInputActionMenu,
  PromptInputActionMenuTrigger,
  PromptInputActionMenuContent,
  PromptInputActionAddAttachments,
  PromptInputSpeechButton,
  type PromptInputMessage,
} from "@workspace/ui/components/ai-elements/prompt-input";
import { CopyIcon, EditIcon, MessageSquareIcon, ThumbsDownIcon, ThumbsUpIcon, Trash2Icon } from "lucide-react";
import { Response } from "@workspace/ui/components/ai-elements/response";
import { Action, Actions } from "@workspace/ui/components/ai-elements/actions";

// Mock message type - will be replaced with actual Convex agent message type
type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
};

// Mock messages for development
const mockMessages: ChatMessage[] = [
  {
    id: "1",
    role: "user",
    content: "Hello! Can you help me understand React hooks?",
    createdAt: Date.now() - 1000 * 60 * 5,
  },
  {
    id: "2",
    role: "assistant",
    content:
      "Of course! React hooks are functions that let you use state and other React features in functional components. The most commonly used hooks are:\n\n- **useState**: For managing component state\n- **useEffect**: For side effects like data fetching\n- **useContext**: For accessing context\n\nWould you like me to explain any of these in detail?",
    createdAt: Date.now() - 1000 * 60 * 4,
  },
];

export const Conversation = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);
  const [title] = useState("React Hooks Discussion");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (message: PromptInputMessage) => {
    if (!message.text?.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: message.text,
      createdAt: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);

    // TODO: Call Convex agent to generate response
    console.log("Submitting message:", message);

    // Mock assistant response after a delay
    setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "This is a mock response. Agent integration coming soon!",
        createdAt: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }, 1000);
  };

  const handleEdit = () => {
    // TODO: Implement edit functionality
    console.log("Edit clicked");
  };

  const handleDelete = () => {
    // TODO: Implement delete functionality
    console.log("Delete clicked");
  };

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    // TODO: Show toast notification
    console.log("Copied to clipboard");
  };

  const handleFeedback = (messageId: string, type: "positive" | "negative") => {
    // TODO: Implement feedback functionality
    console.log(`Feedback ${type} for message ${messageId}`);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Top Bar - Sticky Title with Edit & Delete buttons */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-6 py-3">
        <h1 className="font-semibold text-lg">{title}</h1>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleEdit}
            size="icon"
            variant="ghost"
            className="size-8"
          >
            <EditIcon className="size-4" />
          </Button>
          <Button
            onClick={handleDelete}
            size="icon"
            variant="ghost"
            className="size-8"
          >
            <Trash2Icon className="size-4" />
          </Button>
        </div>
      </div>

      {/* Scrollable Conversation Area */}
      <ConversationContainer className="flex-1" initial="smooth">
        <ConversationContent>
          <div className="mx-auto w-full max-w-3xl space-y-4">
            {messages.length === 0 ? (
              <ConversationEmptyState
                title="No messages yet"
                description="Start a conversation by typing a message below"
                icon={<MessageSquareIcon className="size-12" />}
              />
            ) : (
              messages.map((message) => (
                <div key={message.id} className="flex flex-col gap-1">
                  <Message from={message.role === "user" ? "user" : "assistant"}>
                    <MessageContent>
                      <Response>{message.content}</Response>
                    </MessageContent>
                    <MessageAvatar
                      src={message.role === "user"
                        ? "https://avatar.vercel.sh/user"
                        : "https://avatar.vercel.sh/assistant"}
                      name={message.role === "user" ? "You" : "AI"}
                    />
                  </Message>

                  {/* Actions outside message box */}
                  {message.role === "assistant" && (
                    <Actions className="ml-10">
                      <Action
                        tooltip="Good response"
                        label="Thumbs up"
                        onClick={() => handleFeedback(message.id, "positive")}
                      >
                        <ThumbsUpIcon className="size-4" />
                      </Action>
                      <Action
                        tooltip="Bad response"
                        label="Thumbs down"
                        onClick={() => handleFeedback(message.id, "negative")}
                      >
                        <ThumbsDownIcon className="size-4" />
                      </Action>
                      <Action
                        tooltip="Copy to clipboard"
                        label="Copy"
                        onClick={() => handleCopy(message.content)}
                      >
                        <CopyIcon className="size-4" />
                      </Action>
                    </Actions>
                  )}

                  {message.role === "user" && (
                    <Actions className="mr-10 justify-end">
                      <Action
                        tooltip="Copy to clipboard"
                        label="Copy"
                        onClick={() => handleCopy(message.content)}
                      >
                        <CopyIcon className="size-4" />
                      </Action>
                    </Actions>
                  )}
                </div>
              ))
            )}
          </div>
        </ConversationContent>
        <ConversationScrollButton />
      </ConversationContainer>

      {/* Bottom Input Area - Fixed Prompt Input */}
      <div className="sticky bottom-0 z-10 bg-background p-4">
        <div className="mx-auto w-full max-w-3xl">
          <PromptInput
            syncHiddenInput={true}
            accept="image/*"
            multiple
            maxFileSize={1024 * 1024 * 2}
            maxFiles={2}
            globalDrop={true}
            onSubmit={handleSubmit}
            onError={(e) => {
              console.log(e);
            }}

          >
            <PromptInputAttachments>
              {(attachment) => <PromptInputAttachment data={attachment} />}
            </PromptInputAttachments>
            
            <PromptInputBody>
              <PromptInputTextarea
                ref={textareaRef}
                placeholder="Type your message here..."
              />
            </PromptInputBody>
            <PromptInputToolbar>
              <PromptInputTools>
                <PromptInputActionMenu>
                  <PromptInputActionMenuTrigger />
                  <PromptInputActionMenuContent>
                    <PromptInputActionAddAttachments />
                  </PromptInputActionMenuContent>
                </PromptInputActionMenu>
                <PromptInputSpeechButton textareaRef={textareaRef} />
              </PromptInputTools>
              <PromptInputSubmit />
            </PromptInputToolbar>
          </PromptInput>
        </div>
      </div>
    </div>
  );
};
