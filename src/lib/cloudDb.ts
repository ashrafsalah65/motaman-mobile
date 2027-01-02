import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  Firestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  increment,
  Unsubscribe
} from 'firebase/firestore';
import { AppDatabase } from '../types';
import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebaseConfig';

const ARRAY_COLLECTIONS = [
  'users',
  'merchants',
  'customerDeals',
  'inventory',
  'transactions',
  'messages',
  'tasks',
  'branches',
  'transportPlans',
  'inquiries',
  'promotions',
  'alerts',
  'customTradeTypes'
] as const;

type SyncedCollectionKey = (typeof ARRAY_COLLECTIONS)[number];

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;

function getFirestoreDb(): Firestore | null {
  if (!isFirebaseConfigured()) return null;
  if (dbInstance) return dbInstance;
  try {
    appInstance = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    dbInstance = getFirestore(appInstance);
    return dbInstance;
  } catch (err) {
    console.error('Firebase init failed:', err);
    return null;
  }
}

function stripUndefined<T extends Record<string, any>>(obj: T): Record<string, any> {
  const out: Record<string, any> = {};
  Object.keys(obj).forEach((k) => {
    const val = obj[k];
    if (val !== undefined) {
      out[k] = val;
    }
  });
  return out;
}

/**
 * Starts real-time Firestore listeners for all Mo'taman collections and shared meta stats.
 * Returns an unsubscribe function to clean up on unmount.
 */
export function subscribeToCloudDatabase(
  onPatch: (patch: Partial<AppDatabase>) => void,
  onStatus: (status: 'connected' | 'offline' | 'unconfigured') => void
): () => void {
  const firestore = getFirestoreDb();
  if (!firestore) {
    onStatus('unconfigured');
    return () => {};
  }

  const unsubs: Unsubscribe[] = [];
  let connectedOnce = false;

  const markConnected = () => {
    if (!connectedOnce) {
      connectedOnce = true;
      onStatus('connected');
    }
  };

  // Subscribe to each document collection
  ARRAY_COLLECTIONS.forEach((key) => {
    const colRef = collection(firestore, `motaman_${key}`);
    const unsub = onSnapshot(
      colRef,
      (snap) => {
        markConnected();
        const items = snap.docs.map((d) => ({ ...d.data(), id: d.id })) as any[];
        onPatch({ [key]: items } as Partial<AppDatabase>);
      },
      (err) => {
        console.error(`Firestore error on ${key}:`, err);
        onStatus('offline');
      }
    );
    unsubs.push(unsub);
  });

  // Subscribe to shared global stats & settings
  const metaRef = doc(firestore, 'motaman_meta', 'settings');
  const unsubMeta = onSnapshot(
    metaRef,
    (snap) => {
      markConnected();
      if (snap.exists()) {
        const data = snap.data() as Partial<AppDatabase>;
        onPatch({
          officialDownloads: typeof data.officialDownloads === 'number' ? data.officialDownloads : 0,
          avgBankInterestRate:
            typeof data.avgBankInterestRate === 'number' ? data.avgBankInterestRate : 25,
          ownerBankAccounts: Array.isArray(data.ownerBankAccounts)
            ? data.ownerBankAccounts
            : ['01273511115', '01117372333'],
          ...(Array.isArray(data.feeBrackets) ? { feeBrackets: data.feeBrackets } : {}),
          ...(Array.isArray(data.benchmarks) ? { benchmarks: data.benchmarks } : {}),
          ...(Array.isArray(data.fxRates) ? { fxRates: data.fxRates } : {}),
          ...(data.fxLastUpdatedAt ? { fxLastUpdatedAt: data.fxLastUpdatedAt } : {}),
          ...(data.lastWelcomeBroadcastAt
            ? { lastWelcomeBroadcastAt: data.lastWelcomeBroadcastAt }
            : {}),
          ...(typeof data.rotatingNoticeIndex === 'number'
            ? { rotatingNoticeIndex: data.rotatingNoticeIndex }
            : {})
        });
      }
    },
    () => onStatus('offline')
  );
  unsubs.push(unsubMeta);

  // Count this device ONCE as a real app install/open download in Firestore
  const DEVICE_FLAG = 'motaman_device_counted_v1';
  if (!localStorage.getItem(DEVICE_FLAG)) {
    setDoc(metaRef, { officialDownloads: increment(1) }, { merge: true })
      .then(() => localStorage.setItem(DEVICE_FLAG, new Date().toISOString()))
      .catch(() => {});
  }

  return () => {
    unsubs.forEach((u) => u());
  };
}

/**
 * Computes minimal diff between prev and next AppDatabase and syncs only changed
 * or deleted documents to Firestore.
 */
export function syncDatabaseDiff(prev: AppDatabase, next: AppDatabase): void {
  const firestore = getFirestoreDb();
  if (!firestore) return;

  ARRAY_COLLECTIONS.forEach((key: SyncedCollectionKey) => {
    if (prev[key] === next[key]) return;
    const prevArr = (prev[key] as Array<{ id: string } & Record<string, any>>) || [];
    const nextArr = (next[key] as Array<{ id: string } & Record<string, any>>) || [];

    const prevMap = new Map(prevArr.map((item) => [item.id, item]));
    const nextMap = new Map(nextArr.map((item) => [item.id, item]));

    // Upsert added or modified documents
    nextArr.forEach((item) => {
      if (!item?.id) return;
      const old = prevMap.get(item.id);
      if (!old || JSON.stringify(old) !== JSON.stringify(item)) {
        const ref = doc(firestore, `motaman_${key}`, String(item.id));
        setDoc(ref, stripUndefined(item), { merge: true }).catch((e) =>
          console.error(`Cloud upsert failed (${key}/${item.id}):`, e)
        );
      }
    });

    // Delete removed documents
    prevArr.forEach((old) => {
      if (!old?.id) return;
      if (!nextMap.has(old.id)) {
        const ref = doc(firestore, `motaman_${key}`, String(old.id));
        deleteDoc(ref).catch((e) =>
          console.error(`Cloud delete failed (${key}/${old.id}):`, e)
        );
      }
    });
  });

  // Sync shared settings/meta if changed
  const metaChanged =
    prev.officialDownloads !== next.officialDownloads ||
    prev.avgBankInterestRate !== next.avgBankInterestRate ||
    prev.ownerBankAccounts !== next.ownerBankAccounts ||
    prev.feeBrackets !== next.feeBrackets ||
    prev.benchmarks !== next.benchmarks ||
    prev.fxRates !== next.fxRates ||
    prev.fxLastUpdatedAt !== next.fxLastUpdatedAt ||
    prev.lastWelcomeBroadcastAt !== next.lastWelcomeBroadcastAt ||
    prev.rotatingNoticeIndex !== next.rotatingNoticeIndex;

  if (metaChanged) {
    const metaRef = doc(firestore, 'motaman_meta', 'settings');
    setDoc(
      metaRef,
      stripUndefined({
        officialDownloads: next.officialDownloads,
        avgBankInterestRate: next.avgBankInterestRate,
        ownerBankAccounts: next.ownerBankAccounts,
        feeBrackets: next.feeBrackets,
        benchmarks: next.benchmarks,
        fxRates: next.fxRates,
        fxLastUpdatedAt: next.fxLastUpdatedAt,
        lastWelcomeBroadcastAt: next.lastWelcomeBroadcastAt,
        rotatingNoticeIndex: next.rotatingNoticeIndex
      }),
      { merge: true }
    ).catch((e) => console.error('Cloud meta sync failed:', e));
  }
}

/**
 * Explicitly saves a newly registered user directly to Firestore so even before
 * login they appear immediately on the Owner's phone.
 */
export async function saveUserToCloud(user: Record<string, any>): Promise<void> {
  const firestore = getFirestoreDb();
  if (!firestore || !user?.id) return;
  try {
    await setDoc(doc(firestore, 'motaman_users', String(user.id)), stripUndefined(user), {
      merge: true
    });
  } catch (e) {
    console.error('saveUserToCloud failed:', e);
  }
}
