// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAxic2dfMLZKAJSyUFEtSgnbLZfcnrgQ7w",
    authDomain: "rentapp-fcbb4.firebaseapp.com",
    projectId: "rentapp-fcbb4",
    storageBucket: "rentapp-fcbb4.appspot.com",
    messagingSenderId: "423829081279",
    appId: "1:423829081279:web:75b4288136b7eb4700ca0a"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
export { auth, db ,storage}