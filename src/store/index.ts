import { create } from 'zustand';
import type { Entry, CalendarEvent, Template, Recipient, CreatorSettings } from '../types';
import { dbService } from '../services/db';

interface AppState {
  entries: Entry[];
  events: CalendarEvent[];
  templates: Template[];
  recipients: Recipient[];
  settings: CreatorSettings | null;
  isLoading: boolean;

  // Actions
  loadInitialData: () => Promise<void>;

  addEntry: (entry: Entry) => Promise<void>;
  updateEntry: (entry: Entry) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;

  addRecipient: (recipient: Recipient) => Promise<void>;
  updateRecipient: (recipient: Recipient) => Promise<void>;
  deleteRecipient: (id: string) => Promise<void>;

  addTemplate: (template: Template) => Promise<void>;
  updateTemplate: (template: Template) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;

  updateSettings: (settings: CreatorSettings) => Promise<void>;
}

export const useStore = create<AppState>((set) => ({
  entries: [],
  events: [],
  templates: [],
  recipients: [],
  settings: null,
  isLoading: true,

  loadInitialData: async () => {
    try {
      const [entries, events, templates, recipients, settings] = await Promise.all([
        dbService.getEntries(),
        dbService.getEvents(),
        dbService.getTemplates(),
        dbService.getRecipients(),
        dbService.getSettings(),
      ]);

      set({
        entries,
        events,
        templates,
        recipients,
        settings: settings || {
          creatorName: '',
          archiveName: 'My Legacy Archive',
          theme: 'light',
        },
        isLoading: false,
      });
    } catch (error) {
      console.error("Failed to load initial data", error);
      set({ isLoading: false });
    }
  },

  addEntry: async (entry) => {
    await dbService.saveEntry(entry);
    set((state) => ({ entries: [...state.entries, entry] }));
  },
  updateEntry: async (entry) => {
    await dbService.saveEntry(entry);
    set((state) => ({
      entries: state.entries.map((e) => (e.id === entry.id ? entry : e)),
    }));
  },
  deleteEntry: async (id) => {
    await dbService.deleteEntry(id);
    set((state) => ({
      entries: state.entries.filter((e) => e.id !== id),
    }));
  },

  addRecipient: async (recipient) => {
    await dbService.saveRecipient(recipient);
    set((state) => ({ recipients: [...state.recipients, recipient] }));
  },
  updateRecipient: async (recipient) => {
    await dbService.saveRecipient(recipient);
    set((state) => ({
      recipients: state.recipients.map((r) => (r.id === recipient.id ? recipient : r)),
    }));
  },
  deleteRecipient: async (id) => {
    await dbService.deleteRecipient(id);
    set((state) => ({
      recipients: state.recipients.filter((r) => r.id !== id),
    }));
  },

  addTemplate: async (template) => {
    await dbService.saveTemplate(template);
    set((state) => ({ templates: [...state.templates, template] }));
  },
  updateTemplate: async (template) => {
    await dbService.saveTemplate(template);
    set((state) => ({
      templates: state.templates.map((t) => (t.id === template.id ? template : t)),
    }));
  },
  deleteTemplate: async (id) => {
    await dbService.deleteTemplate(id);
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id),
    }));
  },

  updateSettings: async (settings) => {
    await dbService.saveSettings(settings);
    set({ settings });
  },
}));
