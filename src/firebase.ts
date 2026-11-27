import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCrP7LK-Di5YeAA0QBr7Av93TS6DAl1Nn4",
  authDomain: "shhlist.firebaseapp.com",
  databaseURL: "https://shhlist.firebaseio.com",
  projectId: "firebase-shhlist",
  storageBucket: "firebase-shhlist.appspot.com",
  messagingSenderId: "983786427254",
  appId: "1:983786427254:web:6bee1e46e0dbde05bbe057",
  measurementId: "G-PGLNWSKZ0Y"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

export { db, auth };