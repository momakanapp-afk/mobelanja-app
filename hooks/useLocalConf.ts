import * as SQLite from 'expo-sqlite';
import { useCallback } from 'react';

type ouVar = {
    varval: string;
  }

const DB_NAME = 'app_local.db';

// Singleton di level modul agar bertahan lintas re-render & Fast Refresh
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let tableReadyPromise: Promise<void> | null = null;

async function getDB(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync(DB_NAME);
  }
  return dbPromise;
}

async function ensureTableExists(): Promise<void> {
  if (!tableReadyPromise) {
    tableReadyPromise = (async () => {
      const db = await getDB();
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS varinfo (
          varname TEXT PRIMARY KEY NOT NULL,
          varval TEXT
        ) 
      `);
    })()
    .catch((err) => {
      // Reset agar pemanggilan berikutnya bisa mencoba ulang jika gagal
      tableReadyPromise = null;
      throw err;
    });
  }
  await tableReadyPromise;
}

export function useLocalConf() 
{
  const setVari = useCallback(async(nama:string,nilai:string):Promise<number> => {
    await ensureTableExists();
    const db = await getDB();
    await db.runAsync(
      `DELETE FROM varinfo WHERE varname = ?`,
        [nama]
    );
    const result = await db.runAsync(
      `INSERT INTO varinfo (varname, varval) VALUES (?, ?)`,
        [nama, nilai]
    );
    return result.lastInsertRowId;
  }, []);

  const getVari = useCallback(async (nama:string): Promise<string | null> => {
    await ensureTableExists();
    const db = await getDB();
    const row = await db.getFirstAsync<ouVar>(
      'SELECT varval FROM varinfo WHERE varname = ? LIMIT 1',
      [nama]
    );
    return row?.varval ?? "";
  }, []);

  const recreateTable = useCallback(async (): Promise<void> => {
    const db = await getDB();
    await db.execAsync('DROP TABLE IF EXISTS varinfo;');
    tableReadyPromise = null;
    await ensureTableExists();
  }, []);

  return {
    setVari,
    getVari,
    recreateTable,
  };
}