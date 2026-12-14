import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setIsAdmin(false);
        setWishlist([]);
        setLoading(false);
        return;
      }

      try {
        // Strictly check admin via Firebase Auth custom claim OR allowlisted Firestore `admins/{uid}`
        const tokenRes = await firebaseUser.getIdTokenResult();
        let adminFlag = tokenRes.claims?.admin === true;

        if (!adminFlag) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
            adminFlag = adminSnap.exists() && adminSnap.data()?.role === 'admin';
          } catch {
            adminFlag = false;
          }
        }
        setIsAdmin(adminFlag);

        // Load user's saved wishlist
        try {
          const wishSnap = await getDocs(collection(db, 'users', firebaseUser.uid, 'wishlist'));
          setWishlist(wishSnap.docs.map((d) => ({ docId: d.id, ...d.data() })));
        } catch {
          setWishlist([]);
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  async function signInEmail(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    setAuthModalOpen(false);
    return cred.user;
  }

  async function signUpEmail(name, email, password) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) {
      await updateProfile(cred.user, { displayName: name });
    }
    await setDoc(
      doc(db, 'users', cred.user.uid),
      {
        displayName: name || email.split('@')[0],
        email: cred.user.email,
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
    setAuthModalOpen(false);
    return cred.user;
  }

  async function signInGoogle() {
    const cred = await signInWithPopup(auth, googleProvider);
    await setDoc(
      doc(db, 'users', cred.user.uid),
      {
        displayName: cred.user.displayName || cred.user.email?.split('@')[0] || 'KIZLAB User',
        email: cred.user.email,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    setAuthModalOpen(false);
    return cred.user;
  }

  async function logout() {
    await signOut(auth);
    setIsAdmin(false);
    setWishlist([]);
  }

  async function toggleWishlist(product) {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const ref = doc(db, 'users', user.uid, 'wishlist', product.docId);
    const exists = wishlist.some((w) => w.docId === product.docId);
    if (exists) {
      await deleteDoc(ref);
      setWishlist((prev) => prev.filter((w) => w.docId !== product.docId));
    } else {
      const payload = {
        docId: product.docId,
        name: product.name,
        model: product.model || '',
        category: product.category || '',
        imageUrl: product.imageUrl || null,
        savedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      setWishlist((prev) => [{ ...payload, savedAt: new Date() }, ...prev]);
    }
  }

  function isWishlisted(docId) {
    return wishlist.some((w) => w.docId === docId);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        loading,
        wishlist,
        authModalOpen,
        setAuthModalOpen,
        signInEmail,
        signUpEmail,
        signInGoogle,
        logout,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
