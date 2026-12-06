import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Volume2, VolumeX, Heart, Wind, Play, Pause, RefreshCw } from 'lucide-react';

export const PatientCalmView: React.FC = () => {
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold' | 'Exhale'>('Inhale');
  const [breathSeconds, setBreathSeconds] = useState(4);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [selectedSound, setSelectedSound] = useState<'rain' | 'waves' | 'chimes'>('waves');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorNodesRef = useRef<any[]>([]);

  // Breathing loop timer
  useEffect(() => {
    let timer: any;
    let phase = 'Inhale';
    let count = 4;

    const interval = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        if (phase === 'Inhale') {
          phase = 'Hold';
          count = 4;
        } else if (phase === 'Hold') {
          phase = 'Exhale';
          count = 4;
        } else {
          phase = 'Inhale';
          count = 4;
        }
        setBreathPhase(phase as any);
      }
      setBreathSeconds(count);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Web Audio Synth for soothing soundscapes
  const startSound = (soundType: 'rain' | 'waves' | 'chimes') => {
    try {
      stopSound();
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      if (soundType === 'waves' || soundType === 'rain') {
        // Pink / White noise generator with slow LFO filter for waves
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(soundType === 'waves' ? 300 : 800, ctx.currentTime);

        // LFO for wave modulation
        const lfo = ctx.createOscillator();
        lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // slow wave surge
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(250, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.08, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);
        whiteNoise.start();

        oscillatorNodesRef.current = [whiteNoise, lfo, ctx];
      } else {
        // Gentle Chimes (harmonic gentle sine tones)
        const chord = [261.63, 329.63, 392.00, 523.25]; // C Major
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime);

          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.02, ctx.currentTime);

          // Subtle vibrato
          const vibrato = ctx.createOscillator();
          vibrato.frequency.setValueAtTime(0.2 + idx * 0.05, ctx.currentTime);
          const vibGain = ctx.createGain();
          vibGain.gain.setValueAtTime(1.5, ctx.currentTime);
          vibrato.connect(vibGain);
          vibGain.connect(osc.frequency);
          vibrato.start();

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();

          oscillatorNodesRef.current.push(osc, vibrato);
        });
        oscillatorNodesRef.current.push(ctx);
      }

      setIsPlayingAudio(true);
    } catch (e) {
      console.warn('Audio synthesis initialized with error:', e);
    }
  };

  const stopSound = () => {
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch (e) {}
      audioCtxRef.current = null;
    }
    oscillatorNodesRef.current = [];
    setIsPlayingAudio(false);
  };

  const toggleAudio = (sound: 'rain' | 'waves' | 'chimes') => {
    if (isPlayingAudio && selectedSound === sound) {
      stopSound();
    } else {
      setSelectedSound(sound);
      startSound(sound);
    }
  };

  useEffect(() => {
    return () => {
      stopSound();
    };
  }, []);

  return (
    <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-in fade-in duration-200">
      {/* Title */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md">
        <div className="flex items-center gap-3 pb-1">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-teal-100 flex items-center justify-center text-teal-800 flex-shrink-0">
            <Wind className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-black text-slate-900 leading-tight">
              Calm & Breathing Space
            </h2>
            <p className="text-xs sm:text-base font-bold text-slate-600">
              Gentle breathing exercise and soothing sounds to help you feel relaxed and safe.
            </p>
          </div>
        </div>
      </div>

      {/* Breathing Circle Card */}
      <div className="bg-gradient-to-b from-teal-900 via-slate-900 to-slate-950 text-white rounded-2xl sm:rounded-3xl lg:rounded-4xl p-5 sm:p-10 lg:p-14 text-center shadow-xl space-y-4 sm:space-y-6 lg:space-y-8 flex flex-col items-center justify-center border-3 sm:border-4 border-teal-700/50">
        <div className="space-y-1.5 sm:space-y-2">
          <span className="px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-teal-800/80 text-teal-200 text-xs sm:text-sm font-black uppercase tracking-wider">
            Relaxation Exercise
          </span>
          <h3 className="text-2xl sm:text-4xl lg:text-5xl font-black text-teal-100 leading-tight">
            Follow the Gentle Circle
          </h3>
        </div>

        {/* Dynamic Visual Breathing Circle */}
        <div className="relative flex items-center justify-center w-48 h-48 sm:w-72 sm:h-72 lg:w-80 lg:h-80 my-2 sm:my-4">
          <div
            className={`w-full h-full rounded-full border-3 sm:border-4 border-teal-300 flex items-center justify-center shadow-2xl transition-all duration-1000 ${
              breathPhase === 'Inhale'
                ? 'scale-110 bg-teal-500/30 border-teal-300 shadow-teal-400/40'
                : breathPhase === 'Hold'
                ? 'scale-105 bg-amber-500/20 border-amber-300 shadow-amber-400/30'
                : 'scale-90 bg-teal-800/20 border-teal-500 shadow-teal-900/30'
            }`}
          >
            <div className="text-center space-y-0.5 sm:space-y-1">
              <span className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-wide text-white uppercase block">
                {breathPhase}
              </span>
              <span className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-teal-200">
                {breathSeconds}s
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm sm:text-xl lg:text-2xl font-bold text-teal-200 max-w-lg leading-relaxed">
          {breathPhase === 'Inhale' && '🌸 Breathe in gently through your nose...'}
          {breathPhase === 'Hold' && '✨ Hold your breath comfortably...'}
          {breathPhase === 'Exhale' && '🍃 Slowly breathe out through your mouth...'}
        </p>
      </div>

      {/* Soothing Sounds Player */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-slate-200 shadow-md space-y-3 sm:space-y-4">
        <div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            Play Soothing Ambient Sounds
          </h3>
          <p className="text-xs sm:text-base font-bold text-slate-600">
            Tap any sound to play calming ambient white noise or chimes in your room.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-1 sm:pt-2">
          <button
            onClick={() => toggleAudio('waves')}
            className={`p-4 sm:p-6 rounded-xl sm:rounded-2xl border-2 text-center transition-all cursor-pointer font-black text-base sm:text-xl flex flex-col items-center justify-center gap-1.5 sm:gap-2 min-h-[90px] sm:min-h-[120px] active:scale-95 ${
              isPlayingAudio && selectedSound === 'waves'
                ? 'bg-teal-700 text-white border-teal-800 shadow-lg'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
            }`}
          >
            <span className="text-3xl sm:text-4xl">🌊</span>
            <span>Ocean Waves</span>
            <span className="text-[11px] sm:text-xs font-bold opacity-80">
              {isPlayingAudio && selectedSound === 'waves' ? 'Playing (Tap to stop)' : 'Tap to Play'}
            </span>
          </button>

          <button
            onClick={() => toggleAudio('rain')}
            className={`p-4 sm:p-6 rounded-xl sm:rounded-2xl border-2 text-center transition-all cursor-pointer font-black text-base sm:text-xl flex flex-col items-center justify-center gap-1.5 sm:gap-2 min-h-[90px] sm:min-h-[120px] active:scale-95 ${
              isPlayingAudio && selectedSound === 'rain'
                ? 'bg-teal-700 text-white border-teal-800 shadow-lg'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
            }`}
          >
            <span className="text-3xl sm:text-4xl">🌧️</span>
            <span>Gentle Rain</span>
            <span className="text-[11px] sm:text-xs font-bold opacity-80">
              {isPlayingAudio && selectedSound === 'rain' ? 'Playing (Tap to stop)' : 'Tap to Play'}
            </span>
          </button>

          <button
            onClick={() => toggleAudio('chimes')}
            className={`p-4 sm:p-6 rounded-xl sm:rounded-2xl border-2 text-center transition-all cursor-pointer font-black text-base sm:text-xl flex flex-col items-center justify-center gap-1.5 sm:gap-2 min-h-[90px] sm:min-h-[120px] active:scale-95 ${
              isPlayingAudio && selectedSound === 'chimes'
                ? 'bg-teal-700 text-white border-teal-800 shadow-lg'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-300'
            }`}
          >
            <span className="text-3xl sm:text-4xl">🔔</span>
            <span>Peaceful Chimes</span>
            <span className="text-[11px] sm:text-xs font-bold opacity-80">
              {isPlayingAudio && selectedSound === 'chimes' ? 'Playing (Tap to stop)' : 'Tap to Play'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
