import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import SetupPage from './components/SetupPage';
import SessionPage from './components/SessionPage';
import ResultsPage from './components/ResultsPage';
import { apiService, getStoredSessionId, clearSessionId } from './services/apiService';

// ─── Initial State ────────────────────────────────────────────────────────────

const initialState = {
  step: 'landing',           // 'landing' | 'setup' | 'session' | 'results'
  sessionId: null,           // persisted to localStorage; restored on page refresh
  candidateName: '',
  course: '',
  role: '',
  experience: '',
  questions: [],             // string[10] — cached locally for skip support
  currentQuestionIndex: 0,
  currentQuestion: '',       // question text driven by API response
  pendingQuestion: '',       // next question from the last answer; shown only after "Next"
  answers: [],               // string[] — one per question slot
  evaluations: [],           // { score, strengths, weaknesses, feedback }[]
  isLoading: false,
  error: null,               // last API error message (shown in UI)
  interviewCompleted: false,
};

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [state, setState] = useState(() => {
    // Restore session_id on page refresh so submitAnswer keeps working
    const storedSessionId = getStoredSessionId();
    return { ...initialState, sessionId: storedSessionId };
  });

  // Sync sessionId into state whenever localStorage changes (multi-tab safety)
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'ai_interviewer_session_id') {
        setState((s) => ({ ...s, sessionId: e.newValue }));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const setLoading = (val) => setState((s) => ({ ...s, isLoading: val, error: null }));

  const setError = (msg) =>
    setState((s) => ({ ...s, isLoading: false, error: msg }));

  // ── Navigation ───────────────────────────────────────────────────────────────

  const handleGoToSetup = () => setState((s) => ({ ...s, step: 'setup', error: null }));

  const handleBackToLanding = () => setState((s) => ({ ...s, step: 'landing', error: null }));

  // ── Start Interview ──────────────────────────────────────────────────────────
  // Called by SetupPage on form submit.
  // POST /interview (action: start) → { session_id, question_number, question, _questions? }
  const handleStartInterview = async ({ candidateName, course, role, experience }) => {
    setLoading(true);

    // Clear any previous session before starting a new one
    clearSessionId();

    try {
      const data = await apiService.startInterview({
        candidate_name: candidateName,
        course,
        role,
        experience,
      });

      // Mock mode supplies the whole list; live mode generates one question at a time in n8n,
      // so the list is only a 10-slot counter there (the question text comes from each response).
      const questions = data._questions?.length
        ? data._questions
        : Array.from({ length: 10 }, () => '');

      setState((s) => ({
        ...s,
        step: 'session',
        sessionId: data.session_id,        // keep in state for debugging / display
        candidateName,
        course,
        role,
        experience,
        questions,
        currentQuestionIndex: 0,
        currentQuestion: data.question,    // first question from API
        pendingQuestion: '',
        answers: [],
        evaluations: [],
        isLoading: false,
        error: null,
        interviewCompleted: false,
      }));
    } catch (err) {
      console.error('[App] startInterview failed:', err);
      setError(err.message || 'Failed to start interview. Please try again.');
    }
  };

  // ── Submit Answer ────────────────────────────────────────────────────────────
  // Called by SessionPage when the user submits their answer.
  // POST /interview { action: "next", session_id, answer, question_number }
  // → { score, feedback, strengths, weaknesses, question_number, question }
  const handleSubmitAnswer = async (questionIndex, answer) => {
    setLoading(true);
    try {
      const data = await apiService.submitAnswer({
        answer,
        question_number: questionIndex + 1,   // n8n expects 1-based question number
        question: state.questions[questionIndex],
        role: state.role,
        experience: state.experience,
        candidate_name: state.candidateName,
      });

      setState((s) => {
        const newAnswers = [...s.answers];
        newAnswers[questionIndex] = answer;

        const newEvaluations = [...s.evaluations];
        newEvaluations[questionIndex] = {
          score: data.score,
          strengths: data.strengths,
          weaknesses: data.weaknesses,
          feedback: data.feedback,
        };

        // Update current question from API response if provided
        // Keep the current question on screen until the candidate clicks Next.
        // The following question is stored and shown only then.
        const nextQuestion =
          data.question !== undefined && data.question !== null ? data.question : '';

        return {
          ...s,
          answers: newAnswers,
          evaluations: newEvaluations,
          pendingQuestion: nextQuestion,
          isLoading: false,
          error: null,
        };
      });
    } catch (err) {
      console.error('[App] submitAnswer failed:', err);
      setError(err.message || 'Failed to submit answer. Please try again.');
    }
  };

  // ── Advance to Next Question or call finish ──────────────────────────────────
  // Called by SessionPage after user clicks "Continue Interview" or "Skip".
  const handleNextOrFinish = async (currentIndex) => {
    const nextIndex = currentIndex + 1;
    const isLast = nextIndex >= state.questions.length;

    if (isLast) {
      // Call action: "finish" before showing results
      setLoading(true);
      try {
        await apiService.finishInterview({
          candidateName: state.candidateName,
          role: state.role,
          experience: state.experience,
          evaluations: state.evaluations,
          answers: state.answers,
        });
      } catch (err) {
        // Non-fatal — still show results even if finish call fails
        console.warn('[App] finishInterview call failed (non-fatal):', err.message);
      }
      setState((s) => ({ ...s, step: 'results', interviewCompleted: true, isLoading: false }));
      return;
    }

    setState((s) => ({
      ...s,
      currentQuestionIndex: nextIndex,
      currentQuestion: s.pendingQuestion || s.questions[nextIndex] || '',
      pendingQuestion: '',
    }));
  };

  // ── Reset ────────────────────────────────────────────────────────────────────
  const handleReset = () => {
    clearSessionId();
    setState(initialState);
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <>
      {state.step === 'landing' && (
        <LandingPage onStart={handleGoToSetup} />
      )}

      {state.step === 'setup' && (
        <SetupPage
          onStart={handleStartInterview}
          onBack={handleBackToLanding}
          isLoading={state.isLoading}
          error={state.error}
        />
      )}

      {state.step === 'session' && (
        <SessionPage
          candidateName={state.candidateName}
          role={state.role}
          experience={state.experience}
          questions={state.questions}
          currentQuestion={state.currentQuestion}
          currentQuestionIndex={state.currentQuestionIndex}
          answers={state.answers}
          evaluations={state.evaluations}
          isLoading={state.isLoading}
          error={state.error}
          onSubmitAnswer={handleSubmitAnswer}
          onNext={handleNextOrFinish}
        />
      )}

      {state.step === 'results' && (
        <ResultsPage
          candidateName={state.candidateName}
          role={state.role}
          experience={state.experience}
          questions={state.questions}
          answers={state.answers}
          evaluations={state.evaluations}
          onReset={handleReset}
        />
      )}
    </>
  );
}
