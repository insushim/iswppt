import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, googleProvider, db } from '@/config/firebase';
import type { User, UserPreferences } from '@/types';
import { defaultPreferences } from '@/stores/authStore';

// Convert Firebase User to App User
async function firebaseUserToAppUser(firebaseUser: FirebaseUser): Promise<User> {
  const userDocRef = doc(db, 'users', firebaseUser.uid);
  const userDoc = await getDoc(userDocRef);

  if (userDoc.exists()) {
    const userData = userDoc.data();
    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      displayName: userData.displayName || firebaseUser.displayName || '',
      photoURL: userData.photoURL || firebaseUser.photoURL || undefined,
      role: userData.role || 'teacher',
      school: userData.school,
      subjects: userData.subjects || [],
      preferences: userData.preferences || defaultPreferences,
      createdAt: userData.createdAt?.toDate() || new Date(),
      lastLoginAt: new Date(),
    };
  }

  // Create new user document if doesn't exist
  const newUser: Omit<User, 'id'> = {
    email: firebaseUser.email || '',
    displayName: firebaseUser.displayName || '',
    photoURL: firebaseUser.photoURL || undefined,
    role: 'teacher',
    subjects: [],
    preferences: defaultPreferences,
    createdAt: new Date(),
    lastLoginAt: new Date(),
  };

  await setDoc(userDocRef, {
    ...newUser,
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });

  return { id: firebaseUser.uid, ...newUser };
}

// Email/Password Sign In
export async function signInWithEmail(
  email: string,
  password: string
): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);

  // Update last login
  await updateDoc(doc(db, 'users', result.user.uid), {
    lastLoginAt: serverTimestamp(),
  });

  return firebaseUserToAppUser(result.user);
}

// Email/Password Sign Up
export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email, password);

  // Update profile
  await updateProfile(result.user, { displayName });

  // Create user document
  const userDocRef = doc(db, 'users', result.user.uid);
  await setDoc(userDocRef, {
    email,
    displayName,
    role: 'teacher',
    subjects: [],
    preferences: defaultPreferences,
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });

  return firebaseUserToAppUser(result.user);
}

// Google Sign In
export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);

  const userDocRef = doc(db, 'users', result.user.uid);
  const userDoc = await getDoc(userDocRef);

  if (!userDoc.exists()) {
    // Create new user document
    await setDoc(userDocRef, {
      email: result.user.email,
      displayName: result.user.displayName,
      photoURL: result.user.photoURL,
      role: 'teacher',
      subjects: [],
      preferences: defaultPreferences,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
  } else {
    // Update last login
    await updateDoc(userDocRef, {
      lastLoginAt: serverTimestamp(),
    });
  }

  return firebaseUserToAppUser(result.user);
}

// Sign Out
export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

// Password Reset
export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

// Update User Profile
export async function updateUserProfile(
  userId: string,
  updates: Partial<Omit<User, 'id' | 'createdAt'>>
): Promise<void> {
  const userDocRef = doc(db, 'users', userId);
  await updateDoc(userDocRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

// Update User Preferences
export async function updateUserPreferences(
  userId: string,
  preferences: Partial<UserPreferences>
): Promise<void> {
  const userDocRef = doc(db, 'users', userId);
  const userDoc = await getDoc(userDocRef);

  if (userDoc.exists()) {
    const currentPreferences = userDoc.data().preferences || defaultPreferences;
    await updateDoc(userDocRef, {
      preferences: { ...currentPreferences, ...preferences },
      updatedAt: serverTimestamp(),
    });
  }
}

// Get Current User
export function getCurrentUser(): FirebaseUser | null {
  return auth.currentUser;
}

// Subscribe to Auth State Changes
export function subscribeToAuthChanges(
  callback: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      const appUser = await firebaseUserToAppUser(firebaseUser);
      callback(appUser);
    } else {
      callback(null);
    }
  });
}

// Get User by ID
export async function getUserById(userId: string): Promise<User | null> {
  const userDocRef = doc(db, 'users', userId);
  const userDoc = await getDoc(userDocRef);

  if (userDoc.exists()) {
    const data = userDoc.data();
    return {
      id: userId,
      email: data.email,
      displayName: data.displayName,
      photoURL: data.photoURL,
      role: data.role,
      school: data.school,
      subjects: data.subjects || [],
      preferences: data.preferences || defaultPreferences,
      createdAt: data.createdAt?.toDate() || new Date(),
      lastLoginAt: data.lastLoginAt?.toDate() || new Date(),
    };
  }

  return null;
}
