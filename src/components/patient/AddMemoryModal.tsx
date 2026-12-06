import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import {
  X,
  Camera,
  Upload,
  Mic,
  MicOff,
  Sparkles,
  Heart,
  Image as ImageIcon,
  Check,
  Calendar,
  Smile,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_PHOTO_PRESETS = [
  {
    name: 'Garden Sunflowers',
    url: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=800&q=80',
    category: 'Home & Garden',
  },
  {
    name: 'Afternoon Tea with Sarah',
    url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    category: 'Family & Friends',
  },
  {
    name: 'Grandson Lucas Drawing',
    url: 'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=800&q=80',
    category: 'Family & Friends',
  },
  {
    name: 'Charlie Golden Retriever',
    url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
    category: 'Pets',
  },
  {
    name: 'Pacific Beach Sunset',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    category: 'Travel & Outdoors',
  },
];

export const AddMemoryModal: React.FC<AddMemoryModalProps> = ({ isOpen, onClose }) => {
  const { addMemory } = useApp();

  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Daily Moment');
  const [relation, setRelation] = useState('Family & Beloved Ones');
  const [story, setStory] = useState('');
  const [photoUrl, setPhotoUrl] = useState(SAMPLE_PHOTO_PRESETS[0].url);
  const [emotion, setEmotion] = useState<'Joyful' | 'Nostalgic' | 'Warm' | 'Peaceful' | 'Loved'>('Warm');
  const [associatedPeople, setAssociatedPeople] = useState('Sarah & Lucas');
  const [isRecordingStory, setIsRecordingStory] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<any>(null);

  if (!isOpen) return null;

  const handleToggleVoiceStory = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech recognition is not supported in this browser. You can type the story directly.');
      return;
    }

    if (isRecordingStory) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecordingStory(false);
    } else {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            transcript += event.results[i][0].transcript + ' ';
          }
        }
        if (transcript) {
          setStory((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
        }
      };

      recognition.onerror = () => {
        setIsRecordingStory(false);
      };

      recognition.onend = () => {
        setIsRecordingStory(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
      setIsRecordingStory(true);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        if (loadEvt.target?.result) {
          setPhotoUrl(loadEvt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !story.trim()) return;

    await addMemory({
      title: title.trim(),
      tag,
      relation,
      story: story.trim(),
      photoUrl,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      emotion,
      category: tag.includes('Family') ? 'Family & Friends' : tag.includes('Pet') ? 'Pets' : 'Daily Memories',
      isFavorite: false,
      associatedPeople: associatedPeople.split(',').map((p) => p.trim()).filter(Boolean),
      capturedBy: 'Caregiver',
    });

    onClose();
  };

  return (
    <div
      id="add-memory-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md overflow-y-auto"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        id="add-memory-modal-container"
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-6 flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-rose-50/50 dark:bg-rose-950/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Add Daily Photo Memory & Voice Journal
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Preserve comforting memories with photos, voice stories, and tags.
              </p>
            </div>
          </div>
          <button
            id="btn-close-add-memory"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
          {/* Photo Selection Preview */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
              Memory Photo
            </label>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="relative w-full sm:w-48 h-36 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 shrink-0 shadow-inner">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="Memory Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <ImageIcon className="w-8 h-8 mb-1" />
                    <span className="text-xs">No photo</span>
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-3 w-full">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload from Device
                  </button>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                    Or select a curated memory preset:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SAMPLE_PHOTO_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPhotoUrl(preset.url)}
                        className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all ${
                          photoUrl === preset.url
                            ? 'bg-rose-50 border-rose-400 text-rose-700 dark:bg-rose-950/60 dark:border-rose-700 dark:text-rose-300 font-bold'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Title & Tag */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Memory Title *
              </label>
              <input
                id="input-memory-title"
                type="text"
                required
                placeholder="e.g. Afternoon Tea with Grandson Lucas"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Category Tag
              </label>
              <select
                id="select-memory-tag"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="Daily Moment">Daily Moment</option>
                <option value="Family & Friends">Family & Friends</option>
                <option value="Pets & Companions">Pets & Companions</option>
                <option value="Home & Garden">Home & Garden</option>
                <option value="Travel & Outdoors">Travel & Outdoors</option>
                <option value="Childhood & Heritage">Childhood & Heritage</option>
              </select>
            </div>
          </div>

          {/* Relationship & People */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Relationship Context
              </label>
              <input
                id="input-memory-relation"
                type="text"
                placeholder="e.g. Daughter & Grandson"
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Emotional Tone
              </label>
              <select
                id="select-memory-emotion"
                value={emotion}
                onChange={(e: any) => setEmotion(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="Warm">Warm & Comforting</option>
                <option value="Joyful">Joyful & Cheerful</option>
                <option value="Loved">Loved & Cherished</option>
                <option value="Peaceful">Peaceful & Calm</option>
                <option value="Nostalgic">Nostalgic & Reflective</option>
              </select>
            </div>
          </div>

          {/* Story with Voice Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Memory Story & Voice Note *
              </label>
              <button
                type="button"
                id="btn-voice-record-story"
                onClick={handleToggleVoiceStory}
                className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  isRecordingStory
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {isRecordingStory ? (
                  <>
                    <Mic className="w-3.5 h-3.5" />
                    Listening to Voice Story...
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5 text-rose-500" />
                    Speak Story (Speech-to-Text)
                  </>
                )}
              </button>
            </div>
            <textarea
              id="textarea-memory-story"
              rows={4}
              required
              placeholder="Write or speak the comforting memory story so Eleanor can read or listen to it anytime..."
              value={story}
              onChange={(e) => setStory(e.target.value)}
              className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:outline-none leading-relaxed"
            />
          </div>

          {/* Modal Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              id="btn-save-new-memory"
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <Heart className="w-4 h-4" />
              Save Memory to Journal
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
