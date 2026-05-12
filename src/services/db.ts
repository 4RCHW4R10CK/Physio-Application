import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { Entry, CalendarEvent, Template, Recipient, CreatorSettings } from '../types';

interface LegacyDiaryDB extends DBSchema {
  entries: {
    key: string;
    value: Entry;
    indexes: { 'by-date': string; 'by-type': string };
  };
  events: {
    key: string;
    value: CalendarEvent;
    indexes: { 'by-date': string };
  };
  templates: {
    key: string;
    value: Template;
  };
  recipients: {
    key: string;
    value: Recipient;
  };
  settings: {
    key: string;
    value: CreatorSettings;
  };
  media: {
    key: string;
    value: {
      id: string;
      blob: Blob;
      mimeType: string;
    };
  };
}

const DB_NAME = 'legacy-diary-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<LegacyDiaryDB>>;

export const initDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<LegacyDiaryDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('entries')) {
          const entryStore = db.createObjectStore('entries', { keyPath: 'id' });
          entryStore.createIndex('by-date', 'entryDate');
          entryStore.createIndex('by-type', 'entryType');
        }
        if (!db.objectStoreNames.contains('events')) {
          const eventStore = db.createObjectStore('events', { keyPath: 'id' });
          eventStore.createIndex('by-date', 'date');
        }
        if (!db.objectStoreNames.contains('templates')) {
          db.createObjectStore('templates', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('recipients')) {
          db.createObjectStore('recipients', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings');
        }
        if (!db.objectStoreNames.contains('media')) {
          db.createObjectStore('media', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
};

// Generic CRUD helpers
export const dbService = {
  // Entries
  async getEntries(): Promise<Entry[]> {
    const db = await initDB();
    return db.getAll('entries');
  },
  async getEntry(id: string): Promise<Entry | undefined> {
    const db = await initDB();
    return db.get('entries', id);
  },
  async saveEntry(entry: Entry): Promise<void> {
    const db = await initDB();
    await db.put('entries', entry);
  },
  async deleteEntry(id: string): Promise<void> {
    const db = await initDB();
    await db.delete('entries', id);
  },

  // Events
  async getEvents(): Promise<CalendarEvent[]> {
    const db = await initDB();
    return db.getAll('events');
  },
  async saveEvent(event: CalendarEvent): Promise<void> {
    const db = await initDB();
    await db.put('events', event);
  },
  async deleteEvent(id: string): Promise<void> {
    const db = await initDB();
    await db.delete('events', id);
  },

  // Templates
  async getTemplates(): Promise<Template[]> {
    const db = await initDB();
    return db.getAll('templates');
  },
  async saveTemplate(template: Template): Promise<void> {
    const db = await initDB();
    await db.put('templates', template);
  },
  async deleteTemplate(id: string): Promise<void> {
    const db = await initDB();
    await db.delete('templates', id);
  },

  // Recipients
  async getRecipients(): Promise<Recipient[]> {
    const db = await initDB();
    return db.getAll('recipients');
  },
  async saveRecipient(recipient: Recipient): Promise<void> {
    const db = await initDB();
    await db.put('recipients', recipient);
  },
  async deleteRecipient(id: string): Promise<void> {
    const db = await initDB();
    await db.delete('recipients', id);
  },

  // Settings
  async getSettings(): Promise<CreatorSettings | undefined> {
    const db = await initDB();
    return db.get('settings', 'main');
  },
  async saveSettings(settings: CreatorSettings): Promise<void> {
    const db = await initDB();
    await db.put('settings', settings, 'main');
  },

  // Media
  async saveMedia(id: string, blob: Blob, mimeType: string): Promise<void> {
    const db = await initDB();
    await db.put('media', { id, blob, mimeType });
  },
  async getMedia(id: string): Promise<{ blob: Blob; mimeType: string } | undefined> {
    const db = await initDB();
    return db.get('media', id);
  },
  async deleteMedia(id: string): Promise<void> {
    const db = await initDB();
    await db.delete('media', id);
  }
};
