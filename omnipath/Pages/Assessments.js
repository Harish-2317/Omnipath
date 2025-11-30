import React, { useState, useEffect } from "react";
import { Assessment } from "@/entities/Assessment";
import { User } from "@/entities/User";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Brain, 
  Target, 
  Heart, 
  Lightbulb, 
  TrendingUp,
  Play,
  CheckCircle,
  Clock,
  ArrowRight,
  Award,
  BarChart3
} from "lucide-react";
import { motion } from "framer-motion";

const assessmentTypes = [
  {
    type: "personality",
    title: "Personality Assessment",
    description: "Discover your unique personality traits using the Big Five model. Understand how your personality aligns with different career paths and work environments.",
    icon: Brain,
    color: "bg-purple-500",
    lightColor: "bg-purple-50",
    textColor: "text-purple-600",
    questions: 45,
    duration: "15-20 min",
    details: [
      "Measures openness, conscientiousness, extraversion, agreeableness, and neuroticism",
      "Identifies your preferred work style and environment",
      "Reveals leadership and teamwork tendencies",
      "Helps match personality with career culture fit"
    ]
  },
  {
    type: "aptitude",
    title: "Aptitude Test",
    description: "Evaluate your cognitive abilities across multiple domains. This test measures your problem-solving skills, logical reasoning, and learning capacity.",
    icon: Target,
    color: "bg-blue-500",
    lightColor: "bg-blue-50",
    textColor: "text-blue-600",
    questions: 40,
    duration: "25-30 min",
    details: [
      "Tests logical and analytical reasoning",
      "Measures numerical and verbal abilities",
      "Assesses spatial and pattern recognition",
      "Identifies cognitive strengths for career matching"
    ]
  },
  {
    type: "interest",
    title: "Interest Inventory",
    description: "Explore your professional interests and preferences. This assessment helps identify work activities and fields that genuinely engage and motivate you.",
    icon: Heart,
    color: "bg-red-500",
    lightColor: "bg-red-50",
    textColor: "text-red-600",
    questions: 35,
    duration: "10-15 min",
    details: [
      "Identifies preferred work activities and tasks",
      "Explores interest in different industry sectors",
      "Measures preference for creative vs. analytical work",
      "Assesses desire for people interaction vs. independent work"
    ]
  },
  {
    type: "values",
    title: "Values Assessment",
    description: "Understand what matters most to you in your career. This assessment reveals your core work values and priorities for job satisfaction.",
    icon: Lightbulb,
    color: "bg-yellow-500",
    lightColor: "bg-yellow-50",
    textColor: "text-yellow-600",
    questions: 30,
    duration: "8-12 min",
    details: [
      "Identifies your core work values and priorities",
      "Measures importance of factors like salary, flexibility, impact",
      "Assesses preference for stability vs. innovation",
      "Helps ensure career alignment with personal values"
    ]
  },
  {
    type: "emotional_intelligence",
    title: "Emotional Intelligence",
    description: "Assess your emotional awareness and social skills. EQ is crucial for workplace success, leadership, and building strong professional relationships.",
    icon: TrendingUp,
    color: "bg-emerald-500",
    lightColor: "bg-emerald-50",
    textColor: "text-emerald-600",
    questions: 40,
    duration: "12-18 min",
    details: [
      "Measures self-awareness and emotional regulation",
      "Assesses empathy and social awareness",
      "Tests conflict resolution and communication skills",
      "Evaluates leadership and team collaboration abilities"
    ]
  }
];

export default function AssessmentsPage() {
  const [assessments, setAssessments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedAssessment, setSelectedAssessment] = useState(null);

  useEffect(() => {
    loadAssessments();
  }, []);

  const loadAssessments = async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      const userAssessments = await Assessment.filter({ created_by: user.email });
      setAssessments(userAssessments);
    } catch (error) {
      console.error("Error loading assessments:", error);
    }
    setIsLoading(false);
  };

  const getAssessmentStatus = (type) => {
    const assessment = assessments.find(a => a.type === type);
    return assessment?.status || "not_started";
  };

  const getCompletedCount = () => {
    return assessments.filter(a => a.status === "completed").length;
  };

  const getOverallProgress = () => {
    return Math.round((getCompletedCount() / assessmentTypes.length) * 100);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case "in_progress":
        return <Clock className="w-5 h-5 text-orange-500" />;
      default:
        return <Play className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-emerald-100 text-emerald-700">Completed</Badge>;
      case "in_progress":
        return <Badge className="bg-orange-100 text-orange-700">In Progress</Badge>;
      default:
        return <Badge variant="outline">Not Started</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600">Loading assessments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-4xl md:text-5xl font-bold">
            Career <span className="gradient-text">Assessments</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Complete comprehensive assessments to discover your ideal career path with 95%+ accuracy
          </p>
        </motion.div>

        {/* Progress Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-r from-blue-600 to-emerald-600 text-white border-none shadow-xl">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Your Assessment Progress</h2>
                  <p className="text-blue-100 text-lg">
                    {getCompletedCount() === assessmentTypes.length 
                      ? "All assessments completed! Check your results." 
                      : `${assessmentTypes.length - getCompletedCount()} assessments remaining`}
                  </p>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold">{getCompletedCount()}/{assessmentTypes.length}</div>
                  <div className="text-blue-100">Complete</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Progress</span>
                  <span>{getOverallProgress()}%</span>
                </div>
                <Progress value={getOverallProgress()} className="h-3 bg-blue-400/30" />
              </div>
              
              {getCompletedCount() === assessmentTypes.length && (
                <div className="mt-6 text-center">
                  <Link to={createPageUrl("Results")}>
                    <Button size="lg" variant="secondary" className="bg-white text-blue-600 hover:bg-gray-50">
                      <Award className="w-5 h-5 mr-2" />
                      View Your Results
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Assessment Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="grid md:grid-cols-2 gap-6">
              {assessmentTypes.map((assessment, index) => {
                const status = getAssessmentStatus(assessment.type);
                const IconComponent = assessment.icon;
                
                return (
                  <motion.div
                    key={assessment.type}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                  >
                    <Card 
                      className="h-full hover:shadow-lg transition-all duration-300 bg-white/80 backdrop-blur-sm border-gray-200/50 cursor-pointer"
                      onClick={() => setSelectedAssessment(assessment)}
                    >
                      <CardHeader className="pb-4">
                        <div className="flex items-start justify-between mb-4">
                          <div className={`p-3 rounded-xl ${assessment.lightColor}`}>
                            <IconComponent className={`w-6 h-6 ${assessment.textColor}`} />
                          </div>
                          {getStatusIcon(status)}
                        </div>
                        <CardTitle className="text-xl leading-tight">
                          {assessment.title}
                        </CardTitle>
                        <p className="text-gray-600 text-sm leading-relaxed">
                          {assessment.description}
                        </p>
                      </CardHeader>
                      <CardContent className="pt-0 space-y-4">
                        <div className="flex justify-between items-center text-sm text-gray-500">
                          <span>{assessment.questions} questions</span>
                          <span>{assessment.duration}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          {getStatusBadge(status)}
                          <Link to={createPageUrl(`Assessment?type=${assessment.type}`)}>
                            <Button 
                              size="sm" 
                              className={`${assessment.color} hover:opacity-90 transition-opacity`}
                              disabled={status === "completed"}
                            >
                              {status === "completed" ? "View Results" : 
                               status === "in_progress" ? "Continue" : "Start"}
                              {status !== "completed" && <ArrowRight className="w-4 h-4 ml-1" />}
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Assessment Details Sidebar */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-white/80 backdrop-blur-sm sticky top-4">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    {selectedAssessment ? selectedAssessment.title : "Assessment Details"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedAssessment ? (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">What This Measures:</h4>
                        <ul className="space-y-2">
                          {selectedAssessment.details.map((detail, index) => (
                            <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                              {detail}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div className="pt-4 border-t">
                        <div className="grid grid-cols-2 gap-4 text-center">
                          <div>
                            <div className="text-lg font-bold text-blue-600">
                              {selectedAssessment.questions}
                            </div>
                            <div className="text-xs text-gray-500">Questions</div>
                          </div>
                          <div>
                            <div className="text-lg font-bold text-emerald-600">
                              {selectedAssessment.duration}
                            </div>
                            <div className="text-xs text-gray-500">Duration</div>
                          </div>
                        </div>
                      </div>

                      <Link to={createPageUrl(`Assessment?type=${selectedAssessment.type}`)}>
                        <Button className="w-full mt-4 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700">
                          {getAssessmentStatus(selectedAssessment.type) === "completed" 
                            ? "View Results" 
                            : getAssessmentStatus(selectedAssessment.type) === "in_progress"
                            ? "Continue Assessment"
                            : "Start Assessment"}
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      <Brain className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Click on an assessment to see details</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}