/**
 * AI Interviewer — API Service Layer
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Two modes (controlled by VITE_USE_MOCK_API):
 *   true  → local mock data, no network needed (default for offline dev)
 *   false → real n8n webhooks, routed through Vite proxy (no CORS)
 *
 * How the Vite proxy works:
 *   Browser calls:   /api/webhook-test/interview  (same origin, no CORS)
 *   Vite rewrites:   strips /api prefix
 *   Forwards to:     http://localhost:5678/webhook-test/interview
 *
 * n8n Webhook Endpoints (all share ONE webhook path: /interview):
 *   POST  /interview   — start session    → { session_id, question_number, question }
 *   POST  /interview   — submit answer    → { score, strengths, weaknesses, feedback,
 *                                             question_number, question }
 *   POST  /interview   — get results      → { overallScore, competencies, ... }
 *   (action field in payload tells n8n which branch to execute)
 *
 * Session persistence:
 *   session_id is written to localStorage on startInterview() and reused on every
 *   subsequent submitAnswer() call. It is never regenerated mid-session.
 *   It is restored from localStorage automatically on page refresh.
 */

// ─── Config ───────────────────────────────────────────────────────────────────

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/webhook-test';
const USE_MOCK  = import.meta.env.VITE_USE_MOCK_API !== 'false';

// Log active config once at startup (visible in browser console)
console.log(
  `%c[AI Interviewer] API mode: ${USE_MOCK ? '🟡 MOCK' : '🟢 LIVE → ' + BASE_URL}`,
  'color: #818cf8; font-weight: bold;'
);

// ─── Session Storage ──────────────────────────────────────────────────────────

const SESSION_KEY = 'ai_interviewer_session_id';

export function saveSessionId(id) {
  try { localStorage.setItem(SESSION_KEY, id); } catch { /* quota / private mode */ }
}
export function getStoredSessionId() {
  try { return localStorage.getItem(SESSION_KEY) || null; } catch { return null; }
}
export function clearSessionId() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

// ─── Question Bank (local fallback) ──────────────────────────────────────────

export const questionBank = {
  'Python Developer': [
    'Explain the difference between `deepcopy` and `shallowcopy` in Python, and give a practical example of when you would use each.',
    "How does Python's Global Interpreter Lock (GIL) affect multithreaded programs? How would you work around it?",
    "Describe Python's memory management and garbage collection mechanisms.",
    'What are Python decorators? Write a decorator that measures function execution time.',
    'Explain list comprehensions vs generator expressions. When would you choose one over the other?',
    "How does Python's `asyncio` work? Describe the event loop and give a use case.",
    'What is the difference between `__str__` and `__repr__`? When should each be implemented?',
    'Explain metaclasses in Python. What problem do they solve?',
    "Describe the SOLID principles and show how you'd apply the Single Responsibility Principle in Python.",
    'How would you optimize a Python script that processes 10 million records from a CSV file?',
  ],
  'Data Analyst': [
    'Explain the difference between inner join, left join, right join, and full outer join with examples.',
    'How do you handle missing values in a dataset? Walk me through your decision-making process.',
    'Describe the difference between a fact table and a dimension table in a data warehouse.',
    'How would you detect and handle outliers in a dataset?',
    'Explain the concept of data normalization vs denormalization and when to use each.',
    'What is the difference between OLAP and OLTP systems?',
    'Describe a time you found a critical insight from data. What steps did you take?',
    'Explain window functions in SQL with an example use case.',
    'How would you design a dashboard to track KPIs for an e-commerce platform?',
    'What is the Central Limit Theorem and why is it important for statistical analysis?',
  ],
  'AI Engineer': [
    'Explain the transformer architecture and the role of self-attention mechanisms.',
    'What is the difference between fine-tuning and prompt engineering for LLMs?',
    'How does Retrieval-Augmented Generation (RAG) work and when would you use it?',
    'Describe the challenges of deploying ML models in production at scale.',
    'What are embedding models and how do they enable semantic search?',
    'Explain the concept of model quantization and its trade-offs.',
    "How do you evaluate the quality of a generative AI system's output?",
    'What is vector similarity search? Compare FAISS, Pinecone, and Weaviate.',
    'Describe how you would build a multi-agent AI system for customer support.',
    'What are guardrails in LLM applications and how would you implement them?',
  ],
  'Machine Learning Engineer': [
    'Explain the bias-variance tradeoff. How do regularization techniques address it?',
    'What is gradient descent? Compare batch, stochastic, and mini-batch variants.',
    'How do you approach feature engineering for a tabular dataset?',
    "Explain cross-validation and why it's important for model evaluation.",
    'Describe the architecture and training process of a convolutional neural network.',
    'What is the difference between bagging and boosting ensemble methods?',
    'How would you handle class imbalance in a binary classification problem?',
    'Explain the attention mechanism and its role in sequence models.',
    'How do you monitor ML models in production for data drift and model degradation?',
    'Describe your approach to hyperparameter tuning. What tools or strategies do you use?',
  ],
  'Full Stack Developer': [
    'Explain the event loop in Node.js and how it handles asynchronous operations.',
    'What are the key differences between REST and GraphQL APIs? When would you choose each?',
    'Describe common web security vulnerabilities (OWASP Top 10) and how to mitigate them.',
    "How does React's virtual DOM work and what optimization strategies does it enable?",
    'Explain database indexing. How do you decide which columns to index?',
    'What is the difference between server-side rendering (SSR), client-side rendering (CSR), and static site generation (SSG)?',
    'How do you design a scalable microservices architecture? What challenges arise?',
    'Describe your approach to state management in a large React application.',
    'How would you implement authentication and authorization in a full-stack application?',
    'Explain CI/CD pipelines. How have you implemented one in a past project?',
  ],
  'Data Scientist': [
    'Walk me through the end-to-end process of a data science project from problem definition to deployment.',
    'What is the difference between parametric and non-parametric statistical tests?',
    'How would you approach building a recommendation system from scratch?',
    'Explain principal component analysis (PCA) and when you would apply it.',
    'Describe A/B testing. How do you ensure statistical significance?',
    'What is the difference between supervised, unsupervised, and reinforcement learning?',
    'How do you communicate complex analytical findings to non-technical stakeholders?',
    'Explain time series forecasting. What models would you consider and why?',
    'Describe your experience with deep learning frameworks. How did you choose the right architecture?',
    'How do you validate the business impact of a machine learning model?',
  ],
};

// ─── Mock Evaluation Pool ─────────────────────────────────────────────────────

const mockEvaluations = [
  {
    score: 8,
    strengths: 'Demonstrated solid theoretical understanding and provided a concrete code example. Showed awareness of performance implications.',
    weaknesses: 'Could have elaborated more on edge cases and real-world production scenarios.',
    feedback: 'Strong answer overall. Consider discussing thread safety implications and benchmarking results in future responses.',
  },
  {
    score: 7,
    strengths: 'Good grasp of core concepts with relevant terminology. Answer was well-structured and easy to follow.',
    weaknesses: 'Missing some advanced nuances. Could benefit from mentioning specific libraries or tools used in practice.',
    feedback: 'Solid foundation shown. Practice explaining trade-offs more explicitly to elevate your responses.',
  },
  {
    score: 9,
    strengths: 'Excellent depth of knowledge with industry-relevant examples. Demonstrated hands-on experience with nuanced scenarios.',
    weaknesses: 'Minor: Could briefly address alternative approaches to show breadth.',
    feedback: 'Impressive answer. This level of detail signals senior-level expertise.',
  },
  {
    score: 6,
    strengths: 'Covered the basic concepts correctly. Shows understanding of the fundamentals.',
    weaknesses: 'Lacked specific examples. Answer was somewhat generic and could apply to any system.',
    feedback: "Build your answer around a concrete project you've worked on. Specificity signals real-world experience.",
  },
  {
    score: 8,
    strengths: 'Clear and concise explanation. Good use of analogies to simplify complex topics.',
    weaknesses: "Didn't explore the performance implications or scalability considerations.",
    feedback: 'Great communication style. Add quantitative data points to make answers more compelling.',
  },
];

const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// ─── Mock Implementations ─────────────────────────────────────────────────────

const mock = {
  async startInterview(payload) {
    await delay(800);
    const { role } = payload;
    const questions = questionBank[role] || questionBank['Python Developer'];
    const sessionId = `mock_session_${Date.now()}`;
    saveSessionId(sessionId);
    return {
      session_id: sessionId,
      question_number: 1,
      question: questions[0],
      _questions: questions,       // full list for local skip support
    };
  },

  async getQuestions(role) {
    await delay(300);
    return questionBank[role] || questionBank['Python Developer'];
  },

  async submitAnswer(payload) {
    await delay(1200);
    const { question_number, role } = payload;
    // question_number is 1-based; convert to 0-based index for the question bank
    const questionIndex = (question_number || 1) - 1;
    const questions = questionBank[role] || questionBank['Python Developer'];
    const base = mockEvaluations[questionIndex % mockEvaluations.length];
    const variance = Math.floor(Math.random() * 3) - 1;
    const nextIndex = questionIndex + 1;
    const hasNext = nextIndex < questions.length;
    return {
      score: Math.min(10, Math.max(1, base.score + variance)),
      strengths: base.strengths,
      weaknesses: base.weaknesses,
      feedback: base.feedback,
      question_number: hasNext ? nextIndex + 1 : null,
      question: hasNext ? questions[nextIndex] : null,
    };
  },

  async finishInterview(payload) {
    // Mock delegates to getResults logic
    return mock.getResults(payload);
  },

  async getResults(payload) {
    await delay(700);
    const { evaluations } = payload;
    const valid = (evaluations || []).filter(Boolean);
    const avg = valid.length ? valid.reduce((s, e) => s + e.score, 0) / valid.length : 5;
    const overallScore = Math.round(avg * 10);
    const jitter = () => Math.min(100, Math.max(10, overallScore + Math.floor(Math.random() * 16) - 8));
    return {
      overallScore,
      performanceSummary:
        overallScore >= 80 ? 'Outstanding performance. Senior-level depth across most topics.' :
        overallScore >= 60 ? 'Good overall. Solid core concepts with room to deepen practical knowledge.' :
        overallScore >= 40 ? 'Fair. Foundational knowledge present but lacking depth and examples.' :
                             'Needs improvement. Focus on stronger theoretical foundation.',
      competencies: {
        'System Design': jitter(),
        'Coding Style': jitter(),
        'Problem Solving': jitter(),
        Communication: jitter(),
      },
      strengths: [
        'Strong theoretical foundations across multiple topics',
        'Clear and structured communication style',
        'Good understanding of industry best practices',
      ],
      weaknesses: [
        'Needs more focus on real-world production scenarios',
        'Could improve depth on advanced system design topics',
      ],
      recommendedTopics: [
        'Distributed systems and fault tolerance',
        'Performance optimization techniques',
        'Design patterns in modern architecture',
        'Cloud-native deployment strategies',
      ],
      improvements: [
        'Practice answering with concrete project examples from your experience',
        'Study system design case studies from major tech companies',
        'Build projects that demonstrate end-to-end problem solving',
      ],
    };
  },
};

// ─── HTTP Helper (live mode) ──────────────────────────────────────────────────

/**
 * POST to a n8n webhook endpoint via the Vite proxy.
 * Full request/response is logged to the browser console for easy debugging.
 */
async function post(endpoint, body) {
  const url = `${BASE_URL}${endpoint}`;

  // ── Request log ──────────────────────────────────────────────────────────
  console.group(`[API Request] POST ${url}`);
  console.log('Payload:', JSON.stringify(body, null, 2));
  console.groupEnd();

  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (networkErr) {
    // Network-level failure (n8n not running, proxy unreachable, etc.)
    console.error(`[API Network Error] POST ${url}`, networkErr.message);
    console.error('  → Is n8n running at http://localhost:5678 ?');
    console.error('  → Is the Vite dev server running (npm run dev) ?');
    const err = new Error(`Network error: ${networkErr.message}. Is n8n running on port 5678?`);
    err.isNetwork = true;
    err.endpoint = endpoint;
    throw err;
  }

  // ── Response log ─────────────────────────────────────────────────────────
  let rawText = '';
  try { rawText = await res.clone().text(); } catch { /* ignore */ }

  console.group(`[API Response] ${res.status} ${res.statusText} ← ${url}`);
  console.log('Body:', rawText || '(empty)');
  console.groupEnd();

  if (!res.ok) {
    console.error(`[API HTTP Error] ${res.status} on ${endpoint}:`, rawText);
    const err = new Error('We could not reach the interview service. Please check your connection and try again.');
    err.status = res.status;
    err.endpoint = endpoint;
    err.responseBody = rawText;
    throw err;
  }

  let data;
  try {
    data = await res.json();
  } catch {
    console.error(`[API Parse Error] Response from ${endpoint} is not valid JSON:`, rawText);
    throw new Error('We received an unexpected response from the interview service. Please try again.');
  }

  // n8n wraps single-item responses in an array — unwrap if needed
  if (Array.isArray(data)) {
    console.log(`[API] Unwrapping n8n array response (${data.length} item)`);
    data = data[0];
  }

  return data;
}

// ─── Live Implementations (n8n webhooks) ─────────────────────────────────────

// Maps the n8n finish response onto the report shape ResultsPage renders.
function toReport(data) {
  const list = (v) => (Array.isArray(v) ? v : v ? [String(v)] : []);
  return {
    overallScore: Math.round(Number(data?.score ?? 0) * 10),
    performanceSummary: data?.feedback || 'Interview complete.',
    questionScores: list(data?.questionScores).map((s) => Number(s) || 0),
    competencies: data?.competencies && typeof data.competencies === 'object' ? data.competencies : {},
    strengths: list(data?.strengths),
    weaknesses: list(data?.weaknesses),
    recommendedTopics: list(data?.recommendedTopics),
    improvements: list(data?.improvements),
  };
}

const live = {
  async startInterview(payload) {
    // POST /webhook/interview  { action: "start", name, role, experience }
    // Backend expects "name", not "candidate_name"
    console.log('[API Request URL]', `${BASE_URL}/interview`);
    const data = await post('/interview', {
      action: 'start',
      name: payload.candidate_name,   // remap candidate_name → name
      course: payload.course,
      role: payload.role,
      experience: payload.experience,
    });

    if (!data.session_id) {
      console.error('[API] startInterview: response missing session_id', data);
      throw new Error('n8n /interview response is missing session_id field.');
    }

    saveSessionId(data.session_id);
    console.log(`[API] Session started. session_id = ${data.session_id}`);
    return data;
  },

  async getQuestions(role) {
    // Falls back to local question bank — n8n doesn't require a dedicated endpoint
    try {
      console.log('[API Request URL]', `${BASE_URL}/interview`);
      const data = await post('/interview', { action: 'get_questions', role });
      return Array.isArray(data.questions) ? data.questions : questionBank[role];
    } catch {
      console.warn('[API] get_questions unavailable — using local question bank.');
      return questionBank[role] || questionBank['Python Developer'];
    }
  },

  async submitAnswer(payload) {
    // POST /webhook/interview  { action: "next", session_id, answer, question_number }
    const session_id = getStoredSessionId();
    if (!session_id) {
      throw new Error('No active session_id found. Please start a new interview.');
    }
    console.log('[API Request URL]', `${BASE_URL}/interview`);
    console.log(`[API] submitAnswer  session_id=${session_id}  question_number=${payload.question_number}`);
    return post('/interview', {
      action: 'next',
      session_id,
      answer: payload.answer,
      question_number: payload.question_number,
    });
  },

  async finishInterview(payload) {
    // POST /webhook/interview  { action: "finish", session_id }
    const session_id = getStoredSessionId();
    if (!session_id) {
      throw new Error('No active session_id found. Please start a new interview.');
    }
    console.log('[API Request URL]', `${BASE_URL}/interview`);
    console.log(`[API] finishInterview  session_id=${session_id}`);
    const data = await post('/interview', {
      action: 'finish',
      session_id,
      ...payload,              // candidateName, role, experience, evaluations, answers
    });
    return toReport(data);
  },

  // Legacy alias — kept so ResultsPage can still call getResults() without changes
  async getResults(payload) {
    return this.finishInterview(payload);
  },
};

// ─── Public API Service ───────────────────────────────────────────────────────

const impl = USE_MOCK ? mock : live;

export const apiService = {
  /**
   * Start a new interview session.
   * Sends: { action: "start", candidate_name, role, experience }
   * @returns {{ session_id, question_number, question, _questions? }}
   */
  startInterview(payload) {
    return impl.startInterview(payload);
  },

  /**
   * Fetch questions for a role (local cache / skip fallback).
   * @returns {Promise<string[]>}
   */
  getQuestions(role) {
    return impl.getQuestions(role);
  },

  /**
   * Submit one answer for evaluation.
   * Sends: { action: "next", session_id, answer, question_number }
   * @param {{ answer: string, question_number: number, question: string,
   *           role: string, experience: string, candidate_name: string }} payload
   * @returns {{ score, strengths, weaknesses, feedback, question_number, question }}
   */
  submitAnswer(payload) {
    return impl.submitAnswer(payload);
  },

  /**
   * Finish the interview and fetch the final evaluation.
   * Sends: { action: "finish", session_id, ...payload }
   * @param {{ candidateName, role, experience, evaluations, answers }} payload
   */
  finishInterview(payload) {
    return impl.finishInterview(payload);
  },

  /**
   * Alias for finishInterview — used by ResultsPage.
   */
  getResults(payload) {
    return impl.finishInterview(payload);
  },
};
