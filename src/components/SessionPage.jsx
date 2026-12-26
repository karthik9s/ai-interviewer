import { useState, useEffect, useRef } from 'react';
import { Send, Loader2, AlertCircle, CheckCircle, ArrowRight, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';

const MAX_CHARS = 2000;

// Browser speech recognition (Chrome, Edge, Safari). Not available in every browser.
const SpeechRecognitionAPI =
  typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
const speechSynthesisAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;

// Shows progress, the current question, and the answer box. Voice input lets the candidate speak the answer.
export default function SessionPage({
  questions,
  currentQuestion,
  currentQuestionIndex,
  isLoading,
  error,
  onSubmitAnswer,
  onNext,
}) {
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false); // true after answer accepted
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const recognitionRef = useRef(null);
  const wantListeningRef = useRef(false); // true while the candidate wants the mic on

  const total = questions.length;
  const displayQuestion = currentQuestion || questions[currentQuestionIndex] || '';
  const progress = (currentQuestionIndex / total) * 100;
  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;
  const isLast = currentQuestionIndex >= total - 1;

  // ── Voice input ─────────────────────────────────────────────────────────────

  const stopListening = () => {
    wantListeningRef.current = false;
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch { /* already stopped */ }
    }
    setIsListening(false);
  };

  const startListening = () => {
    if (!SpeechRecognitionAPI) return;
    setVoiceError('');
    const rec = new SpeechRecognitionAPI();
    rec.continuous = true;        // keep listening through pauses between sentences
    rec.interimResults = false;   // only add text once a phrase is recognised
    rec.lang = 'en-US';

    rec.onresult = (event) => {
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) finalText += event.results[i][0].transcript;
      }
      finalText = finalText.trim();
      if (!finalText) return;
      setAnswer((prev) => {
        const joined = prev ? `${prev.trimEnd()} ${finalText}` : finalText;
        return joined.slice(0, MAX_CHARS);
      });
    };

    rec.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('Microphone access is blocked. Allow it in your browser settings, or type your answer.');
        wantListeningRef.current = false;
      } else if (event.error === 'no-speech') {
        // Silence is not an error; the recogniser keeps waiting.
      } else {
        setVoiceError('Voice input stopped unexpectedly. You can keep typing or press the mic to try again.');
      }
    };

    rec.onend = () => {
      // Browsers stop after a while of silence; restart if the candidate still wants to talk.
      if (wantListeningRef.current) {
        try { rec.start(); } catch { wantListeningRef.current = false; setIsListening(false); }
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = rec;
    wantListeningRef.current = true;
    try {
      rec.start();
      setIsListening(true);
    } catch {
      wantListeningRef.current = false;
      setVoiceError('Voice input could not start. Please try again.');
    }
  };

  const toggleListening = () => (isListening ? stopListening() : startListening());

  // ── Read the question aloud ─────────────────────────────────────────────────

  const stopSpeaking = () => {
    if (speechSynthesisAvailable) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const toggleSpeaking = () => {
    if (!speechSynthesisAvailable || !displayQuestion) return;
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(displayQuestion);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // Reset the answer box and stop any voice activity whenever the question changes
  useEffect(() => {
    setAnswer('');
    setSubmitted(false);
    setVoiceError('');
    stopListening();
    stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestionIndex]);

  // Stop the mic and speech when the page is left
  useEffect(() => {
    return () => {
      wantListeningRef.current = false;
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch { /* ignore */ }
      }
      if (speechSynthesisAvailable) window.speechSynthesis.cancel();
    };
  }, []);

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    if (!answer.trim() || isLoading) return;
    stopListening();
    await onSubmitAnswer(currentQuestionIndex, answer);
    setSubmitted(true);
  };

  const handleNext = () => {
    stopSpeaking();
    onNext(currentQuestionIndex);
  };

  // Ctrl+Enter (or Cmd+Enter) submits the answer without leaving the keyboard.
  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 px-4 py-8">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/3 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-purple-600/5 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-3xl mx-auto">

        {/* Progress */}
        <div className="glass rounded-2xl border border-slate-700/60 p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-slate-400 text-sm">Progress</p>
            <p className="text-white font-semibold">
              Question {currentQuestionIndex + 1}
              <span className="text-slate-500 font-normal"> of {total}</span>
            </p>
          </div>
          <div
            className="h-2 bg-slate-800 rounded-full overflow-hidden"
            role="progressbar"
            aria-label="Interview progress"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={currentQuestionIndex + 1}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-700 ease-out"
              style={{ width: `${Math.max(progress, 2)}%` }}
            />
          </div>
        </div>

        {/* Question + answer */}
        <div className="glass rounded-2xl border border-slate-700/60 p-6 md:p-8">
          <div className="flex items-start gap-3 mb-6">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 flex items-center justify-center">
              <span className="text-xs font-bold text-blue-400">Q{currentQuestionIndex + 1}</span>
            </div>
            <div className="flex-1 min-w-0">
              {displayQuestion ? (
                <p className="text-white text-lg leading-relaxed font-medium">{displayQuestion}</p>
              ) : (
                <p className="text-slate-400 text-base flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" /> Loading your question...
                </p>
              )}
              {displayQuestion && speechSynthesisAvailable && (
                <button
                  type="button"
                  onClick={toggleSpeaking}
                  className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  {isSpeaking ? 'Stop reading' : 'Listen to the question'}
                </button>
              )}
            </div>
          </div>

          {!submitted && (
            <>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="answer" className="text-sm font-medium text-slate-300">Your answer</label>
                {SpeechRecognitionAPI ? (
                  <button
                    type="button"
                    onClick={toggleListening}
                    disabled={isLoading || !displayQuestion}
                    aria-pressed={isListening}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      isListening
                        ? 'bg-red-500/15 border-red-500/40 text-red-300'
                        : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:text-white hover:border-slate-600'
                    }`}
                  >
                    {isListening ? <MicOff size={14} /> : <Mic size={14} />}
                    {isListening ? 'Stop speaking' : 'Speak your answer'}
                    {isListening && <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />}
                  </button>
                ) : (
                  <span className="text-xs text-slate-500">Voice input works in Chrome or Edge</span>
                )}
              </div>

              {isListening && (
                <p className="mb-2 text-xs text-red-300">Listening... speak clearly. Your words appear in the box.</p>
              )}
              {voiceError && (
                <p className="mb-2 text-xs text-amber-300">{voiceError}</p>
              )}

              <textarea
                id="answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value.slice(0, MAX_CHARS))}
                onKeyDown={handleKeyDown}
                disabled={isLoading || !displayQuestion}
                placeholder="Type your answer here, or press Speak your answer. Explain your thinking, and add an example if you can."
                rows={8}
                className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/60 transition-all duration-200 resize-none text-sm leading-relaxed disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <div className="flex items-center justify-between mt-2 px-1">
                <span className="text-xs text-slate-500">
                  {wordCount > 0
                    ? `${wordCount} word${wordCount !== 1 ? 's' : ''}`
                    : 'Tip: press Ctrl + Enter to submit'}
                </span>
                <span className={`text-xs ${answer.length > MAX_CHARS * 0.9 ? 'text-amber-400' : 'text-slate-600'}`}>
                  {answer.length} / {MAX_CHARS}
                </span>
              </div>
            </>
          )}

          {isLoading && (
            <div className="mt-4 flex items-center gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <Loader2 size={20} className="text-blue-400 animate-spin flex-shrink-0" />
              <p className="text-blue-300 font-medium text-sm">Saving your answer and preparing feedback...</p>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
              <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-red-300 font-medium text-sm">Your answer was not saved</p>
                <p className="text-slate-400 text-xs mt-0.5">{error} Your text is still here, so you can submit again.</p>
              </div>
            </div>
          )}

          {submitted && !isLoading && (
            <div className="mt-2">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-5">
                <CheckCircle size={18} className="text-emerald-400 flex-shrink-0" />
                <p className="text-emerald-300 font-medium text-sm">Answer saved</p>
              </div>
              <button
                onClick={handleNext}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold hover:opacity-90 transition-all duration-300 hover:scale-[1.01] shadow-md cursor-pointer"
              >
                {isLast
                  ? <><ArrowRight size={18} /> View Final Results</>
                  : <>Next Question <ArrowRight size={18} /></>
                }
              </button>
            </div>
          )}

          {!submitted && !isLoading && (
            <div className="mt-5">
              <button
                onClick={handleSubmit}
                disabled={!answer.trim() || !displayQuestion}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold hover:opacity-90 transition-all duration-300 hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-blue-500/20 cursor-pointer"
              >
                <Send size={16} /> Submit Answer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
