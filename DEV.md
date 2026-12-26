# AI Interviewer — Developer Guide

## Starting the project

### 1. Start n8n
```bash
npx n8n
# or if installed globally:
n8n start
```
n8n runs on:           http://localhost:5678
n8n UI:                http://localhost:5678
Webhook test URL:      http://localhost:5678/webhook-test/interview
Webhook live URL:      http://localhost:5678/webhook/interview

### 2. Start React (Vite dev server)
```bash
cd ai-interviewer
npm run dev
```
Frontend runs on: http://localhost:5173

---

## How the Vite proxy solves CORS

Without a proxy, the browser calls `http://localhost:5678` directly from
`http://localhost:5173` — a cross-origin request that n8n blocks.

With the proxy, the browser only ever talks to its own origin (`localhost:5173`):

```
Browser
  │
  │  POST /api/webhook-test/interview   (same origin — no CORS)
  ▼
Vite Dev Server (localhost:5173)
  │
  │  strips /api prefix
  │  POST /webhook-test/interview
  ▼
n8n (localhost:5678)
```

Proxy config in `vite.config.js`:
```js
proxy: {
  '/api': {
    target: 'http://localhost:5678',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/api/, ''),
  }
}
```

---

## Environment variables (`.env`)

| Variable | Value | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api/webhook-test` | n8n test trigger (building workflows) |
| `VITE_API_BASE_URL` | `/api/webhook` | n8n active production workflow |
| `VITE_USE_MOCK_API` | `true` | Local mock data, no n8n needed |
| `VITE_USE_MOCK_API` | `false` | Real n8n webhooks via proxy |

### Development (building n8n workflows):
```env
VITE_API_BASE_URL=/api/webhook-test
VITE_USE_MOCK_API=false
```

### Offline / UI-only development:
```env
VITE_USE_MOCK_API=true
```

### Production (n8n workflow activated):
```env
VITE_API_BASE_URL=/api/webhook
VITE_USE_MOCK_API=false
```

---

## n8n Webhook — Single endpoint, action-based routing

All frontend calls go to ONE webhook path: `/interview`

The `action` field in the request body tells n8n which branch to execute.
Use an **IF** or **Switch** node in n8n to route on `{{ $json.action }}`.

### Final request URL (frontend → proxy → n8n):
```
POST /api/webhook-test/interview
  ↓ Vite proxy strips /api
POST http://localhost:5678/webhook-test/interview
```

---

### Action: `start`
Called when user clicks "Start Interview" on the setup page.

**Receives:**
```json
{
  "action": "start",
  "candidate_name": "John Doe",
  "role": "Python Developer",
  "experience": "Mid-Level"
}
```
**Must return:**
```json
{
  "session_id": "sess_abc123",
  "question_number": 1,
  "question": "Explain the difference between deepcopy and shallowcopy in Python."
}
```

---

### Action: `submit_answer`
Called after each answer submission (10 times per session).

**Receives:**
```json
{
  "action": "submit_answer",
  "session_id": "sess_abc123",
  "questionIndex": 0,
  "question": "Explain the difference between deepcopy and shallowcopy in Python.",
  "answer": "deepcopy creates a fully independent copy...",
  "role": "Python Developer",
  "experience": "Mid-Level",
  "candidate_name": "John Doe"
}
```
**Must return:**
```json
{
  "score": 8,
  "strengths": "Good understanding of the concept with clear explanation.",
  "weaknesses": "Could have included a code example.",
  "feedback": "Strong answer. Add code snippets to make it more concrete.",
  "question_number": 2,
  "question": "How does Python's GIL affect multithreaded programs?"
}
```
On the last question (index 9), return:
```json
{
  "score": 7,
  "strengths": "...",
  "weaknesses": "...",
  "feedback": "...",
  "question_number": null,
  "question": null
}
```

---

### Action: `get_results`
Called once when the results page loads after all 10 answers.

**Receives:**
```json
{
  "action": "get_results",
  "session_id": "sess_abc123",
  "candidateName": "John Doe",
  "role": "Python Developer",
  "experience": "Mid-Level",
  "evaluations": [...],
  "answers": [...]
}
```
**Must return:**
```json
{
  "overallScore": 75,
  "performanceSummary": "Good overall performance...",
  "competencies": {
    "System Design": 70,
    "Coding Style": 80,
    "Problem Solving": 75,
    "Communication": 78
  },
  "strengths": ["Strong theoretical knowledge"],
  "weaknesses": ["Needs more practical examples"],
  "recommendedTopics": ["Distributed systems"],
  "improvements": ["Build more projects"]
}
```

---

## Troubleshooting

### 404 "webhook is not registered"
- The n8n webhook path must be exactly: `interview`
- NOT `start-interview`, NOT `submit-answer`
- Check: Webhook node → Path field = `interview`
- For test mode: click "Listen for test event" in n8n before triggering from React

### "Failed to fetch" / network error
- Is n8n running? Open http://localhost:5678 in your browser
- Is `npm run dev` running on port 5173?
- Check Vite terminal — proxy errors print there with the message:
  `[Vite Proxy ERROR] ... Is n8n running on http://localhost:5678 ?`

### n8n returns empty / no response
- Ensure your workflow has a **Respond to Webhook** node connected at the end
- Test the workflow manually in n8n first using the test panel

### Checking browser console logs
Every API call logs the request URL first:
```
[API Request URL] /api/webhook-test/interview
[API Request] POST /api/webhook-test/interview
  Payload: { "action": "start", "candidate_name": "...", ... }

[API Response] 200 OK ← /api/webhook-test/interview
  Body: { "session_id": "...", "question": "..." }
```

### Switching between test and live webhook
```env
# Testing in n8n UI (manual trigger, click "Listen for test event"):
VITE_API_BASE_URL=/api/webhook-test

# Workflow activated (toggle ON in n8n):
VITE_API_BASE_URL=/api/webhook
```
Always restart `npm run dev` after changing `.env`.
