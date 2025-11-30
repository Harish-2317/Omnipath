import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Target, 
  Heart, 
  Lightbulb, 
  TrendingUp,
  BarChart3
} from "lucide-react";

const assessmentIcons = {
  personality: Brain,
  aptitude: Target,
  interest: Heart,
  values: Lightbulb,
  emotional_intelligence: TrendingUp
};

const assessmentTitles = {
  personality: "Personality Assessment",
  aptitude: "Aptitude Test", 
  interest: "Interest Inventory",
  values: "Values Assessment",
  emotional_intelligence: "Emotional Intelligence"
};

export default function AssessmentScores({ assessments }) {
  const getScoreColor = (score) => {
    if (score >= 85) return "text-emerald-600";
    if (score >= 70) return "text-blue-600";
    if (score >= 55) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score) => {
    if (score >= 85) return <Badge className="bg-emerald-100 text-emerald-700">Excellent</Badge>;
    if (score >= 70) return <Badge className="bg-blue-100 text-blue-700">Good</Badge>;
    if (score >= 55) return <Badge className="bg-yellow-100 text-yellow-700">Average</Badge>;
    return <Badge className="bg-red-100 text-red-700">Below Average</Badge>;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Assessment Score Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assessments.map((assessment) => {
              const IconComponent = assessmentIcons[assessment.type] || Brain;
              const overallScore = assessment.scores?.overall || 0;
              
              return (
                <div key={assessment.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <IconComponent className="w-4 h-4 text-blue-600" />
                      <span className="font-medium text-sm">
                        {assessmentTitles[assessment.type]}
                      </span>
                    </div>
                    {getScoreBadge(overallScore)}
                  </div>
                  
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Overall Score</span>
                      <span className={`font-semibold ${getScoreColor(overallScore)}`}>
                        {overallScore}%
                      </span>
                    </div>
                    <Progress value={overallScore} className="h-2" />
                  </div>

                  {assessment.scores?.dimensions && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-medium text-gray-600 uppercase tracking-wider">
                        Dimensional Scores
                      </h4>
                      {Object.entries(assessment.scores.dimensions).map(([dimension, score]) => (
                        <div key={dimension} className="flex justify-between items-center text-sm">
                          <span className="capitalize text-gray-600">
                            {dimension.replace('_', ' ')}
                          </span>
                          <span className="font-medium">{Math.round(score)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Strengths</h3>
              <div className="grid md:grid-cols-2 gap-2">
                {assessments
                  .filter(a => a.scores?.overall >= 75)
                  .map(assessment => (
                    <div key={assessment.id} className="flex items-center gap-2 p-2 bg-emerald-50 rounded-lg">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                      <span className="text-sm text-emerald-700">
                        Strong {assessmentTitles[assessment.type].toLowerCase()}
                      </span>
                    </div>
                  ))
                }
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Areas for Development</h3>
              <div className="grid md:grid-cols-2 gap-2">
                {assessments
                  .filter(a => a.scores?.overall < 60)
                  .map(assessment => (
                    <div key={assessment.id} className="flex items-center gap-2 p-2 bg-yellow-50 rounded-lg">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm text-yellow-700">
                        Develop {assessmentTitles[assessment.type].toLowerCase()}
                      </span>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}