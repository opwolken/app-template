"use client";
import { useRef } from "react";
import { Upload } from "lucide-react";
import { useMediaUpload } from "@/hooks/useMediaUpload";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import type { MediaRef } from "@/lib/entities/media";

export type MediaUploadProps = {
  folder: string;
  onUploaded: (media: MediaRef) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
};

export function MediaUpload({ folder, onUploaded, accept = "image/*", multiple = false, label }: MediaUploadProps) {
  const ref = useRef<HTMLInputElement>(null);
  const { upload, uploading, progress } = useMediaUpload(folder);
  const { toast } = useToast();

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) {
      try {
        const media = await upload(file);
        onUploaded(media);
      } catch (err) {
        toast(err instanceof Error ? err.message : "Upload mislukt", "danger");
      }
    }
    if (ref.current) ref.current.value = "";
  }

  return (
    <div>
      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={handleChange}
      />
      <Button
        type="button"
        variant="secondary"
        loading={uploading}
        onClick={() => ref.current?.click()}
      >
        <Upload className="h-4 w-4" />
        {uploading ? `Uploaden… ${progress}%` : (label ?? "Upload")}
      </Button>
    </div>
  );
}
