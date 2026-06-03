"use client";
import { useState } from "react";
import { uploadFile, deleteFile } from "@/lib/storage/upload";
import type { MediaRef } from "@/lib/entities/media";

export type UploadState = {
  uploading: boolean;
  progress: number;
  error: Error | null;
  upload: (file: File) => Promise<MediaRef>;
  remove: (path: string) => Promise<void>;
  reset: () => void;
};

/**
 * Wraps `uploadFile` with React state. Caller passes the storage folder
 * (e.g. `entities/posts/${id}`).
 */
export function useMediaUpload(folder: string): UploadState {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  return {
    uploading,
    progress,
    error,
    async upload(file) {
      setUploading(true);
      setProgress(0);
      setError(null);
      try {
        return await uploadFile(file, folder, setProgress);
      } catch (e) {
        const err = e instanceof Error ? e : new Error(String(e));
        setError(err);
        throw err;
      } finally {
        setUploading(false);
      }
    },
    async remove(path) {
      await deleteFile(path);
    },
    reset() {
      setUploading(false);
      setProgress(0);
      setError(null);
    },
  };
}
