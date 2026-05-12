import { useNavigate } from 'react-router-dom';
import { FileText, Video, Mic, FileAudio, ChevronRight } from 'lucide-react';
import type { EntryType } from '../types';

export function CreateEntry() {
  const navigate = useNavigate();

  const options = [
    {
      type: 'written' as EntryType,
      title: 'Write a Note',
      description: 'Use our clean text editor to write a letter, story, or daily reflection.',
      icon: FileText,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      type: 'video' as EntryType,
      title: 'Upload a Video',
      description: 'Share a recorded message, family event, or personal advice directly on camera.',
      icon: Video,
      color: 'bg-purple-50 text-purple-600',
    },
    {
      type: 'audio' as EntryType,
      title: 'Upload Audio',
      description: 'Leave a voice note, song, or memory for them to listen to later.',
      icon: Mic,
      color: 'bg-orange-50 text-orange-600',
    },
    {
      type: 'transcript' as EntryType,
      title: 'Add a Transcript',
      description: 'Paste in a pre-written transcript of a conversation, letter, or document.',
      icon: FileAudio,
      color: 'bg-emerald-50 text-emerald-600',
    }
  ];

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-semibold mb-3">Create a Legacy Entry</h1>
        <p className="text-slate-500 max-w-lg mx-auto">
          Choose how you would like to express yourself today. Your entry will be securely saved to your local archive.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {options.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.type}
              onClick={() => navigate(`/editor?type=${option.type}`)}
              className="group text-left bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md hover:border-primary-300 transition-all duration-200 flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${option.color}`}>
                  <Icon size={28} />
                </div>
                <div className="text-slate-300 group-hover:text-primary-500 transition-colors">
                  <ChevronRight size={24} />
                </div>
              </div>
              <h2 className="text-xl font-medium text-slate-900 mb-2">{option.title}</h2>
              <p className="text-slate-500 text-sm leading-relaxed flex-1">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
