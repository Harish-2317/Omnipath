
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sparkles, TrendingUp, DollarSign, Users, Target, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function CareerRecommendations() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [careers, setCareers] = useState([]);
  const [isGenerating, setIsGenerating] = useState(true);
  const [selectedCareer, setSelectedCareer] = useState(null);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    loadDataAndGenerateCareers();
  }, []);

  const loadDataAndGenerateCareers = async () => {
    try {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      
      if (profiles.length === 0) {
        navigate(createPageUrl("Onboarding"));
        return;
      }

      const userProfile = profiles[0];
      setProfile(userProfile);

      // Check if careers already generated
      const existingCareers = await base44.entities.CareerPath.filter({ created_by: user.email });
      
      if (existingCareers.length > 0) {
        setCareers(existingCareers.sort((a, b) => b.match_percentage - a.match_percentage));
        setIsGenerating(false);
        return;
      }

      // Generate career recommendations using AI
      await generateCareerRecommendations(userProfile);
      
    } catch (error) {
      console.error("Error loading data:", error);
      setError("Failed to load your profile. Please try again.");
      setIsGenerating(false);
    }
  };

  const generateCareerRecommendations = async (userProfile) => {
    try {
      setError(null);
      
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Analyze this profile and recommend 3 career paths:

Education: ${userProfile.education_level}
Field: ${userProfile.field_of_study}
Interest: ${userProfile.work_domain}
Learning Style: ${userProfile.learning_style?.primary || 'Not specified'}

For each career, provide:
1. Title (specific job title)
2. Match percentage (85-98)
3. Description (2 sentences about the role)
4. 5-6 key required skills
5. Realistic salary range in USD
6. Market demand level
7. Growth potential

Focus on current market demand and realistic career paths.`,
        response_json_schema: {
          type: "object",
          properties: {
            careers: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  match_percentage: { type: "number" },
                  description: { type: "string" },
                  required_skills: { 
                    type: "array", 
                    items: { type: "string" } 
                  },
                  salary_range: {
                    type: "object",
                    properties: {
                      min: { type: "number" },
                      max: { type: "number" },
                      currency: { type: "string" }
                    }
                  },
                  market_demand: { type: "string" },
                  growth_potential: { type: "string" }
                }
              }
            }
          }
        },
        add_context_from_internet: false
      });

      if (!response || !response.careers || response.careers.length === 0) {
        throw new Error("No careers returned from AI");
      }

      // Save careers to database
      const savedCareers = [];
      for (const career of response.careers) {
        const saved = await base44.entities.CareerPath.create({
          title: career.title,
          match_percentage: career.match_percentage,
          description: career.description,
          required_skills: career.required_skills || [],
          salary_range: career.salary_range || { min: 50000, max: 100000, currency: "USD" },
          market_demand: career.market_demand || "high",
          growth_potential: career.growth_potential || "good"
        });
        savedCareers.push(saved);
      }

      setCareers(savedCareers.sort((a, b) => b.match_percentage - a.match_percentage));
      setIsGenerating(false);
    } catch (error) {
      console.error("Error generating careers:", error);
      
      // Retry logic
      if (retryCount < 2) {
        setRetryCount(prev => prev + 1);
        setTimeout(() => generateCareerRecommendations(userProfile), 2000);
        return;
      }
      
      // Use fallback career generation
      await generateFallbackCareers(userProfile);
    }
  };

  const generateFallbackCareers = async (userProfile) => {
    try {
      setError("Using fallback career matching...");
      
      // Fallback career recommendations based on work domain
      const fallbackCareers = getFallbackCareersByDomain(userProfile.work_domain);
      
      const savedCareers = [];
      for (const career of fallbackCareers) {
        const saved = await base44.entities.CareerPath.create(career);
        savedCareers.push(saved);
      }

      setCareers(savedCareers);
      setError(null);
    } catch (error) {
      console.error("Error with fallback careers:", error);
      setError("Failed to generate career recommendations. Please try refreshing the page.");
    }
    setIsGenerating(false);
  };

  const getFallbackCareersByDomain = (domain) => {
    const careerMap = {
      artificial_intelligence: [
        {
          title: "Machine Learning Engineer",
          match_percentage: 92,
          description: "Design and implement ML models and algorithms. Work with large datasets to create intelligent systems.",
          required_skills: ["Python", "TensorFlow", "PyTorch", "Deep Learning", "Statistics", "Data Analysis"],
          salary_range: { min: 100000, max: 160000, currency: "USD" },
          market_demand: "very_high",
          growth_potential: "excellent"
        },
        {
          title: "AI Research Scientist",
          match_percentage: 88,
          description: "Conduct research in artificial intelligence and develop new algorithms. Publish findings and advance the field.",
          required_skills: ["Machine Learning", "Research", "Mathematics", "Python", "Neural Networks", "Publications"],
          salary_range: { min: 110000, max: 180000, currency: "USD" },
          market_demand: "very_high",
          growth_potential: "excellent"
        },
        {
          title: "Data Scientist",
          match_percentage: 90,
          description: "Extract insights from complex data using statistical analysis and machine learning. Drive business decisions with data.",
          required_skills: ["Python", "SQL", "Statistics", "Machine Learning", "Data Visualization", "Communication"],
          salary_range: { min: 95000, max: 150000, currency: "USD" },
          market_demand: "very_high",
          growth_potential: "excellent"
        }
      ],
      web_development: [
        {
          title: "Full Stack Developer",
          match_percentage: 94,
          description: "Build complete web applications from front-end to back-end. Work with modern frameworks and databases.",
          required_skills: ["React", "Node.js", "JavaScript", "TypeScript", "SQL", "REST APIs"],
          salary_range: { min: 80000, max: 140000, currency: "USD" },
          market_demand: "very_high",
          growth_potential: "excellent"
        },
        {
          title: "Frontend Developer",
          match_percentage: 90,
          description: "Create beautiful and responsive user interfaces. Focus on user experience and modern web technologies.",
          required_skills: ["React", "JavaScript", "HTML/CSS", "TypeScript", "UI/UX", "Responsive Design"],
          salary_range: { min: 75000, max: 130000, currency: "USD" },
          market_demand: "very_high",
          growth_potential: "very_good"
        },
        {
          title: "Backend Developer",
          match_percentage: 88,
          description: "Design and implement server-side logic and databases. Build scalable APIs and services.",
          required_skills: ["Node.js", "Python", "SQL", "REST APIs", "Microservices", "Cloud Services"],
          salary_range: { min: 85000, max: 145000, currency: "USD" },
          market_demand: "very_high",
          growth_potential: "excellent"
        }
      ],
      data_science: [
        {
          title: "Data Analyst",
          match_percentage: 91,
          description: "Analyze data to uncover trends and insights. Create visualizations and reports for stakeholders.",
          required_skills: ["SQL", "Python", "Excel", "Tableau", "Statistics", "Business Intelligence"],
          salary_range: { min: 70000, max: 115000, currency: "USD" },
          market_demand: "very_high",
          growth_potential: "excellent"
        },
        {
          title: "Business Intelligence Analyst",
          match_percentage: 89,
          description: "Transform data into actionable business insights. Build dashboards and reporting systems.",
          required_skills: ["SQL", "Power BI", "Data Modeling", "Analytics", "Business Acumen", "Visualization"],
          salary_range: { min: 75000, max: 120000, currency: "USD" },
          market_demand: "high",
          growth_potential: "very_good"
        },
        {
          title: "Data Engineer",
          match_percentage: 87,
          description: "Build and maintain data pipelines and infrastructure. Ensure data quality and availability.",
          required_skills: ["Python", "SQL", "ETL", "Big Data", "Cloud Platforms", "Data Warehousing"],
          salary_range: { min: 95000, max: 155000, currency: "USD" },
          market_demand: "very_high",
          growth_potential: "excellent"
        }
      ]
    };

    // Default careers if domain not found
    const defaultCareers = [
      {
        title: "Software Developer",
        match_percentage: 88,
        description: "Design, develop, and maintain software applications. Work across various technologies and platforms.",
        required_skills: ["Programming", "Problem Solving", "Algorithms", "Version Control", "Testing", "Collaboration"],
        salary_range: { min: 75000, max: 130000, currency: "USD" },
        market_demand: "very_high",
        growth_potential: "excellent"
      },
      {
        title: "Project Manager",
        match_percentage: 85,
        description: "Lead and coordinate teams to deliver projects on time. Manage resources, timelines, and stakeholder communication.",
        required_skills: ["Leadership", "Communication", "Planning", "Risk Management", "Agile", "Stakeholder Management"],
        salary_range: { min: 80000, max: 135000, currency: "USD" },
        market_demand: "high",
        growth_potential: "very_good"
      },
      {
        title: "Business Analyst",
        match_percentage: 86,
        description: "Bridge the gap between business needs and technical solutions. Analyze processes and recommend improvements.",
        required_skills: ["Analysis", "Communication", "Requirements Gathering", "Documentation", "SQL", "Process Improvement"],
        salary_range: { min: 70000, max: 120000, currency: "USD" },
        market_demand: "high",
        growth_potential: "very_good"
      }
    ];

    return careerMap[domain] || defaultCareers;
  };

  const handleSelectCareer = async (career) => {
    setSelectedCareer(career.id);
    try {
      // Update selected career
      await base44.entities.CareerPath.update(career.id, { selected: true });
      
      // Generate learning roadmap for selected career
      navigate(createPageUrl(`Roadmap?career_id=${career.id}`));
    } catch (error) {
      console.error("Error selecting career:", error);
      setSelectedCareer(null);
    }
  };

  const handleRetry = () => {
    setRetryCount(0);
    setError(null);
    setIsGenerating(true);
    setCareers([]);
    loadDataAndGenerateCareers();
  };

  const getDemandColor = (demand) => {
    const colors = {
      very_high: "bg-emerald-100 text-emerald-700",
      high: "bg-blue-100 text-blue-700",
      moderate: "bg-yellow-100 text-yellow-700",
      low: "bg-red-100 text-red-700"
    };
    return colors[demand] || colors.moderate;
  };

  const getGrowthColor = (growth) => {
    const colors = {
      excellent: "bg-purple-100 text-purple-700",
      very_good: "bg-indigo-100 text-indigo-700",
      good: "bg-blue-100 text-blue-700",
      average: "bg-gray-100 text-gray-700"
    };
    return colors[growth] || colors.good;
  };

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8">
          <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Analyzing Your Profile</h2>
          <p className="text-gray-600 mb-4">
            {retryCount > 0 
              ? `Retrying career analysis... (Attempt ${retryCount + 1}/3)`
              : "Our AI is matching you with the best career paths based on your education, interests, and learning style..."
            }
          </p>
          <Progress value={33 + (retryCount * 20)} className="h-2" />
        </Card>
      </div>
    );
  }

  if (error && careers.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Something Went Wrong</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <Button 
              onClick={handleRetry}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              Try Again
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate(createPageUrl("Dashboard"))}
              className="w-full"
            >
              Back to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="inline-block p-3 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Your Perfect <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Career Matches</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Based on your profile and AI analysis, here are your top 3 career recommendations
          </p>
        </motion.div>

        {/* Career Cards */}
        <div className="grid lg:grid-cols-3 gap-6">
          {careers.map((career, index) => (
            <motion.div
              key={career.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
            >
              <Card className={`h-full hover:shadow-2xl transition-all duration-300 ${
                index === 0 ? 'border-4 border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50' : 'bg-white/80 backdrop-blur-sm'
              }`}>
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={`${
                      index === 0 ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white' : 'bg-gray-100 text-gray-700'
                    }`}>
                      #{index + 1} Match
                    </Badge>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-indigo-600">{career.match_percentage}%</div>
                      <div className="text-xs text-gray-500">Match Score</div>
                    </div>
                  </div>
                  
                  <CardTitle className="text-2xl">{career.title}</CardTitle>
                  
                  <div className="mt-3">
                    <Progress value={career.match_percentage} className="h-2" />
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-gray-700 leading-relaxed">{career.description}</p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <div>
                        <div className="text-xs text-gray-500">Salary Range</div>
                        <div className="font-semibold text-sm">
                          ${(career.salary_range?.min/1000).toFixed(0)}K-${(career.salary_range?.max/1000).toFixed(0)}K
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      <div>
                        <div className="text-xs text-gray-500">Market Demand</div>
                        <Badge className={`text-xs ${getDemandColor(career.market_demand)}`}>
                          {career.market_demand?.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Badge className={`${getGrowthColor(career.growth_potential)}`}>
                      <Target className="w-3 h-3 mr-1" />
                      {career.growth_potential} growth
                    </Badge>
                  </div>

                  {/* Skills */}
                  <div>
                    <h4 className="text-sm font-semibold mb-2">Key Skills Required:</h4>
                    <div className="flex flex-wrap gap-1">
                      {career.required_skills?.slice(0, 5).map((skill, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Action Button */}
                  <Button
                    onClick={() => handleSelectCareer(career)}
                    disabled={selectedCareer === career.id}
                    className={`w-full ${
                      index === 0 
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700' 
                        : 'bg-gray-900 hover:bg-gray-800'
                    }`}
                  >
                    {selectedCareer === career.id ? (
                      <>Generating Roadmap...</>
                    ) : (
                      <>Choose This Path <ArrowRight className="w-4 h-4 ml-2" /></>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Info Box */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">What happens next?</h3>
                  <p className="text-gray-700">
                    After selecting a career path, we'll generate a personalized learning roadmap with interactive milestones. 
                    Each milestone includes curated resources, estimated completion time, and badges to earn as you progress!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
