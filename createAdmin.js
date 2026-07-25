import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { readFileSync } from 'fs';

const config = JSON.parse(readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(config);
const auth = getAuth(app);

createUserWithEmailAndPassword(auth, 'admin@futurenest.com', 'admin123456')
  .then((userCredential) => {
    console.log('Admin created:', userCredential.user.uid);
    process.exit(0);
  })
  .catch((error) => {
    console.log('Error or already exists:', error.message);
    process.exit(0);
  });
