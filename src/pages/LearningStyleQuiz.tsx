import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { Brain, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';

const quizQuestions = [
  {
    id: 1,
    question: "How do you prefer to learn new skills?",
    options: [
      { text: "Watching video tutorials and demonstrations", style: "visual", score: 3 },
      { text: "Listening to podcasts or lectures", style: "auditory", score: 3 },
      { text: "Hands-on practice and experimentation", style: "kinesthetic", score: 3 },
      { text: "Reading books, articles, and documentation", style: "reading_writing", score: 3 }
    ]
  },
  {
    id: 2,
    question: "When learning something complex, you find it easiest to:",
    options: [
      { text: "See diagrams, charts, and visual examples", style: "visual", score: 3 },
      { text: "Discuss it with others or hear explanations", style: "auditory", score: 3 },
      { text: "Try it out yourself and learn by doing", style: "kinesthetic", score: 3 },
      { text: "Read step-by-step instructions and take notes", style: "reading_writing", score: 3 }
    ]
  },
  {
    id: 3,
    question: "You remember things best when you:",
    options: [
      { text: "See pictures, infographics, or visual aids", style: "visual", score: 3 },
      { text: "Hear them explained or discussed", style: "auditory", score: 3 },
      { text: "Do something physical or interactive", style: "kinesthetic", score: 3 },
      { text: "Write them down or read about them", style: "reading_writing", score: 3 }
    ]
  }
];

export default function LearningStyleQuiz() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;
  const question = quizQuestions[currentQuestion];

  const handleNext = () => {
    if (selectedAnswer !== null) {
      setAnswers({ ...answers, [question.id]: question.options[selectedAnswer] });
      setSelectedAnswer(null);

      if (currentQuestion < quizQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        submitQuiz();
      }
    }
  };

  const submitQuiz = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const scores = { visual: 0, auditory: 0, kinesthetic: 0, reading_writing: 0 };
      Object.values(answers).forEach((answer: any) => {
        scores[answer.style as keyof typeof scores] += answer.score;
      });

      if (selectedAnswer !== null) {
        const lastAnswer = question.options[selectedAnswer];
        scores[lastAnswer.style as keyof typeof scores] += lastAnswer.score;
      }

      const primary = Object.keys(scores).reduce((a, b) =>
        scores[a as keyof typeof scores] > scores[b as keyof typeof scores] ? a : b
      );

      await supabase
        .from('user_profiles')
        .update({
          learning_style: { primary, score: scores },
          quiz_completed: true,
          onboarding_completed: true
        })
        .eq('user_id', user.id);

      navigate('/careers');
    } catch (error) {
      console.error('Error submitting quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-8">
          <div className="inline-block p-3 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Learning Style Assessment</h1>
          <p className="text-lg text-gray-600">Help us understand how you learn best</p>
        </div>

        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Question {currentQuestion + 1} of {quizQuestions.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-indigo-600 to-purple-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-lg shadow-2xl rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-6">{question.question}</h2>

          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => setSelectedAnswer(index)}
                className={`w-full p-4 text-left rounded-xl border-2 transition-all ${
                  selectedAnswer === index
                    ? 'bg-indigo-50 border-indigo-500'
                    : 'bg-white border-gray-200 hover:border-indigo-300'
                }`}
              >
                {option.text}
              </button>
            ))}
          </div>

          <div className="flex justify-between pt-6 mt-6 border-t">
            <button
              onClick={() => {
                setCurrentQuestion(currentQuestion - 1);
                setSelectedAnswer(null);
              }}
              disabled={currentQuestion === 0}
              className="px-6 py-3 border border-gray-300 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </button>
            <button
              onClick={handleNext}
              disabled={selectedAnswer === null || loading}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? 'Analyzing...' : currentQuestion === quizQuestions.length - 1 ? 'Complete Quiz' : 'Next'}
              {!loading && (currentQuestion === quizQuestions.length - 1 ? <CheckCircle className="w-4 h-4 ml-2" /> : <ArrowRight className="w-4 h-4 ml-2" />)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
