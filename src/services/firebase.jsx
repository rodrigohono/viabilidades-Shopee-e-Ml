import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // Importação necessária

const firebaseConfig = {
  apiKey: "AIzaSyBIzOH5QPbnP8gIrYJB4ekBeaeF7lYEpm0",
  authDomain: "viabilidades-946ea.firebaseapp.com",
  projectId: "viabilidades-946ea",
  storageBucket: "viabilidades-946ea.firebasestorage.app",
  messagingSenderId: "536206341027",
  appId: "1:536206341027:web:e650769eae1e047623e016"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta o Firestore para usar nos seus componentes
export const db = getFirestore(app);