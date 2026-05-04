# AI Detector Server

Express + MongoDB backend for the AI Content Detector MERN app. It handles authentication, AI-powered analysis, URL scraping, analysis history, dashboard stats, sharing, and PDF export.

## Features

- JWT authentication
- Fake news and text analysis
- AI video/deepfake signal analysis
- CV/resume AI-writing and quality analysis
- URL scraping with Cheerio
- Analysis history with bookmarks and share links
- Dashboard stats and trends
- PDF export for saved analyses
- Rate limiting for API protection

## Tech Stack

- Node.js
- Express
- MongoDB + Mongoose
- Groq SDK
- JWT + bcryptjs
- Axios + Cheerio
- PDFKit
- express-rate-limit

## Setup

Install dependencies:

```bash
npm install
```

Create a `.env` file in the `server` folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
JWT_SECRET=your_jwt_secret
```

Start the development server:

```bash
npm run dev
```

Or start normally:

```bash
npm start
```

The API runs on:

```text
http://localhost:5000
```

## API Routes

```text
GET    /                         API health check
POST   /api/auth/register         Create user account
POST   /api/auth/login            Login user
POST   /api/analyze/news          Analyze news/text content
POST   /api/analyze/video         Analyze video/deepfake description
POST   /api/analyze/url           Analyze content from URL
POST   /api/analyze/cv            Analyze CV/resume text
POST   /api/scrape                Scrape article text from URL
GET    /api/history               List saved analyses
GET    /api/history/:id           Get one analysis
GET    /api/history/share/:id     Get shared analysis
PATCH  /api/history/:id/bookmark  Toggle bookmark
DELETE /api/history/:id           Delete analysis
GET    /api/stats                 Dashboard statistics
GET    /api/export/:id            Export analysis as PDF
```

## Project Structure

```text
server/
  controllers/   # Analysis controller logic
  middleware/    # Auth middleware
  models/        # Mongoose models
  routes/        # Express route handlers
  index.js       # App entry point
```

## Client

The React client expects this server at `http://localhost:5000` during local development.

CORS allows:

```text
http://localhost:3000
https://fake-news-aivideo-cv-detector.vercel.app
```
