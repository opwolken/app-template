import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from "firebase/storage";
import { storage } from "@/lib/firebase/client";
import type { MediaRef } from "@/lib/entities/media";

export type UploadProgress = (pct: number) => void;

/**
 * Upload a file to Firebase Storage and return a MediaRef.
 *
 * @param file        Browser File from <input type="file">
 * @param folder      Storage path prefix, e.g. `entities/posts/${postId}`
 * @param onProgress  Optional progress callback (0–100)
 */
export async function uploadFile(
  file: File,
  folder: string,
  onProgress?: UploadProgress,
): Promise<MediaRef> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${folder}/${Date.now()}-${safeName}`;
  const r = ref(storage, path);

  const task = uploadBytesResumable(r, file, { contentType: file.type });

  return new Promise((resolve, reject) => {
    task.on(
      "state_changed",
      (snap) => {
        if (onProgress) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        const dims = file.type.startsWith("image/") ? await readImageDimensions(file) : {};
        resolve({
          path,
          url,
          mimeType: file.type,
          sizeBytes: file.size,
          ...dims,
        });
      },
    );
  });
}

export async function deleteFile(path: string): Promise<void> {
  await deleteObject(ref(storage, path));
}

async function readImageDimensions(file: File): Promise<{ width?: number; height?: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve({});
    img.src = URL.createObjectURL(file);
  });
}
