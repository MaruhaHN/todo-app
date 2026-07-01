import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC9uky6Z01xYGCfYr9mlefoz6kHhnBX7Es",
  authDomain: "todo-app-6e1de.firebaseapp.com",
  projectId: "todo-app-6e1de",
  storageBucket: "todo-app-6e1de.firebasestorage.app",
  messagingSenderId: "242715840122",
  appId: "1:242715840122:web:f3cb392e92dbcd3f71b5c3"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
