# ChromaForge · Green Screen Video Studio

**Live App:** [tejapriyan-green-screen-studio.vercel.app](https://tejapriyan-green-screen-studio.vercel.app/)

[![CI](https://github.com/TejaPriyan/ai-green-screen-video-editor/actions/workflows/ci.yml/badge.svg)](https://github.com/TejaPriyan/ai-green-screen-video-editor/actions/workflows/ci.yml)

Browser-based WebGL2 green and blue screen video studio built with Next.js 16, React 19, and TypeScript. Auto-detects chroma-key backgrounds, composites custom photos/videos or procedural scenes, applies animated Reels edit templates, and exports directly in your browser. Works out of the box with zero database setup (built-in seeded looks), and automatically persists community presets when `DATABASE_URL` (PostgreSQL + Drizzle) is configured.

## Quick Start

```bash
npm install
npm run dev
npm run typecheck && npm run build
```

## License

MIT © 2026 Teja Priyan
