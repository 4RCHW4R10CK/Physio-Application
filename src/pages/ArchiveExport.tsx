import { useState } from 'react';
import { useStore } from '../store';
import { Download, FileJson, FileArchive, Loader2, HardDrive } from 'lucide-react';
import { dbService } from '../services/db';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { format } from 'date-fns';

export function ArchiveExport() {
  const { entries, recipients, templates, settings } = useStore();
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string>('');

  const handleExportMetadata = () => {
    const data = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      settings,
      recipients,
      templates,
      entries: entries.map(e => ({
        ...e,
        // Don't export the blob ID directly in JSON metadata as it's meaningless outside the local DB
        mediaBlobId: e.mediaBlobId ? `exported_media_${e.id}` : undefined
      })),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    saveAs(blob, `legacy-archive-metadata-${format(new Date(), 'yyyy-MM-dd')}.json`);
  };

  const handleExportFullArchive = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();

      setExportStatus('Gathering metadata...');

      // 1. Root Metadata
      zip.file('settings.json', JSON.stringify(settings || {}, null, 2));
      zip.file('recipients.json', JSON.stringify(recipients, null, 2));
      zip.file('templates.json', JSON.stringify(templates, null, 2));
      zip.file('entries.json', JSON.stringify(entries, null, 2));

      // 2. Folders
      const writtenFolder = zip.folder('written');
      const videoFolder = zip.folder('video');
      const audioFolder = zip.folder('audio');
      const transcriptsFolder = zip.folder('transcripts');

      setExportStatus('Processing entries and media...');

      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        setExportStatus(`Processing entry ${i + 1} of ${entries.length}...`);

        const safeTitle = entry.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const dateStr = format(new Date(entry.entryDate), 'yyyy-MM-dd');
        const baseFilename = `${dateStr}-${safeTitle}`;

        // Text Content
        if (entry.entryType === 'written' && entry.writtenContent) {
          writtenFolder?.file(`${baseFilename}.txt`, entry.writtenContent);
        }

        if (entry.transcript) {
          transcriptsFolder?.file(`${baseFilename}-transcript.txt`, entry.transcript);
        }

        // Media Content
        if (entry.mediaBlobId) {
          const media = await dbService.getMedia(entry.mediaBlobId);
          if (media) {
            let extension = '.bin';
            if (media.mimeType.includes('video/mp4')) extension = '.mp4';
            else if (media.mimeType.includes('video/webm')) extension = '.webm';
            else if (media.mimeType.includes('audio/mpeg')) extension = '.mp3';
            else if (media.mimeType.includes('audio/wav')) extension = '.wav';
            else if (media.mimeType.includes('audio/webm')) extension = '.webm';

            if (entry.entryType === 'video') {
              videoFolder?.file(`${baseFilename}${extension}`, media.blob);
            } else if (entry.entryType === 'audio') {
              audioFolder?.file(`${baseFilename}${extension}`, media.blob);
            }
          }
        }
      }

      setExportStatus('Zipping archive (this may take a minute)...');
      const content = await zip.generateAsync({ type: 'blob' });

      saveAs(content, `Full-Legacy-Archive-${format(new Date(), 'yyyy-MM-dd')}.zip`);
      setExportStatus('Export complete!');

    } catch (error) {
      console.error('Export failed', error);
      setExportStatus('Error during export. Check console.');
    } finally {
      setTimeout(() => {
        setIsExporting(false);
        setExportStatus('');
      }, 3000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-12">
        <h1 className="text-3xl font-semibold mb-3">Archive & Export</h1>
        <p className="text-slate-500">
          Your legacy archive is stored entirely on this device. You can export your data at any time to back it up, move it to another computer, or store it safely offline.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Full Backup */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm flex flex-col h-full">
          <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center mb-6">
            <FileArchive size={24} />
          </div>
          <h2 className="text-xl font-medium text-slate-900 mb-2">Full Archive Backup</h2>
          <p className="text-slate-500 text-sm mb-6 flex-1">
            Downloads a complete ZIP file containing all your written notes, videos, audio files, and metadata organized into folders. Highly recommended for long-term safekeeping.
          </p>

          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-600 flex items-center gap-3">
              <HardDrive size={18} className="text-slate-400" />
              Includes media files (may be a large download)
            </div>

            <button
              onClick={handleExportFullArchive}
              disabled={isExporting}
              className="w-full flex items-center justify-center gap-2 bg-primary-600 text-white px-5 py-3 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  {exportStatus || 'Exporting...'}
                </>
              ) : (
                <>
                  <Download size={18} />
                  Download Full Backup (.zip)
                </>
              )}
            </button>
          </div>
        </div>

        {/* Metadata Only */}
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm flex flex-col h-full">
          <div className="w-12 h-12 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center mb-6">
            <FileJson size={24} />
          </div>
          <h2 className="text-xl font-medium text-slate-900 mb-2">Export Data Only</h2>
          <p className="text-slate-500 text-sm mb-6 flex-1">
            Downloads only the text data, settings, recipients, and entry metadata in JSON format. This does not include any video or audio files. Useful for quick metadata backups.
          </p>

          <div className="space-y-4">
            <button
              onClick={handleExportMetadata}
              disabled={isExporting}
              className="w-full flex items-center justify-center gap-2 bg-white text-slate-700 border border-slate-300 px-5 py-3 rounded-lg hover:bg-slate-50 transition-colors font-medium"
            >
              <Download size={18} />
              Download Metadata (.json)
            </button>
          </div>
        </div>

      </div>

      {/* V2 Placeholder */}
      <div className="mt-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-8 text-center">
        <h3 className="text-lg font-medium text-slate-800 mb-2">Future Cloud Backup (V2)</h3>
        <p className="text-slate-500 text-sm max-w-lg mx-auto">
          In a future update, you will be able to securely connect your Google Drive, OneDrive, or use our encrypted cloud vault to automatically back up your legacy files and arrange for their secure release to your chosen recipients.
        </p>
      </div>
    </div>
  );
}
