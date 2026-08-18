import { FirebaseApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyDJFdIvH1v37-UIP-M1J70S9sPuTT6uMPg",
    authDomain: "pakistan-event-manager.firebaseapp.com",
    databaseURL:
        "https://pakistan-event-manager-default-rtdb.firebaseio.com",
    projectId: "pakistan-event-manager",
    storageBucket: "pakistan-event-manager.firebasestorage.app",
    messagingSenderId: "958747443984",
    appId: "1:958747443984:web:c81595336fe5ba5b821b95",
};

const app: FirebaseApp =
    getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const database = getDatabase(app);
export const storage = getStorage(app);

export default app;