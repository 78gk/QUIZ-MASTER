# QuizMaster Pro

A comprehensive quiz application built with Next.js 15, TypeScript, and AI-powered dynamic question generation.

## Features

### 🧠 AI-Powered Question Generation
- Dynamic question generation using Z-AI SDK
- Multiple categories: Science, History, Geography, Technology, Arts, Music, General Knowledge, Sports
- Three difficulty levels: Easy, Medium, Hard
- Personalized questions with explanations

### 📱 Modern User Interface
- Responsive design with Tailwind CSS
- Beautiful shadcn/ui components
- Real-time quiz experience with timer
- Progress tracking and navigation
- Mobile-friendly interface

### 🎯 Quiz Features
- Customizable quiz settings (number of questions, time limits)
- Real-time feedback and explanations
- Previous/Next question navigation
- Auto-save quiz progress
- Performance analytics

### 🏆 Results & Analytics
- Detailed score breakdown
- Performance level assessment
- Achievement badges
- Question review with explanations
- Download results as JSON
- Share results on social media

### 📊 Leaderboard
- Global leaderboard with filtering
- Category and difficulty filters
- Performance statistics
- Top performers ranking
- Average scores and trends

### 💾 Data Management
- SQLite database with Prisma ORM
- Quiz session tracking
- Results persistence
- Performance analytics

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (New York style)
- **Database**: SQLite with Prisma ORM
- **AI Integration**: Z-AI Web Dev SDK
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd quiz-master-pro
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Set up the database:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── generate-questions/    # AI question generation API
│   │   └── quiz-results/          # Quiz results management API
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                   # Main application page
├── components/
│   ├── ui/                        # shadcn/ui components
│   ├── QuizInterface.tsx           # Quiz taking interface
│   ├── QuizResults.tsx             # Results display
│   └── Leaderboard.tsx            # Leaderboard component
└── lib/
    └── db.ts                       # Database connection
```

## API Endpoints

### POST /api/generate-questions
Generates quiz questions using AI.

**Request:**
```json
{
  "category": "science",
  "difficulty": "medium",
  "count": 10
}
```

**Response:**
```json
{
  "success": true,
  "questions": [
    {
      "id": "q_123_0",
      "question": "What is...",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 2,
      "explanation": "Because...",
      "category": "science",
      "difficulty": "medium"
    }
  ]
}
```

### POST /api/quiz-results
Saves quiz results to the database.

**Request:**
```json
{
  "score": 85,
  "totalQuestions": 10,
  "correctAnswers": 8,
  "timeSpent": 120,
  "category": "science",
  "difficulty": "medium",
  "answers": [0, 2, 1, 3, 2, 1, 0, 3, 2, 1]
}
```

### GET /api/quiz-results
Retrieves quiz results for the leaderboard.

**Query Parameters:**
- `category`: Filter by category (optional)
- `difficulty`: Filter by difficulty (optional)
- `limit`: Number of results to return (default: 10)

## Database Schema

```prisma
model QuizSession {
  id            String   @id @default(cuid())
  score         Int
  totalQuestions Int
  correctAnswers Int
  timeSpent     Int // in seconds
  category      String
  difficulty    String
  answers       String // JSON array of user answers
  questionData  String? // JSON string of questions (optional)
  completedAt   DateTime @default(now())
  createdAt     DateTime @default(now())
}
```

## Usage

### Taking a Quiz
1. Select a category from the available options
2. Choose difficulty level (Easy, Medium, Hard)
3. Configure quiz settings (number of questions, time limit)
4. Click "Start Quiz" to begin
5. Answer questions within the time limit
6. Review explanations after each answer
7. Complete the quiz to see your results

### Viewing Results
- See your overall score and performance level
- Review individual questions and answers
- Download detailed results as JSON
- Share your achievement on social media
- Earn achievement badges for special performances

### Leaderboard
- View top performers across all categories
- Filter by category and difficulty
- See average scores and statistics
- Track your ranking among other users

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Prisma Studio

### Code Style

- TypeScript throughout with strict typing
- ESLint for code quality
- Prettier for code formatting
- Responsive design with mobile-first approach
- Accessibility following WCAG guidelines

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [Lucide](https://lucide.dev/) - Beautiful icons
- [Z-AI SDK](https://z.ai/) - AI integration platform