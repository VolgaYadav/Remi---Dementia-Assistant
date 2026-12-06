import React, { useState } from 'react';
import {
  Heart,
  Radio,
  Mic,
  Camera,
  Plus,
  Sparkles,
  User,
  MapPin,
  Utensils,
  BrainCircuit,
  Trash2,
  Star,
  Clock,
  Scan,
  Volume2,
  Calendar,
  Smile,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AmbientSpeechListener } from '../ambient/AmbientSpeechListener';
import { AddMemoryModal } from '../patient/AddMemoryModal';

export const CaregiverJournalTab: React.FC = () => {
  const {
    memories,
    speechTranscripts,
    memoryInsights,
    isAmbientListeningActive,
    toggleMemoryFavorite,
    deleteMemory,
    registeredFaceProfiles,
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedSubTab, setSelectedSubTab] = useState<'ambient-feed' | 'memories-album' | 'biometrics'>('ambient-feed');

  return (
    <div className="space-y-6">
      {/* Top Banner with Key Intelligence Metrics */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
              <BrainCircuit className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  24/7 Ambient Speech & Memory Journal
                </h2>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 uppercase">
                  Continuous AI Engine
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">
                Listen continuously to conversations, auto-harvest comforting memories, and curate Eleanor's photo album.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-caregiver-add-memory"
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Daily Memory
            </button>
          </div>
        </div>

        {/* Quick Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-300">
                Ambient Transcripts
              </span>
              <Radio className="w-4 h-4 text-indigo-600 animate-pulse" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {speechTranscripts.length} <span className="text-xs font-normal text-slate-500">spoken turns</span>
            </p>
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
              24/7 continuous sensor active
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-teal-900 dark:text-teal-300">
                Extracted Insights
              </span>
              <Sparkles className="w-4 h-4 text-teal-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {memoryInsights.length} <span className="text-xs font-normal text-slate-500">valuable findings</span>
            </p>
            <span className="text-[11px] text-teal-600 dark:text-teal-400 font-medium">
              Names, places & food preferences
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-900 dark:text-rose-300">
                Photo Journal Entries
              </span>
              <Heart className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {memories.length} <span className="text-xs font-normal text-slate-500">saved memories</span>
            </p>
            <span className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
              Synced to Eleanor's tablet
            </span>
          </div>
        </div>
      </div>

      {/* Sub Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setSelectedSubTab('ambient-feed')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
            selectedSubTab === 'ambient-feed'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Radio className="w-4 h-4" />
          24/7 Speech Stream & AI Insights
        </button>

        <button
          onClick={() => setSelectedSubTab('memories-album')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
            selectedSubTab === 'memories-album'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Heart className="w-4 h-4" />
          Eleanor's Memory Album ({memories.length})
        </button>

        <button
          onClick={() => setSelectedSubTab('biometrics')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
            selectedSubTab === 'biometrics'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Scan className="w-4 h-4" />
          Face Recognition Profiles
        </button>
      </div>

      {/* Sub Tab 1: Ambient Speech Listener & Auto-Harvest */}
      {selectedSubTab === 'ambient-feed' && (
        <div className="space-y-6">
          <AmbientSpeechListener />
        </div>
      )}

      {/* Sub Tab 2: Memories Album Manager */}
      {selectedSubTab === 'memories-album' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Curated Daily Memories on Patient's Tablet
            </h3>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Add New Memory
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {memories.map((mem) => (
              <div
                key={mem.id}
                className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between"
              >
                <div className="relative w-full h-44 bg-slate-950">
                  <img
                    src={mem.photoUrl}
                    alt={mem.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-950/70 text-white text-[10px] font-bold">
                      {mem.tag || mem.category}
                    </span>
                    <button
                      onClick={() => toggleMemoryFavorite(mem.id)}
                      className="p-1.5 rounded-full bg-slate-950/70 text-amber-400"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${mem.isFavorite ? 'fill-amber-400' : 'text-slate-300'}`}
                      />
                    </button>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {mem.title}
                    </h4>
                    {mem.relation && (
                      <span className="text-xs text-rose-600 dark:text-rose-400 font-semibold block">
                        {mem.relation}
                      </span>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                      "{mem.story}"
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">{mem.date || 'Today'}</span>
                    <button
                      onClick={() => deleteMemory(mem.id)}
                      className="text-slate-400 hover:text-rose-500 p-1 transition-colors"
                      title="Delete memory"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub Tab 3: Face Recognition Profiles */}
      {selectedSubTab === 'biometrics' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600">
              <Scan className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Enrolled Face Recognition Profiles
              </h3>
              <p className="text-xs text-slate-500">
                Biometric vector representations enrolled in secure local credentials vault.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {registeredFaceProfiles.map((prof) => (
              <div
                key={prof.id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-start gap-4"
              >
                <img
                  src={prof.profilePhotoUrl}
                  alt={prof.name}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-500/30 shrink-0"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {prof.name}
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Enrolled
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Role: <span className="font-semibold capitalize text-slate-700 dark:text-slate-300">{prof.role}</span>
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">
                    ID: {prof.id} • Enrolled: {prof.enrolledDate}
                  </p>
                  <div className="pt-2 flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded">
                      Landmark Vector: 128-D Euclidean
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Memory Modal */}
      <AddMemoryModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
};
