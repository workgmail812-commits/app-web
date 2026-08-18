import {
  getDownloadURL,
  ref,
  uploadBytes,
  deleteObject,
} from "firebase/storage";

import { storage } from "./client";

export async function uploadFile(
  file: File,
  path: string
): Promise<string> {
  const storageRef = ref(storage, path);

  await uploadBytes(storageRef, file);

  return getDownloadURL(storageRef);
}

export async function deleteFile(
  path: string
): Promise<void> {
  const storageRef = ref(storage, path);

  await deleteObject(storageRef);
}