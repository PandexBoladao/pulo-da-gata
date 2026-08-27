const { initializeApp } = require('firebase/app');
const { getFirestore, doc, setDoc } = require('firebase/firestore');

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
const db = getFirestore(app);

// Substitua pelo UID do administrador (você pega isso na aba Authentication do Firebase Console)
const ADMIN_UID = "COLOQUE_O_UID_DO_ADMIN_AQUI"; 

async function setupAdmin() {
  if (ADMIN_UID === "COLOQUE_O_UID_DO_ADMIN_AQUI") {
    console.log("Por favor, preencha o ADMIN_UID no arquivo scratch_setup_admin.js antes de rodar.");
    return;
  }
  
  try {
    await setDoc(doc(db, "admins", ADMIN_UID), {
      role: "admin",
      createdAt: new Date().toISOString()
    });
    console.log(`Admin setado com sucesso para o UID: ${ADMIN_UID}`);
  } catch (error) {
    console.error("Erro ao configurar admin:", error);
  }
}

setupAdmin();
