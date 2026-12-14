"use client";

import { openDB, type DBSchema } from "idb";
import type { StoredAsset, VisionBoard } from "@/types/vision";

const BOARDS_KEY = "visioncraft:boards:v1";
const DRAFT_KEY = "visioncraft:draft:v1";

interface VisionCraftDB extends DBSchema {
  assets: { key: string; value: StoredAsset };
}

let dbPromise: ReturnType<typeof openDB<VisionCraftDB>> | undefined;

function getDB() {
  if (typeof indexedDB === "undefined") throw new Error("This browser does not support local image storage.");
  dbPromise ??= openDB<VisionCraftDB>("visioncraft-assets", 1, {
    upgrade(db) {
      db.createObjectStore("assets", { keyPath: "id" });
    },
  });
  return dbPromise;
}

export function readDraft<T>(fallback: T): T {
  try {
    const value = localStorage.getItem(DRAFT_KEY);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeDraft(value: unknown) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(value));
  } catch {
    throw new Error("Your browser could not save this draft. Try removing unused boards or images.");
  }
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

export function getBoards(): VisionBoard[] {
  try {
    return JSON.parse(localStorage.getItem(BOARDS_KEY) || "[]") as VisionBoard[];
  } catch {
    return [];
  }
}

export function saveBoard(board: VisionBoard) {
  const boards = getBoards();
  const next = [board, ...boards.filter((item) => item.id !== board.id)];
  try {
    localStorage.setItem(BOARDS_KEY, JSON.stringify(next));
  } catch {
    throw new Error("Your browser could not save this board. Remove a few older boards and try again.");
  }
  return next;
}

export function updateBoard(board: VisionBoard) {
  const boards = getBoards().map((item) => item.id === board.id ? board : item);
  localStorage.setItem(BOARDS_KEY, JSON.stringify(boards));
  return boards;
}

export async function deleteBoard(id: string) {
  const board = getBoards().find((item) => item.id === id);
  const remaining = getBoards().filter((item) => item.id !== id);
  localStorage.setItem(BOARDS_KEY, JSON.stringify(remaining));
  if (board) {
    const retainedAssetIds = new Set([
      ...remaining.flatMap((item) => [
        ...item.images.flatMap((image) => image.assetId ? [image.assetId] : []),
        ...item.preferences.referencePhotoIds,
      ]),
      ...(readDraft<{ preferences?: { referencePhotoIds?: string[] } }>({}).preferences?.referencePhotoIds || []),
    ]);
    const candidateIds = [...board.images.flatMap((image) => image.assetId ? [image.assetId] : []), ...board.preferences.referencePhotoIds];
    await Promise.all(candidateIds.filter((assetId) => !retainedAssetIds.has(assetId)).map((assetId) => removeAsset(assetId)));
  }
  return board;
}

export async function putAsset(blob: Blob, id = crypto.randomUUID()) {
  const db = await getDB();
  await db.put("assets", { id, blob, createdAt: new Date().toISOString() });
  return id;
}

export async function getAsset(id: string) {
  const db = await getDB();
  return db.get("assets", id);
}

export async function removeAsset(id: string) {
  const db = await getDB();
  await db.delete("assets", id);
}

export async function assetToDataUrl(id: string): Promise<string | undefined> {
  const asset = await getAsset(id);
  if (!asset) return undefined;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : undefined);
    reader.onerror = () => reject(new Error("Could not read the selected photo."));
    reader.readAsDataURL(asset.blob);
  });
}

export async function assetObjectUrl(id: string): Promise<string | undefined> {
  const asset = await getAsset(id);
  return asset ? URL.createObjectURL(asset.blob) : undefined;
}
