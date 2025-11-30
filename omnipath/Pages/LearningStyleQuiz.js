
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Brain, ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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
    question: "Which learning environment do you prefer?",
    options: [
      { text: "Colorful presentations with images and videos", style: "visual", score: 2 },
      { text: "Interactive discussions and group sessions", style: "auditory", score: 2 },
      { text: "Workshops with practical exercises", style: "kinesthetic", score: 2 },
      { text: "Quiet spaces where I can read and study", style: "reading_writing", score: 2 }
    ]
  },
  {
    id: 4,
    question: "When solving a problem, you typically:",
    options: [
      { text: "Visualize the solution in your mind", style: "visual", score: 2 },
      { text: "Talk through it or seek verbal guidance", style: "auditory", score: 2 },
      { text: "Jump in and try different approaches", style: "kinesthetic", score: 2 },
      { text: "Write down the problem and analyze it", style: "reading_writing", score: 2 }
    ]
  },
  {
    id: 5,
    question: "You remember things best when you:",
    options: [
      { text: "See pictures, infographics, or visual aids", style: "visual", score: 3 },
      { text: "Hear them explained or discussed", style: "auditory", score: 3 },
      { text: "Do something physical or interactive", style: "kinesthetic", score: 3 },
      { text: "Write them down or read about them", style: "reading_writing", score: 3 }
    ]
  },
  {
    id: 6,
    question: "For a group project, you prefer to:",
    options: [
      { text: "Create presentations or visual materials", style: "visual", score: 2 },
      { text: "Lead discussions and brainstorming sessions", style: "auditory", score: 2 },
      { text: "Build prototypes or work on practical tasks", style: "kinesthetic", score: 2 },
      { text: "Research and write documentation", style: "reading_writing", score: 2 }
    ]
  },
  {
    id: 7,
    question: "When following instructions, you prefer:",
    options: [
      { text: "Video demonstrations or visual guides", style: "visual", score: 2 },
      { text: "Someone explaining it to you verbally", style: "auditory", score: 2 },
      { text: "Trying it yourself with trial and error", style: "kinesthetic", score: 2 },
      { text: "Written step-by-step instructions", style: "reading_writing", score: 2 }
    ]
  }
];

export default function LearningStyleQuiz() {
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const progress = ((currentQuestion + 1) / quizQuestions.length) * 100;
  const question = quizQuestions[currentQuestion];

  const handleAnswerSelect = (optionIndex) => {
    setSelectedAnswer(optionIndex);
  };

  const handleNext = () => {
    if (selectedAnswer !== null) {
      setAnswers(prev => ({
        ...prev,
        [question.id]: question.options[selectedAnswer]
      }));
      
      setSelectedAnswer(null);
      
      if (currentQuestion < quizQuestions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
      } else {
        submitQuiz();
      }
    }
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
      setSelectedAnswer(null);
    }
  };

  const submitQuiz = async () => {
    setIsSubmitting(true);
    try {
      // Calculate learning style scores
      const scores = {
        visual: 0,
        auditory: 0,
        kinesthetic: 0,
        reading_writing: 0
      };

      Object.values(answers).forEach(answer => {
        scores[answer.style] += answer.score;
      });

      // Add the last answer
      if (selectedAnswer !== null) {
        const lastAnswer = question.options[selectedAnswer];
        scores[lastAnswer.style] += lastAnswer.score;
      }

      // Determine primary learning style
      const primary = Object.keys(scores).reduce((a, b) => 
        scores[a] > scores[b] ? a : b
      );

      // Update user profile with learning style
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      
      if (profiles.length > 0) {
        await base44.entities.UserProfile.update(profiles[0].id, {
          learning_style: {
            primary: primary,
            score: scores
          },
          quiz_completed: true,
          onboarding_completed: true
        });
      }

      navigate(createPageUrl("CareerRecommendations"));
    } catch (error) {
      console.error("Error submitting quiz:", error);
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-block p-3 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl mb-4">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-2">Learning Style Assessment</h1>
          <p className="text-lg text-gray-600">Help us understand how you learn best</p>
        </motion.div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Question {currentQuestion + 1} of {quizQuestions.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="bg-white/80 backdrop-blur-lg shadow-2xl border-0">
              <CardHeader>
                <CardTitle className="text-2xl leading-relaxed">
                  {question.question}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <RadioGroup value={selectedAnswer?.toString()} onValueChange={(val) => handleAnswerSelect(parseInt(val))}>
                  {question.options.map((option, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                        selectedAnswer === index 
                          ? 'bg-indigo-50 border-indigo-500' 
                          : 'bg-white border-gray-200 hover:border-indigo-300'
                      }`}
                      onClick={() => handleAnswerSelect(index)}
                    >
                      <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                      <Label 
                        htmlFor={`option-${index}`}
                        className="flex-1 cursor-pointer text-base"
                      >
                        {option.text}
                      </Label>
                    </motion.div>
                  ))}
                </RadioGroup>

                {/* Navigation */}
                <div className="flex justify-between pt-6">
                  <Button
                    variant="outline"
                    onClick={handleBack}
                    disabled={currentQuestion === 0}
                    className="px-8"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  
                  <Button
                    onClick={handleNext}
                    disabled={selectedAnswer === null || isSubmitting}
                    className="px-8 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  >
                    {isSubmitting ? (
                      "Analyzing..."
                    ) : currentQuestion === quizQuestions.length - 1 ? (
                      <>Complete Quiz <CheckCircle className="w-4 h-4 ml-2" /></>
                    ) : (
                      <>Next <ArrowRight className="w-4 h-4 ml-2" /></>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Learning Style Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center text-sm text-gray-600"
        >
          <p>This quiz helps identify whether you're a visual, auditory, kinesthetic, or reading/writing learner</p>
        </motion.div>
      </div>
    </div>
  );
}
