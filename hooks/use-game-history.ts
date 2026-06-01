import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { RoundRecord } from '@/lib/mental-game';

const STORAGE_KEY = '@calculo-mental:round-history:v1';
const MAX_RECORDS = 80;

const parseRecords = (rawRecords: string | null) => {
  if (!rawRecords) {
    return [];
  }

  try {
    const parsedRecords = JSON.parse(rawRecords) as RoundRecord[];
    return Array.isArray(parsedRecords) ? parsedRecords : [];
  } catch {
    // Si el JSON local queda inválido, la app arranca sin historial en vez de romper.
    return [];
  }
};

export function useGameHistory() {
  const [records, setRecords] = useState<RoundRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const recordsRef = useRef<RoundRecord[]>([]);

  const persist = useCallback(async (nextRecords: RoundRecord[]) => {
    recordsRef.current = nextRecords;
    setRecords(nextRecords);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextRecords));
  }, []);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const rawRecords = await AsyncStorage.getItem(STORAGE_KEY);
      const safeRecords = parseRecords(rawRecords);

      recordsRef.current = safeRecords;
      setRecords(safeRecords);
    } catch {
      recordsRef.current = [];
      setRecords([]);
      setError('No se pudo leer el historial local.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const addRecord = useCallback(
    async (record: RoundRecord) => {
      try {
        const rawRecords = await AsyncStorage.getItem(STORAGE_KEY);
        const latestRecords = parseRecords(rawRecords);
        // Se vuelve a leer storage para no pisar una ronda guardada por otra pantalla.
        const baseRecords = latestRecords.length > 0 ? latestRecords : recordsRef.current;
        const nextRecords = [record, ...baseRecords].slice(0, MAX_RECORDS);

        await persist(nextRecords);
      } catch {
        setError('La ronda se completó, pero no se pudo guardar el historial.');
      }
    },
    [persist]
  );

  const clearHistory = useCallback(async () => {
    try {
      await persist([]);
      setError(null);
    } catch {
      setError('No se pudo borrar el historial local.');
    }
  }, [persist]);

  return {
    records,
    isLoading,
    error,
    addRecord,
    clearHistory,
    reload,
  };
}
