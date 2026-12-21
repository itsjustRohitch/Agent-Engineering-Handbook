# Agentic Engineering Handbook

An interactive, static web handbook covering Agentic AI engineering from core foundations through architecture, tool use, memory, security, evaluation, observability, and production deployment.

**Live Site:** https://itsjustrohitch.github.io/Agent-Engineering-Handbook/

## What's Inside

- **22 Structured Chapters** organized across 5 parts—from fundamentals and execution loops to multi-agent systems, security hardening, evaluation, and Kubernetes deployment.
- **Interactive Browser Labs** including an agent execution loop simulator, a token and cost estimator, and a deterministic security policy sandbox.
- **Practical Reference Sections** covering framework comparisons, architecture diagrams, essential concepts, a searchable glossary, and engineering interview questions.
- **Local Progress Tracking** saved in your browser (`localStorage`) with no backend, login, or API keys required.

## AI & Educational Disclaimer

> **Note:** AI tools were used to assist in building this website and drafting its technical explanations and code examples.
>
> This project was created **purely for educational purposes** and is open for anyone to read, learn from, and use. While care was taken to align examples with production engineering practices, AI-assisted content can contain inaccuracies or become outdated as frameworks evolve. Always review, test, and validate code snippets, APIs, and security configurations independently before using them in real-world or production systems.

## Running Locally

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Deployment

This repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that automatically builds and publishes the static site to GitHub Pages on pushes to `main`.
