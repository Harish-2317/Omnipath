import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  DollarSign, 
  TrendingUp, 
  GraduationCap, 
  Building2,
  Star,
  Award
} from "lucide-react";
import { motion } from "framer-motion";

const growthColors = {
  excellent: "bg-emerald-100 text-emerald-700",
  very_good: "bg-blue-100 text-blue-700", 
  good: "bg-green-100 text-green-700",
  average: "bg-yellow-100 text-yellow-700",
  limited: "bg-red-100 text-red-700"
};

export default function CareerCard({ career, rank }) {
  const formatSalary = (range) => {
    if (!range) return "Competitive salary";
    const currency = range.currency === "USD" ? "$" : range.currency;
    return `${currency}${(range.min/1000).toFixed(0)}K - ${currency}${(range.max/1000).toFixed(0)}K`;
  };

  return (
    <Card className="h-full bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-300 border-l-4 border-l-blue-500">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              {rank}
            </div>
            <div>
              <CardTitle className="text-xl leading-tight">{career.career_title}</CardTitle>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-emerald-600">{career.match_percentage}%</div>
            <div className="text-xs text-gray-500">Match</div>
          </div>
        </div>
        
        <div className="mt-3">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Compatibility</span>
            <span>{career.match_percentage}%</span>
          </div>
          <Progress value={career.match_percentage} className="h-2" />
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-gray-600 leading-relaxed line-clamp-3">
          {career.description}
        </p>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-500" />
            <span className="text-gray-600">{formatSalary(career.salary_range)}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-blue-500" />
            <span className="text-gray-600 truncate">{career.education_level || "Varies"}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-purple-500" />
            <Badge 
              className={`text-xs ${growthColors[career.growth_outlook] || 'bg-gray-100 text-gray-700'}`}
            >
              {career.growth_outlook?.replace('_', ' ') || 'Good'}
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-orange-500" />
            <span className="text-gray-600 truncate">{career.work_environment || "Office"}</span>
          </div>
        </div>

        {career.required_skills && career.required_skills.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Key Skills Required</h4>
            <div className="flex flex-wrap gap-1">
              {career.required_skills.slice(0, 4).map((skill, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {career.required_skills.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{career.required_skills.length - 4} more
                </Badge>
              )}
            </div>
          </div>
        )}
        
        {rank === 1 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-yellow-50 to-orange-50 p-3 rounded-lg border border-yellow-200"
          >
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-600" />
              <span className="text-sm font-medium text-yellow-700">Top Career Match</span>
            </div>
            <p className="text-xs text-yellow-600 mt-1">
              This career shows the highest compatibility with your assessment results.
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}