# ResumeQuiz frontend

The React/Vite application lives in this directory. The original HTML/CSS/JavaScript
pages remain in the repository root as a rollback reference.

## Local development

```sh
npm ci
npm run dev
```

Vite proxies `/api` requests to `http://localhost:4000`. Start the backend separately
and configure it using the [backend README](https://github.com/rinkinisha/resumeQuiz-B/blob/main/README.md)
and [environment template](https://github.com/rinkinisha/resumeQuiz-B/blob/main/.env.example).

## Checks and production build

```sh
npm test
npm run lint
npm run build
```

The GitHub Actions workflow builds this directory and deploys `dist/` to GitHub
Pages. Set the repository's Pages source to **GitHub Actions**. The Vite base path
is configured for the `resumeQuiz-F` repository, and hash-based routing supports
direct links on GitHub Pages.

`VITE_API_BASE_URL` can override the production API URL; it is not a secret.
