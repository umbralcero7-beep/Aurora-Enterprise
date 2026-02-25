'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { isMemoized } from '../provider';

export type WithId<T> = T & { id: string };

export interface UseCollectionResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: FirestoreError | Error | null;
}

export function useCollection<T = any>(
    memoizedTargetRefOrQuery: (CollectionReference<DocumentData> | Query<DocumentData>) | null | undefined,
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useEffect(() => {
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: ResultItemType[] = [];
        for (const doc of snapshot.docs) {
          results.push({ ...(doc.data() as T), id: doc.id });
        }
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      (err: FirestoreError) => {
        // Robust path extraction to avoid crash on permission errors
        let safePath = 'collection';
        try {
          if (memoizedTargetRefOrQuery && 'path' in memoizedTargetRefOrQuery) {
            safePath = (memoizedTargetRefOrQuery as any).path;
          } else if (memoizedTargetRefOrQuery && (memoizedTargetRefOrQuery as any)._query?.path?.canonicalString) {
            safePath = (memoizedTargetRefOrQuery as any)._query.path.canonicalString();
          }
        } catch (e) {
          // maintain fallback if extraction fails
        }

        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path: safePath,
        });

        setError(contextualError);
        setData(null);
        setIsLoading(false);
        // Only emit if it's a real permission issue to help debugging
        if (err.code === 'permission-denied') {
          errorEmitter.emit('permission-error', contextualError);
        }
      }
    );

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]);

  if (memoizedTargetRefOrQuery && !isMemoized(memoizedTargetRefOrQuery)) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('Firestore reference or query was not properly memoized using useMemoFirebase');
    }
  }

  return { data, isLoading, error };
}