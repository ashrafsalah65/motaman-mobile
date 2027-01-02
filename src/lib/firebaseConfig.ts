/**
 * Firebase configuration for Mo'taman (مؤتمن).
 * Connected to the live Firebase project: motaman-app
 */
export interface MotamanFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export const FIREBASE_CONFIG: MotamanFirebaseConfig = {
  apiKey: 'AIzaSyAEz8Gb8ac285-9zy3nsHbM6zFZLCAtyKw',
  authDomain: 'motaman-app.firebaseapp.com',
  projectId: 'motaman-app',
  storageBucket: 'motaman-app.firebasestorage.app',
  messagingSenderId: '486799700875',
  appId: '1:486799700875:web:1c49f1f3854f82c917b58e'
};

export function isFirebaseConfigured(cfg: MotamanFirebaseConfig = FIREBASE_CONFIG): boolean {
  return Boolean(cfg.apiKey && cfg.projectId && cfg.appId);
}
