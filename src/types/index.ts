export type EntryType = 'video' | 'audio' | 'written' | 'transcript';
export type EntryStatus = 'draft' | 'complete' | 'archived';

export interface TopicIndexItem {
  id: string;
  entryId: string;
  timestamp: number; // in seconds
  heading: string;
  description?: string;
  sortOrder: number;
}

export interface Entry {
  id: string;
  title: string;
  entryType: EntryType;
  dateCreated: string; // ISO string
  entryDate: string; // ISO string
  status: EntryStatus;
  recipientIds: string[];
  category?: string;
  tags: string[];
  summary?: string;
  writtenContent?: string;
  transcript?: string;
  mediaBlobId?: string; // Reference to media stored in IndexedDB separately or as blob
  thumbnailPath?: string;
  duration?: number;
  topicIndex: TopicIndexItem[];
  visibilityStatus?: string; // For future V2
  legacyAccessAllowed?: boolean; // For future V2
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime?: string;
  endTime?: string;
  description?: string;
  linkedEntryId?: string;
  category?: string;
  recipientIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  prompts: string[];
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Recipient {
  id: string;
  name: string;
  relationship?: string;
  email?: string;
  dateOfBirth?: string; // YYYY-MM-DD
  notes?: string;
  accessIntention?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatorSettings {
  creatorName: string;
  archiveName: string;
  defaultRecipientId?: string;
  defaultTemplateId?: string;
  defaultSaveLocation?: string;
  theme: 'light' | 'dark';
  futureAccessMode?: string; // V2
  trustedContactEmail?: string; // V2
  lawyerContactEmail?: string; // V2
  storageStatus?: string; // V2
  creatorStatus?: string; // V2
}
