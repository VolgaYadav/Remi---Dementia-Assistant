import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  Radio,
  Clock,
  Heart,
  User,
  MapPin,
  Utensils,
  Plus,
  Send,
  Trash2,
  BrainCircuit,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AmbientSpeechListenerProps {
  compact?: boolean;
}

export const AmbientSpeechListener: React.FC<AmbientSpeechListenerProps> = ({
  compact = false,
}) => {
  const {
    speechTranscripts,
    memoryInsights,
    isAmbientListeningActive,
    toggleAmbientListening,
    addSpeechTranscript,
    simulateAmbientConversationTurn,
    deleteTranscriptTurn,
  } = useApp();

  const [isBrowserRecording, setIsBrowserRecording] = useState<boolean>(false);
  const [liveInterimText, setLiveInterimText] = useState<string>('');
  const [selectedSpeaker, setSelectedSpeaker] = useState<
    'Patient (Eleanor)' | 'Caregiver (Sarah)' | 'Visitor / Family' | 'Ambient Room'
  >('Patient (Eleanor)');
  const [customSpeechInput, setCustomSpeechInput] = useState<string>('');
  const [hasSpeechRecognitionSupport, setHasSpeechRecognitionSupport] = useState<boolean>(false);

  const recognitionRef = useRef<any>(null);

  // Initialize Web Speech API if supported
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      setHasSpeechRecognitionSupport(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            const finalText = event.results[i][0].transcript.trim();
            if (finalText) {
              addSpeechTranscript(selectedSpeaker, finalText);
              setLiveInterimText('');
            }
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        setLiveInterimText(interim);
      };

      recognition.onerror = (event: any) => {
        console.warn('Ambient Speech Recognition warning/error:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setIsBrowserRecording(false);
        }
      };

      recognition.onend = () => {
        if (isAmbientListeningActive && isBrowserRecording) {
          try {
            recognition.start();
          } catch (e) {
            // Already started or restarting
          }
        } else {
          setIsBrowserRecording(false);
        }
      };

      recognitionRef.current = recognition;
    } else {
      setHasSpeechRecognitionSupport(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, [isAmbientListeningActive, selectedSpeaker]);

  const handleToggleMic = () => {
    if (!recognitionRef.current) {
      // Browser doesn't support Web Speech API; we provide the fallback simulation
      toggleAmbientListening();
      return;
    }

    if (isBrowserRecording) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      setIsBrowserRecording(false);
      toggleAmbientListening();
    } else {
      try {
        recognitionRef.current.start();
        setIsBrowserRecording(true);
        if (!isAmbientListeningActive) toggleAmbientListening();
      } catch (e) {
        console.warn('Could not start recognition:', e);
      }
    }
  };

  const handleSendManualSpeech = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSpeechInput.trim()) return;
    addSpeechTranscript(selectedSpeaker, customSpeechInput);
    setCustomSpeechInput('');
  };

  if (compact) {
    return (
      <div
        id="ambient-listener-compact-pill"
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 dark:bg-slate-800/90 text-white shadow-sm border border-slate-700/60"
      >
        <span
          className={`w-2.5 h-2.5 rounded-full ${
            isAmbientListeningActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
          }`}
        />
        <span className="text-xs font-semibold tracking-wide">
          {isAmbientListeningActive ? '24/7 Voice Listener: ACTIVE' : 'Voice Listener: Paused'}
        </span>
        <button
          id="btn-compact-toggle-mic"
          onClick={handleToggleMic}
          className="ml-1 p-1 rounded-full hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title={isAmbientListeningActive ? 'Pause Listener' : 'Resume Listener'}
        >
          {isAmbientListeningActive ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
        </button>
      </div>
    );
  }

  return (
    <div
      id="ambient-speech-listener-card"
      className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm"
    >
      {/* Header with Active Radar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
              isAmbientListeningActive
                ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400 ring-2 ring-teal-500/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
            }`}
          >
            <Radio className={`w-6 h-6 ${isAmbientListeningActive ? 'animate-pulse' : ''}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                24/7 Ambient Conversation Listener
              </h3>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  isAmbientListeningActive
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {isAmbientListeningActive ? '● LISTENING' : '○ PAUSED'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Continuously transcribes Eleanor's conversations and automatically extracts memories, family references, and preferences.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-simulate-ambient-turn"
            onClick={simulateAmbientConversationTurn}
            className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 font-semibold text-xs transition-colors flex items-center gap-1.5 border border-indigo-200/50 dark:border-indigo-800/50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Simulate Speech Turn
          </button>

          <button
            id="btn-toggle-ambient-mic"
            onClick={handleToggleMic}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm ${
              isAmbientListeningActive
                ? 'bg-teal-600 hover:bg-teal-700 text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300'
            }`}
          >
            {isAmbientListeningActive ? (
              <>
                <Mic className="w-3.5 h-3.5" />
                Listening Active
              </>
            ) : (
              <>
                <MicOff className="w-3.5 h-3.5" />
                Resume 24/7 Mic
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Audio Visualizer / Interim Subtitle */}
      {isAmbientListeningActive && (
        <div
          id="ambient-live-bar"
          className="mt-4 p-3.5 rounded-2xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200/60 dark:border-teal-800/50 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="w-1 h-3 bg-teal-500 rounded-full animate-bounce" />
              <span className="w-1 h-5 bg-teal-500 rounded-full animate-bounce [animation-delay:0.15s]" />
              <span className="w-1 h-2 bg-teal-500 rounded-full animate-bounce [animation-delay:0.3s]" />
              <span className="w-1 h-4 bg-teal-500 rounded-full animate-bounce [animation-delay:0.45s]" />
            </div>
            <span className="text-xs font-semibold text-teal-900 dark:text-teal-200">
              {liveInterimText ? (
                <span className="italic font-normal">"{liveInterimText}"</span>
              ) : (
                'Ambient room sensor ready — speak naturally or click Simulate Speech Turn.'
              )}
            </span>
          </div>
          <span className="text-[11px] font-mono text-teal-700 dark:text-teal-400 shrink-0">
            AUTO-EXTRACTION ON
          </span>
        </div>
      )}

      {/* Manual Voice/Text Input Bar */}
      <form onSubmit={handleSendManualSpeech} className="mt-4 flex flex-col sm:flex-row gap-2">
        <select
          id="select-speech-speaker"
          value={selectedSpeaker}
          onChange={(e: any) => setSelectedSpeaker(e.target.value)}
          className="px-3 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-none focus:ring-2 focus:ring-teal-500 shrink-0"
        >
          <option value="Patient (Eleanor)">Patient (Eleanor)</option>
          <option value="Caregiver (Sarah)">Caregiver (Sarah)</option>
          <option value="Visitor / Family">Visitor / Family</option>
          <option value="Ambient Room">Ambient Room</option>
        </select>
        <div className="relative flex-1 flex">
          <input
            id="input-speech-transcript-text"
            type="text"
            placeholder="Type spoken sentence to transcribe and extract valuable memory data..."
            value={customSpeechInput}
            onChange={(e) => setCustomSpeechInput(e.target.value)}
            className="w-full pl-4 pr-10 py-2.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-slate-800 dark:text-slate-100"
          />
          <button
            id="btn-submit-speech-turn"
            type="submit"
            disabled={!customSpeechInput.trim()}
            className="absolute right-1.5 top-1.5 p-1.5 rounded-lg bg-teal-600 text-white hover:bg-teal-700 disabled:opacity-40 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {/* Extracted Memory Insights Highlight Carousel */}
      {memoryInsights.length > 0 && (
        <div id="ambient-insights-section" className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h4 className="text-xs uppercase tracking-wider font-bold text-slate-700 dark:text-slate-300">
                AI Auto-Extracted Memory Insights ({memoryInsights.length})
              </h4>
            </div>
            <span className="text-[11px] text-slate-400">Stored to Daily Journal & Cloud</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {memoryInsights.slice(0, 4).map((ins) => (
              <div
                key={ins.id}
                className="p-3.5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200 line-clamp-1">
                      {ins.topic}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 shrink-0">
                      {ins.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                    {ins.narrativeSummary}
                  </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-indigo-100/60 dark:border-indigo-900/40 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <User className="w-3 h-3 text-indigo-500" />
                    <span>{ins.associatedPeople.join(', ')}</span>
                  </div>
                  <span>{ins.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Live Conversation Stream (Transcript Feed) */}
      <div id="ambient-transcript-feed" className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <h4 className="text-xs uppercase tracking-wider font-bold text-slate-700 dark:text-slate-300">
              Live Ambient Speech Feed ({speechTranscripts.length} turns)
            </h4>
          </div>
        </div>

        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {speechTranscripts.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs">
              No conversations recorded yet. Start talking or click "Simulate Speech Turn".
            </div>
          ) : (
            speechTranscripts.map((turn) => (
              <div
                key={turn.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  turn.speaker.includes('Eleanor')
                    ? 'bg-teal-50/40 dark:bg-teal-950/20 border-teal-100 dark:border-teal-900/40'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold ${
                        turn.speaker.includes('Eleanor')
                          ? 'text-teal-700 dark:text-teal-300'
                          : 'text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {turn.speaker}
                    </span>
                    <span className="text-[10px] text-slate-400">{turn.timestamp}</span>
                  </div>
                  <button
                    onClick={() => deleteTranscriptTurn(turn.id)}
                    className="text-slate-400 hover:text-rose-500 p-1 transition-colors"
                    title="Delete entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  "{turn.text}"
                </p>

                {/* Tags for extracted entities */}
                {turn.extractedValuableData && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {turn.extractedValuableData.peopleMentioned?.map((p, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold bg-indigo-100/70 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 rounded-md"
                      >
                        <User className="w-2.5 h-2.5" /> {p}
                      </span>
                    ))}
                    {turn.extractedValuableData.placesMentioned?.map((pl, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold bg-emerald-100/70 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md"
                      >
                        <MapPin className="w-2.5 h-2.5" /> {pl}
                      </span>
                    ))}
                    {turn.extractedValuableData.preferencesMentioned?.map((pref, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold bg-amber-100/70 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-md"
                      >
                        <Utensils className="w-2.5 h-2.5" /> {pref}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
