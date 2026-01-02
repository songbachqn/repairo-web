# Repairo

Repairo is an AI-powered assistant for home and vehicle repair diagnostics.

## Getting Started

1.  **Clone the repository:**
    ```bash
    git clone <repo_url>
    cd repairo-web
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    pnpm install
    # or
    yarn
    ```

3.  **Environment Setup:**
    Copy `.env.example` to `.env` and fill in the required values.
    ```bash
    cp .env.example .env.local
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Architecture

-   **Framework:** Next.js (App Router)
-   **Styling:** Tailwind CSS + shadcn/ui
-   **Database & Auth:** Supabase
-   **AI:** OpenAI Responses API

## Verification

-   **Linting:** `npm run lint`
-   **Build:** `npm run build`
