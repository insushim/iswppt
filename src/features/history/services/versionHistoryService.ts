import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import type { Presentation } from '@/types';

export interface PresentationVersion {
  id: string;
  presentationId: string;
  userId: string;
  version: number;
  title: string;
  description?: string;
  snapshot: string; // JSON stringified presentation
  createdAt: Date;
  isAutoSave: boolean;
}

const VERSIONS_COLLECTION = 'presentation_versions';
const MAX_VERSIONS = 50; // Maximum versions to keep per presentation
const MAX_AUTO_SAVE_VERSIONS = 10;

// Create a new version
export async function createVersion(
  presentation: Presentation,
  userId: string,
  description?: string,
  isAutoSave: boolean = false
): Promise<PresentationVersion> {
  const versionsRef = collection(db, VERSIONS_COLLECTION);

  // Get current version count
  const existingVersions = await getVersions(presentation.id, 1);
  const nextVersion = existingVersions.length > 0 ? existingVersions[0].version + 1 : 1;

  const versionData = {
    presentationId: presentation.id,
    userId,
    version: nextVersion,
    title: presentation.title,
    description: description || (isAutoSave ? '자동 저장' : `버전 ${nextVersion}`),
    snapshot: JSON.stringify(presentation),
    createdAt: serverTimestamp(),
    isAutoSave,
  };

  const docRef = await addDoc(versionsRef, versionData);

  // Cleanup old versions if needed
  await cleanupOldVersions(presentation.id, isAutoSave);

  return {
    id: docRef.id,
    ...versionData,
    createdAt: new Date(),
  };
}

// Get version history for a presentation
export async function getVersions(
  presentationId: string,
  limitCount: number = 20
): Promise<PresentationVersion[]> {
  const versionsRef = collection(db, VERSIONS_COLLECTION);
  const q = query(
    versionsRef,
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );

  const snapshot = await getDocs(q);
  const versions: PresentationVersion[] = [];

  snapshot.forEach((doc) => {
    const data = doc.data();
    if (data.presentationId === presentationId) {
      versions.push({
        id: doc.id,
        presentationId: data.presentationId,
        userId: data.userId,
        version: data.version,
        title: data.title,
        description: data.description,
        snapshot: data.snapshot,
        createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
        isAutoSave: data.isAutoSave || false,
      });
    }
  });

  return versions;
}

// Get a specific version
export async function getVersion(versionId: string): Promise<PresentationVersion | null> {
  const docRef = doc(db, VERSIONS_COLLECTION, versionId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    id: docSnap.id,
    presentationId: data.presentationId,
    userId: data.userId,
    version: data.version,
    title: data.title,
    description: data.description,
    snapshot: data.snapshot,
    createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
    isAutoSave: data.isAutoSave || false,
  };
}

// Restore a version
export async function restoreVersion(versionId: string): Promise<Presentation | null> {
  const version = await getVersion(versionId);

  if (!version) {
    throw new Error('버전을 찾을 수 없습니다.');
  }

  try {
    const presentation: Presentation = JSON.parse(version.snapshot);
    return presentation;
  } catch (error) {
    throw new Error('버전 복원에 실패했습니다.');
  }
}

// Delete a specific version
export async function deleteVersion(versionId: string): Promise<void> {
  const docRef = doc(db, VERSIONS_COLLECTION, versionId);
  await deleteDoc(docRef);
}

// Cleanup old versions
async function cleanupOldVersions(
  presentationId: string,
  isAutoSave: boolean
): Promise<void> {
  const versions = await getVersions(presentationId, 100);

  // Separate manual and auto-save versions
  const manualVersions = versions.filter((v) => !v.isAutoSave);
  const autoSaveVersions = versions.filter((v) => v.isAutoSave);

  // Delete excess manual versions
  if (manualVersions.length > MAX_VERSIONS) {
    const toDelete = manualVersions.slice(MAX_VERSIONS);
    for (const version of toDelete) {
      await deleteVersion(version.id);
    }
  }

  // Delete excess auto-save versions
  if (autoSaveVersions.length > MAX_AUTO_SAVE_VERSIONS) {
    const toDelete = autoSaveVersions.slice(MAX_AUTO_SAVE_VERSIONS);
    for (const version of toDelete) {
      await deleteVersion(version.id);
    }
  }
}

// Compare two versions (returns diff summary)
export function compareVersions(
  version1: PresentationVersion,
  version2: PresentationVersion
): {
  slidesAdded: number;
  slidesRemoved: number;
  slidesModified: number;
} {
  const pres1: Presentation = JSON.parse(version1.snapshot);
  const pres2: Presentation = JSON.parse(version2.snapshot);

  const slides1 = new Set(pres1.slides.map((s) => s.id));
  const slides2 = new Set(pres2.slides.map((s) => s.id));

  const added = [...slides2].filter((id) => !slides1.has(id));
  const removed = [...slides1].filter((id) => !slides2.has(id));

  // Count modified slides (exist in both but content changed)
  let modified = 0;
  for (const slide of pres2.slides) {
    if (slides1.has(slide.id)) {
      const oldSlide = pres1.slides.find((s) => s.id === slide.id);
      if (oldSlide && JSON.stringify(oldSlide) !== JSON.stringify(slide)) {
        modified++;
      }
    }
  }

  return {
    slidesAdded: added.length,
    slidesRemoved: removed.length,
    slidesModified: modified,
  };
}

// Format version for display
export function formatVersionInfo(version: PresentationVersion): string {
  const date = version.createdAt.toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return `${version.isAutoSave ? '[자동] ' : ''}버전 ${version.version} - ${date}`;
}
