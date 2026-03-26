'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  Firestore
} from 'firebase/firestore'

// Singleton para mantener las instancias y evitar re-inicializaciones costosas o errores de aserción
let sdkInstance: { firebaseApp: FirebaseApp; auth: Auth; firestore: Firestore } | null = null;

export function initializeFirebase() {
  if (sdkInstance) return sdkInstance;

  let firebaseApp: FirebaseApp;
  
  if (!getApps().length) {
    try {
      // Intento de inicialización vía variables de entorno de App Hosting
      firebaseApp = initializeApp();
    } catch (e) {
      if (process.env.NODE_ENV === "production") {
        console.warn('Automatic initialization failed. Falling back to config.', e);
      }
      firebaseApp = initializeApp(firebaseConfig);
    }
  } else {
    firebaseApp = getApp();
  }

  sdkInstance = getSdks(firebaseApp);
  return sdkInstance;
}

export function getSdks(firebaseApp: FirebaseApp) {
  const isBrowser = typeof window !== 'undefined';
  let firestore: Firestore;

  if (isBrowser) {
    try {
      // En v11, initializeFirestore es el estándar para configurar persistencia
      firestore = initializeFirestore(firebaseApp, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch (e) {
      // Si ya está inicializado, obtenemos la instancia existente para evitar INTERNAL ASSERTION FAILED
      firestore = getFirestore(firebaseApp);
    }
  } else {
    // En el servidor (SSR) no hay IndexedDB, usamos inicialización simple
    firestore = getFirestore(firebaseApp);
  }

  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
