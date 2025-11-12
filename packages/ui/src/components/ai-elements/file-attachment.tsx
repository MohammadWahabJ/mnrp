import { FileTextIcon, ImageIcon as ImageIconLucide, DownloadIcon } from "lucide-react";
import { cn } from "../../lib/utils";

export interface FileAttachmentInfo {
  fileId: string;
  url: string;
  filename: string;
  mimeType: string;
}

interface FileAttachmentProps {
  file: FileAttachmentInfo;
  className?: string;
}

export function FileAttachment({ file, className }: FileAttachmentProps) {
  const isImage = file.mimeType.startsWith("image/");
  const isPDF = file.mimeType === "application/pdf";

  if (isImage) {
    return (
      <div className={cn("relative overflow-hidden rounded-lg border", className)}>
        <img
          src={file.url}
          alt={file.filename}
          className="max-h-[300px] w-auto object-contain"
        />
        <a
          href={file.url}
          download={file.filename}
          className="absolute right-2 top-2 rounded-md bg-background/80 p-1.5 opacity-0 transition-opacity hover:bg-background hover:opacity-100"
          onClick={(e) => e.stopPropagation()}
        >
          <DownloadIcon className="size-4" />
        </a>
      </div>
    );
  }

  if (isPDF) {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="flex items-center gap-2 rounded-lg border p-3">
          <FileTextIcon className="size-5 text-muted-foreground" />
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium">{file.filename}</p>
            <p className="text-xs text-muted-foreground">PDF Document</p>
          </div>
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md px-3 py-1.5 text-xs font-medium hover:bg-accent"
          >
            View
          </a>
        </div>
        <embed
          src={file.url}
          type="application/pdf"
          className="h-[400px] w-full rounded-lg border"
        />
      </div>
    );
  }

  // Generic file display for other types
  return (
    <div className={cn("flex items-center gap-2 rounded-lg border p-3", className)}>
      <FileTextIcon className="size-5 text-muted-foreground" />
      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-medium">{file.filename}</p>
        <p className="text-xs text-muted-foreground">{file.mimeType}</p>
      </div>
      <a
        href={file.url}
        download={file.filename}
        className="rounded-md px-3 py-1.5 text-xs font-medium hover:bg-accent"
      >
        Download
      </a>
    </div>
  );
}

interface FileAttachmentsProps {
  files: FileAttachmentInfo[];
  className?: string;
}

export function FileAttachments({ files, className }: FileAttachmentsProps) {
  if (!files || files.length === 0) return null;

  return (
    <div className={cn("space-y-2", className)}>
      {files.map((file) => (
        <FileAttachment key={file.fileId} file={file} />
      ))}
    </div>
  );
}

