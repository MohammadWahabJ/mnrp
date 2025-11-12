"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useAction, useMutation } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { useUIMessages } from "@convex-dev/agent/react";
import { type PromptInputMessage } from "@workspace/ui/components/ai-elements/prompt-input";
import { Loader } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useTranslations } from "@workspace/i18n";
import { ChatHeader } from "@/modules/main/assistant/components/chat-header";
import { ChatMessageList } from "@/modules/main/assistant/components/chat-message-list";
import { ChatInput } from "@/modules/main/assistant/components/chat-input";
import { EditTitleDialog } from "@/modules/main/assistant/components/edit-title-dialog";
import { DeleteConversationDialog } from "@/modules/main/assistant/components/delete-conversation-dialog";
import { FeedbackDialog } from "@/modules/main/assistant/components/feedback-dialog";

export default function AssistantChatPage() {
  const params = useParams();
  const router = useRouter();
  const threadId = params.threadId as string;
  const locale = params.locale as string;
  const t = useTranslations("portal");

  // Get assistantChat info
  const assistantChat = useQuery(api.portal.conversations.getByThreadId, { threadId });

  // Dialog states (must be called before any conditional returns)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingTitle, setIsUpdatingTitle] = useState(false);

  // Copy states - track which messages are in "copied" state
  const [copiedMessages, setCopiedMessages] = useState<Set<string>>(new Set());

  // Feedback dialog states
  const [isFeedbackDialogOpen, setIsFeedbackDialogOpen] = useState(false);
  const [feedbackDialogType, setFeedbackDialogType] = useState<"positive" | "negative">("positive");
  const [feedbackMessageId, setFeedbackMessageId] = useState("");
  const [feedbackUserPrompt, setFeedbackUserPrompt] = useState("");
  const [feedbackAssistantResponse, setFeedbackAssistantResponse] = useState("");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  // Get messages with streaming support (must be called before any conditional returns)
  const { results: messages } = useUIMessages(
    api.portal.messages.listThreadMessages,
    { threadId },
    {
      initialNumItems: 20,
      stream: true,
    }
  );

  // Mutations and actions (must be called before any conditional returns)
  const sendMessage = useAction(api.portal.messages.sendMessage);
  const updateTitle = useMutation(api.portal.conversations.updateConversationTitle);
  const deleteConversation = useAction(api.portal.conversations.deleteConversation);
  const uploadFile = useAction(api.portal.files.uploadFile);
  const transcribeAudio = useAction(api.portal.transcription.transcribeAudio);
  const submitFeedback = useMutation(api.portal.feedback.submitFeedback);

  // Get feedback for all messages in this thread
  const feedbackList = useQuery(api.portal.feedback.getFeedbackForThread, { threadId }) || [];

  // Redirect to home page if conversation doesn't exist
  useEffect(() => {
    if (assistantChat === null) {
      toast.error(t("errors.conversation_not_found"), {
        description: t("errors.conversation_not_found_description"),
      });
      // Redirect after showing toast
      setTimeout(() => {
        router.push(`/${locale}`);
      }, 1000);
    }
  }, [assistantChat, router, locale, t]);

  // Don't render anything if conversation doesn't exist (during redirect)
  if (assistantChat === null) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="animate-spin" />
      </div>
    );
  }

  const handleSubmit = async (message: PromptInputMessage) => {
    if (!message.text?.trim()) return;

    const fileIdsToSend: string[] = [];

    // Upload files in parallel if present
    if (message.files && message.files.length > 0) {
      console.log(`Processing ${message.files.length} attached file(s)`);

      try {
        // Upload all files in parallel
        const uploadPromises = message.files.map(async (filePart) => {
          if (!filePart.url) return null;

          console.log(`Converting file URL to file: ${filePart.filename}`);

          // Handle both blob URLs and data URLs
          if (filePart.url.startsWith("blob:") || filePart.url.startsWith("data:")) {
            const response = await fetch(filePart.url);
            const blob = await response.blob();
            const file = new File([blob], filePart.filename || "file", {
              type: filePart.mediaType || "application/octet-stream",
            });

            console.log(`Uploading: ${file.name} (${file.type}, ${file.size} bytes)`);

            // Convert file to ArrayBuffer and upload
            const arrayBuffer = await file.arrayBuffer();
            const result = await uploadFile({
              filename: file.name,
              mimeType: file.type,
              bytes: arrayBuffer,
            });

            console.log(`✅ Upload complete: ${file.name} -> fileId: ${result.fileId}`);
            return result.fileId;
          }
          return null;
        });

        // Wait for all uploads to complete
        const results = await Promise.all(uploadPromises);
        fileIdsToSend.push(...results.filter((id): id is string => id !== null));

        console.log(`All uploads complete. ${fileIdsToSend.length} files uploaded.`);
      } catch (error) {
        console.error(`❌ Error uploading files:`, error);
        toast.error(t("errors.upload_failed"), {
          description: t("errors.upload_failed_description"),
        });
        return; // Stop submission if any upload fails
      }
    }

    console.log("Sending message with:", {
      text: message.text,
      fileIds: fileIdsToSend,
    });

    try {
      await sendMessage({
        threadId,
        prompt: message.text,
        fileIds: fileIdsToSend.length > 0 ? fileIdsToSend : undefined,
      });

      console.log("✅ Message sent successfully");
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error(t("errors.failed_to_send"), {
        description: t("errors.failed_to_send_description"),
      });
    }
  };

  const handleEditClick = () => {
    setEditedTitle(assistantChat?.title || "");
    setIsEditDialogOpen(true);
  };

  const handleEditSave = async () => {
    if (!editedTitle.trim()) return;

    try {
      setIsUpdatingTitle(true);
      await updateTitle({
        threadId,
        title: editedTitle.trim(),
      });
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error("Error updating title:", error);
    } finally {
      setIsUpdatingTitle(false);
    }
  };

  const handleDeleteClick = () => {
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      setIsDeleting(true);
      await deleteConversation({ threadId });
      // Redirect to home page after deletion
      router.push(`/${locale}`);
    } catch (error) {
      console.error("Error deleting conversation:", error);
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleFeedback = (
    messageId: string,
    feedback: "positive" | "negative",
    userPrompt: string,
    assistantResponse: string
  ) => {
    // Create a Map of active feedback for quick lookup
    const activeFeedbackMap = new Map(
      feedbackList.map((f) => [f.messageId, f.feedbackType])
    );
    const currentFeedback = activeFeedbackMap.get(messageId);

    // If clicking the same feedback type, toggle it off (remove)
    if (currentFeedback === feedback) {
      // Call mutation to remove feedback (no dialog needed)
      submitFeedback({
        messageId,
        threadId,
        feedbackType: feedback,
        userPrompt,
        assistantResponse,
        comment: undefined,
      });
      return;
    }

    // Otherwise, open dialog to add/switch feedback
    setFeedbackMessageId(messageId);
    setFeedbackDialogType(feedback);
    setFeedbackUserPrompt(userPrompt);
    setFeedbackAssistantResponse(assistantResponse);
    setIsFeedbackDialogOpen(true);
  };

  const handleFeedbackSubmit = async (comment: string) => {
    try {
      setIsSubmittingFeedback(true);
      await submitFeedback({
        messageId: feedbackMessageId,
        threadId,
        feedbackType: feedbackDialogType,
        userPrompt: feedbackUserPrompt,
        assistantResponse: feedbackAssistantResponse,
        comment: comment || undefined,
      });
      setIsFeedbackDialogOpen(false);
      toast.success(
        feedbackDialogType === "positive"
          ? t("chat.feedback_submitted_positive")
          : t("chat.feedback_submitted_negative")
      );
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast.error(t("errors.feedback_failed"));
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleCopy = async (content: string, messageId: string) => {
    // Don't allow copying if already in copied state
    if (copiedMessages.has(messageId)) {
      return;
    }

    try {
      await navigator.clipboard.writeText(content);

      // Add message to copied state
      setCopiedMessages((prev) => new Set(prev).add(messageId));

      // Show success toast
      toast.success("Copied to clipboard");

      // Auto-revert after 3 seconds
      setTimeout(() => {
        setCopiedMessages((prev) => {
          const newSet = new Set(prev);
          newSet.delete(messageId);
          return newSet;
        });
      }, 3000);
    } catch (error) {
      console.error("Failed to copy to clipboard:", error);
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleInputError = (error: unknown) => {
    console.error("File upload error:", error);

    // Type guard to check if it's our error object
    if (typeof error === "object" && error !== null && "code" in error && "message" in error) {
      const fileError = error as { code: string; message: string; fileName?: string };

      // Show user-friendly toast notifications
      if (fileError.code === "max_files") {
        toast.error(t("errors.too_many_files"), {
          description: t("errors.too_many_files_description"),
        });
      } else if (fileError.code === "max_file_size") {
        toast.error(t("errors.file_too_large"), {
          description: t("errors.file_too_large_description", {
            fileName: fileError.fileName || "File",
          }),
        });
      } else if (fileError.code === "invalid_type" || fileError.code === "accept") {
        toast.error(t("errors.invalid_file_type"), {
          description: t("errors.invalid_file_type_description", {
            fileName: fileError.fileName || "File",
          }),
        });
      } else {
        toast.error(t("errors.upload_error"), {
          description: fileError.message || t("errors.upload_error_description"),
        });
      }
    }
  };

  const handleTranscribeAudio = async (audio: Uint8Array, languageCode?: string) => {
    return await transcribeAudio({ audio: audio.buffer as ArrayBuffer, languageCode });
  };

  // Check if AI is currently streaming
  const isStreaming = messages.some((message) => message.status === "streaming");

  // Create a Map of active feedback for quick lookup
  const activeFeedback = new Map(feedbackList.map((f) => [f.messageId, f.feedbackType]));

  return (
    <>
      <div className="flex h-screen flex-col">
        <ChatHeader
          title={assistantChat?.title}
          isLoading={assistantChat === undefined}
          onEdit={handleEditClick}
          onDelete={handleDeleteClick}
          emptyStateLabel={t("chat.new_conversation")}
        />

        <ChatMessageList
          messages={messages}
          isLoading={assistantChat === undefined}
          copiedMessages={copiedMessages}
          activeFeedback={activeFeedback}
          onCopy={handleCopy}
          onFeedback={handleFeedback}
          noMessagesTitle={t("chat.no_messages_yet")}
          noMessagesDescription={t("chat.start_conversation_below")}
          copiedLabel={t("chat.copied")}
          copyLabel={t("chat.copy_to_clipboard")}
          goodResponseLabel={t("chat.good_response")}
          badResponseLabel={t("chat.bad_response")}
        />

        <ChatInput
          onSubmit={handleSubmit}
          onError={handleInputError}
          onTranscribeAudio={handleTranscribeAudio}
          placeholder={t("chat.type_message_placeholder")}
          disclaimerText="AI can make errors. Please check the information before using it."
          isStreaming={isStreaming}
        />
      </div>

      <EditTitleDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        title={editedTitle}
        onTitleChange={setEditedTitle}
        onSave={handleEditSave}
        isSaving={isUpdatingTitle}
        dialogTitle={t("chat.edit_title")}
        dialogDescription={t("chat.edit_title_description")}
        titleLabel={t("chat.title_label")}
        titlePlaceholder={t("chat.enter_new_title")}
        cancelLabel={t("chat.cancel")}
        saveLabel={t("chat.save")}
        savingLabel={t("chat.saving")}
      />

      <DeleteConversationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        dialogTitle={t("chat.delete_conversation")}
        dialogDescription={t("chat.delete_confirmation")}
        cancelLabel={t("chat.cancel")}
        deleteLabel={t("chat.delete")}
        deletingLabel={t("chat.deleting")}
      />

      <FeedbackDialog
        open={isFeedbackDialogOpen}
        onOpenChange={setIsFeedbackDialogOpen}
        feedbackType={feedbackDialogType}
        onSubmit={handleFeedbackSubmit}
        isSubmitting={isSubmittingFeedback}
        positiveTitle={t("chat.feedback_dialog_positive_title")}
        negativeTitle={t("chat.feedback_dialog_negative_title")}
        positiveDescription={t("chat.feedback_dialog_positive_description")}
        negativeDescription={t("chat.feedback_dialog_negative_description")}
        commentLabel={t("chat.feedback_comment_label")}
        commentPlaceholderPositive={t("chat.feedback_comment_placeholder_positive")}
        commentPlaceholderNegative={t("chat.feedback_comment_placeholder_negative")}
        cancelLabel={t("chat.cancel")}
        submitLabel={t("chat.feedback_submit")}
        submittingLabel={t("chat.feedback_submitting")}
      />
    </>
  );
}
