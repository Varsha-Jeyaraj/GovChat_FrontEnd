"use client";

import { useRef, useState } from "react";
import { CheckCircle2, FileUp, Loader2, Paperclip } from "lucide-react";
import { DocumentAnalyzeResponse } from "@/types/api";
import { cn } from "@/lib/utils";

interface AttachmentDropProps {
  disabled?: boolean;
  lastAnalyzedDoc?: DocumentAnalyzeResponse | null;
  onUploadFile: (file: File) => Promise<void>;
}

export function AttachmentDrop({
  disabled = false,
  lastAnalyzedDoc,
  onUploadFile,
}: AttachmentDropProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file || disabled || isUploading) return;
    setIsUploading(true);
    try {
      await onUploadFile(file);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <button
        type="button"
        disabled={disabled || isUploading}
        onClick={() => inputRef.current?.click()}
        aria-label="Attach Form B33, GN Report, CR2, or NIC"
        title="Attach document (Form B33 / GN Report / CR2 / NIC)"
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer disabled:opacity-50",
          isUploading
            ? "bg-primary-container text-primary"
            : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
        )}
      >
        {isUploading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Scanning Doc...</span>
          </>
        ) : (
          <>
            <Paperclip className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Attach Doc (B33/GN/NIC)</span>
          </>
        )}
      </button>

      {lastAnalyzedDoc && !isUploading && (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold">
          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
          <span>{lastAnalyzedDoc.detected_doc_type} Verified</span>
        </span>
      )}
    </div>
  );
}

interface AttachmentBannerProps {
  doc: DocumentAnalyzeResponse;
}

export function AttachmentVerificationCard({ doc }: AttachmentBannerProps) {
  return (
    <div className="rounded-xl bg-success-container/50 border border-success/30 p-3 flex flex-col gap-1.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-semibold text-on-success-container">
          <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {doc.filename} • {doc.detected_doc_type} Verified
          </span>
        </span>
      </div>
      <p className="text-on-surface">{doc.extracted_summary}</p>
      {doc.missing_fields.length > 0 && (
        <p className="text-warning font-medium">
          Missing / Check: {doc.missing_fields.join(", ")}
        </p>
      )}
    </div>
  );
}
