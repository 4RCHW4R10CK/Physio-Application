import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import {
  FileText, Video, Mic, FileAudio, Search,
  Calendar as CalendarIcon, Filter, Plus
} from 'lucide-react';
import { format } from 'date-fns';
import type { EntryType } from '../types';

export function Dashboard() {
  const navigate = useNavigate();
  const entries = useStore((state) => state.entries);
  const recipients = useStore((state) => state.recipients);
  const settings = useStore((state) => state.settings);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<EntryType | 'all'>('all');
  const [filterRecipient, setFilterRecipient] = useState<string>('all');

  const filteredEntries = entries
    .filter(entry => {
      // Search text
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const inTitle = entry.title.toLowerCase().includes(query);
        const inTags = entry.tags?.some(t => t.toLowerCase().includes(query));
        if (!inTitle && !inTags) return false;
      }

      // Filter Type
      if (filterType !== 'all' && entry.entryType !== filterType) return false;

      // Filter Recipient
      if (filterRecipient !== 'all' && !(entry.recipientIds || []).includes(filterRecipient)) return false;

      return true;
    })
    .sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());

  const getIconForType = (type: EntryType) => {
    switch (type) {
      case 'written': return <FileText size={20} className="text-blue-500" />;
      case 'video': return <Video size={20} className="text-purple-500" />;
      case 'audio': return <Mic size={20} className="text-orange-500" />;
      case 'transcript': return <FileAudio size={20} className="text-emerald-500" />;
    }
  };

  const getRecipientNames = (ids: string[]) => {
    if (!ids || ids.length === 0) return 'General Archive';
    const names = ids.map(id => recipients.find(r => r.id === id)?.name).filter(Boolean);
    if (names.length === 0) return 'General Archive';
    return names.join(', ');
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">
            {settings?.archiveName || 'Legacy Archive'}
          </h1>
          <p className="text-slate-500 mt-1">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'} stored securely.
          </p>
        </div>

        <button
          onClick={() => navigate('/create')}
          className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium shadow-sm"
        >
          <Plus size={20} />
          Create New Entry
        </button>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-8 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search entries or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>

        <div className="flex gap-4">
          <div className="relative flex items-center min-w-[140px]">
            <Filter className="absolute left-3 text-slate-400" size={16} />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none"
            >
              <option value="all">All Types</option>
              <option value="written">Written</option>
              <option value="video">Video</option>
              <option value="audio">Audio</option>
              <option value="transcript">Transcript</option>
            </select>
          </div>

          <div className="relative flex items-center min-w-[160px]">
            <Filter className="absolute left-3 text-slate-400" size={16} />
            <select
              value={filterRecipient}
              onChange={(e) => setFilterRecipient(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none"
            >
              <option value="all">All Recipients</option>
              {recipients.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredEntries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search size={32} />
          </div>
          <h3 className="text-xl font-medium text-slate-900 mb-2">No entries found</h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-6">
            {searchQuery || filterType !== 'all' || filterRecipient !== 'all'
              ? "Try adjusting your filters or search terms."
              : "Your archive is currently empty. Start by creating your first entry."}
          </p>
          {(searchQuery || filterType !== 'all' || filterRecipient !== 'all') ? (
            <button
              onClick={() => { setSearchQuery(''); setFilterType('all'); setFilterRecipient('all'); }}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Clear filters
            </button>
          ) : (
            <button
              onClick={() => navigate('/create')}
              className="bg-primary-50 text-primary-700 px-6 py-2.5 rounded-lg hover:bg-primary-100 transition-colors font-medium"
            >
              Create your first entry
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              onClick={() => navigate(`/editor?id=${entry.id}`)}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-primary-300 transition-all cursor-pointer flex flex-col h-[220px]"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                  {getIconForType(entry.entryType)}
                </div>
                {entry.status === 'draft' && (
                  <span className="text-xs font-medium px-2 py-1 bg-amber-50 text-amber-700 rounded-md">
                    Draft
                  </span>
                )}
              </div>

              <h3 className="text-lg font-medium text-slate-900 mb-1 line-clamp-1">
                {entry.title}
              </h3>

              <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                <div className="flex items-center gap-1">
                  <CalendarIcon size={12} />
                  {format(new Date(entry.entryDate), 'MMM d, yyyy')}
                </div>
                <span>•</span>
                <div className="truncate">
                  For: {getRecipientNames(entry.recipientIds || [])}
                </div>
              </div>

              <p className="text-sm text-slate-600 line-clamp-2 flex-1">
                {entry.entryType === 'written'
                  ? entry.writtenContent
                  : entry.entryType === 'transcript' ? entry.transcript : "Media entry..."}
              </p>

              {(entry.tags && entry.tags.length > 0) && (
                <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100 overflow-x-auto no-scrollbar">
                  {entry.tags.map(tag => (
                    <span key={tag} className="text-[10px] uppercase tracking-wider font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded whitespace-nowrap">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
