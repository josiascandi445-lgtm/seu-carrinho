import { doc, getDoc, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore';
import { requireFirebase } from '../firebase';

// Documento: users/{uid}
// { uid, email, displayName, phone, photoDataUrl, role, profileCompleted, createdAt, updatedAt }
// "role" só pode ser definido como "customer" pelo cliente; perfis de administrador são geridos fora da app (etapa 5).
const userRef = (db, uid) => doc(db, 'users', uid);

// userDirectory/{uid}: cópia MÍNIMA (nome, email, data de registo) para a gestão de utilizadores pelos administradores.
// Telefone, morada e foto ficam só em users/{uid}, que nenhum administrador consegue ler.
const directoryRef = (db, uid) => doc(db, 'userDirectory', uid);
const cleanName = (name) => name.trim().replace(/\s+/g, ' ');

export async function fetchProfile(uid) {
  const { db } = requireFirebase();
  const snapshot = await getDoc(userRef(db, uid));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

export async function createProfile(user, { displayName, phone, photoDataUrl }) {
  const { db } = requireFirebase();
  const name = cleanName(displayName);
  const batch = writeBatch(db);
  batch.set(userRef(db, user.uid), {
    uid: user.uid,
    email: user.email,
    displayName: name,
    phone: phone.trim(),
    photoDataUrl: photoDataUrl ?? '',
    directorySynced: true,
    role: 'customer',
    profileCompleted: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(directoryRef(db, user.uid), {
    uid: user.uid,
    email: user.email,
    displayName: name,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await batch.commit();
  return fetchProfile(user.uid);
}

// profile = perfil atual (para reaproveitar createdAt no diretório)
export async function updateProfileData(uid, { displayName, phone, photoDataUrl }, profile) {
  const { db } = requireFirebase();
  const name = cleanName(displayName);
  const batch = writeBatch(db);
  batch.update(userRef(db, uid), { displayName: name, phone: phone.trim(), photoDataUrl: photoDataUrl ?? '', directorySynced: true, updatedAt: serverTimestamp() });
  batch.set(directoryRef(db, uid), { uid, email: profile.email, displayName: name, createdAt: profile.createdAt, updatedAt: serverTimestamp() });
  await batch.commit();
  return fetchProfile(uid);
}

// Perfis criados antes da etapa 5 ainda não têm entrada no diretório: cria-a uma vez.
export async function syncDirectory(user, profile) {
  const { db } = requireFirebase();
  const batch = writeBatch(db);
  batch.set(directoryRef(db, user.uid), { uid: user.uid, email: profile.email, displayName: profile.displayName, createdAt: profile.createdAt, updatedAt: serverTimestamp() });
  batch.update(userRef(db, user.uid), { directorySynced: true, updatedAt: serverTimestamp() });
  await batch.commit();
}

// Estado da conta definido por um administrador (suspensa ou ativa)
export async function fetchUserStatus(uid) {
  const { db } = requireFirebase();
  const snapshot = await getDoc(doc(db, 'userStatus', uid));
  return snapshot.exists() ? snapshot.data() : null;
}

// Morada demonstrativa (usada para pré-preencher o checkout): users/{uid}.address
export async function updateAddress(uid, address) {
  const { db } = requireFirebase();
  await updateDoc(userRef(db, uid), { address, updatedAt: serverTimestamp() });
  return fetchProfile(uid);
}
