'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { 
  initializeFirestore, 
  getFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  Firestore
} from 'firebase/firestore';

// Instancias compartidas para prevenir inicializaciones múltiples (Patrón Singleton)
let sharedApp: FirebaseApp | undefined;
let sharedAuth: Auth | undefined;
let sharedDb: Firestore | undefined;

/**
 * Inicializa los servicios de Firebase de forma segura.
 * Implementa una lógica de caché para evitar el error "initializeFirestore() has already been called".
 */
export function initializeFirebase() {
  // 1. Inicializar App
  if (!sharedApp) {
    if (getApps().length > 0) {
      sharedApp = getApp();
    } else {
      sharedApp = initializeApp(firebaseConfig);
    }
  }

  // 2. Inicializar Auth
  if (!sharedAuth) {
    sharedAuth = getAuth(sharedApp);
  }

  // 3. Inicializar Firestore con persistencia local si estamos en el navegador
  if (!sharedDb) {
    if (typeof window !== 'undefined') {
      try {
        // Intentar inicialización con caché persistente (Modo Offline Atómico)
        sharedDb = initializeFirestore(sharedApp, {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager()
          })
        });
      } catch (e: any) {
        // Si ya fue inicializado por otro proceso o con diferentes opciones, recuperamos la instancia existente
        console.warn("Firestore ya inicializado o conflicto de opciones, recuperando instancia activa...");
        sharedDb = getFirestore(sharedApp);
      }
    } else {
      // En el servidor (SSR) usamos la inicialización estándar
      sharedDb = getFirestore(sharedApp);
    }
  }

  return {
    firebaseApp: sharedApp,
    auth: sharedAuth,
    firestore: sharedDb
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
