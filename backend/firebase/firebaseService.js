/**
 * CampusConnect · PEC Chandigarh — Firebase Production Service Adapter
 * Drop-in Firestore + Auth + Storage methods matching the Express REST API.
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, db, storage } from './firebaseConfig';

export async function registerStudent({ name, email, password, branch, semester, section, interests }) {
  if (!email.toLowerCase().endsWith('@pec.edu.in')) {
    throw new Error('Only official @pec.edu.in email IDs are permitted.');
  }
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const crSnap = await getDoc(doc(db, 'crAccess', email.toLowerCase()));
  const role = crSnap.exists() ? 'cr' : 'student';

  await setDoc(doc(db, 'users', cred.user.uid), {
    name,
    email: email.toLowerCase(),
    role,
    branch,
    semester,
    section,
    interests: interests || [],
    verified: role === 'cr',
    createdAt: serverTimestamp(),
  });

  return { uid: cred.user.uid, email, role };
}

export async function loginUser({ email, password, portal = 'student' }) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const profileSnap = await getDoc(doc(db, 'users', cred.user.uid));
  const profile = profileSnap.data();

  if (portal === 'teacher' && profile?.role === 'student') {
    await signOut(auth);
    throw new Error('Access Denied: Student IDs cannot log in to the Faculty/Admin portal without CR access.');
  }
  return { uid: cred.user.uid, ...profile };
}

export async function fetchAnnouncements() {
  const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createAnnouncement(payload) {
  return addDoc(collection(db, 'announcements'), {
    ...payload,
    isVerified: true,
    createdAt: serverTimestamp(),
  });
}

export async function uploadEventPoster(file) {
  const storageRef = ref(storage, `posters/${Date.now()}_${file.name}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function grantCrAccess({ email, branch, semester, section, grantedBy }) {
  return setDoc(doc(db, 'crAccess', email.toLowerCase()), {
    email: email.toLowerCase(),
    branch,
    semester,
    section,
    grantedBy,
    grantedAt: serverTimestamp(),
  });
}

export async function revokeCrAccess(email) {
  return deleteDoc(doc(db, 'crAccess', email.toLowerCase()));
}

export async function updateScheduleSlot(slotId, updates) {
  return updateDoc(doc(db, 'schedules', slotId), updates);
}
