"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@workspace/backend/_generated/api";
import { useAction, useQuery } from "convex/react";
import { Id } from "@workspace/backend/_generated/dataModel";
import {
  PromptInput,
  PromptInputBody,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputSubmit,
  PromptInputProvider,
  usePromptInputController,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputSpeechButton,
  type PromptInputMessage,
} from "@workspace/ui/components/ai-elements/prompt-input";
import {
  Suggestions,
  Suggestion,
} from "@workspace/ui/components/ai-elements/suggestion";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@workspace/ui/components/card";
import { Button } from "@workspace/ui/components/button";
import {
  CheckCircle2Icon,
} from "lucide-react";
import { cn } from "@workspace/ui/lib/utils";
import { toast } from "sonner";
import AssistantIcon from "@workspace/ui/components/assistant-icon";
import { useTranslations } from "@workspace/i18n";

function PageContent() {
  const [selectedAssistantId, setSelectedAssistantId] =
    useState<Id<"assistants"> | null>(null);
  const router = useRouter();
  const controller = usePromptInputController();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const t = useTranslations("portal");

  const createConversation = useAction(
    api.portal.conversations.createConversation
  );
  const sendMessage = useAction(api.portal.messages.sendMessage);
  const uploadFile = useAction(api.portal.files.uploadFile);
  const transcribeAudio = useAction(api.portal.transcription.transcribeAudio);

  const assistants = useQuery(api.portal.assistant.getAllAssistants);

  // Auto-select the first assistant when assistants are loaded
  useEffect(() => {
    if (assistants && assistants.length > 0 && !selectedAssistantId) {
      const firstAssistant = assistants[0];
      if (firstAssistant) {
        setSelectedAssistantId(firstAssistant._id);
      }
    }
  }, [assistants, selectedAssistantId]);

  const handleSubmit = async (message: PromptInputMessage) => {
    if (!message.text?.trim() || !selectedAssistantId) return;

    const fileIdsToSend: string[] = [];

    // Upload files first if present
    if (message.files && message.files.length > 0) {
      console.log(`Processing ${message.files.length} attached file(s)`);

      try {
        // Upload all files in parallel
        const uploadPromises = message.files.map(async (filePart) => {
          if (!filePart.url) return null;

          console.log(`Converting file URL to file: ${filePart.filename}`);

          // Handle both blob URLs and data URLs
          if (
            filePart.url.startsWith("blob:") ||
            filePart.url.startsWith("data:")
          ) {
            const response = await fetch(filePart.url);
            const blob = await response.blob();
            const file = new File([blob], filePart.filename || "file", {
              type: filePart.mediaType || "application/octet-stream",
            });

            console.log(
              `Uploading: ${file.name} (${file.type}, ${file.size} bytes)`
            );

            // Convert file to ArrayBuffer and upload
            const arrayBuffer = await file.arrayBuffer();
            const result = await uploadFile({
              filename: file.name,
              mimeType: file.type,
              bytes: arrayBuffer,
            });

            console.log(
              `✅ Upload complete: ${file.name} -> fileId: ${result.fileId}`
            );
            return result.fileId;
          }
          return null;
        });

        // Wait for all uploads to complete
        const results = await Promise.all(uploadPromises);
        fileIdsToSend.push(
          ...results.filter((id): id is string => id !== null)
        );

        console.log(
          `All uploads complete. ${fileIdsToSend.length} files uploaded.`
        );
      } catch (error) {
        console.error(`❌ Error uploading files:`, error);
        toast.error("Upload failed", {
          description: "Failed to upload one or more files. Please try again.",
        });
        return; // Stop submission if any upload fails
      }
    }

    try {
      // Create conversation with initial title
      const title =
        message.text.slice(0, 50) + (message.text.length > 50 ? "..." : "");
      const threadId = await createConversation({
        assistantId: selectedAssistantId,
        title,
      });

      console.log("✅ Conversation created successfully");

      // Send the first message with files (if any) or just text
      await sendMessage({
        threadId,
        prompt: message.text,
        fileIds: fileIdsToSend.length > 0 ? fileIdsToSend : undefined,
      });

      console.log("✅ First message sent successfully");

      // Navigate to conversation page with threadId
      router.push(`/assistant/${threadId}`);
    } catch (error) {
      console.error("Failed to create conversation:", error);
      toast.error("Failed to create conversation", {
        description: "Please try again.",
      });
    }
  };

  return (
    <div className="flex h-screen w-full flex-col">
      {/* Top Section - Scrollable */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto w-full max-w-3xl">
          {/* Welcome Section */}
          <div className="text-left space-y-3 mb-6">
            <h1 className="mb-2 text-left font-carbon-mono text-3xl sm:text-4xl lg:text-3xl xl:text-4xl font-medium text-primary">
              {t("assistant.administrative_assistants")}
            </h1>
            <p className="text-muted-foreground">
              {t("assistant.assistants_ready")}
            </p>
          </div>

          {/* Assistant Selection */}
          {assistants && assistants.length > 0 && (
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                {assistants.map((assistant, index) => {
                  const isSelected = selectedAssistantId === assistant._id;
                  // Alternate between different icons for variety
                  // const IconComponent = index % 2 === 0 ? BotIcon : FileTextIcon;
                  const iconBgColor =
                    index % 2 === 0 ? "bg-orange-500" : "bg-cyan-500";

                  return (
                    <Card
                      key={assistant._id}
                      className={cn(
                        "cursor-pointer transition-all hover:shadow-md",
                        isSelected && "border-primary "
                      )}
                      onClick={() => setSelectedAssistantId(assistant._id)}
                    >
                      <CardHeader>
                        <div className="flex items-start gap-3">
                          {/* Icon with Badge */}
                          <div className="relative flex-shrink-0">
                            <div
                              className={cn(
                                "flex h-12 w-12 items-center justify-center rounded-full",
                                iconBgColor
                              )}
                            >
                              <AssistantIcon className="h-6 w-6 text-white" />
                            </div>
                            <div className="absolute -bottom-1 -right-1 rounded-full bg-white">
                              <CheckCircle2Icon className="h-5 w-5 text-green-500" />
                            </div>
                          </div>

                          {/* Name and Description */}
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base font-semibold">
                              {assistant.name}
                            </CardTitle>
                            {assistant.description && (
                              <CardDescription className="mt-1 line-clamp-2 text-sm">
                                {assistant.description}
                              </CardDescription>
                            )}
                          </div>

                          {/* Button beside content */}
                          <Button
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            size="sm"
                            className="pointer-events-none flex-shrink-0"
                          >
                            {isSelected ? t("assistant.selected") : t("assistant.select")}
                          </Button>
                        </div>
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section - Fixed */}
      <div className="bg-background p-4">
        <div className="mx-auto w-full max-w-3xl space-y-4">
          {/* Suggestion Chips */}
          <Suggestions>
            <Suggestion
              suggestion={t("suggestions.start_small_business")}
              onClick={(text) => {
                controller.textInput.setInput(text);
              }}
            />
            <Suggestion
              suggestion={t("suggestions.bafoeg_system")}
              onClick={(text) => {
                controller.textInput.setInput(text);
              }}
            />
            <Suggestion
              suggestion={t("suggestions.unemployment_benefits")}
              onClick={(text) => {
                controller.textInput.setInput(text);
              }}
            />
          </Suggestions>

          {/* Prompt Input */}
          <PromptInput
            syncHiddenInput={true}
            accept="image/*,.pdf,application/pdf"
            multiple
            maxFileSize={10 * 1024 * 1024}
            maxFiles={5}
            globalDrop={true}
            onSubmit={handleSubmit}
            onError={(error) => {
              console.error("File upload error:", error);

              // Type guard to check if it's our error object
              if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                "message" in error
              ) {
                const fileError = error as {
                  code: string;
                  message: string;
                  fileName?: string;
                };

                // Show user-friendly toast notifications
                if (fileError.code === "max_files") {
                  toast.error(t("errors.too_many_files"), {
                    description: t("errors.too_many_files_description"),
                  });
                } else if (fileError.code === "max_file_size") {
                  toast.error(t("errors.file_too_large"), {
                    description: t("errors.file_too_large_description", { fileName: fileError.fileName || 'File' }),
                  });
                } else if (
                  fileError.code === "invalid_type" ||
                  fileError.code === "accept"
                ) {
                  toast.error(t("errors.invalid_file_type"), {
                    description: t("errors.invalid_file_type_description", { fileName: fileError.fileName || 'File' }),
                  });
                } else {
                  toast.error(t("errors.upload_error"), {
                    description:
                      fileError.message ||
                      t("errors.upload_error_description"),
                  });
                }
              }
            }}
          >
            <PromptInputAttachments>
              {(attachment) => <PromptInputAttachment data={attachment} />}
            </PromptInputAttachments>

            <PromptInputBody>
              <PromptInputTextarea
                ref={textareaRef}
                placeholder={t("assistant.ask_question_placeholder")}
                autoFocus
                disabled={!selectedAssistantId}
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
                <PromptInputSpeechButton 
                  textareaRef={textareaRef} 
                  onTranscribeAudio={async (audio: Uint8Array, languageCode?: string) => {
                    return await transcribeAudio({ audio: audio.buffer as ArrayBuffer, languageCode });
                  }}
                />
              </PromptInputTools>
              <PromptInputSubmit disabled={!selectedAssistantId} />
            </PromptInputToolbar>
          </PromptInput>
          <div className="mt-1 flex items-center justify-center">
            <p className="text-sm text-muted-foreground text-center">
{t("assistant.ai_can_make_errors")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Page() {
  return (
    <PromptInputProvider>
      <PageContent />
    </PromptInputProvider>
  );
}

export default Page;
