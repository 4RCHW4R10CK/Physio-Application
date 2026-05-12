import { useState } from 'react';
import { useStore } from '../store';

export function Settings() {
  const settings = useStore((state) => state.settings);
  const updateSettings = useStore((state) => state.updateSettings);

  const [formData, setFormData] = useState({
    creatorName: settings?.creatorName || '',
    archiveName: settings?.archiveName || 'My Legacy Archive',
    theme: settings?.theme || 'light',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSettings({ ...settings!, ...formData });
      setSaveMessage('Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      setSaveMessage('Error saving settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-semibold mb-6">Settings</h1>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Creator Name
            </label>
            <input
              type="text"
              name="creatorName"
              value={formData.creatorName}
              onChange={handleChange}
              placeholder="Your Name"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Archive Name
            </label>
            <input
              type="text"
              name="archiveName"
              value={formData.archiveName}
              onChange={handleChange}
              placeholder="E.g., The Smith Family Archive"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Theme (V1 placeholder)
            </label>
            <select
              name="theme"
              value={formData.theme}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            >
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
            </select>
          </div>

          {/* V2 Placeholders */}
          <div className="pt-6 border-t border-slate-100">
            <h3 className="text-lg font-medium text-slate-800 mb-2">Future Cloud Settings</h3>
            <p className="text-sm text-slate-500 mb-4">
              These features will allow you to secure your archive in the cloud and configure legacy handover.
            </p>

            <div className="space-y-4 opacity-50 cursor-not-allowed pointer-events-none">
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">
                  Trusted Contact Email
                </label>
                <input type="email" disabled placeholder="Coming in V2" className="w-full rounded-md border border-slate-300 px-3 py-2 bg-slate-50" />
              </div>
              <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">
                  Release Trigger
                </label>
                <select disabled className="w-full rounded-md border border-slate-300 px-3 py-2 bg-slate-50">
                  <option>Manual Release Only</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Settings'}
            </button>
            {saveMessage && (
              <span className="text-sm text-primary-600 font-medium">{saveMessage}</span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
