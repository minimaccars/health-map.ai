import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyAcOKqQwJ8KYFdezE9Bzcc7tNiBpj-nO0c',
  authDomain: 'healthmapai-189df.firebaseapp.com',
  projectId: 'healthmapai-189df',
  storageBucket: 'healthmapai-189df.firebasestorage.app',
  messagingSenderId: '514663976394',
  appId: '1:514663976394:web:b6a522cfc80cdc2d0a9333',
  measurementId: 'G-9F4VKNH9BN',
};

async function startAnalytics() {
  if (await isSupported()) getAnalytics(initializeApp(firebaseConfig));
}

startAnalytics().catch(error => console.warn('Firebase Analytics unavailable', error));
