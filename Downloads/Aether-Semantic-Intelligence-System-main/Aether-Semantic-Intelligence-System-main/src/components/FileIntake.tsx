import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, Image as ImageIcon, X } from "lucide-react";
import { cn } from "@/src/lib/utils";

interface FileIntakeProps {
  onFilesAccepted: (files: File[]) => void;
  files: File[];
  onRemoveFile: (index: number) => void;
  isProcessing: boolean;
}

export default function FileIntake({ onFilesAccepted, files, onRemoveFile, isProcessing }: FileIntakeProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    onFilesAccepted(acceptedFiles);
  }, [onFilesAccepted]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt']
    },
    disabled: isProcessing
  });

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-xl p-8 transition-all duration-200 cursor-pointer text-center",
          isDragActive ? "border-aether-accent bg-aether-accent/5" : "border-aether-border hover:border-aether-muted",
          isProcessing && "opacity-50 cursor-not-allowed"
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          <Upload className={cn("w-8 h-8", isDragActive ? "text-aether-accent" : "text-aether-muted")} />
          <div className="space-y-1">
            <p className="font-medium">
              {isDragActive ? "Drop here to sync" : "Upload to Knowledge Base (KB)"}
            </p>
            <p className="text-xs text-aether-muted">
              Sync Intelligence Sources (PDF, IMG, TXT)
            </p>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          {files.map((file, idx) => (
            <div 
              key={idx} 
              className="flex items-center justify-between p-3 bg-zinc-900/50 border border-aether-border rounded-lg group"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                {file?.type?.startsWith('image/') ? <ImageIcon className="w-4 h-4 text-emerald-500 shrink-0" /> : <FileText className="w-4 h-4 text-blue-500 shrink-0" />}
                <span className="text-xs font-mono truncate">{file.name}</span>
                <span className="text-[10px] text-aether-muted shrink-0">{(file.size / 1024).toFixed(1)} KB</span>
              </div>
              <button 
                onClick={() => onRemoveFile(idx)}
                className="p-1 hover:bg-zinc-800 rounded opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
