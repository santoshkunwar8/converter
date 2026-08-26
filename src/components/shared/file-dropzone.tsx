"use client";

import { useId, useRef, useState, type DragEvent } from "react";
import { UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title: string;
  description: string;
  /** Short format labels (e.g. ["JPG", "PNG", "WEBP"]) rendered as chips below the description. */
  formats?: string[];
  className?: string;
}

export function FileDropzone({
  accept,
  multiple = true,
  onFiles,
  title,
  description,
  formats,
  className,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files.length) onFiles(Array.from(e.dataTransfer.files));
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors",
        isDragging
          ? "border-primary bg-primary/5"
          : "border-border bg-muted/30 hover:border-primary/40 hover:bg-muted/50",
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <UploadCloud className="size-6" />
      </span>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        {formats && formats.length > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {formats.slice(0, 8).map((format) => (
              <span
                key={format}
                className="rounded-md bg-background px-2 py-0.5 text-xs font-medium tracking-wide text-muted-foreground shadow-sm ring-1 ring-border"
              >
                {format}
              </span>
            ))}
            {formats.length > 8 && (
              <span className="rounded-md px-2 py-0.5 text-xs font-medium tracking-wide text-muted-foreground">
                +{formats.length - 8} more
              </span>
            )}
          </div>
        )}
      </div>
      <label htmlFor={inputId} className="sr-only">
        {title}
      </label>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        multiple={multiple}
        className="sr-only"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(Array.from(e.target.files));
          e.target.value = "";
        }}
      />
    </div>
  );
}
