import { 
  DocumentReference, 
  DocumentSnapshot, 
  Query, 
  QuerySnapshot, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  deleteDoc,
  CollectionReference,
  DocumentData,
  SetOptions
} from 'firebase/firestore';

const MAX_RETRIES = 5;
const INITIAL_BACKOFF_MS = 1000;

const isRecoverableError = (error: any) => {
  if (!error || !error.code) return false;
  const code = error.code as string;
  return [
    'unavailable',
    'deadline-exceeded',
    'resource-exhausted',
    'internal',
    'unknown',
  ].includes(code);
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function withRetry<T>(operation: () => Promise<T>): Promise<T> {
  let attempt = 0;
  let backoffMs = INITIAL_BACKOFF_MS;

  while (true) {
    try {
      return await operation();
    } catch (error: any) {
      if (!isRecoverableError(error) || attempt >= MAX_RETRIES) {
        throw error;
      }
      
      console.warn(`Firestore operation failed (attempt ${attempt + 1}/${MAX_RETRIES}). Retrying in ${backoffMs}ms...`, error);
      await wait(backoffMs);
      
      attempt++;
      backoffMs *= 2;
    }
  }
}

export const safeGetDoc = <T = DocumentData>(ref: DocumentReference<T>): Promise<DocumentSnapshot<T>> => {
  return withRetry(() => getDoc(ref));
};

export const safeGetDocs = <T = DocumentData>(query: Query<T>): Promise<QuerySnapshot<T>> => {
  return withRetry(() => getDocs(query));
};

export const safeSetDoc = <T = DocumentData>(ref: DocumentReference<T>, data: Partial<T>, options?: SetOptions): Promise<void> => {
  if (options) {
    return withRetry(() => setDoc(ref, data as any, options));
  }
  return withRetry(() => setDoc(ref, data as any));
};

export const safeAddDoc = <T = DocumentData>(ref: CollectionReference<T>, data: T): Promise<DocumentReference<T>> => {
  return withRetry(() => addDoc(ref, data));
};

export const safeDeleteDoc = (ref: DocumentReference): Promise<void> => {
  return withRetry(() => deleteDoc(ref));
};
