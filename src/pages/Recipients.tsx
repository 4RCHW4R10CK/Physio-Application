import { useState } from 'react';
import { useStore } from '../store';
import type { Recipient } from '../types';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export function Recipients() {
  const recipients = useStore((state) => state.recipients);
  const addRecipient = useStore((state) => state.addRecipient);
  const updateRecipient = useStore((state) => state.updateRecipient);
  const deleteRecipient = useStore((state) => state.deleteRecipient);

  const [isEditing, setIsEditing] = useState(false);
  const [currentRecipient, setCurrentRecipient] = useState<Partial<Recipient>>({});

  const handleAddNew = () => {
    setCurrentRecipient({});
    setIsEditing(true);
  };

  const handleEdit = (recipient: Recipient) => {
    setCurrentRecipient(recipient);
    setIsEditing(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this recipient?')) {
      await deleteRecipient(id);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentRecipient.name) return;

    const timestamp = new Date().toISOString();

    if (currentRecipient.id) {
      await updateRecipient({
        ...(currentRecipient as Recipient),
        updatedAt: timestamp,
      });
    } else {
      await addRecipient({
        id: crypto.randomUUID(),
        name: currentRecipient.name,
        relationship: currentRecipient.relationship,
        email: currentRecipient.email,
        dateOfBirth: currentRecipient.dateOfBirth,
        notes: currentRecipient.notes,
        accessIntention: currentRecipient.accessIntention,
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    }
    setIsEditing(false);
    setCurrentRecipient({});
  };

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-semibold">Recipients</h1>
        {!isEditing && (
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
          >
            <Plus size={20} />
            Add Recipient
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <h2 className="text-xl font-medium mb-4">
            {currentRecipient.id ? 'Edit Recipient' : 'New Recipient'}
          </h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={currentRecipient.name || ''}
                  onChange={(e) => setCurrentRecipient({ ...currentRecipient, name: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Relationship</label>
                <input
                  type="text"
                  value={currentRecipient.relationship || ''}
                  onChange={(e) => setCurrentRecipient({ ...currentRecipient, relationship: e.target.value })}
                  placeholder="e.g. Son, Daughter, Spouse"
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={currentRecipient.dateOfBirth || ''}
                  onChange={(e) => setCurrentRecipient({ ...currentRecipient, dateOfBirth: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={currentRecipient.email || ''}
                  onChange={(e) => setCurrentRecipient({ ...currentRecipient, email: e.target.value })}
                  className="w-full rounded-md border border-slate-300 px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Access Intention</label>
              <select
                value={currentRecipient.accessIntention || ''}
                onChange={(e) => setCurrentRecipient({ ...currentRecipient, accessIntention: e.target.value })}
                className="w-full rounded-md border border-slate-300 px-3 py-2 bg-white"
              >
                <option value="">Select intention...</option>
                <option value="For all children">For all children</option>
                <option value="For one child only">For one child only</option>
                <option value="For spouse">For spouse</option>
                <option value="For future guardian/lawyer">For future guardian/lawyer</option>
                <option value="Private for now">Private for now</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
              <textarea
                value={currentRecipient.notes || ''}
                onChange={(e) => setCurrentRecipient({ ...currentRecipient, notes: e.target.value })}
                rows={3}
                className="w-full rounded-md border border-slate-300 px-3 py-2 resize-none"
              />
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
                Save Recipient
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recipients.length === 0 && !isEditing ? (
          <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
            <p>No recipients added yet.</p>
            <p className="text-sm mt-1">Add a recipient to start organizing your legacy entries for them.</p>
          </div>
        ) : (
          recipients.map((recipient) => (
            <div key={recipient.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-lg font-medium text-slate-900">{recipient.name}</h3>
                  {recipient.relationship && (
                    <span className="inline-block bg-primary-50 text-primary-700 text-xs px-2 py-1 rounded-full mt-1">
                      {recipient.relationship}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(recipient)} className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(recipient.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="text-sm text-slate-600 mt-3 space-y-1">
                {recipient.email && <p>Email: {recipient.email}</p>}
                {recipient.dateOfBirth && <p>DOB: {new Date(recipient.dateOfBirth).toLocaleDateString()}</p>}
                {recipient.accessIntention && <p className="text-slate-500 italic mt-2 text-xs">Intent: {recipient.accessIntention}</p>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
