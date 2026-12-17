# InternFlow – Internship Application Tracker

**InternFlow** is a full-stack web application that helps students and job seekers manage internship applications, track application progress, organize follow-ups, and prepare for interviews using AI.

🌐 **Live Demo:** https://internflow-theta.vercel.app  
💻 **GitHub Repository:** https://github.com/tmna-19/internflow

## Features

- **User Authentication:** Secure registration and login using JWT, HTTP-only cookies, and password hashing.
- **Application Management:** Create, view, edit, and delete internship and job applications.
- **Dashboard Analytics:** Track total applications, application statuses, success metrics, and monthly trends.
- **Search and Filtering:** Search applications, filter by status, sort records, and navigate through paginated results.
- **CSV Export:** Export application records for offline tracking.
- **Follow-up Reminders:** Schedule follow-ups, track overdue reminders, and mark them as completed.
- **Recent Activity:** Automatically track application creation, updates, and deletion.
- **AI Career Assistant:** Analyze job descriptions, identify required skills, understand responsibilities, and generate potential interview questions.
- **Profile Management:** Update profile information and change passwords.

## Tech Stack

**Frontend**
- Next.js
- React
- TypeScript
- Tailwind CSS
- Recharts
- Lucide React

**Backend**
- Node.js
- Express.js
- TypeScript
- REST API
- JWT Authentication
- bcryptjs

**Database & ORM**
- PostgreSQL (Neon)
- Prisma ORM

**AI Integration**
- Google Gemini API

**Deployment**
- Vercel (Frontend)
- Render (Backend)
- Neon (Database)

## Project Structure

```text
internflow/
├── client/                 # Next.js frontend
│   └── src/
│       ├── app/
│       │   ├── ai-assistant/
│       │   ├── applications/
│       │   ├── dashboard/
│       │   ├── login/
│       │   ├── profile/
│       │   └── register/
│       └── lib/
├── server/                 # Express backend
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   └── src/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       └── index.ts
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- PostgreSQL database
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/tmna-19/internflow.git
cd internflow
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
DATABASE_URL=your_neon_pooled_database_url
DIRECT_URL=your_neon_direct_database_url
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key
```

Generate Prisma Client and apply migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

Start the backend:

```bash
npm run dev
```

### 3. Set up the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env.local` file inside the `client` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Environment Variables

| Variable | Description |
|---|---|
| DATABASE_URL | Neon pooled PostgreSQL connection URL |
| DIRECT_URL | Direct PostgreSQL connection URL |
| JWT_SECRET | Secret used to sign authentication tokens |
| CLIENT_URL | Frontend origin allowed by the backend |
| GEMINI_API_KEY | Google Gemini API key |
| NEXT_PUBLIC_API_URL | Backend API URL used by the frontend |

**Note:** Never commit `.env` or `.env.local` files or expose API keys and credentials.

## Future Improvements

- Job recommendation system
- Resume analysis and feedback
- Advanced application insights
- Interview preparation enhancements

---

**Built as a full-stack portfolio project to simplify and organize the internship application journey.**