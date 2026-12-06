import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getDatabase } from 'firebase/database';

export const firebaseConfig = {
  apiKey: 'AIzaSyCC5-CsnGY5sMXzpNnnTPvDwdFu8aHX8cQ',
  authDomain: 'ziko-5fa27.firebaseapp.com',
  databaseURL: 'https://ziko-5fa27-default-rtdb.firebaseio.com',
  projectId: 'ziko-5fa27',
  storageBucket: 'ziko-5fa27.firebasestorage.app',
  messagingSenderId: '177756561652',
  appId: '1:177756561652:web:547eff48265a1ec4393ea1',
  measurementId: 'G-XMFNR6TK9L',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const rtdb = getDatabase(firebaseApp);

if (typeof window !== 'undefined') {
  isSupported()
    .then((ok) => {
      if (ok) getAnalytics(firebaseApp);
    })
    .catch(() => {});
}
