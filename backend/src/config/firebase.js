import dotenv from 'dotenv';
dotenv.config();

import { initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

console.log('Firebase Project ID:', process.env.FIREBASE_PROJECT_ID);
console.log('Using ADC:', !!process.env.GOOGLE_APPLICATION_CREDENTIALS);

const useADC = !!process.env.GOOGLE_APPLICATION_CREDENTIALS;

let app;

try {
  if (useADC) {
    console.log('Initializing Firebase with Application Default Credentials');
    app = initializeApp({
      credential: applicationDefault(),
      project_id: 'decentralized-storage-aeb6d'
    });
  } else {
    console.log('Initializing Firebase with Service Account');
    const serviceAccount = {
      type: 'service_account',
      project_id: process.env.FIREBASE_PROJECT_ID || 'decentralized-storage-aeb6d',
      private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
      private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
      client_id: process.env.FIREBASE_CLIENT_ID,
      auth_uri: 'https://accounts.google.com/o/oauth2/auth',
      token_uri: 'https://oauth2.googleapis.com/token',
      auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
      client_x509_cert_url: process.env.FIREBASE_CERT_URL
    };
    console.log('Service Account Email:', serviceAccount.client_email);
    app = initializeApp({
      credential: cert(serviceAccount)
    });
  }
  console.log('Firebase initialized successfully');
} catch (error) {
  console.error('Error initializing Firebase:', error);
  throw error;
}

export const db = getFirestore(app);
export const auth = getAuth(app);

// Test Firestore connection
export const testFirestoreConnection = async () => {
  try {
    console.log('Testing Firestore connection...');
    const testRef = db.collection('_test').doc('connection');
    await testRef.set({ timestamp: new Date() });
    const doc = await testRef.get();
    console.log('Firestore connection test successful:', doc.exists);
    await testRef.delete();
  } catch (error) {
    console.error('Firestore connection test failed:', error);
    throw error;
  }
};