import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Bot,
  Globe2,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Trash2,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CHALLENGES } from '../data/challenges';
import { askTutorApi } from '../services/api';
import {
  ApiHealthStatus,
  StudentProfile,
  TutorLanguage,
  TutorMessage,
} from '../types/edunexus';
import { createId } from '../utils/storage';
import { GlassCard } from './GlassCard';

interface EduNexusTutorProps {
  student: StudentProfile;
  messages: TutorMessage[];
  onAddMessages: (newMsgs: TutorMessage[]) => void;
  onClearHistory: () => void;
  initialChallengeId?: string | null;
  defaultLanguage: TutorLanguage;
  preferDemoMode: boolean;
  apiHealth: ApiHealthStatus;
}

const LANG_CONFIG: Record<
  TutorLanguage,
  {
    label: string;
    native: string;
    speechLocale: string;
    placeholder: string;
    quickPrompts: string[];
  }
> = {
  en: {
    label: 'English',
    native: 'English',
    speechLocale: 'en-US',
    placeholder: 'Ask anything or practice explaining a concept in English...',
    quickPrompts: [
      'Explain artificial intelligence simply.',
      'Explain the active challenge and how to approach it.',
      'How do I think about low-budget business ideas?',
    ],
  },
  bn: {
    label: 'Bengali',
    native: 'বাংলা',
    speechLocale: 'bn-IN',
    placeholder: 'বাংলায় যেকোনো প্রশ্ন লিখুন বা মাইক্রোফোনে বলুন...',
    quickPrompts: [
      'কৃত্রিম বুদ্ধিমত্তা (AI) সহজ ভাষায় বুঝিয়ে বলো।',
      'বাংলায় বুঝিয়ে বলো।',
      'কম বাজেটে স্থানীয় দোকান কীভাবে বাঁচানো যায়—কীভাবে ভাবব?',
    ],
  },
  hi: {
    label: 'Hindi',
    native: 'हिन्दी',
    speechLocale: 'hi-IN',
    placeholder: 'हिन्दी में अपना सवाल लिखें या माइक से बोलें...',
    quickPrompts: [
      'आर्टिफिशियल इंटेलिजेंस (AI) सरल भाषा में समझाओ।',
      'अब इसे हिंदी में समझाओ।',
      'कम बजट में ग्राहक बढ़ाने के तरीके कैसे सोचें?',
    ],
  },
};

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function getSpeechRecognition(): SpeechRecognitionCtor | null {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export const EduNexusTutor: React.FC<EduNexusTutorProps> = ({
  student,
  messages,
  onAddMessages,
  onClearHistory,
  initialChallengeId = null,
  defaultLanguage,
  preferDemoMode,
  apiHealth,
}) => {
  const [language, setLanguage] = useState<TutorLanguage>(defaultLanguage);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(
    initialChallengeId || ''
  );
  const [inputText, setInputText] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);

  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const speechSupported = Boolean(getSpeechRecognition());
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (initialChallengeId) setSelectedChallengeId(initialChallengeId);
  }, [initialChallengeId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  useEffect(() => {
    if (!ttsSupported) return;
    const loadVoices = () => setAvailableVoices(window.speechSynthesis.getVoices() || []);
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [ttsSupported]);

  const stopSpeaking = () => {
    if (ttsSupported) window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
  };

  const handlePlayAudio = (msg: TutorMessage) => {
    setTtsNotice(null);
    if (!ttsSupported) {
      setTtsNotice(
        'Voice output (Speech Synthesis) is unsupported in your current browser. Please read the text response above.'
      );
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = msg.content.replace(/\*\*/g, '').replace(/\[DEMO MODE[^\]]*\]/g, '').trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const targetPrefix = msg.language === 'bn' ? 'bn' : msg.language === 'hi' ? 'hi' : 'en';
    utterance.lang = LANG_CONFIG[msg.language].speechLocale;

    const matchedVoice =
      availableVoices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix)) || null;
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    } else if (msg.language !== 'en') {
      setTtsNotice(
        `No native ${LANG_CONFIG[msg.language].native} speech voice detected on this browser/OS. Full text remains available.`
      );
    }

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => {
      setSpeakingMsgId(null);
      setTtsNotice(`Unable to play ${LANG_CONFIG[msg.language].native} audio in this browser.`);
    };

    setSpeakingMsgId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  };

  const startListening = () => {
    setVoiceError(null);
    const SpeechRec = getSpeechRecognition();
    if (!SpeechRec) {
      setVoiceError(
        'Voice input (Web Speech API) is not supported on this browser. Please type your message below.'
      );
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = LANG_CONFIG[language].speechLocale;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        const cleaned = transcript.trim();
        if (cleaned) {
          setSpeechTranscript(cleaned);
          setInputText(cleaned);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        const code = event.error;
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          setVoiceError('Microphone permission denied. Allow mic access or type below.');
        } else if (code === 'audio-capture') {
          setVoiceError('No working microphone detected.');
        } else if (code === 'no-speech') {
          setVoiceError(`No speech detected in ${LANG_CONFIG[language].native}.`);
        } else {
          setVoiceError(`Voice recognition error (${code}). Please type your message.`);
        }
      };

      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      setSpeechTranscript('');
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('Could not start microphone capture. Please use text input.');
    }
  };

  const sendMessage = async (overrideText?: string, forceDemo = false) => {
    const text = (overrideText ?? inputText).trim();
    if (!text || isThinking) return;

    setTutorError(null);
    if (isListening) stopListening();

    const userMsg: TutorMessage = {
      id: createId('msg'),
      role: 'user',
      content: text,
      language,
      timestamp: new Date().toISOString(),
      challengeId: selectedChallengeId || undefined,
    };

    const nextHistory = [...messages, userMsg];
    onAddMessages([userMsg]);
    if (!overrideText) {
      setInputText('');
      setSpeechTranscript('');
    }

    setIsThinking(true);
    try {
      const activeChallenge = CHALLENGES.find((c) => c.id === selectedChallengeId) || null;
      const res = await askTutorApi({
        messages: nextHistory,
        language,
        studentProfile: student,
        activeChallenge,
        preferDemo: forceDemo || preferDemoMode,
      });

      onAddMessages([
        {
          id: createId('msg'),
          role: 'assistant',
          content: res.reply,
          language: res.language,
          timestamp: new Date().toISOString(),
          isDemoMode: res.isDemoMode,
          challengeId: selectedChallengeId || undefined,
        },
      ]);
    } catch (err) {
      const e = err as Error & { canFallbackToDemo?: boolean };
      setTutorError(e.message || 'Unable to reach EduNexus AI Tutor.');
      if (e.canFallbackToDemo) {
        const fallbackRes = await askTutorApi({
          messages: nextHistory,
          language,
          studentProfile: student,
          activeChallenge: CHALLENGES.find((c) => c.id === selectedChallengeId) || null,
          preferDemo: true,
        });
        onAddMessages([
          {
            id: createId('msg'),
            role: 'assistant',
            content: fallbackRes.reply,
            language: fallbackRes.language,
            timestamp: new Date().toISOString(),
            isDemoMode: true,
          },
        ]);
      }
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <GlassCard className="flex h-[calc(100vh-11rem)] min-h-[560px] flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-pink-500 text-white">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold text-white sm:text-lg">
                EduNexus AI Tutor
              </h2>
              <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#E9D5FF]">
                {!preferDemoMode && apiHealth.aiConfigured ? 'Live Gemini AI' : 'Demo AI Mode'}
              </span>
            </div>
            <p className="text-xs text-[#C4B5FD]">
              Understand Anything. In Your Language.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="dark-capsule-btn inline-flex items-center rounded-full p-1">
            {(['en', 'bn', 'hi'] as TutorLanguage[]).map((langKey) => (
              <button
                key={langKey}
                type="button"
                onClick={() => setLanguage(langKey)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  language === langKey ? 'pearl-pill-btn' : 'text-[#C4B5FD] hover:text-white'
                }`}
              >
                {LANG_CONFIG[langKey].native}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onClearHistory();
              }}
              title="Clear conversation"
              className="dark-capsule-btn rounded-full p-2 text-[#C4B5FD] hover:text-white"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.02] px-5 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-indigo-300" />
          <span className="font-semibold text-[#E9D5FF]">Challenge Context:</span>
          <select
            value={selectedChallengeId}
            onChange={(e) => setSelectedChallengeId(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#1C0C2C] px-2.5 py-1 text-xs text-white outline-none"
          >
            <option value="">General Learning</option>
            {CHALLENGES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
        <span className="text-[11px] text-[#C4B5FD]">
          Guides your reasoning — never writes your final submission.
        </span>
      </div>

      {(voiceError || ttsNotice || tutorError) && (
        <div className="space-y-1.5 border-b border-amber-400/20 bg-amber-500/10 px-5 py-2.5 text-xs text-amber-200">
          {voiceError && (
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{voiceError}</span>
            </div>
          )}
          {ttsNotice && (
            <div className="flex items-center gap-2">
              <VolumeX className="h-4 w-4 shrink-0" />
              <span>{ttsNotice}</span>
            </div>
          )}
          {tutorError && (
            <div className="flex items-center gap-2 text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{tutorError}</span>
            </div>
          )}
        </div>
      )}

      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.length === 0 ? (
          <div className="mx-auto max-w-xl py-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-indigo-300">
              <Globe2 className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              Hi {student.name}! Switch freely between English, বাংলা &amp; हिन्दी
            </h3>
            <p className="mt-1.5 text-sm text-[#C4B5FD]">
              Context stays intact across language switches. Pick a starter prompt or speak via mic:
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {LANG_CONFIG[language].quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="dark-capsule-btn rounded-full px-3.5 py-2 text-xs font-medium text-[#E9D5FF]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isPlaying = speakingMsgId === msg.id;
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                    isUser
                      ? 'pearl-pill-btn'
                      : 'bg-gradient-to-br from-violet-500 to-pink-500 text-white'
                  }`}
                >
                  {isUser ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                </div>

                <div
                  className={`max-w-[82%] rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
                    isUser
                      ? 'border-violet-300/30 bg-violet-500/20 text-white'
                      : 'border-white/15 bg-white/[0.06] text-[#E9D5FF]'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-wider text-[#C4B5FD]">
                    <span>
                      {isUser ? student.name : 'EduNexus Tutor'} • {LANG_CONFIG[msg.language].native}
                    </span>
                    {msg.isDemoMode && !isUser && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-200">
                        DEMO
                      </span>
                    )}
                  </div>

                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {!isUser && (
                    <div className="mt-2.5 flex items-center gap-2 border-t border-white/10 pt-2">
                      {isPlaying ? (
                        <button
                          type="button"
                          onClick={stopSpeaking}
                          className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/25 px-3 py-1 text-xs font-semibold text-rose-200"
                        >
                          <Square className="h-3 w-3 fill-current" />
                          Stop audio
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePlayAudio(msg)}
                          className="dark-capsule-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-indigo-300" />
                          Play audio ({LANG_CONFIG[msg.language].native})
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {isThinking && (
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="dark-capsule-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium">
              <Loader2 className="h-4 w-4 animate-spin text-pink-300" />
              Thinking in {LANG_CONFIG[language].native}...
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {(isListening || speechTranscript) && (
        <div className="flex items-center gap-2.5 border-t border-white/10 bg-violet-500/15 px-5 py-2 text-xs text-white">
          {isListening && (
            <span className="relative flex h-3 w-3">
              <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-pink-500" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-pink-500" />
            </span>
          )}
          <span className="font-semibold">
            {isListening ? `Listening (${LANG_CONFIG[language].native})...` : 'Transcript:'}
          </span>
          {speechTranscript && <span className="italic text-[#E9D5FF]">&ldquo;{speechTranscript}&rdquo;</span>}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="border-t border-white/10 bg-white/[0.04] p-4"
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition ${
              isListening
                ? 'bg-pink-600 text-white shadow-lg'
                : speechSupported
                ? 'dark-capsule-btn'
                : 'border border-white/10 bg-white/5 text-[#C4B5FD]/40'
            }`}
          >
            {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={LANG_CONFIG[language].placeholder}
            className="h-11 flex-1 rounded-full border border-white/15 bg-[#12081B]/60 px-4 text-sm text-white placeholder-[#C4B5FD]/50 outline-none focus:border-violet-400"
          />

          <button
            type="submit"
            disabled={!inputText.trim() || isThinking}
            className="pearl-pill-btn inline-flex h-11 items-center gap-2 rounded-full px-5 text-xs font-bold disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </form>
    </GlassCard>
  );
};
