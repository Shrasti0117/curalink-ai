# Curalink AI Backend

Production-oriented Express + MongoDB backend for the Curalink AI research intelligence pipeline.

## Environment

Copy `.env.example` to `.env` and configure:

- `MONGODB_URI`
- `OLLAMA_HOST`
- `OLLAMA_MODEL`
- `PORT`

## Run

```bash
npm install
npm run dev
```

## Endpoint

- `POST /api/chat`
- `GET /api/chat/:userId`
- `DELETE /api/chat/:userId`

## Notes

- Requests are validated before processing.
- Chat endpoints use a lightweight in-memory rate limit.
- `GET /api/chat/:userId` returns the saved conversation history for that user.
- `DELETE /api/chat/:userId` clears the stored conversation.

## Deploy On Render

This repository includes a root `render.yaml` for Blueprint deploy.

1. Push latest code to GitHub.
2. In Render: New + -> Blueprint.
3. Select this repo and deploy.
4. In Render service settings, add secret env vars:
	- `MONGODB_URI`
	- `OLLAMA_HOST` (required only if `ENABLE_LLM_REASONING=true`)
	- `OLLAMA_MODEL` (optional, defaults to `llama3`)
5. Health check path: `/health`.

Important:
- `OLLAMA_HOST=http://127.0.0.1:11434` will not work on Render unless Ollama is running on the same Render service/container, which is uncommon.
- If you do not have a reachable Ollama endpoint, set `ENABLE_LLM_REASONING=false` for stable and faster responses.
