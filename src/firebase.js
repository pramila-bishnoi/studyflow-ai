import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";


const firebaseConfig = {
  apiKey: "AIzaSyAnfWNNUdKUoMGzxUCj2QCKi2HvTlXrasQ",
  authDomain: "studyflow-ai-bab96.firebaseapp.com",
  projectId: "studyflow-ai-bab96",
  storageBucket: "studyflow-ai-bab96.firebasestorage.app",
  messagingSenderId: "77878608508",
  appId: "1:77878608508:web:1df34ec1830ceb04183ff9",
  measurementId: "G-LB97DZYRM4"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();