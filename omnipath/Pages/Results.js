
import React, { useState, useEffect, useCallback } from "react";
import { Assessment, CareerRecommendation } from "@/entities/all";
import { User } from "@/entities/User";
import { InvokeLLM } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createPageUrl } from "@/utils";
import { 
  Award,
  Download,
  TrendingUp,
  DollarSign,
  GraduationCap,
  Building2,
  Users,
  Briefcase,
  Star,
  CheckCircle,
  BarChart3,
  Target
} from "lucide-react";
import { motion } from "framer-motion";

import CareerCard from "../components/results/CareerCard";
import AssessmentScores from "../components/results/AssessmentScores";
import SkillsAnalysis from "../components/results/SkillsAnalysis";
import ReportDownload from "../components/results/ReportDownload";

export default function ResultsPage() {
  const [assessments, setAssessments] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [user, setUser] = useState(null);

  const generateCareerRecommendations = useCallback(async (userAssessments) => {
    setIsGenerating(true);
    try {
      // Prepare assessment data for AI analysis
      const assessmentData = userAssessments.map(assessment => ({
        type: assessment.type,
        scores: assessment.scores,
        responses: assessment.responses
      }));

      const response = await InvokeLLM({
        prompt: `Analyze these career assessment results and provide the top 10 career recommendations with 95%+ accuracy:
        ${JSON.stringify(assessmentData)}
        
        Consider personality traits, aptitudes, interests, values, and emotional intelligence to match careers.
        For each career, provide:
        - Match percentage (85-98% range)
        - Detailed description
        - Required skills
        - Salary range
        - Growth outlook
        - Education requirements
        - Work environment
        - Personality fit analysis
        
        Focus on realistic, achievable careers with strong market demand.`,
        response_json_schema: {
          type: "object",
          properties: {
            careers: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  career_title: { type: "string" },
                  match_percentage: { type: "number" },
                  description: { type: "string" },
                  required_skills: { type: "array", items: { type: "string" } },
                  salary_range: {
                    type: "object",
                    properties: {
                      min: { type: "number" },
                      max: { type: "number" },
                      currency: { type: "string" }
                    }
                  },
                  growth_outlook: { type: "string" },
                  education_level: { type: "string" },
                  work_environment: { type: "string" },
                  personality_fit: { type: "object", additionalProperties: { type: "number" } }
                }
              }
            }
          }
        },
        add_context_from_internet: true
      });

      // Save recommendations to database
      const assessmentIds = userAssessments.map(a => a.id);
      for (const career of response.careers) {
        await CareerRecommendation.create({
          ...career,
          assessment_ids: assessmentIds
        });
      }

    } catch (error) {
      console.error("Error generating recommendations:", error);
    }
    setIsGenerating(false);
  }, [setIsGenerating]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const userData = await User.me();
      setUser(userData);
      
      const userAssessments = await Assessment.filter({ 
        created_by: userData.email,
        status: "completed" 
      });
      setAssessments(userAssessments);
      
      let userRecommendations = await CareerRecommendation.filter({ 
        created_by: userData.email 
      });
      
      // Generate recommendations if none exist and assessments are complete
      if (userRecommendations.length === 0 && userAssessments.length >= 3) {
        await generateCareerRecommendations(userAssessments);
        userRecommendations = await CareerRecommendation.filter({ 
          created_by: userData.email 
        });
      }
      
      setRecommendations(userRecommendations.sort((a, b) => b.match_percentage - a.match_percentage));
      
    } catch (error) {
      console.error("Error loading results:", error);
    }
    setIsLoading(false);
  }, [generateCareerRecommendations, setIsLoading, setUser, setAssessments, setRecommendations]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getCompletionRate = () => {
    return Math.round((assessments.length / 5) * 100);
  };

  const getOverallScore = () => {
    if (assessments.length === 0) return 0;
    const totalScore = assessments.reduce((sum, assessment) => 
      sum + (assessment.scores?.overall || 0), 0
    );
    return Math.round(totalScore / assessments.length);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-gray-600">Loading your results...</p>
        </div>
      </div>
    );
  }

  if (assessments.length < 3) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
            <Target className="w-8 h-8 text-orange-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Complete More Assessments</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            You need to complete at least 3 assessments to generate accurate career recommendations.
            Currently completed: {assessments.length}/5
          </p>
          <Button 
            onClick={() => window.location.href = createPageUrl("Dashboard")}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Continue Assessments
          </Button>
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
            Your <span className="gradient-text">Career Results</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            AI-powered career recommendations based on your comprehensive assessment
          </p>
        </motion.div>

        {/* Overview Cards */}
        <div className="grid md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="text-center bg-gradient-to-br from-blue-500 to-blue-600 text-white">
              <CardContent className="p-6">
                <Award className="w-8 h-8 mx-auto mb-2" />
                <div className="text-2xl font-bold">{getOverallScore()}</div>
                <div className="text-sm opacity-90">Overall Score</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="text-center bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
              <CardContent className="p-6">
                <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                <div className="text-2xl font-bold">{assessments.length}/5</div>
                <div className="text-sm opacity-90">Completed</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="text-center bg-gradient-to-br from-purple-500 to-purple-600 text-white">
              <CardContent className="p-6">
                <TrendingUp className="w-8 h-8 mx-auto mb-2" />
                <div className="text-2xl font-bold">{recommendations.length}</div>
                <div className="text-sm opacity-90">Career Matches</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className="text-center bg-gradient-to-br from-orange-500 to-orange-600 text-white">
              <CardContent className="p-6">
                <Star className="w-8 h-8 mx-auto mb-2" />
                <div className="text-2xl font-bold">
                  {recommendations.length > 0 ? `${recommendations[0]?.match_percentage || 0}%` : '0%'}
                </div>
                <div className="text-sm opacity-90">Top Match</div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="careers" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white border shadow-sm">
            <TabsTrigger value="careers" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Career Matches
            </TabsTrigger>
            <TabsTrigger value="scores" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Assessment Scores
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center gap-2">
              <Star className="w-4 h-4" />
              Skills Analysis
            </TabsTrigger>
            <TabsTrigger value="report" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Download Report
            </TabsTrigger>
          </TabsList>

          <TabsContent value="careers" className="space-y-6">
            {isGenerating ? (
              <Card className="p-12 text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <h3 className="text-xl font-semibold mb-2">Generating Your Career Recommendations</h3>
                <p className="text-gray-600">Our AI is analyzing your assessments to find the perfect career matches...</p>
              </Card>
            ) : (
              <div className="grid lg:grid-cols-2 gap-6">
                {recommendations.slice(0, 6).map((career, index) => (
                  <motion.div
                    key={career.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <CareerCard career={career} rank={index + 1} />
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="scores">
            <AssessmentScores assessments={assessments} />
          </TabsContent>

          <TabsContent value="skills">
            <SkillsAnalysis assessments={assessments} recommendations={recommendations} />
          </TabsContent>

          <TabsContent value="report">
            <ReportDownload 
              user={user}
              assessments={assessments} 
              recommendations={recommendations} 
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
