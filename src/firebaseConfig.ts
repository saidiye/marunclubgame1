import { Analytics, getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Firestore, getFirestore } from 'firebase/firestore';

/**
 * ============================================================================
 * FİREBASE AYARLARI — MARMARA ÜNİVERSİTESİ FİZİK EĞİTİM KULÜBÜ
 * ============================================================================
 * Proje: marunclubgame (Firebase Firestore + Analytics)
 * Canlı liderlik tablosu ve üye kayıtları Firestore "players" koleksiyonunda
 * tutulur. Bağlantı sorunu olursa oyun otomatik olarak güvenli "Yerel Mod"
 * (localStorage) yedeğiyle çalışmaya devam eder.
 * ============================================================================
 */
export interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const firebaseConfig: FirebaseClientConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyARfeWla8J8WCIVJfYiQ0Wo9wuGOfrgVRo',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'marunclubgame.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || 'marunclubgame',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || 'marunclubgame.firebasestorage.app',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '166792089054',
  appId: env.VITE_FIREBASE_APP_ID || '1:166792089054:web:032ac52909f65db476614f',
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID || 'G-L2KTHJJXWM',
};

const PLACEHOLDER_MARKERS = ['BURAYA_', 'YOUR_', 'PLACEHOLDER', 'EXAMPLE', 'XXXX'];

function isPlaceholderValue(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  if (trimmed.length < 4) return true;
  const upper = trimmed.toUpperCase();
  return PLACEHOLDER_MARKERS.some((marker) => upper.includes(marker));
}

/**
 * Firebase config değerlerinin gerçekten doldurulup doldurulmadığını kontrol eder.
 */
export function isFirebaseConfigured(config: FirebaseClientConfig = firebaseConfig): boolean {
  return (
    !isPlaceholderValue(config.apiKey) &&
    !isPlaceholderValue(config.projectId) &&
    !isPlaceholderValue(config.appId)
  );
}

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;
let cachedAnalytics: Analytics | null = null;
let initAttempted = false;

/**
 * Firebase yapılandırıldıysa Firestore örneğini döndürür;
 * yapılandırılmadıysa veya başlatma başarısız olursa çökmeden null döner.
 */
export function getFirestoreDb(): Firestore | null {
  if (!isFirebaseConfigured(firebaseConfig)) {
    return null;
  }
  if (initAttempted) {
    return cachedDb;
  }
  initAttempted = true;
  try {
    cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    cachedDb = getFirestore(cachedApp);

    // Initialize Firebase Analytics safely only in supported browser environments
    if (typeof window !== 'undefined' && firebaseConfig.measurementId && !cachedAnalytics) {
      void isAnalyticsSupported()
        .then((supported) => {
          if (supported && cachedApp && !cachedAnalytics) {
            cachedAnalytics = getAnalytics(cachedApp);
          }
        })
        .catch(() => {
          // Analytics blocked or unavailable in browser; ignore silently
        });
    }

    return cachedDb;
  } catch (err) {
    console.warn('Firebase başlatılamadı, Yerel Mod kullanılıyor:', err);
    cachedApp = null;
    cachedDb = null;
    return null;
  }
}

export function isCloudModeEnabled(): boolean {
  return getFirestoreDb() !== null;
}
