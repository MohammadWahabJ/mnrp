"use client";

import { useRef } from "react";
import {
  PromptInput,
  PromptInputBody,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputSubmit,
  type PromptInputMessage,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputSpeechButton,
} from "@workspace/ui/components/ai-elements/prompt-input";

interface ChatInputProps {
  onSubmit: (message: PromptInputMessage) => void;
  onError: (error: unknown) => void;
  onTranscribeAudio: (audio: Uint8Array, languageCode?: string) => Promise<string>;
  placeholder: string;
  disclaimerText: string;
  maxFileSize?: number;
  maxFiles?: number;
  accept?: string;
  isStreaming?: boolean;
}

export function ChatInput({
  onSubmit,
  onError,
  onTranscribeAudio,
  placeholder,
  disclaimerText,
  maxFileSize = 10 * 1024 * 1024, // 10MB default
  maxFiles = 5,
  accept = "image/*,.pdf,application/pdf",
  isStreaming = false,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  return (
    <div className="sticky bottom-0 z-10 bg-background p-4">
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <PromptInput
          syncHiddenInput={true}
          accept={accept}
          multiple
          maxFileSize={maxFileSize}
          maxFiles={maxFiles}
          globalDrop={true}
          onSubmit={onSubmit}
          onError={onError}
        >
          <PromptInputAttachments>
            {(attachment) => <PromptInputAttachment data={attachment} />}
          </PromptInputAttachments>

          <PromptInputBody>
            <PromptInputTextarea ref={textareaRef} placeholder={placeholder} />
          </PromptInputBody>
          <PromptInputToolbar>
            <PromptInputTools>
              <PromptInputActionMenu>
                <PromptInputActionMenuTrigger />
                <PromptInputActionMenuContent>
                  <PromptInputActionAddAttachments />
                </PromptInputActionMenuContent>
              </PromptInputActionMenu>
              <PromptInputSpeechButton
                textareaRef={textareaRef}
                onTranscribeAudio={onTranscribeAudio}
              />
            </PromptInputTools>
            <PromptInputSubmit
              status={isStreaming ? "streaming" : undefined}
              disabled={isStreaming}
            />
          </PromptInputToolbar>
        </PromptInput>
        <div className="mt-1 flex items-center justify-center">
          <p className="text-sm text-muted-foreground">{disclaimerText}</p>
        </div>
      </div>
    </div>
  );
}
