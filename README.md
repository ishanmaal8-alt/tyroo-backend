# Tyroo Backend — Admin Authentication

Minimal Express server that handles admin login securely.

## What it does
- POST /api/admin-login — Validates username/password, returns httpOnly cookie
- POST /api/admin-verify — Checks if session is valid
- POST /api/admin-logout — Clears session

## Deploy to Render
1. Go to render.com
2. Create Web Service
3. Connect this GitHub repo
4. Set environment variables (from .env.example)
5. Deploy

For full instructions, see next steps.
