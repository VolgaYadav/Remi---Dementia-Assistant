import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ListChecks,
  Sparkles,
  Search,
  Copy,
  CheckCircle2,
  Clock,
  MessageSquare,
  Heart,
  Utensils,
  Smile,
  ShieldCheck,
  Plus,
  RefreshCw,
  Radio,
  Share2,
  Volume2,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  Tag,
  Mic,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ConversationBulletPoint,
  ConversationBulletCategory,
  ReminderCategory,
} from '../../types';
import {
  convertTranscriptsToBulletPoints,
  generateBulletSummaryMarkdown,
} from '../../utils/conversationBulletExtractor';

interface ConversationBulletSummaryTabProps {
  onOpenAddReminderModal?: (prefill?: {
    title: string;
    category: ReminderCategory;
    time: string;
    instructions: string;
  }) => void;
}

export const ConversationBulletSummaryTab: React.FC<ConversationBulletSummaryTabProps> = ({
  onOpenAddReminderModal,
}) => {
  const {
    speechTranscripts,
    isAmbientListeningActive,
    toggleAmbientListening,
    simulateAmbientConversationTurn,
    addSpeechTranscript,
    addReminder,
    patient,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewGrouping, setViewGrouping] = useState<'category' | 'time'>('category');
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [expandedQuotes, setExpandedQuotes] = useState<Record<string, boolean>>({});
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({});
  const [isAddNoteModalOpen, setIsAddNoteModalOpen] = useState(false);
  const [customNoteSpeaker, setCustomNoteSpeaker] = useState<
    'Patient (Eleanor)' | 'Caregiver (Sarah)' | 'Visitor / Family' | 'Ambient Room'
  >('Patient (Eleanor)');
  const [customNoteText, setCustomNoteText] = useState('');
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);

  // Convert raw transcripts to bullet points
  const rawBullets = useMemo(() => {
    return convertTranscriptsToBulletPoints(speechTranscripts);
  }, [speechTranscripts]);

  // Handle completed checkbox
  const toggleCompleteBullet = (id: string) => {
    setCompletedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Toggle expanded quote
  const toggleExpandQuote = (id: string) => {
    setExpandedQuotes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Text-to-speech for bullet point
  const handleSpeakBullet = (id: string, text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.onend = () => setActiveSpeechId(null);
      utterance.onerror = () => setActiveSpeechId(null);
      setActiveSpeechId(id);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Re-synthesize animation
  const handleResynthesize = () => {
    setIsSynthesizing(true);
    setTimeout(() => {
      setIsSynthesizing(false);
    }, 600);
  };

  // Copy full digest to clipboard
  const handleCopyDigest = async () => {
    const md = generateBulletSummaryMarkdown(rawBullets, patient.fullName);
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(md);
      }
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2500);
    } catch (e) {
      console.warn('Could not copy to clipboard:', e);
    }
  };

  // Quick convert bullet into reminder
  const handleCreateReminderFromBullet = (bullet: ConversationBulletPoint) => {
    if (bullet.suggestedReminder) {
      if (onOpenAddReminderModal) {
        onOpenAddReminderModal(bullet.suggestedReminder);
      } else {
        addReminder({
          title: bullet.suggestedReminder.title,
          date: 'Today',
          time: bullet.suggestedReminder.time,
          category: bullet.suggestedReminder.category,
          priority: 'Important',
          status: 'Active',
          instructions: bullet.suggestedReminder.instructions,
        });
      }
    } else {
      addReminder({
        title: bullet.bulletText.slice(0, 50),
        date: 'Today',
        time: '02:00 PM',
        category: 'General',
        priority: 'Normal',
        status: 'Active',
        instructions: `Originated from conversation with ${bullet.speaker}: "${bullet.verbatimQuote}"`,
      });
    }
  };

  // Save custom spoken observation note
  const handleSaveCustomNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customNoteText.trim()) return;
    addSpeechTranscript(customNoteSpeaker, customNoteText.trim());
    setCustomNoteText('');
    setIsAddNoteModalOpen(false);
  };

  // Filtered bullets
  const filteredBullets = useMemo(() => {
    return rawBullets.filter((b) => {
      const matchesCat =
        selectedCategory === 'all' ||
        b.category === selectedCategory ||
        (selectedCategory === 'Action Item' && b.category === 'Action Item');

      const matchesSearch =
        !searchQuery.trim() ||
        b.bulletText.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.verbatimQuote.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.speaker.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCat && matchesSearch;
    });
  }, [rawBullets, selectedCategory, searchQuery]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: rawBullets.length,
      'Action Item': 0,
      'Health & Nutrition': 0,
      'Preference & Comfort': 0,
      'Family & Memory Recall': 0,
      'Emotional Well-Being': 0,
    };
    rawBullets.forEach((b) => {
      if (counts[b.category] !== undefined) {
        counts[b.category]++;
      }
    });
    return counts;
  }, [rawBullets]);

  const getCategoryIcon = (category: ConversationBulletCategory) => {
    switch (category) {
      case 'Action Item':
        return <ListChecks className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'Health & Nutrition':
        return <Utensils className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'Preference & Comfort':
        return <Heart className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case 'Family & Memory Recall':
        return <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />;
      case 'Emotional Well-Being':
        return <Smile className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      default:
        return <MessageSquare className="w-4 h-4 text-slate-600 dark:text-slate-400" />;
    }
  };

  const getCategoryBadgeClass = (category: ConversationBulletCategory) => {
    switch (category) {
      case 'Action Item':
        return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800';
      case 'Health & Nutrition':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800';
      case 'Preference & Comfort':
        return 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/70 dark:text-purple-300 dark:border-purple-800';
      case 'Family & Memory Recall':
        return 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800';
      case 'Emotional Well-Being':
        return 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800';
      default:
        return 'bg-slate-50 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    }
  };

  // Grouping by category
  const categoriesList: ConversationBulletCategory[] = [
    'Action Item',
    'Health & Nutrition',
    'Preference & Comfort',
    'Family & Memory Recall',
    'Emotional Well-Being',
    'Safety & Routine',
  ];

  return (
    <div id="conversation-bullet-summary-view" className="space-y-6">
      
      {/* Top Banner & Control Deck */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-7 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
        {/* Subtle ambient background glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/80 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                24/7 Conversation Intelligence
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isAmbientListeningActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                  }`}
                />
                {isAmbientListeningActive ? 'Listener: 24/7 Active' : 'Listener: Paused'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              24/7 Conversation Bullet Points
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-2xl font-medium leading-relaxed">
              Continuous ambient room audio and conversations automatically synthesized into structured, actionable bullet points, categorized for rapid caregiver review.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              id="btn-simulate-convo-turn"
              onClick={simulateAmbientConversationTurn}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer active:scale-95 shadow-2xs"
              title="Simulate a new real-time conversation snippet from the patient room"
            >
              <Radio className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <span>Simulate Spoken Turn</span>
            </button>

            <button
              id="btn-resynthesize-bullets"
              onClick={handleResynthesize}
              disabled={isSynthesizing}
              className="px-3.5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/70 dark:hover:bg-teal-900 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer active:scale-95 shadow-2xs"
            >
              <RefreshCw className={`w-4 h-4 ${isSynthesizing ? 'animate-spin' : ''}`} />
              <span>{isSynthesizing ? 'Synthesizing...' : 'Re-synthesize'}</span>
            </button>

            <button
              id="btn-copy-digest"
              onClick={handleCopyDigest}
              className="px-3.5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer active:scale-95 shadow-sm shadow-teal-700/20"
            >
              {copiedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-teal-200" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Bullet Digest</span>
                </>
              )}
            </button>

            <button
              id="btn-add-observation-note"
              onClick={() => setIsAddNoteModalOpen(true)}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-slate-200 dark:text-slate-900 font-bold text-sm flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs"
              title="Add Spoken Note"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Spoken Note</span>
            </button>
          </div>

        </div>

        {/* Executive Summary Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-slate-200/80 dark:border-slate-800">
          
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
              Total Bullet Points
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {rawBullets.length}
              </span>
              <span className="text-xs text-teal-600 dark:text-teal-400 font-bold">
                From {speechTranscripts.length} dialogue turns
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/50">
            <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider block">
              Action Items
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-amber-900 dark:text-amber-200">
                {categoryCounts['Action Item']}
              </span>
              <span className="text-xs text-amber-700 dark:text-amber-400 font-bold">
                Tasks & follow-ups
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/50">
            <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
              Health & Diet Points
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-emerald-900 dark:text-emerald-200">
                {categoryCounts['Health & Nutrition']}
              </span>
              <span className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
                Appetite & comfort
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/70 dark:border-purple-900/50">
            <span className="text-[11px] font-bold text-purple-800 dark:text-purple-300 uppercase tracking-wider block">
              Memory Recalls
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-purple-900 dark:text-purple-200">
                {categoryCounts['Family & Memory Recall']}
              </span>
              <span className="text-xs text-purple-700 dark:text-purple-400 font-bold">
                Family & nostalgia
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-2.5 sm:p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
        
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="bullet-search-input"
            type="text"
            placeholder="Search bullet points, names, foods, requests..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600"
            >
              Clear
            </button>
          )}
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1.5 shrink-0 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            id="view-mode-category"
            onClick={() => setViewGrouping('category')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewGrouping === 'category'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            Group by Category
          </button>
          <button
            id="view-mode-time"
            onClick={() => setViewGrouping('time')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewGrouping === 'time'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            All Sequential
          </button>
        </div>

      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
        {[
          { id: 'all', label: 'All Bullets', count: categoryCounts.all },
          { id: 'Action Item', label: '📌 Action Items', count: categoryCounts['Action Item'] },
          { id: 'Health & Nutrition', label: '🥗 Health & Nutrition', count: categoryCounts['Health & Nutrition'] },
          { id: 'Preference & Comfort', label: '🌸 Preferences & Comfort', count: categoryCounts['Preference & Comfort'] },
          { id: 'Family & Memory Recall', label: '👨‍👩‍👧 Family & Memories', count: categoryCounts['Family & Memory Recall'] },
          { id: 'Emotional Well-Being', label: '💡 Mood & State', count: categoryCounts['Emotional Well-Being'] },
        ].map((pill) => (
          <button
            key={pill.id}
            id={`filter-pill-${pill.id.toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => setSelectedCategory(pill.id)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === pill.id
                ? 'bg-teal-700 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <span>{pill.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                selectedCategory === pill.id
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {pill.count}
            </span>
          </button>
        ))}
      </div>

      {/* Bullet Points Container */}
      {viewGrouping === 'category' ? (
        // Grouped by Category Section
        <div className="space-y-6">
          {categoriesList.map((cat) => {
            const categoryItems = filteredBullets.filter((b) => b.category === cat);
            if (categoryItems.length === 0) return null;

            return (
              <div
                key={cat}
                id={`bullet-category-section-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4"
              >
                {/* Category Section Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                      {getCategoryIcon(cat)}
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                        {cat}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {categoryItems.length} distilled {categoryItems.length === 1 ? 'bullet' : 'bullets'}
                      </p>
                    </div>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${getCategoryBadgeClass(cat)}`}>
                    {cat}
                  </span>
                </div>

                {/* Bullets List */}
                <div className="space-y-3">
                  {categoryItems.map((bullet) => (
                    <BulletItemCard
                      key={bullet.id}
                      bullet={bullet}
                      isCompleted={!!completedItems[bullet.id]}
                      onToggleComplete={() => toggleCompleteBullet(bullet.id)}
                      isQuoteExpanded={!!expandedQuotes[bullet.id]}
                      onToggleExpandQuote={() => toggleExpandQuote(bullet.id)}
                      isSpeaking={activeSpeechId === bullet.id}
                      onSpeak={() => handleSpeakBullet(bullet.id, bullet.bulletText)}
                      onCreateReminder={() => handleCreateReminderFromBullet(bullet)}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // Sequential List
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              All Sequential Bullet Points ({filteredBullets.length})
            </h3>
            <span className="text-xs text-slate-500">Sorted chronologically by source dialogue</span>
          </div>

          {filteredBullets.map((bullet) => (
            <BulletItemCard
              key={bullet.id}
              bullet={bullet}
              isCompleted={!!completedItems[bullet.id]}
              onToggleComplete={() => toggleCompleteBullet(bullet.id)}
              isQuoteExpanded={!!expandedQuotes[bullet.id]}
              onToggleExpandQuote={() => toggleExpandQuote(bullet.id)}
              isSpeaking={activeSpeechId === bullet.id}
              onSpeak={() => handleSpeakBullet(bullet.id, bullet.bulletText)}
              onCreateReminder={() => handleCreateReminderFromBullet(bullet)}
            />
          ))}
        </div>
      )}

      {/* Empty State if no matches */}
      {filteredBullets.length === 0 && (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Search className="w-6 h-6" />
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            No bullet points found
          </h4>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            Try adjusting your search terms or category filter, or click "Simulate Spoken Turn" to generate new room conversation turns.
          </p>
        </div>
      )}

      {/* Modal: Add Spoken Observation Note */}
      {isAddNoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                  <Mic className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Add Spoken Conversation Note
                </h3>
              </div>
              <button
                onClick={() => setIsAddNoteModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCustomNote} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Speaker
                </label>
                <select
                  value={customNoteSpeaker}
                  onChange={(e) => setCustomNoteSpeaker(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="Patient (Eleanor)">Patient (Eleanor)</option>
                  <option value="Caregiver (Sarah)">Caregiver (Sarah)</option>
                  <option value="Visitor / Family">Visitor / Family</option>
                  <option value="Ambient Room">Ambient Room</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Conversation / Dialogue Spoken
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g., Mom said she would love some warm herbal tea and asked if Lucas called today..."
                  value={customNoteText}
                  onChange={(e) => setCustomNoteText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddNoteModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs sm:text-sm cursor-pointer shadow-sm"
                >
                  Convert & Add to Digest
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
};

// ─── Sub-Component: Bullet Item Card ───────────────────────────────
interface BulletItemCardProps {
  bullet: ConversationBulletPoint;
  isCompleted: boolean;
  onToggleComplete: () => void;
  isQuoteExpanded: boolean;
  onToggleExpandQuote: () => void;
  isSpeaking: boolean;
  onSpeak: () => void;
  onCreateReminder: () => void;
}

const BulletItemCard: React.FC<BulletItemCardProps> = ({
  bullet,
  isCompleted,
  onToggleComplete,
  isQuoteExpanded,
  onToggleExpandQuote,
  isSpeaking,
  onSpeak,
  onCreateReminder,
}) => {
  return (
    <div
      id={`bullet-card-${bullet.id}`}
      className={`p-4 rounded-2xl border transition-all duration-200 ${
        isCompleted
          ? 'bg-slate-50/70 dark:bg-slate-850/50 border-slate-200/50 dark:border-slate-800/50 opacity-75'
          : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/80 hover:border-teal-500/40 hover:shadow-2xs'
      }`}
    >
      <div className="flex items-start gap-3">
        
        {/* Bullet Checkbox / Bullet Point Marker */}
        {bullet.category === 'Action Item' ? (
          <button
            id={`check-bullet-${bullet.id}`}
            onClick={onToggleComplete}
            className={`mt-0.5 w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer shrink-0 ${
              isCompleted
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'border-slate-300 dark:border-slate-600 hover:border-emerald-500'
            }`}
            title={isCompleted ? 'Mark pending' : 'Mark action completed'}
          >
            {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
          </button>
        ) : (
          <div className="mt-1 w-2.5 h-2.5 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0" />
        )}

        {/* Main Bullet Content */}
        <div className="flex-1 min-w-0 space-y-1.5">
          
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <span className="font-black text-teal-700 dark:text-teal-400">{bullet.speaker}</span>
              </span>
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {bullet.timestamp}
              </span>
            </div>

            {/* Tags / Badges */}
            <div className="flex flex-wrap items-center gap-1.5">
              {bullet.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Bullet Text */}
          <p
            className={`text-sm sm:text-base font-semibold leading-relaxed ${
              isCompleted
                ? 'line-through text-slate-500 dark:text-slate-500'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {bullet.bulletText}
          </p>

          {/* Interactive Row: TTS, Verbatim Quote Toggle, Schedule Reminder Button */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            
            {/* Left: Verbatim Dialogue Toggle */}
            <button
              onClick={onToggleExpandQuote}
              className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{isQuoteExpanded ? 'Hide Spoken Quote' : 'View Spoken Quote'}</span>
              {isQuoteExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={onSpeak}
                className={`p-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  isSpeaking
                    ? 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200'
                    : 'text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-700'
                }`}
                title="Read bullet point aloud"
              >
                <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'animate-pulse' : ''}`} />
              </button>

              {bullet.category === 'Action Item' && (
                <button
                  id={`btn-schedule-reminder-${bullet.id}`}
                  onClick={onCreateReminder}
                  className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/80 dark:hover:bg-teal-900 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-300 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                >
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>Set as Reminder</span>
                </button>
              )}
            </div>

          </div>

          {/* Collapsible Verbatim Spoken Transcript Snippet */}
          <AnimatePresence>
            {isQuoteExpanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 overflow-hidden"
              >
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-700 dark:text-slate-300 italic">
                  <span className="font-bold not-italic text-slate-500 dark:text-slate-400 block mb-0.5">
                    Original Room Audio Transcript:
                  </span>
                  "{bullet.verbatimQuote}"
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </div>
  );
};
