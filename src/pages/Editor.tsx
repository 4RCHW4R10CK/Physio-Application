import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store';
import type { Entry, EntryType, EntryStatus } from '../types';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { MediaUploader } from '../components/ui/MediaUploader';

export function Editor() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const entryId = searchParams.get('id');
  const initialType = (searchParams.get('type') || 'written') as EntryType;

  const entries = useStore((state) => state.entries);
  const addEntry = useStore((state) => state.addEntry);
  const updateEntry = useStore((state) => state.updateEntry);
  const recipients = useStore((state) => state.recipients);
  const templates = useStore((state) => state.templates);
  const defaultTemplateId = useStore((state) => state.settings?.defaultTemplateId);

  const [entryData, setEntryData] = useState<Partial<Entry>>({
    title: '',
    entryType: initialType,
    entryDate: new Date().toISOString().split('T')[0],
    recipientIds: [],
    tags: [],
    writtenContent: '',
    status: 'draft',
    topicIndex: [],
  });

  const [tagInput, setTagInput] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [showDiscardModal, setShowDiscardModal] = useState(false);

  useEffect(() => {
    if (entryId) {
      const existing = entries.find(e => e.id === entryId);
      if (existing) setEntryData(existing);
    } else {
      // Find default template
      const defaultTpl = templates.find(t => t.id === defaultTemplateId) || templates.find(t => t.isDefault);
      if (defaultTpl) {
        setSelectedTemplateId(defaultTpl.id);
      }
    }
  }, [entryId, entries, templates, defaultTemplateId]);

  const activeTemplate = templates.find(t => t.id === selectedTemplateId);

  const handleSave = async (status: EntryStatus) => {
    if (!entryData.title) {
      alert("Please enter a title before saving.");
      return;
    }

    const timestamp = new Date().toISOString();

    const finalEntry: Entry = {
      ...(entryData as Entry),
      id: entryId || crypto.randomUUID(),
      title: entryData.title!,
      entryType: entryData.entryType || initialType,
      dateCreated: entryData.dateCreated || timestamp,
      entryDate: entryData.entryDate || timestamp,
      status: status,
      recipientIds: entryData.recipientIds || [],
      tags: entryData.tags || [],
      topicIndex: entryData.topicIndex || [],
      createdAt: entryData.createdAt || timestamp,
      updatedAt: timestamp,
    };

    if (entryId) {
      await updateEntry(finalEntry);
    } else {
      await addEntry(finalEntry);
    }

    navigate('/');
  };

  const insertPrompt = (prompt: string) => {
    setEntryData(prev => ({
      ...prev,
      writtenContent: (prev.writtenContent || '') + (prev.writtenContent ? '\n\n' : '') + prompt + '\n'
    }));
  };

  const toggleRecipient = (id: string) => {
    setEntryData(prev => {
      const current = prev.recipientIds || [];
      return {
        ...prev,
        recipientIds: current.includes(id)
          ? current.filter(rId => rId !== id)
          : [...current, id]
      };
    });
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!(entryData.tags || []).includes(tagInput.trim())) {
        setEntryData(prev => ({ ...prev, tags: [...(prev.tags || []), tagInput.trim()] }));
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setEntryData(prev => ({ ...prev, tags: (prev.tags || []).filter(t => t !== tag) }));
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setShowDiscardModal(true)}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft size={20} />
          Back
        </button>
        <div className="flex gap-3">
          <button
            onClick={() => handleSave('draft')}
            className="px-4 py-2 text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
          >
            Save as Draft
          </button>
          <button
            onClick={() => handleSave('complete')}
            className="px-4 py-2 flex items-center gap-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          >
            <Save size={18} />
            Complete Entry
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Editor Area */}
        <div className="lg:col-span-2 space-y-6">
          <input
            type="text"
            value={entryData.title || ''}
            onChange={(e) => setEntryData({ ...entryData, title: e.target.value })}
            placeholder="Title or Topic..."
            className="w-full text-4xl font-semibold bg-transparent border-none outline-none placeholder:text-slate-300 text-slate-900 focus:ring-0"
          />

          {entryData.entryType === 'written' && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 min-h-[500px] flex flex-col overflow-hidden">
              <textarea
                value={entryData.writtenContent || ''}
                onChange={(e) => setEntryData({ ...entryData, writtenContent: e.target.value })}
                placeholder="Start writing here..."
                className="w-full flex-1 p-6 resize-none outline-none border-none focus:ring-0 text-slate-800 leading-relaxed"
              />
            </div>
          )}

          {(entryData.entryType === 'video' || entryData.entryType === 'audio' || entryData.entryType === 'transcript') && (
            <MediaUploader
              entryType={entryData.entryType}
              mediaBlobId={entryData.mediaBlobId}
              onMediaSaved={(id) => setEntryData({ ...entryData, mediaBlobId: id })}
              onClearMedia={() => setEntryData({ ...entryData, mediaBlobId: undefined })}
              topicIndex={entryData.topicIndex || []}
              onUpdateTopicIndex={(index) => setEntryData({ ...entryData, topicIndex: index })}
            />
          )}

          {(entryData.entryType === 'transcript' || entryData.entryType === 'video' || entryData.entryType === 'audio') && (
             <div className="bg-white rounded-xl shadow-sm border border-slate-200 min-h-[300px] flex flex-col overflow-hidden mt-6">
                <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 text-sm font-medium text-slate-600">
                  Transcript / Notes
                </div>
                <textarea
                  value={entryData.transcript || ''}
                  onChange={(e) => setEntryData({ ...entryData, transcript: e.target.value })}
                  placeholder="Paste or write transcript here..."
                  className="w-full flex-1 p-6 resize-none outline-none border-none focus:ring-0 text-slate-800 leading-relaxed"
                />
              </div>
          )}
        </div>

        {/* Sidebar Metadata & Prompts */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
            <h3 className="font-medium text-slate-900 border-b border-slate-100 pb-2">Entry Details</h3>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Date</label>
              <input
                type="date"
                value={entryData.entryDate || ''}
                onChange={(e) => setEntryData({ ...entryData, entryDate: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Recipients</label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {recipients.length === 0 ? (
                  <p className="text-sm text-slate-500 italic">No recipients added yet.</p>
                ) : (
                  recipients.map(r => (
                    <label key={r.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={(entryData.recipientIds || []).includes(r.id)}
                        onChange={() => toggleRecipient(r.id)}
                        className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                      />
                      {r.name}
                    </label>
                  ))
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Tags</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {(entryData.tags || []).map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded-full">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-red-500">&times;</button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleAddTag}
                placeholder="Add tag and press Enter"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {entryData.entryType === 'written' && (
            <div className="bg-primary-50 rounded-xl shadow-sm border border-primary-100 p-5">
              <h3 className="font-medium text-primary-900 mb-3">Writing Prompts</h3>
              <select
                value={selectedTemplateId}
                onChange={(e) => setSelectedTemplateId(e.target.value)}
                className="w-full rounded-md border border-primary-200 px-3 py-2 text-sm mb-4 bg-white"
              >
                <option value="">No template selected</option>
                {templates.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>

              {activeTemplate ? (
                <div className="space-y-2">
                  {activeTemplate.prompts.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => insertPrompt(prompt)}
                      className="w-full text-left bg-white text-sm text-primary-700 px-3 py-2 rounded-md border border-primary-100 hover:border-primary-300 hover:bg-primary-50 transition-colors"
                    >
                      + {prompt}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-primary-600/70 italic">Select a template to view suggested prompts.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Discard Modal */}
      {showDiscardModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <div className="flex items-center gap-3 text-amber-600 mb-4">
              <AlertCircle size={24} />
              <h2 className="text-xl font-semibold text-slate-900">Unsaved Changes</h2>
            </div>
            <p className="text-slate-600 mb-6">
              What would you like to do with this entry?
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => { setShowDiscardModal(false); handleSave('draft'); }}
                className="w-full px-4 py-2 bg-primary-50 text-primary-700 rounded-md hover:bg-primary-100 transition-colors font-medium text-left"
              >
                Save as Draft
              </button>
              <button
                onClick={() => navigate('/')}
                className="w-full px-4 py-2 bg-red-50 text-red-700 rounded-md hover:bg-red-100 transition-colors font-medium text-left"
              >
                Discard Entry
              </button>
              <button
                onClick={() => setShowDiscardModal(false)}
                className="w-full px-4 py-2 text-slate-600 rounded-md hover:bg-slate-100 transition-colors text-left"
              >
                Keep Editing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
