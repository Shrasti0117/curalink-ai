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
