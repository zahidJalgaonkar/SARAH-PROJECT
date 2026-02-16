
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { SARAH_SYSTEM_INSTRUCTION } from '../constants';
import { createPcmBlob, decode, decodeAudioData } from '../services/audio';
import SarahAvatar from './SarahAvatar';
import { Mic, MicOff, X, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { Level } from '../types';

interface VoiceSessionProps {
  level: Level;
  onClose: () => void;
  onComplete: () => void;
}

const VoiceSession: React.FC<VoiceSessionProps> = ({ level, onClose, onComplete }) => {
  const [isConnecting, setIsConnecting] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [lastUserText, setLastUserText] = useState('');
  const [lastSarahText, setLastSarahText] = useState('');

  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sessionRef = useRef<any>(null);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const connect = useCallback(async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = inputCtx;
      outputAudioContextRef.current = outputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }, // Kore sounds very clear for teachers
          },
          systemInstruction: `${SARAH_SYSTEM_INSTRUCTION}\n\nCurrent Lesson: ${level.title}\nDifficulty: ${level.difficulty}\nTopic: ${level.description}`,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            console.log('Sarah session opened');
            setIsConnecting(false);
            
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => {
                if (sessionRef.current) {
                  session.sendRealtimeInput({ media: pcmBlob });
                }
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle Sarah's audio output
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              setIsSpeaking(true);
              const outputCtx = outputAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              
              const audioBuffer = await decodeAudioData(decode(base64Audio), outputCtx, 24000, 1);
              const source = outputCtx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputCtx.destination);
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setIsSpeaking(false);
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            // Transcriptions
            if (message.serverContent?.outputTranscription) {
              setLastSarahText(prev => prev + message.serverContent!.outputTranscription!.text);
            }
            if (message.serverContent?.inputTranscription) {
              setLastUserText(prev => prev + message.serverContent!.inputTranscription!.text);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setIsSpeaking(false);
            }
          },
          onerror: (e) => {
            console.error('Session error:', e);
            setError('Connection lost. Please try again.');
          },
          onclose: () => {
            console.log('Sarah session closed');
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error('Failed to start session:', err);
      setError('Could not access microphone or connect to Sarah.');
      setIsConnecting(false);
    }
  }, [level]);

  useEffect(() => {
    connect();
    return () => {
      if (sessionRef.current) sessionRef.current.close();
      if (audioContextRef.current) audioContextRef.current.close();
      if (outputAudioContextRef.current) outputAudioContextRef.current.close();
    };
  }, [connect]);

  if (error) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Oops! Something went wrong</h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <button 
          onClick={onClose}
          className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-200"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b">
        <div className="flex flex-col">
          <h2 className="font-bold text-lg">{level.title}</h2>
          <span className="text-xs text-gray-500 uppercase tracking-widest">{level.category}</span>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
          <X className="w-6 h-6 text-gray-500" />
        </button>
      </div>

      {/* Main Interaction Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-2xl mx-auto w-full">
        {isConnecting ? (
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500 animate-pulse">Sarah is preparing your lesson...</p>
          </div>
        ) : (
          <>
            <SarahAvatar isSpeaking={isSpeaking} isListening={!isSpeaking} />
            
            <div className="mt-12 w-full space-y-8">
              {/* Sarah's Subtitles */}
              <div className="bg-indigo-50 p-6 rounded-3xl border border-indigo-100">
                <p className="text-xs font-bold text-indigo-400 uppercase mb-2">Sarah said:</p>
                <p className="text-lg md:text-xl text-gray-800 font-medium">
                  {lastSarahText || "Hi! I'm Sarah. Ready to start today's lesson?"}
                </p>
              </div>

              {/* User Input Visualizer */}
              <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 min-h-[100px] flex flex-col justify-center">
                <p className="text-xs font-bold text-gray-400 uppercase mb-2">You said:</p>
                <p className={`text-lg md:text-xl font-medium ${lastUserText ? 'text-gray-800' : 'text-gray-300 italic'}`}>
                  {lastUserText || "Listening for your voice..."}
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer Controls */}
      <div className="p-8 border-t bg-gray-50 flex justify-center space-x-4">
        <button 
          onClick={onComplete}
          className="flex items-center space-x-2 bg-indigo-600 text-white px-10 py-4 rounded-full font-bold shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-95"
        >
          <span>Finish Lesson</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default VoiceSession;
