# AI Interviewer

Practice real technical interviews with an AI interviewer. The candidate enters their name, course, role and level, answers 10 role-specific questions one at a time (by typing or by voice), and receives a scored report at the end.

## Features

- **Guided setup:** name, course/background, a role dropdown (17 roles, plus "Other" for any role you type), and experience level.
- **One question at a time:** progress bar, the current question, and an answer box. Submit with the button or Ctrl + Enter.
- **Voice input:** "Speak your answer" turns speech into text in the answer box. "Listen to the question" reads the question aloud. Works in Chrome and Edge.
- **Final report:** overall score, per-question scores, competency scores, strengths, weaknesses, recommended topics and improvements. The report can be printed or saved as PDF.
- **Friendly errors:** clear messages when the service is unavailable, with the technical details kept in the browser console.

## How it works

- **Frontend:** React 18, Vite 5 and Tailwind CSS (this repository).
- **Backend:** an n8n workflow exposed as a webhook (`/webhook/interview`) with `start`, `next` and `finish` actions. It generates questions and scores answers with an LLM (Groq, with Google Gemini as fallback).
- **Storage:** Supabase (PostgreSQL) table `interview_sessions`, written by the n8n workflow.

The Vite dev server proxies `/api/*` to the n8n server on `http://localhost:5678`.

## n8n workflow

The backend workflow is exported in `n8n/AI Mock Interview Platform_final.json`.

1. In n8n, choose **Add workflow → Import from File** and select that JSON file.
2. Create your own credentials and attach them to the nodes that need them: Groq, Google Gemini, and Supabase.
3. Create the `interview_sessions` table in Supabase. The **Setup Notes** sticky note in the workflow lists the columns.
4. Set the Supabase URL and service key on the n8n server, never in this repository.
5. Publish the workflow, then run the frontend with `npm run dev`.

## Run locally

Requirements: Node.js 18 or newer, and a running n8n instance with the interview workflow published.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

Create a `.env` file from your own settings. It is ignored by git and must never be committed. It holds `VITE_API_BASE_URL` and `VITE_USE_MOCK_API`. Set `VITE_USE_MOCK_API=true` to use built-in sample questions without n8n.

Secrets such as LLM API keys and the Supabase service key belong in n8n's credentials and server environment, not in this project.

## Build

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  App.jsx                    step flow: landing → setup → session → results
  components/
    LandingPage.jsx          home page
    SetupPage.jsx            candidate details form
    SessionPage.jsx          questions, answer box, voice input
    ResultsPage.jsx          final report
  services/
    apiService.js            n8n webhook client (live) and mock data
```
