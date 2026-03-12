// IndexedDB abstraction layer for all data storage
// This layer is designed to be easily switched to API calls when paid features are enabled

interface DBConfig {
  dbName: string;
  version: number;
  stores: Record<string, string>; // storeName: keyPath
}

const DB_CONFIG: DBConfig = {
  dbName: 'fittracker',
  version: 1,
  stores: {
    workoutMovements: 'id',
    workoutSessions: 'id',
    workoutPlans: 'id',
    meals: 'id',
    mealEntries: 'id',
    mealPlans: 'id',
    photoEntries: 'id',
    appPreferences: 'key',
    syncQueue: 'id', // Queue for future API sync
  },
};

let db: IDBDatabase | null = null;

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db);
      return;
    }

    const request = indexedDB.open(DB_CONFIG.dbName, DB_CONFIG.version);

    request.onerror = () => {
      reject(new Error(`Failed to open IndexedDB: ${request.error?.message}`));
    };

    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;

      Object.entries(DB_CONFIG.stores).forEach(([storeName, keyPath]) => {
        if (!database.objectStoreNames.contains(storeName)) {
          const store = database.createObjectStore(storeName, { keyPath });

          // Create indices for common queries
          if (storeName === 'workoutSessions') {
            store.createIndex('date', 'date', { unique: false });
            store.createIndex('movementId', 'movementId', { unique: false });
          }

          if (storeName === 'mealEntries') {
            store.createIndex('date', 'date', { unique: false });
            store.createIndex('mealId', 'mealId', { unique: false });
          }

          if (storeName === 'photoEntries') {
            store.createIndex('date', 'date', { unique: false });
          }

          if (storeName === 'workoutMovements') {
            store.createIndex('muscleGroup', 'muscleGroup', { unique: false });
            store.createIndex('isCustom', 'isCustom', { unique: false });
          }

          if (storeName === 'workoutPlans') {
            store.createIndex('isActive', 'isActive', { unique: false });
          }

          if (storeName === 'syncQueue') {
            store.createIndex('timestamp', 'timestamp', { unique: false });
            store.createIndex('action', 'action', { unique: false });
          }
        }
      });
    };
  });
};

// Generic CRUD operations
export const dbAdd = async <T extends Record<string, any>>(
  storeName: string,
  data: T
): Promise<string | number> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.add(data);

    request.onsuccess = () => resolve(request.result as string);
    request.onerror = () => reject(new Error(`Failed to add to ${storeName}`));
  });
};

export const dbPut = async <T extends Record<string, any>>(
  storeName: string,
  data: T
): Promise<string | number> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(data);

    request.onsuccess = () => resolve(request.result as string);
    request.onerror = () => reject(new Error(`Failed to put to ${storeName}`));
  });
};

export const dbGet = async <T>(
  storeName: string,
  key: string | number
): Promise<T | undefined> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(key);

    request.onsuccess = () => resolve(request.result as T | undefined);
    request.onerror = () => reject(new Error(`Failed to get from ${storeName}`));
  });
};

export const dbGetAll = async <T>(storeName: string): Promise<T[]> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result as T[]);
    request.onerror = () => reject(new Error(`Failed to get all from ${storeName}`));
  });
};

export const dbGetByIndex = async <T>(
  storeName: string,
  indexName: string,
  value: any
): Promise<T[]> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const index = store.index(indexName);
    const request = index.getAll(value);

    request.onsuccess = () => resolve(request.result as T[]);
    request.onerror = () => reject(new Error(`Failed to query index ${indexName}`));
  });
};

export const dbDelete = async (storeName: string, key: string | number): Promise<void> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(key);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error(`Failed to delete from ${storeName}`));
  });
};

export const dbUpdate = async <T extends Record<string, any>>(
  storeName: string,
  key: string | number,
  updates: Partial<T>
): Promise<void> => {
  const existing = await dbGet<T>(storeName, key);
  if (!existing) {
    throw new Error(`Record not found in ${storeName}`);
  }
  const updated = { ...existing, ...updates };
  await dbPut(storeName, updated);
};

export const dbClear = async (storeName: string): Promise<void> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error(`Failed to clear ${storeName}`));
  });
};

export const dbGetByRange = async <T>(
  storeName: string,
  indexName: string,
  lower: any,
  upper: any,
  inclusive: boolean = true
): Promise<T[]> => {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const index = store.index(indexName);
    
    const range = IDBKeyRange.bound(lower, upper, !inclusive, !inclusive);
    const request = index.getAll(range);

    request.onsuccess = () => resolve(request.result as T[]);
    request.onerror = () => reject(new Error(`Failed to query range`));
  });
};

// Sync queue operations for future API integration
export const addToSyncQueue = async (
  action: string,
  storeName: string,
  data: Record<string, any>
): Promise<void> => {
  await dbAdd('syncQueue', {
    id: `${Date.now()}-${Math.random()}`,
    action,
    storeName,
    data,
    timestamp: Date.now(),
    synced: false,
  });
};

export const getSyncQueue = async (): Promise<any[]> => {
  const items = await dbGetAll<any>('syncQueue');
  return items.filter(item => !item.synced);
};

export const markSyncedInQueue = async (id: string): Promise<void> => {
  await dbUpdate('syncQueue', id, { synced: true });
};

export const cleanupSyncQueue = async (): Promise<void> => {
  const items = await dbGetAll<any>('syncQueue');
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  
  for (const item of items) {
    if (item.synced && item.timestamp < sevenDaysAgo) {
      await dbDelete('syncQueue', item.id);
    }
  }
};
