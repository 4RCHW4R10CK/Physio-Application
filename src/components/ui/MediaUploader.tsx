import { useState, useRef, useEffect } from 'react';
import { UploadCloud, X, Plus } from 'lucide-react';
import { dbService } from '../../services/db';
import type { TopicIndexItem } from '../../types';

interface MediaUploaderProps {
  mediaBlobId?: string;
  entryType: 'video' | 'audio' | 'transcript' | 'written';
  onMediaSaved: (blobId: string) => void;
  onClearMedia: () => void;
  topicIndex: TopicIndexItem[];
  onUpdateTopicIndex: (index: TopicIndexItem[]) => void;
}

export function MediaUploader({
  mediaBlobId,
  entryType,
  onMediaSaved,
  onClearMedia,
  topicIndex,
  onUpdateTopicIndex
}: MediaUploaderProps) {
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement>(null);

  // New chapter state
  const [newChapterTime, setNewChapterTime] = useState('00:00');
  const [newChapterTitle, setNewChapterTitle] = useState('');

  // Load media from DB if blobId exists
  useEffect(() => {
    let objectUrl: string | null = null;
    if (mediaBlobId) {
      setIsLoading(true);
      dbService.getMedia(mediaBlobId).then((media: { blob: Blob; mimeType: string } | undefined) => {
        if (media) {
          objectUrl = URL.createObjectURL(media.blob);
          setMediaUrl(objectUrl);
        }
        setIsLoading(false);
      });
    } else {
      setMediaUrl(null);
    }
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mediaBlobId]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const blobId = crypto.randomUUID();
      await dbService.saveMedia(blobId, file, file.type);
      onMediaSaved(blobId);
    } catch (err) {
      console.error('Failed to save media locally', err);
      alert('Failed to save media. File might be too large for local storage.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveMedia = async () => {
    if (mediaBlobId) {
      await dbService.deleteMedia(mediaBlobId);
    }
    onClearMedia();
  };

  const addChapter = () => {
    if (!newChapterTitle.trim()) return;

    // Parse MM:SS to seconds
    const parts = newChapterTime.split(':');
    let seconds = 0;
    if (parts.length === 2) {
      seconds = parseInt(parts[0]) * 60 + parseInt(parts[1]);
    } else {
      seconds = parseInt(newChapterTime);
    }

    if (isNaN(seconds)) return;

    const newItem: TopicIndexItem = {
      id: crypto.randomUUID(),
      entryId: '', // Filled on save
      timestamp: seconds,
      heading: newChapterTitle,
      sortOrder: topicIndex.length,
    };

    const updated = [...topicIndex, newItem].sort((a, b) => a.timestamp - b.timestamp);
    updated.forEach((item, idx) => item.sortOrder = idx);
    onUpdateTopicIndex(updated);

    setNewChapterTitle('');
  };

  const removeChapter = (id: string) => {
    onUpdateTopicIndex(topicIndex.filter(c => c.id !== id));
  };

  const seekTo = (seconds: number) => {
    if (mediaRef.current) {
      mediaRef.current.currentTime = seconds;
      mediaRef.current.play();
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (entryType === 'written') return null;

  return (
    <div className="space-y-6">
      {/* Uploader / Player Area */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 overflow-hidden relative">
        {isLoading && (
          <div className="absolute inset-0 bg-white/80 z-10 flex items-center justify-center">
            <span className="text-primary-600 font-medium">Processing Media...</span>
          </div>
        )}

        {!mediaUrl ? (
          <div className="py-16 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center mb-4">
              <UploadCloud size={32} />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">
              Upload {entryType === 'video' ? 'Video' : 'Audio'}
            </h3>
            <p className="text-sm text-slate-500 max-w-sm mb-6">
              Your file is saved securely to your browser's local storage.
            </p>
            <label className="bg-primary-600 text-white px-5 py-2.5 rounded-md hover:bg-primary-700 transition-colors cursor-pointer font-medium">
              Select File
              <input
                type="file"
                accept={entryType === 'video' ? 'video/*' : 'audio/*'}
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>
        ) : (
          <div className="relative group rounded-lg overflow-hidden bg-black flex flex-col items-center justify-center min-h-[300px]">
            <button
              onClick={handleRemoveMedia}
              className="absolute top-4 right-4 z-20 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
              title="Remove Media"
            >
              <X size={16} />
            </button>

            {entryType === 'video' ? (
              <video
                ref={mediaRef as React.RefObject<HTMLVideoElement>}
                src={mediaUrl}
                className="w-full max-h-[60vh] object-contain"
                controls
              />
            ) : (
              <div className="w-full bg-slate-900 p-8 flex flex-col items-center justify-center">
                <audio
                  ref={mediaRef as React.RefObject<HTMLAudioElement>}
                  src={mediaUrl}
                  controls
                  className="w-full max-w-md"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chapters / Topic Index */}
      {mediaUrl && (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-medium text-slate-900 mb-4 border-b border-slate-100 pb-2">Topic Index / Chapters</h3>

          <div className="flex gap-3 mb-6">
            <input
              type="text"
              placeholder="MM:SS"
              value={newChapterTime}
              onChange={(e) => setNewChapterTime(e.target.value)}
              className="w-24 rounded-md border border-slate-300 px-3 py-2 text-sm font-mono"
            />
            <input
              type="text"
              placeholder="Chapter Title..."
              value={newChapterTitle}
              onChange={(e) => setNewChapterTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addChapter()}
              className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              onClick={addChapter}
              className="bg-slate-100 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-200 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <Plus size={16} /> Add
            </button>
          </div>

          <div className="space-y-2">
            {topicIndex.length === 0 ? (
              <p className="text-sm text-slate-500 italic text-center py-4">No chapters added yet.</p>
            ) : (
              topicIndex.map((chapter) => (
                <div key={chapter.id} className="flex items-center gap-4 group p-2 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                  <button
                    onClick={() => seekTo(chapter.timestamp)}
                    className="text-primary-600 font-mono text-sm font-medium hover:underline bg-primary-50 px-2 py-1 rounded"
                  >
                    {formatTime(chapter.timestamp)}
                  </button>
                  <span className="flex-1 text-sm text-slate-700">{chapter.heading}</span>
                  <button
                    onClick={() => removeChapter(chapter.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 rounded transition-opacity"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
