import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, getDocs, doc, setDoc, addDoc, updateDoc, deleteDoc, query, where, getDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const firebaseConfig = {
  projectId: "pulo-da-gata",
  appId: "1:531467204063:web:989343a2c810a0b058c06a",
  storageBucket: "pulo-da-gata.firebasestorage.app",
  apiKey: "AIzaSyAw0teTLpXy8w5D6Y0p8f90wxSQcAVq6ks",
  authDomain: "pulo-da-gata.firebaseapp.com",
  messagingSenderId: "531467204063",
  measurementId: "G-PY9PTK6DWW"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);

// Exportar helper methods para o resto da aplicação
export { collection, getDocs, doc, setDoc, addDoc, updateDoc, deleteDoc, query, where, getDoc, onSnapshot };
export { ref, uploadBytes, getDownloadURL };
export { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged };
