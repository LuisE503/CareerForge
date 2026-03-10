# CareerForge

**Build stunning, ATS-optimized resumes and technical portfolios.**

CareerForge is a free, open-source web application that helps you create professional CVs with live preview, AI-powered suggestions, and multiple export formats. Everything runs in your browser — your data never leaves your machine.

## Features

- **Live Preview** — See your CV update in real-time as you type
- **3 Premium Templates** — Minimal, Executive, and Creative layouts
- **AI-Powered Review** — Get intelligent suggestions to improve your bullet points with quantified achievements (BYO API Key)
- **Text Quality Analysis** — Client-side scoring of action verbs, metrics, completeness
- **Export Options** — PDF, Markdown, and JSON formats
- **Auto-Save** — Your progress is saved locally in your browser
- **Import/Export** — Portable JSON format for backup and sharing
- **100% Client-Side** — No server, no tracking, no data collection

## Quick Start

1. Clone the repo  
   ```bash
   git clone https://github.com/LuisE503/CareerForge.git
   cd CareerForge
   ```

2. Serve locally  
   ```bash
   npx -y http-server . -p 3000 -c-1
   ```

3. Open `http://localhost:3000` in your browser

## AI Review Setup

CareerForge supports AI-powered bullet point improvement using:

| Provider | Model | Pricing |
|----------|-------|---------|
| OpenAI | GPT-4o-mini | Pay-per-use |
| Google | Gemini 2.0 Flash | Free tier available |

Navigate to the **AI Review** tab, enter your API key and select a provider. Your key is stored only in your browser's `localStorage` and is never transmitted to any external server besides the AI provider you select.

## Templates

| Template | Best For |
|----------|----------|
| **Minimal** | Tech roles, startups, clean aesthetics |
| **Executive** | Senior positions, management, corporate |
| **Creative** | Designers, developers, two-column layout |

## Project Structure

```
CareerForge/
├── index.html          # Main SPA page
├── css/styles.css      # Design system
├── js/
│   ├── store.js        # State management
│   ├── templates.js    # CV template renderers
│   ├── renderer.js     # Live preview engine
│   ├── ai-reviewer.js  # AI integration + quality analysis
│   ├── export.js       # PDF/Markdown/JSON export
│   └── app.js          # Main controller
├── api/review.js       # (Optional) Vercel serverless function
├── README.md
├── LICENSE
├── CONTRIBUTING.md
└── .gitignore
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

[MIT License](LICENSE) — free for personal and commercial use.
