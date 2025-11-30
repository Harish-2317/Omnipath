
import React, { useState, useEffect, useCallback } from "react";
import { Assessment as AssessmentEntity } from "@/entities/Assessment";
import { User } from "@/entities/User";
import { InvokeLLM } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ArrowLeft, ArrowRight, CheckCircle, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import AssessmentQuestions from "../components/assessment/AssessmentQuestions";

export default function AssessmentPage() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const assessmentType = urlParams.get("type");
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [assessment, setAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());

  // Memoize generateQuestions as it depends on assessmentType and is called by initializeAssessment
  const generateQuestions = useCallback(async () => {
    const questionPrompts = {
      personality: `Generate 45 comprehensive personality assessment questions for career guidance. Focus on Big 5 personality traits (Openness, Conscientiousness, Extraversion, Agreeableness, Neuroticism), work style preferences, leadership tendencies, and social interactions. Each question should have 5 response options from strongly disagree to strongly agree.`,
      aptitude: `Generate 40 cognitive aptitude test questions for career assessment. Include logical reasoning, numerical ability, verbal reasoning, spatial awareness, and pattern recognition. Mix multiple choice questions with 4 options each. Ensure questions test problem-solving abilities relevant to various career paths.`,
      interest: `Generate 35 interest inventory questions to identify career preferences. Cover different work activities, environments, and professional fields including creative arts, sciences, business, social services, technical fields, and outdoor work. Use 5-point scale from very disinterested to very interested.`,
      values: `Generate 30 values assessment questions for career alignment. Focus on work-life balance, compensation, job security, creativity, independence, helping others, leadership, recognition, and personal growth. Each question should have 5 response options indicating importance level.`,
      emotional_intelligence: `Generate 40 emotional intelligence questions for workplace success. Cover self-awareness, self-regulation, motivation, empathy, and social skills. Include scenarios about handling workplace conflicts, managing stress, understanding others, and building relationships. Use 5-point agreement scale.`
    };

    try {
      const response = await InvokeLLM({
        prompt: questionPrompts[assessmentType] + ` Return the questions in JSON format with this structure: 
        {
          "questions": [
            {
              "id": "q1",
              "text": "question text",
              "options": ["option1", "option2", "option3", "option4", "option5"],
              "category": "category_name"
            }
          ]
        }`,
        response_json_schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  text: { type: "string" },
                  options: { type: "array", items: { type: "string" } },
                  category: { type: "string" }
                }
              }
            }
          }
        }
      });
      
      setQuestions(response.questions || []);
    } catch (error) {
      console.error("Error generating questions:", error);
      // Fallback questions if AI generation fails
      setQuestions(AssessmentQuestions[assessmentType] || []);
    }
  }, [assessmentType]); // generateQuestions depends on assessmentType

  // Memoize initializeAssessment as it's used in useEffect
  const initializeAssessment = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      
      // Check if assessment already exists
      let existingAssessment = await AssessmentEntity.filter({
        type: assessmentType,
        created_by: user.email
      });
      
      if (existingAssessment.length > 0) {
        const assessment = existingAssessment[0];
        if (assessment.status === "completed") {
          navigate(createPageUrl("Results"));
          return;
        }
        setAssessment(assessment);
        if (assessment.responses) {
          const answerObj = {};
          assessment.responses.forEach(response => {
            answerObj[response.question_id] = response.answer;
          });
          setAnswers(answerObj);
        }
      } else {
        // Create new assessment
        const newAssessment = await AssessmentEntity.create({
          type: assessmentType,
          status: "in_progress",
          started_at: new Date().toISOString(),
          responses: []
        });
        setAssessment(newAssessment);
      }
      
      // Generate questions using AI
      await generateQuestions();
      
    } catch (error) {
      console.error("Error initializing assessment:", error);
    }
    setIsLoading(false);
  }, [assessmentType, navigate, generateQuestions]); // initializeAssessment depends on assessmentType, navigate, and generateQuestions

  useEffect(() => {
    if (!assessmentType) {
      navigate(createPageUrl("Dashboard"));
      return;
    }
    initializeAssessment();
  }, [assessmentType, navigate, initializeAssessment]);

  const handleAnswerChange = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNext = async () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      await completeAssessment();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const completeAssessment = async () => {
    setIsSaving(true);
    try {
      const responses = questions.map(q => ({
        question_id: q.id,
        answer: answers[q.id] || "",
        score: calculateQuestionScore(answers[q.id], q.options)
      }));

      const completionTime = Math.round((Date.now() - startTime) / (1000 * 60));
      
      await AssessmentEntity.update(assessment.id, {
        status: "completed",
        responses,
        completion_time: completionTime,
        completed_at: new Date().toISOString(),
        scores: await calculateScores(responses)
      });

      navigate(createPageUrl("Results"));
    } catch (error) {
      console.error("Error completing assessment:", error);
    }
    setIsSaving(false);
  };

  const calculateQuestionScore = (answer, options) => {
    const index = options.indexOf(answer);
    return index !== -1 ? (index + 1) : 0;
  };

  const calculateScores = async (responses) => {
    try {
      const scoreResponse = await InvokeLLM({
        prompt: `Calculate assessment scores for ${assessmentType} based on these responses: ${JSON.stringify(responses)}. 
        Provide dimensional scores and overall score. For personality: Big 5 traits. For aptitude: cognitive abilities. 
        For interest: career interest areas. For values: work values. For emotional intelligence: EQ dimensions.`,
        response_json_schema: {
          type: "object",
          properties: {
            overall: { type: "number" },
            dimensions: {
              type: "object",
              additionalProperties: { type: "number" }
            }
          }
        }
      });
      
      return scoreResponse;
    } catch (error) {
      console.error("Error calculating scores:", error);
      return { overall: 75, dimensions: {} };
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600">Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <p className="text-gray-600">Failed to load questions. Please try again.</p>
          <Button onClick={() => navigate(createPageUrl("Dashboard"))}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const isAnswered = answers[currentQ?.id];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button 
            variant="outline" 
            onClick={() => navigate(createPageUrl("Dashboard"))}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            Question {currentQuestion + 1} of {questions.length}
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-semibold capitalize">
              {assessmentType?.replace('_', ' ')} Assessment
            </h2>
            <span className="text-sm text-gray-600">{Math.round(progress)}% Complete</span>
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
            <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0">
              <CardHeader>
                <CardTitle className="text-xl leading-relaxed">
                  {currentQ?.text}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <RadioGroup
                  value={answers[currentQ?.id] || ""}
                  onValueChange={(value) => handleAnswerChange(currentQ?.id, value)}
                  className="space-y-3"
                >
                  {currentQ?.options?.map((option, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center space-x-3 p-4 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
                      onClick={() => handleAnswerChange(currentQ?.id, option)}
                    >
                      <RadioGroupItem value={option} id={`option-${index}`} />
                      <Label 
                        htmlFor={`option-${index}`} 
                        className="flex-1 cursor-pointer"
                      >
                        {option}
                      </Label>
                    </motion.div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <Button 
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>
          
          <Button 
            onClick={handleNext}
            disabled={!isAnswered || isSaving}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : currentQuestion === questions.length - 1 ? (
              <>
                Complete Assessment
                <CheckCircle className="w-4 h-4" />
              </>
            ) : (
              <>
                Next
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
