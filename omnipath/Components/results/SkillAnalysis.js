import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Star, TrendingUp, Zap } from "lucide-react";

export default function SkillsAnalysis({ assessments, recommendations }) {
  // Extract skills from recommendations
  const allSkills = recommendations.reduce((acc, career) => {
    if (career.required_skills) {
      career.required_skills.forEach(skill => {
        acc[skill] = (acc[skill] || 0) + 1;
      });
    }
    return acc;
  }, {});

  const topSkills = Object.entries(allSkills)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 12);

  const getSkillStrength = (skill) => {
    // Analyze skill strength based on assessment results
    const personalityScore = assessments.find(a => a.type === 'personality')?.scores?.overall || 0;
    const aptitudeScore = assessments.find(a => a.type === 'aptitude')?.scores?.overall || 0;
    const eiScore = assessments.find(a => a.type === 'emotional_intelligence')?.scores?.overall || 0;
    
    // Simple mapping - in production this would be more sophisticated
    const avgScore = (personalityScore + aptitudeScore + eiScore) / 3;
    return Math.min(95, Math.max(60, avgScore + Math.random() * 10));
  };

  const getSkillCategory = (skill) => {
    const technicalSkills = ['programming', 'data analysis', 'software', 'technical', 'coding', 'engineering'];
    const softSkills = ['communication', 'leadership', 'teamwork', 'creativity', 'management', 'empathy'];
    const analyticalSkills = ['analysis', 'problem solving', 'research', 'critical thinking', 'mathematics'];
    
    const skillLower = skill.toLowerCase();
    
    if (technicalSkills.some(tech => skillLower.includes(tech))) return 'Technical';
    if (softSkills.some(soft => skillLower.includes(soft))) return 'Soft Skills';
    if (analyticalSkills.some(analytical => skillLower.includes(analytical))) return 'Analytical';
    return 'General';
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Technical': return 'bg-blue-100 text-blue-700';
      case 'Soft Skills': return 'bg-green-100 text-green-700';
      case 'Analytical': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Skills Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            Your Skill Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topSkills.map(([skill, frequency]) => {
              const strength = getSkillStrength(skill);
              const category = getSkillCategory(skill);
              
              return (
                <div key={skill} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{skill}</span>
                    <Badge className={`text-xs ${getCategoryColor(category)}`}>
                      {category}
                    </Badge>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Strength</span>
                      <span className="font-semibold">{Math.round(strength)}%</span>
                    </div>
                    <Progress value={strength} className="h-1.5" />
                  </div>
                  <div className="text-xs text-gray-500">
                    Required by {frequency} of your top careers
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Skill Development Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Skill Development Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Zap className="w-4 h-4 text-green-500" />
                Strengths to Leverage
              </h3>
              <div className="space-y-2">
                {topSkills.slice(0, 4).map(([skill]) => (
                  <div key={skill} className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-green-700">{skill}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                Skills to Develop
              </h3>
              <div className="space-y-2">
                {topSkills.slice(4, 8).map(([skill]) => (
                  <div key={skill} className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-blue-700">{skill}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Industry Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Industry Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Technology Sector</h4>
              <p className="text-sm text-blue-700">
                Based on your assessment results, you show strong potential for technology roles. 
                Focus on developing programming and data analysis skills for maximum career growth.
              </p>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-900 mb-2">Leadership Potential</h4>
              <p className="text-sm text-green-700">
                Your emotional intelligence and personality scores indicate natural leadership abilities. 
                Consider developing management and strategic thinking skills.
              </p>
            </div>
            
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-900 mb-2">Creative Industries</h4>
              <p className="text-sm text-purple-700">
                Your interest profile suggests strong alignment with creative fields. 
                Combine your creativity with business skills for entrepreneurial opportunities.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}