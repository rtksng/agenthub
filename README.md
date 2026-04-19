# AgentHub

Mobile-first AI agent builder for non-technical users.

## What is in this repo

- Expo Router app in the project root
- Express API in [`/backend`](./backend)
- Zustand stores for agents and chat
- Clerk-ready auth with a demo-mode fallback
- MongoDB via Mongoose with an in-memory fallback for local development
- Anthropic-backed prompt generation and streaming replies, with a local fallback when `ANTHROPIC_API_KEY` is not set
- No webhook is required for the core app flow; plan checks can come straight from Clerk

## App flow

- Sign in or continue in demo mode
- Create an agent from one sentence
- Chat with that agent in a focused thread
- Share the agent through `/share/:shareId`
- Hit the paywall on the 4th free agent
- Seed three default agents from onboarding

## Environment

Copy the examples if you want real services wired in:

- Root app env: [`/.env.example`](./.env.example)
- API env: [`/backend/.env.example`](./backend/.env.example)

Important variables:

- `EXPO_PUBLIC_API_URL`
- `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `MONGODB_URI`
- `CLERK_SECRET_KEY`
- `CLERK_PUBLISHABLE_KEY`
- `CLERK_WEBHOOK_SIGNING_SECRET`
- `ANTHROPIC_API_KEY`

`CLERK_WEBHOOK_SIGNING_SECRET` is optional. The app can run without any Clerk webhook configured.

## Run it

Install dependencies:

```bash
npm install
npm --prefix backend install
```

Start the API:

```bash
npm run dev:api
```

Start the Expo app:

```bash
npm start
```

Web preview:

```bash
npm run web
```

## Notes

- Without Clerk keys, the app uses demo mode automatically.
- Without MongoDB, the API falls back to in-memory storage.
- Without Anthropic, agent prompts and replies fall back to deterministic local templates.
- Native Clerk auth UI is used on mobile builds. The web preview stays focused on the app shell and demo flow.
- Without a Clerk webhook, user plan data is read directly from Clerk. If no plan metadata exists, the user is treated as `free`.
- If you want faster plan checks without an extra Clerk API call, add a custom session claim in Clerk Sessions using a small field such as `"plan": "{{user.public_metadata.plan}}"`.
