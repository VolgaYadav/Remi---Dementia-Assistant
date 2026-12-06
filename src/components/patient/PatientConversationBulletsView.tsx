import React, { useState, useMemo } from 'react';
import {
  ListChecks,
  Sparkles,
  Volume2,
  Clock,
  MessageSquare,
  Utensils,
  Heart,
  Smile,
  CheckCircle2,
  Radio,
  Copy,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ConversationBulletPoint, ConversationBulletCategory } from '../../types';
import {
  convertTranscriptsToBulletPoints,
  generateBulletSummaryMarkdown,
} from '../../utils/conversationBulletExtractor';

export const PatientConversationBulletsView: React.FC = () => {
  const {
    speechTranscripts,
    isAmbientListeningActive,
    simulateAmbientConversationTurn,
    patient,
  } = useApp();

  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedQuotes, setExpandedQuotes] = useState<Record<string, boolean>>({});
  const [completedActions, setCompletedActions] = useState<Record<string, boolean>>({});
  const [copiedSuccess, setCopiedSuccess] = useState(false);

  // Convert raw 24/7 transcripts into structured bullets
  const bullets = useMemo(() => {
    return convertTranscriptsToBulletPoints(speechTranscripts);
  }, [speechTranscripts]);

  // Read bullet aloud with clear speech synthesis for patient accessibility
  const handleSpeakBullet = (id: string, text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (activeSpeechId === id) {
        setActiveSpeechId(null);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9; // gentle paced speech
      utterance.pitch = 1.0;
      utterance.onend = () => setActiveSpeechId(null);
      utterance.onerror = () => setActiveSpeechId(null);
      setActiveSpeechId(id);
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleExpandQuote = (id: string) => {
    setExpandedQuotes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const toggleActionDone = (id: string) => {
    setCompletedActions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopySummary = async () => {
    const md = generateBulletSummaryMarkdown(bullets, patient.fullName);
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(md);
      }
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2500);
    } catch (e) {
      console.warn('Clipboard failed:', e);
    }
  };

  // Filtered bullets
  const filteredBullets = useMemo(() => {
    return bullets.filter((b) => {
      const matchCat = selectedFilter === 'all' || b.category === selectedFilter;
      const matchQuery =
        !searchQuery.trim() ||
        b.bulletText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.verbatimQuote.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [bullets, selectedFilter, searchQuery]);

  const getCategoryIcon = (category: ConversationBulletCategory) => {
    switch (category) {
      case 'Action Item':
        return <ListChecks className="w-5 h-5 text-amber-700" />;
      case 'Health & Nutrition':
        return <Utensils className="w-5 h-5 text-emerald-700" />;
      case 'Preference & Comfort':
        return <Heart className="w-5 h-5 text-purple-700" />;
      case 'Family & Memory Recall':
        return <Sparkles className="w-5 h-5 text-teal-700" />;
      case 'Emotional Well-Being':
        return <Smile className="w-5 h-5 text-blue-700" />;
      default:
        return <MessageSquare className="w-5 h-5 text-slate-700" />;
    }
  };

  return (
    <div id="patient-convo-bullets-view" className="space-y-5 sm:space-y-6">
      
      {/* Header Banner - High contrast & friendly for patient */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border-2 border-amber-200 shadow-sm space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-teal-100 border border-teal-300 text-teal-900 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-teal-700" />
                24/7 Conversation Digest
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                Listening Active
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Today's Conversations & Bullet Points
            </h2>
            <p className="text-sm sm:text-base font-bold text-slate-600 leading-relaxed max-w-2xl">
              Everything spoken in your room is organized into simple, readable bullet points so you and your family can review what was talked about anytime.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="patient-simulate-spoken-btn"
              onClick={simulateAmbientConversationTurn}
              className="px-3.5 py-2.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs sm:text-sm border-2 border-amber-300 flex items-center gap-2 transition-all cursor-pointer active:scale-95 shadow-xs min-h-[44px]"
            >
              <Radio className="w-4 h-4 text-amber-700" />
              <span>Simulate Spoken Turn</span>
            </button>

            <button
              id="patient-copy-summary-btn"
              onClick={handleCopySummary}
              className="px-3.5 py-2.5 rounded-2xl bg-teal-700 hover:bg-teal-800 text-white font-black text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer active:scale-95 shadow-xs min-h-[44px]"
            >
              {copiedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-teal-200" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Summary</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="pt-2 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {[
            { id: 'all', label: 'All Bullets', count: bullets.length },
            { id: 'Action Item', label: '📌 Action Items' },
            { id: 'Health & Nutrition', label: '🥗 Food & Meals' },
            { id: 'Preference & Comfort', label: '🌸 Comfort & Requests' },
            { id: 'Family & Memory Recall', label: '👨‍👩‍👧 Family & Memories' },
          ].map((pill) => (
            <button
              key={pill.id}
              onClick={() => setSelectedFilter(pill.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black whitespace-nowrap transition-all cursor-pointer min-h-[40px] flex items-center gap-1.5 ${
                selectedFilter === pill.id
                  ? 'bg-teal-800 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200'
              }`}
            >
              <span>{pill.label}</span>
              {pill.count !== undefined && (
                <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-white text-[11px]">
                  {pill.count}
                </span>
              )}
            </button>
          ))}
        </div>

      </div>

      {/* Bullet Points List */}
      <div className="space-y-3 sm:space-y-4">
        {filteredBullets.map((bullet) => {
          const isDone = !!completedActions[bullet.id];
          const isSpeakingThis = activeSpeechId === bullet.id;
          const isExpanded = !!expandedQuotes[bullet.id];

          return (
            <div
              key={bullet.id}
              id={`patient-bullet-card-${bullet.id}`}
              className={`p-4 sm:p-5 rounded-3xl border-2 transition-all bg-white shadow-xs ${
                isDone
                  ? 'border-emerald-300 bg-emerald-50/40 opacity-80'
                  : 'border-amber-200 hover:border-teal-400'
              }`}
            >
              <div className="flex items-start gap-3 sm:gap-4">
                
                {/* Checkbox or Category Marker */}
                {bullet.category === 'Action Item' ? (
                  <button
                    id={`patient-check-action-${bullet.id}`}
                    onClick={() => toggleActionDone(bullet.id)}
                    className={`mt-0.5 w-7 h-7 sm:w-8 sm:h-8 rounded-xl border-2 flex items-center justify-center transition-all cursor-pointer shrink-0 min-h-[28px] ${
                      isDone
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                        : 'border-amber-400 hover:border-emerald-500 bg-amber-50'
                    }`}
                    title={isDone ? 'Mark as to-do' : 'Mark completed'}
                  >
                    {isDone && <CheckCircle2 className="w-5 h-5" />}
                  </button>
                ) : (
                  <div className="p-2 sm:p-2.5 rounded-2xl bg-amber-100 border border-amber-300 shrink-0">
                    {getCategoryIcon(bullet.category)}
                  </div>
                )}

                {/* Content */}
                <div className="flex-1 min-w-0 space-y-2">
                  
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-black text-teal-800">
                        {bullet.speaker}
                      </span>
                      <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {bullet.timestamp}
                      </span>
                    </div>

                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      {bullet.category}
                    </span>
                  </div>

                  {/* Bullet description text */}
                  <p
                    className={`text-base sm:text-xl font-black leading-snug ${
                      isDone ? 'line-through text-slate-500' : 'text-slate-900'
                    }`}
                  >
                    • {bullet.bulletText}
                  </p>

                  {/* Audio read aloud button & spoken dialogue toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() => toggleExpandQuote(bullet.id)}
                      className="text-xs sm:text-sm font-black text-teal-800 hover:underline flex items-center gap-1 cursor-pointer min-h-[32px]"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{isExpanded ? 'Hide Spoken Words' : 'Show What Was Said'}</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    <button
                      id={`patient-read-bullet-${bullet.id}`}
                      onClick={() => handleSpeakBullet(bullet.id, bullet.bulletText)}
                      className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black flex items-center gap-1.5 transition-all cursor-pointer min-h-[36px] active:scale-95 ${
                        isSpeakingThis
                          ? 'bg-amber-300 text-amber-950 border-2 border-amber-500'
                          : 'bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200'
                      }`}
                    >
                      <Volume2 className={`w-4 h-4 ${isSpeakingThis ? 'animate-pulse text-amber-900' : 'text-teal-700'}`} />
                      <span>{isSpeakingThis ? 'Reading...' : 'Read to Me'}</span>
                    </button>
                  </div>

                  {/* Collapsible Original Dialogue */}
                  {isExpanded && (
                    <div className="mt-2 p-3 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs sm:text-sm text-amber-950 italic font-medium">
                      <span className="not-italic font-black text-amber-900 block mb-0.5">
                        Exact words heard:
                      </span>
                      "{bullet.verbatimQuote}"
                    </div>
                  )}

                </div>

              </div>
            </div>
          );
        })}

        {filteredBullets.length === 0 && (
          <div className="p-8 text-center bg-white rounded-3xl border-2 border-amber-200 space-y-2">
            <p className="text-lg font-black text-slate-800">No bullet points found.</p>
            <p className="text-xs sm:text-sm font-bold text-slate-500">
              Click "Simulate Spoken Turn" above to add new speech into the list.
            </p>
          </div>
        )}
      </div>

    </div>
  );
};
