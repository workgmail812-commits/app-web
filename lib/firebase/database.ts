import {
  get,
  ref,
  set,
  update,
  remove,
  push,
  query,
  orderByChild,
  equalTo,
  limitToFirst,
  limitToLast,
  onValue,
  Unsubscribe,
  DataSnapshot,
} from "firebase/database";

import { database } from "./client";

export async function getData<T>(path: string): Promise<T | null> {
  try {
    const snapshot = await get(ref(database, path));
    if (!snapshot.exists()) {
      return null;
    }
    return snapshot.val() as T;
  } catch (error) {
    console.warn(`Error getting data from path: ${path}`, error);
    return null;
  }
}

export async function setData<T>(
  path: string,
  data: T
): Promise<void> {
  await set(ref(database, path), data);
}

export async function updateData(
  path: string,
  data: Record<string, unknown>
): Promise<void> {
  await update(ref(database, path), data);
}

export async function deleteData(
  path: string
): Promise<void> {
  await remove(ref(database, path));
}

export async function createData<T>(
  path: string,
  data: T
): Promise<string> {
  const newRef = push(ref(database, path));
  await set(newRef, data);
  return newRef.key as string;
}

export function subscribeToPath<T>(
  path: string,
  callback: (data: T | null) => void
): Unsubscribe {
  const targetRef = ref(database, path);
  return onValue(targetRef, (snapshot: DataSnapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val() as T);
    } else {
      callback(null);
    }
  }, (error) => {
    console.warn(`Realtime subscription error on ${path}:`, error);
  });
}

export { ref, query, orderByChild, equalTo, limitToFirst, limitToLast, onValue };