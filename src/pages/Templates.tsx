import { useState, useEffect } from 'react';
import { useStore } from '../store';
import type { Template } from '../types';
import { Plus, Edit2, Trash2, Copy, Star } from 'lucide-react';

const DEFAULT_TEMPLATES: Omit<Template, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Daily Reflection',
    description: 'A simple way to capture today\'s thoughts.',
    prompts: [
      'Today\'s mood:',
      'Today I thought of:',
      'Something I want you to know:'
    ],
    isDefault: false
  },
  {
    name: 'Life Lesson',
    description: 'Share wisdom you\'ve gathered over the years.',
    prompts: [
      'A lesson I learned the hard way:',
      'How it changed my perspective:',
      'My advice to you if you face this:'
    ],
    isDefault: false
  },
  {
    name: 'Childhood Memory',
    description: 'Tell a story from when you were young.',
    prompts: [
      'A memory from my childhood:',
      'Who was there:',
      'Why it stayed with me:'
    ],
    isDefault: false
  }
];

export function Templates() {
  const templates = useStore((state) => state.templates);
  const addTemplate = useStore((state) => state.addTemplate);
  const updateTemplate = useStore((state) => state.updateTemplate);
  const deleteTemplate = useStore((state) => state.deleteTemplate);

  const [isEditing, setIsEditing] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<Partial<Template>>({});
  const [promptsText, setPromptsText] = useState('');

  // Hydrate default templates if empty
  useEffect(() => {
    if (templates.length === 0) {
      const loadDefaults = async () => {
        const timestamp = new Date().toISOString();
        for (const t of DEFAULT_TEMPLATES) {
          await addTemplate({
            ...t,
            id: crypto.randomUUID(),
            createdAt: timestamp,
            updatedAt: timestamp,
          });
        }
      };
      loadDefaults();
    }
  }, [templates.length, addTemplate]);

  const handleAddNew = () => {
    setCurrentTemplate({ isDefault: false });
    setPromptsText('');
    setIsEditing(true);
  };

  const handleEdit = (template: Template) => {
    setCurrentTemplate(template);
    setPromptsText(template.prompts.join('\n'));
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this template?')) {
      await deleteTemplate(id);
    }
  };

  const handleDuplicate = async (template: Template) => {
    const timestamp = new Date().toISOString();
    await addTemplate({
      ...template,
      id: crypto.randomUUID(),
      name: `${template.name} (Copy)`,
      isDefault: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
  };

  const handleSetDefault = async (template: Template) => {
    // Unset current default
    const currentDefault = templates.find((t) => t.isDefault);
    if (currentDefault) {
      await updateTemplate({ ...currentDefault, isDefault: false, updatedAt: new Date().toISOString() });
    }
    // Set new default
    await updateTemplate({ ...template, isDefault: true, updatedAt: new Date().toISOString() });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTemplate.name) return;

    const timestamp = new Date().toISOString();
    const promptsArray = promptsText.split('\n').map(p => p.trim()).filter(p => p.length > 0);

    if (currentTemplate.id) {
      await updateTemplate({
        ...(currentTemplate as Template),
        prompts: promptsArray,
        updatedAt: timestamp,
      });
    } else {
      await addTemplate({
        id: crypto.randomUUID(),
        name: currentTemplate.name,
        description: currentTemplate.description,
        prompts: promptsArray,
        isDefault: currentTemplate.isDefault || false,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    }
    setIsEditing(false);
    setCurrentTemplate({});
  };

  return (
    <div className="max-w-5xl">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-semibold">Writing Templates</h1>
          <p className="text-slate-500 mt-1">Manage reusable prompts to help structure your entries.</p>
        </div>
        {!isEditing && (
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
          >
            <Plus size={20} />
            New Template
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
          <h2 className="text-xl font-medium mb-4">
            {currentTemplate.id ? 'Edit Template' : 'New Template'}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Template Name *</label>
              <input
                type="text"
                required
                value={currentTemplate.name || ''}
                onChange={(e) => setCurrentTemplate({ ...currentTemplate, name: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                placeholder="e.g. Birthday Message"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Description (Optional)</label>
              <input
                type="text"
                value={currentTemplate.description || ''}
                onChange={(e) => setCurrentTemplate({ ...currentTemplate, description: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2"
                placeholder="What is this template best used for?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Prompts (One per line)
              </label>
              <textarea
                value={promptsText}
                onChange={(e) => setPromptsText(e.target.value)}
                rows={6}
                placeholder="Today's mood:&#10;A story I want to tell:&#10;What I would say if we were sitting together:"
                className="w-full rounded-md border border-slate-300 px-3 py-2 resize-none font-mono text-sm"
              />
              <p className="text-xs text-slate-500 mt-1">These will appear as writing suggestions in the editor.</p>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
              >
                Save Template
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <div key={template.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full">
            <div className="p-5 flex-1">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-medium text-slate-900 flex items-center gap-2">
                  {template.name}
                  {template.isDefault && <Star size={16} className="text-yellow-500 fill-yellow-500" />}
                </h3>
              </div>
              {template.description && (
                <p className="text-sm text-slate-600 mb-4">{template.description}</p>
              )}

              <div className="space-y-2">
                {template.prompts.slice(0, 3).map((prompt, i) => (
                  <div key={i} className="text-sm text-slate-500 bg-slate-50 px-3 py-1.5 rounded-md truncate">
                    {prompt}
                  </div>
                ))}
                {template.prompts.length > 3 && (
                  <div className="text-xs text-slate-400 font-medium px-1">
                    +{template.prompts.length - 3} more prompts
                  </div>
                )}
              </div>
            </div>

            <div className="bg-slate-50 p-3 border-t border-slate-100 rounded-b-xl flex justify-between items-center">
              <button
                onClick={() => handleSetDefault(template)}
                className={`text-xs font-medium px-2 py-1 rounded ${template.isDefault ? 'text-primary-700 bg-primary-100' : 'text-slate-500 hover:bg-slate-200'}`}
              >
                {template.isDefault ? 'Default' : 'Set Default'}
              </button>

              <div className="flex gap-1">
                <button onClick={() => handleDuplicate(template)} title="Duplicate" className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded">
                  <Copy size={16} />
                </button>
                <button onClick={() => handleEdit(template)} title="Edit" className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                  <Edit2 size={16} />
                </button>
                <button onClick={() => handleDelete(template.id)} title="Delete" className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
