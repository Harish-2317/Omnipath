# OmniPath - AI-Powered Career Guidance Platform

A modern, comprehensive career guidance platform that provides personalized learning roadmaps based on user assessments and preferences.

## Features

### Core Functionality

- **User Authentication**: Secure email/password authentication with Supabase
- **Onboarding Flow**: Multi-step onboarding to capture user education, interests, and goals
- **Learning Style Assessment**: Interactive quiz to identify user's learning preferences (visual, auditory, kinesthetic, reading/writing)
- **Career Recommendations**: AI-powered career matching based on user profile and preferences
- **Personalized Roadmaps**: Step-by-step learning paths with curated resources
- **Progress Tracking**: Track milestone completion and overall progress
- **Achievement System**: Earn badges for completing milestones and reaching goals
- **Profile Management**: Update personal information and career preferences

### Key Pages

1. **Dashboard**: Overview of learning progress, stats, and quick actions
2. **Onboarding**: 3-step process to gather user information
3. **Learning Style Quiz**: Identify optimal learning approach
4. **Career Recommendations**: View top 3 matched career paths
5. **Roadmap**: Interactive learning milestones with resources
6. **Badges**: View earned achievements
7. **Profile**: Manage account settings and preferences

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Routing**: React Router v6
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Date Formatting**: date-fns

## Database Schema

### Tables

- `user_profiles`: User information and learning preferences
- `career_paths`: Career recommendations with match percentages
- `learning_milestones`: Roadmap steps with resources
- `badges`: User achievements
- `assessments`: Assessment records (future enhancement)

All tables have Row Level Security (RLS) enabled for data protection.

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables in `.env`:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Run database migrations (handled automatically via Supabase)

5. Start the development server:
   ```bash
   npm run dev
   ```

6. Build for production:
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/
│   └── Auth.tsx              # Authentication component
├── lib/
│   ├── auth.tsx              # Auth context and hooks
│   └── supabase.ts           # Supabase client and types
├── pages/
│   ├── Dashboard.tsx         # Main dashboard
│   ├── Onboarding.tsx        # User onboarding
│   ├── LearningStyleQuiz.tsx # Learning style assessment
│   ├── CareerRecommendations.tsx # Career matches
│   ├── Roadmap.tsx           # Learning roadmap
│   ├── Badges.tsx            # Achievements
│   └── Profile.tsx           # User profile
├── App.tsx                   # Main app component with routing
├── main.tsx                  # App entry point
└── index.css                 # Global styles
```

## Features in Detail

### Authentication
- Email/password signup and login
- Session management with Supabase Auth
- Protected routes for authenticated users

### Onboarding
- Step 1: Personal info (age, gender, education)
- Step 2: Career interests (field of study, work domain)
- Step 3: Career goals and aspirations

### Learning Style Quiz
- 3-7 questions to identify learning preferences
- Scores calculated for visual, auditory, kinesthetic, and reading/writing styles
- Results saved to user profile for personalized recommendations

### Career Matching
- AI-powered career recommendations
- Match percentages based on user profile
- Detailed career information including:
  - Job description
  - Required skills
  - Salary ranges
  - Market demand
  - Growth potential

### Learning Roadmap
- Milestone-based learning path
- Categories: Fundamentals, Intermediate, Advanced, Projects
- Each milestone includes:
  - Title and description
  - Estimated completion time
  - Curated learning resources
  - Completion tracking

### Badge System
- Earn badges for milestones
- Four rarity levels: Common, Rare, Epic, Legendary
- Badges displayed with custom icons
- Track earned date and criteria

## Design System

### Colors
- Primary: Indigo (600-700)
- Secondary: Purple (600-700)
- Accent: Pink (500-600)
- Success: Emerald (500-600)
- Warning: Yellow (500-600)

### Typography
- Font: Inter (system fallback)
- Headings: Bold, larger sizes
- Body: Regular weight, comfortable line height

### Components
- Gradient backgrounds for visual appeal
- Rounded corners for modern look
- Shadow effects for depth
- Hover states for interactivity

## Future Enhancements

- AI-powered career recommendations using LLM
- More comprehensive assessments (personality, aptitude, values, emotional intelligence)
- Real-time progress tracking
- Social features (connect with mentors, peers)
- Resource recommendations based on learning style
- Mobile app version
- Export career reports as PDF
- Integration with job boards
- Course marketplace integration

## Contributing

This is a production-ready application built for career guidance. Contributions are welcome!

## License

All rights reserved.

## Support

For questions or issues, please contact support.

---

Built with ❤️ using React, TypeScript, and Supabase
