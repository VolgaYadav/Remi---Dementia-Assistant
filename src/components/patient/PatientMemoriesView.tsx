import React, { useState } from 'react';
import {
  Heart,
  Volume2,
  Sparkles,
  Smile,
  Plus,
  Star,
  Image as ImageIcon,
  Radio,
  Calendar,
  User,
  Filter,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AddMemoryModal } from './AddMemoryModal';
import { AmbientSpeechListener } from '../ambient/AmbientSpeechListener';

export const PatientMemoriesView: React.FC = () => {
  const { memories, toggleMemoryFavorite, isAmbientListeningActive } = useApp();
  const [speakingMemoryId, setSpeakingMemoryId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showAmbientSection, setShowAmbientSection] = useState(false);

  const categories = ['All', 'Family & Friends', 'Pets', 'Home & Garden', 'Travel & Outdoors'];

  const filteredMemories = memories.filter((mem) => {
    if (selectedCategory === 'All') return true;
    if (selectedCategory === 'Pets') return mem.tag?.includes('Pet') || mem.category?.includes('Pet');
    if (selectedCategory === 'Family & Friends') return mem.tag?.includes('Family') || mem.relation?.includes('Daughter') || mem.relation?.includes('Grandson');
    if (selectedCategory === 'Home & Garden') return mem.tag?.includes('Hobby') || mem.tag?.includes('Garden') || mem.category?.includes('Garden');
    if (selectedCategory === 'Travel & Outdoors') return mem.tag?.includes('Travel') || mem.category?.includes('Travel');
    return true;
  });

  const handleReadMemory = (id: string, text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.82;
      utterance.pitch = 1.0;
      utterance.onstart = () => setSpeakingMemoryId(id);
      utterance.onend = () => setSpeakingMemoryId(null);
      utterance.onerror = () => setSpeakingMemoryId(null);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in duration-200">
      {/* Title & Action Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border-2 border-slate-200/80 dark:border-slate-800 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 shadow-inner">
              <Heart className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white leading-tight">
                  My Daily Memories & Journal
                </h2>
              </div>
              <p className="text-sm sm:text-base font-semibold text-slate-600 dark:text-slate-400">
                Comforting photos, voice stories, and auto-collected conversations.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="btn-toggle-voice-listener-view"
              onClick={() => setShowAmbientSection(!showAmbientSection)}
              className={`px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all border shadow-sm ${
                showAmbientSection
                  ? 'bg-teal-600 text-white border-teal-700'
                  : 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800'
              }`}
            >
              <Radio className={`w-4 h-4 ${isAmbientListeningActive ? 'animate-pulse' : ''}`} />
              {showAmbientSection ? 'Hide Voice Listener' : '24/7 Voice Listener'}
            </button>

            <button
              id="btn-open-add-memory-modal"
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-black flex items-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Photo Memory
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Ambient Speech Listener Expanded Section */}
      {showAmbientSection && (
        <div className="animate-in slide-in-from-top duration-300">
          <AmbientSpeechListener />
        </div>
      )}

      {/* Memory Album Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMemories.map((mem) => {
          const isPlaying = speakingMemoryId === mem.id;
          return (
            <div
              key={mem.id}
              className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border-2 border-slate-200/90 dark:border-slate-800 shadow-md hover:shadow-xl transition-all flex flex-col justify-between group"
            >
              {/* Photo Header */}
              <div className="relative w-full h-56 bg-slate-950 overflow-hidden">
                {mem.photoUrl ? (
                  <img
                    src={mem.photoUrl}
                    alt={mem.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 bg-slate-100 dark:bg-slate-800">
                    <ImageIcon className="w-12 h-12 mb-2 text-slate-400" />
                    <span className="text-xs font-medium">Memory Photo</span>
                  </div>
                )}

                {/* Top Badge Overlay */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <span className="px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md text-white text-[11px] font-bold uppercase tracking-wider border border-white/20">
                    {mem.tag || mem.category || 'Memory'}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMemoryFavorite(mem.id);
                    }}
                    className="pointer-events-auto p-2 rounded-full bg-slate-950/70 backdrop-blur-md text-amber-400 hover:scale-110 transition-transform shadow-md"
                    title="Favorite memory"
                  >
                    <Star
                      className={`w-4 h-4 ${mem.isFavorite ? 'fill-amber-400' : 'text-slate-300'}`}
                    />
                  </button>
                </div>

                {mem.date && (
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/70 backdrop-blur-sm text-white text-[10px] font-semibold flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-rose-400" />
                    <span>{mem.date}</span>
                  </div>
                )}
              </div>

              {/* Memory Story Content */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                      {mem.title}
                    </h3>
                  </div>

                  {mem.relation && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400">
                      <User className="w-3.5 h-3.5" />
                      <span>{mem.relation}</span>
                    </div>
                  )}

                  <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-slate-800/60 border border-rose-100 dark:border-slate-700/80 text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                    "{mem.story}"
                  </div>
                </div>

                {/* Voice Read aloud button */}
                <button
                  onClick={() =>
                    handleReadMemory(
                      mem.id,
                      `${mem.title}. ${mem.relation || ''}. ${mem.story}`
                    )
                  }
                  className={`w-full py-3.5 px-6 rounded-2xl font-black text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all active:scale-95 shadow-sm ${
                    isPlaying
                      ? 'bg-amber-400 text-slate-950 animate-pulse shadow-md'
                      : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-800 dark:hover:bg-slate-700'
                  }`}
                >
                  <Volume2 className="w-5 h-5 text-teal-400 flex-shrink-0" />
                  <span>{isPlaying ? 'Reading Story aloud...' : '🔊 Read Story to Me'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Memory Modal */}
      <AddMemoryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
};
