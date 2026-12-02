
import {
  useState,
  useEffect,
  useRef,
} from 'react';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

export function usePersistentState<T>(
  key: string,
  initialValue: T
) {

  const initialRef = useRef(initialValue);

  const [value, setValue] =
    useState<T>(initialValue);

  const [loadedKey, setLoadedKey] =
    useState<string | null>(null);

  const [storageError, setStorageError] =
    useState(false);

  const saveQueue = useRef<Promise<void>>(
    Promise.resolve()
  );

  useEffect(() => {

    let active = true;

    setLoadedKey(null);

    setStorageError(false);

    setValue(initialRef.current);

    const loadData = async () => {

      try {

        await saveQueue.current;

        const savedData =
          await AsyncStorage.getItem(key);

        if (!active) return;

        if (savedData !== null) {

          setValue(
            JSON.parse(savedData) as T
          );

        }

      } catch {

        if (active) {
          setStorageError(true);
        }

        console.warn(
          'Unable to load storage:',
          key
        );

      } finally {

        if (active) {
          setLoadedKey(key);
        }

      }

    };

    void loadData();

    return () => {
      active = false;
    };

  }, [key]);

  const ready = loadedKey === key;

  useEffect(() => {

    if (!ready || storageError) return;

    const serializedValue =
      JSON.stringify(value);

    saveQueue.current = saveQueue.current
      .then(() =>
        AsyncStorage.setItem(
          key,
          serializedValue
        )
      )
      .catch(() => {

        console.warn(
          'Unable to save storage:',
          key
        );

      });

  }, [key, value, ready, storageError]);

  return [
    ready ? value : initialRef.current,
    setValue,
    ready,
  ] as const;
}
