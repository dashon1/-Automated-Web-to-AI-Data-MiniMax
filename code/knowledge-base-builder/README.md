# AI Microtech Link - Knowledge Base Builder

**Automated Website to AI-Ready Knowledge Base Converter**

Transform any website into clean, structured, AI-optimized knowledge bases for LLMs, semantic search, and chatbot development.

## 🚀 Features

- **URL Input** - Enter single pages or full domains
- **Automated Link Discovery** - Crawl and map all related pages with Firecrawl API
- **Clean Markdown Extraction** - Extract clutter-free content with Parsera API
- **LLM-Optimized Formatting** - Standardize content with OpenAI GPT-4.1-mini
- **Cloud Storage** - Save directly to Google Drive
- **Batch Processing** - Handle single pages or hundreds of URLs effortlessly

## 📋 Supported Output Formats

- Markdown (.md)
- Text (.txt)
- JSON (.json)

## 🎯 Perfect For

- AI engineers building domain-specific training datasets
- Data scientists running semantic search & vector database pipelines
- Researchers collecting website archives for AI or analytics
- Automation specialists creating chatbot-ready content libraries

## 🔧 Tech Stack

- React + TypeScript + Vite
- Tailwind CSS
- Mock API integrations (Firecrawl, Parsera, OpenAI, Google Drive)

## 🚀 Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/dashon1/-Automated-Web-to-AI-Data-MiniMax.git
   ```

2. **Install dependencies:**
   ```bash
   cd -Automated-Web-to-AI-Data-MiniMax
   pnpm install
   ```

3. **Run the application:**
   ```bash
   pnpm dev
   ```

4. **Build for production:**
   ```bash
   pnpm build
   ```

## 📁 Project Structure

```
├── src/
│   ├── components/       # React components
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility functions
│   ├── services/        # API services
│   ├── store/           # State management
│   ├── App.tsx          # Main application
│   └── main.tsx         # Entry point
├── public/              # Static assets
├── dist/                # Production build
└── package.json        # Dependencies
```

## 🔒 API Configuration

This project uses mock API integrations for demonstration. For production use, configure real API keys:

- **Firecrawl API** - Link discovery and crawling
- **Parsera API** - Content extraction
- **OpenAI API Key** - LLM formatting
- **Google Drive API** - Cloud storage

## 📄 License

MIT License - See LICENSE file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Contact

- **Company:** AI Microtech Link
- **Website:** https://aimicrotech.com
- **Email:** support@aimicrotech.com

---

**Transform Websites into AI-Ready Knowledge Bases** 🚀