# Events platform

## Install once
Node.js 22 LTS, Git, VS Code, Docker Desktop.
(No Docker? Create a free hosted PostgreSQL, e.g. on Neon, and use its URL.)

## Run
    npm install
    cp .env.example .env.local
    docker compose up -d
    npm run db:migrate
    npm run db:seed      # once only
    npm run dev

Open http://localhost:3000 and http://amina.localhost:3000 (use Chrome or Edge).

## GitHub
Create an empty private repository on github.com, then:

    git init -b main
    git add .
    git commit -m "Initial project setup"
    git remote add origin https://github.com/YOUR_USERNAME/events-platform.git
    git push -u origin main

Then work on branches (git switch -c feature/auth) and merge by pull request.

## Structure
    src/app            pages and API routes
    src/app/s          public event sites (by subdomain)
    src/db             schema, client, seed
    src/proxy.ts       subdomain routing
    src/lib            shared helpers
    src/server         business logic
    drizzle            SQL migrations (commit these)
