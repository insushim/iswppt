import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage } from '@/config/firebase';
import type { Presentation, Folder, Template } from '@/types';

const PRESENTATIONS_COLLECTION = 'presentations';
const FOLDERS_COLLECTION = 'folders';
const TEMPLATES_COLLECTION = 'templates';

// Convert Firestore timestamp to Date
const convertTimestamp = (timestamp: Timestamp | Date): Date => {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return timestamp;
};

// Presentations

export async function createPresentation(
  presentation: Omit<Presentation, 'id'>
): Promise<string> {
  const docRef = await addDoc(collection(db, PRESENTATIONS_COLLECTION), {
    ...presentation,
    metadata: {
      ...presentation.metadata,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
  });
  return docRef.id;
}

export async function getPresentation(id: string): Promise<Presentation | null> {
  const docRef = doc(db, PRESENTATIONS_COLLECTION, id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      metadata: {
        ...data.metadata,
        createdAt: convertTimestamp(data.metadata.createdAt),
        updatedAt: convertTimestamp(data.metadata.updatedAt),
      },
    } as Presentation;
  }

  return null;
}

export async function getUserPresentations(
  userId: string,
  limitCount: number = 50
): Promise<Presentation[]> {
  const q = query(
    collection(db, PRESENTATIONS_COLLECTION),
    where('metadata.createdBy', '==', userId),
    orderBy('metadata.updatedAt', 'desc'),
    limit(limitCount)
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      metadata: {
        ...data.metadata,
        createdAt: convertTimestamp(data.metadata.createdAt),
        updatedAt: convertTimestamp(data.metadata.updatedAt),
      },
    } as Presentation;
  });
}

export async function updatePresentation(
  id: string,
  updates: Partial<Presentation>
): Promise<void> {
  const docRef = doc(db, PRESENTATIONS_COLLECTION, id);
  await updateDoc(docRef, {
    ...updates,
    'metadata.updatedAt': serverTimestamp(),
  });
}

export async function deletePresentation(id: string): Promise<void> {
  const docRef = doc(db, PRESENTATIONS_COLLECTION, id);
  await deleteDoc(docRef);
}

export async function duplicatePresentation(
  id: string,
  newTitle: string,
  userId: string
): Promise<string> {
  const original = await getPresentation(id);
  if (!original) throw new Error('Presentation not found');

  const newPresentation = {
    ...original,
    title: newTitle,
    metadata: {
      ...original.metadata,
      createdBy: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
      isPublic: false,
      viewCount: 0,
      forkCount: 0,
    },
  };

  // Remove the id before creating a new document
  const { id: _, ...presentationData } = newPresentation;
  return createPresentation(presentationData);
}

// Folders

export async function createFolder(
  folder: Omit<Folder, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const docRef = await addDoc(collection(db, FOLDERS_COLLECTION), {
    ...folder,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getUserFolders(userId: string): Promise<Folder[]> {
  const q = query(
    collection(db, FOLDERS_COLLECTION),
    where('ownerId', '==', userId),
    orderBy('name')
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: convertTimestamp(data.createdAt),
      updatedAt: convertTimestamp(data.updatedAt),
    } as Folder;
  });
}

export async function updateFolder(
  id: string,
  updates: Partial<Folder>
): Promise<void> {
  const docRef = doc(db, FOLDERS_COLLECTION, id);
  await updateDoc(docRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteFolder(id: string): Promise<void> {
  const docRef = doc(db, FOLDERS_COLLECTION, id);
  await deleteDoc(docRef);
}

// Templates

export async function getTemplates(
  category?: string,
  subject?: string
): Promise<Template[]> {
  let q = query(
    collection(db, TEMPLATES_COLLECTION),
    orderBy('usageCount', 'desc'),
    limit(50)
  );

  if (category) {
    q = query(q, where('category', '==', category));
  }

  if (subject) {
    q = query(q, where('subject', '==', subject));
  }

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: convertTimestamp(data.createdAt),
    } as Template;
  });
}

export async function getTemplate(id: string): Promise<Template | null> {
  const docRef = doc(db, TEMPLATES_COLLECTION, id);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: convertTimestamp(data.createdAt),
    } as Template;
  }

  return null;
}

export async function incrementTemplateUsage(id: string): Promise<void> {
  const docRef = doc(db, TEMPLATES_COLLECTION, id);
  const template = await getDoc(docRef);

  if (template.exists()) {
    await updateDoc(docRef, {
      usageCount: (template.data().usageCount || 0) + 1,
    });
  }
}

// Storage

export async function uploadImage(
  userId: string,
  file: File
): Promise<string> {
  const fileName = `${Date.now()}_${file.name}`;
  const storageRef = ref(storage, `users/${userId}/images/${fileName}`);

  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function deleteImage(imageUrl: string): Promise<void> {
  const storageRef = ref(storage, imageUrl);
  await deleteObject(storageRef);
}

export async function uploadThumbnail(
  presentationId: string,
  thumbnailBlob: Blob
): Promise<string> {
  const fileName = `${presentationId}_thumb.png`;
  const storageRef = ref(storage, `thumbnails/${fileName}`);

  await uploadBytes(storageRef, thumbnailBlob);
  return getDownloadURL(storageRef);
}

// Search

export async function searchPresentations(
  userId: string,
  searchQuery: string
): Promise<Presentation[]> {
  // Note: Firestore doesn't support full-text search natively
  // For production, consider using Algolia, ElasticSearch, or Firebase Extensions
  // This is a simple title-based search

  const q = query(
    collection(db, PRESENTATIONS_COLLECTION),
    where('metadata.createdBy', '==', userId),
    orderBy('title'),
    limit(100)
  );

  const querySnapshot = await getDocs(q);
  const searchLower = searchQuery.toLowerCase();

  return querySnapshot.docs
    .map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        metadata: {
          ...data.metadata,
          createdAt: convertTimestamp(data.metadata.createdAt),
          updatedAt: convertTimestamp(data.metadata.updatedAt),
        },
      } as Presentation;
    })
    .filter(
      (p) =>
        p.title.toLowerCase().includes(searchLower) ||
        p.description.toLowerCase().includes(searchLower) ||
        p.metadata.tags?.some((tag: string) =>
          tag.toLowerCase().includes(searchLower)
        )
    );
}

// Alias functions for easier import names
export async function saveProject(
  presentation: Presentation,
  userId: string
): Promise<void> {
  if (presentation.id) {
    await updatePresentation(presentation.id, presentation);
  } else {
    const id = await createPresentation({
      ...presentation,
      metadata: {
        ...presentation.metadata,
        createdBy: userId,
      },
    });
    // Note: In a real app, you'd update the presentation object with the new ID
    console.log('Created new presentation with ID:', id);
  }
}

export async function getProject(id: string): Promise<Presentation | null> {
  return getPresentation(id);
}

// Recent & Starred

export async function getRecentPresentations(
  userId: string,
  limitCount: number = 10
): Promise<Presentation[]> {
  const q = query(
    collection(db, PRESENTATIONS_COLLECTION),
    where('metadata.createdBy', '==', userId),
    orderBy('metadata.updatedAt', 'desc'),
    limit(limitCount)
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      metadata: {
        ...data.metadata,
        createdAt: convertTimestamp(data.metadata.createdAt),
        updatedAt: convertTimestamp(data.metadata.updatedAt),
      },
    } as Presentation;
  });
}

export default {
  createPresentation,
  getPresentation,
  getUserPresentations,
  updatePresentation,
  deletePresentation,
  duplicatePresentation,
  createFolder,
  getUserFolders,
  updateFolder,
  deleteFolder,
  getTemplates,
  getTemplate,
  incrementTemplateUsage,
  uploadImage,
  deleteImage,
  uploadThumbnail,
  searchPresentations,
  getRecentPresentations,
};
