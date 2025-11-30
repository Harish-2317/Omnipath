
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle, 
  Circle, 
  Lock, 
  Clock, 
  ExternalLink, 
  Trophy,
  Play,
  Book,
  Video,
  FileText,
  Code,
  Loader2,
  Award,
  AlertCircle // Added for error display
} from "lucide-react";
import { motion } from "framer-motion";

export default function Roadmap() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const careerIdParam = urlParams.get("career_id");
  
  const [career, setCareer] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [isGenerating, setIsGenerating] = useState(true);
  const [completedCount, setCompletedCount] = useState(0);
  const [error, setError] = useState(null); // New state for error handling
  const [retryCount, setRetryCount] = useState(0); // New state for retry logic

  useEffect(() => {
    if (careerIdParam) {
      loadRoadmap(careerIdParam);
    } else {
      checkSelectedCareer();
    }
  }, [careerIdParam]);

  const checkSelectedCareer = async () => {
    try {
      const user = await base44.auth.me();
      const careers = await base44.entities.CareerPath.filter({ 
        created_by: user.email,
        selected: true 
      });
      
      if (careers.length > 0) {
        await loadRoadmap(careers[0].id);
      } else {
        navigate(createPageUrl("CareerRecommendations"));
      }
    } catch (error) {
      console.error("Error checking career:", error);
      setError("Failed to load your selected career. Please try again.");
      setIsGenerating(false);
    }
  };

  const loadRoadmap = async (careerId) => {
    try {
      const careerData = await base44.entities.CareerPath.filter({ id: careerId });
      if (careerData.length === 0) {
        setError("Career not found.");
        setIsGenerating(false);
        return;
      }
      
      setCareer(careerData[0]);

      // Check if milestones already exist
      const user = await base44.auth.me();
      const existingMilestones = await base44.entities.LearningMilestone.filter({ 
        created_by: user.email,
        career_path_id: careerId 
      });

      if (existingMilestones.length > 0) {
        setMilestones(existingMilestones.sort((a, b) => a.order - b.order));
        setCompletedCount(existingMilestones.filter(m => m.completed).length);
        setIsGenerating(false);
        return;
      }

      // Generate roadmap using AI
      await generateRoadmap(careerData[0]);
      
    } catch (error) {
      console.error("Error loading roadmap:", error);
      setError("Failed to load roadmap data. Please try again.");
      setIsGenerating(false);
    }
  };

  const generateRoadmap = async (careerData) => {
    try {
      setError(null); // Clear any previous error
      setRetryCount(0); // Reset retry count for a new generation attempt

      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Create a learning roadmap for: ${careerData.title}

Skills needed: ${careerData.required_skills?.join(', ')}

Generate 8-10 learning milestones with:
- Title
- Description (2 sentences)
- Category (Fundamentals/Intermediate/Advanced/Projects)
- Estimated hours
- 3-4 learning resources (include YouTube tutorials, freeCodeCamp courses, official documentation sites, MDN Web Docs, etc.)
- For resource URLs, use real educational platforms.

Make the roadmap practical, achievable, and progressive. Include mix of theory and hands-on projects.`,
        response_json_schema: {
          type: "object",
          properties: {
            milestones: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  category: { type: "string" },
                  estimated_hours: { type: "number" },
                  resources: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        title: { type: "string" },
                        url: { type: "string" },
                        type: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        add_context_from_internet: false // Changed to false as per outline
      });

      if (!response || !response.milestones || response.milestones.length === 0) {
        throw new Error("No milestones returned from AI, attempting retry.");
      }

      // Save milestones
      const savedMilestones = [];
      for (let i = 0; i < response.milestones.length; i++) {
        const milestone = response.milestones[i];
        const saved = await base44.entities.LearningMilestone.create({
          career_path_id: careerData.id,
          title: milestone.title,
          description: milestone.description,
          order: i + 1,
          category: milestone.category,
          estimated_hours: milestone.estimated_hours,
          resources: milestone.resources,
          completed: false
        });
        savedMilestones.push(saved);
      }

      setMilestones(savedMilestones);
      setIsGenerating(false);
    } catch (error) {
      console.error("Error generating roadmap:", error);
      
      // Retry logic
      if (retryCount < 2) { // Allow up to 2 retries (total 3 attempts)
        setRetryCount(prev => prev + 1);
        setTimeout(() => generateRoadmap(careerData), 2000); // Retry after 2 seconds
        return; // Don't proceed to fallback immediately
      }
      
      // If retries exhausted, use fallback roadmap
      await generateFallbackRoadmap(careerData);
    }
  };

  const generateFallbackRoadmap = async (careerData) => {
    try {
      const fallbackMilestones = getFallbackMilestonesByCareer(careerData.title);
      
      const savedMilestones = [];
      for (let i = 0; i < fallbackMilestones.length; i++) {
        const milestone = fallbackMilestones[i];
        const saved = await base44.entities.LearningMilestone.create({
          career_path_id: careerData.id,
          title: milestone.title,
          description: milestone.description,
          order: i + 1,
          category: milestone.category,
          estimated_hours: milestone.estimated_hours,
          resources: milestone.resources,
          completed: false
        });
        savedMilestones.push(saved);
      }

      setMilestones(savedMilestones);
      setError("AI generation failed, displaying a generic roadmap."); // Inform user about fallback
    } catch (error) {
      console.error("Error with fallback roadmap:", error);
      setError("Failed to generate roadmap even with fallback. Please try again.");
    }
    setIsGenerating(false);
  };

  const getFallbackMilestonesByCareer = (careerTitle) => {
    // Generic programming roadmap that works for most tech careers
    return [
      {
        title: "Programming Fundamentals",
        description: "Learn the basics of programming including variables, data types, loops, and conditionals. Build a strong foundation.",
        category: "Fundamentals",
        estimated_hours: 40,
        resources: [
          { title: "freeCodeCamp - JavaScript Basics", url: "https://www.freecodecamp.org/learn", type: "course" },
          { title: "Python Tutorial for Beginners", url: "https://www.youtube.com/watch?v=_uQrJ0TkZlc", type: "video" },
          { title: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript", type: "article" }
        ]
      },
      {
        title: "Data Structures & Algorithms",
        description: "Master essential data structures like arrays, linked lists, trees, and graphs. Learn algorithm design and analysis.",
        category: "Fundamentals",
        estimated_hours: 60,
        resources: [
          { title: "Data Structures Easy to Advanced", url: "https://www.youtube.com/watch?v=RBSGKlAvoiM", type: "video" },
          { title: "LeetCode Practice", url: "https://leetcode.com", type: "tutorial" },
          { title: "GeeksforGeeks DS Guide", url: "https://www.geeksforgeeks.org/data-structures/", type: "article" }
        ]
      },
      {
        title: "Version Control with Git",
        description: "Learn Git for source code management. Understand branching, merging, and collaboration workflows.",
        category: "Fundamentals",
        estimated_hours: 15,
        resources: [
          { title: "Git Tutorial for Beginners", url: "https://www.youtube.com/watch?v=8JJ101D3knE", type: "video" },
          { title: "GitHub Learning Lab", url: "https://lab.github.com/", type: "tutorial" },
          { title: "Pro Git Book", url: "https://git-scm.com/book/en/v2", type: "article" }
        ]
      },
      {
        title: "Database Design & SQL",
        description: "Understand relational databases, SQL queries, and database design principles. Learn to work with real data.",
        category: "Intermediate",
        estimated_hours: 35,
        resources: [
          { title: "SQL Tutorial - Full Course", url: "https://www.youtube.com/watch?v=HXV3zeQKqGY", type: "video" },
          { title: "SQLZoo Interactive Tutorials", url: "https://sqlzoo.net/", type: "tutorial" },
          { title: "PostgreSQL Documentation", url: "https://www.postgresql.org/docs/", type: "article" }
        ]
      },
      {
        title: "Web Development Basics",
        description: "Learn HTML, CSS, and responsive design. Create modern, user-friendly web interfaces.",
        category: "Intermediate",
        estimated_hours: 45,
        resources: [
          { title: "HTML & CSS Crash Course", url: "https://www.youtube.com/watch?v=mU6anWqZJcc", type: "video" },
          { title: "freeCodeCamp - Responsive Web Design", url: "https://www.freecodecamp.org/learn", type: "course" },
          { title: "CSS Tricks", url: "https://css-tricks.com/", type: "article" }
        ]
      },
      {
        title: "Modern Framework Deep Dive",
        description: "Master a modern framework like React, Vue, or Angular. Build dynamic, interactive applications.",
        category: "Intermediate",
        estimated_hours: 50,
        resources: [
          { title: "React Tutorial for Beginners", url: "https://www.youtube.com/watch?v=Ke90Tje7VS0", type: "video" },
          { title: "Official React Documentation", url: "https://react.dev/learn", type: "article" },
          { title: "Scrimba Interactive React Course", url: "https://scrimba.com/learn/learnreact", type: "course" }
        ]
      },
      {
        title: "API Development & REST",
        description: "Learn to build RESTful APIs. Understand API design principles, authentication, and best practices.",
        category: "Advanced",
        estimated_hours: 40,
        resources: [
          { title: "Node.js API Development", url: "https://www.youtube.com/watch?v=fgTGADljAeg", type: "video" },
          { title: "REST API Best Practices", url: "https://restfulapi.net/", type: "article" },
          { title: "Express.js Guide", url: "https://expressjs.com/en/guide/routing.html", type: "tutorial" }
        ]
      },
      {
        title: "Testing & Quality Assurance",
        description: "Master unit testing, integration testing, and test-driven development. Ensure code quality and reliability.",
        category: "Advanced",
        estimated_hours: 30,
        resources: [
          { title: "Testing JavaScript", url: "https://www.youtube.com/watch?v=r9HdJ8P6GQI", type: "video" },
          { title: "Jest Documentation", url: "https://jestjs.io/docs/getting-started", type: "article" },
          { title: "Testing Library", url: "https://testing-library.com/docs/", type: "tutorial" }
        ]
      },
      {
        title: "Capstone Project",
        description: "Build a complete application from scratch. Apply everything you've learned to create a portfolio-worthy project.",
        category: "Projects",
        estimated_hours: 80,
        resources: [
          { title: "Project Ideas for Developers", url: "https://github.com/florinpop17/app-ideas", type: "project" },
          { title: "How to Build a Portfolio", url: "https://www.youtube.com/watch?v=OXGznpKZ_sA", type: "video" },
          { title: "Deploy Your Project", url: "https://vercel.com/docs", type: "tutorial" }
        ]
      }
    ];
  };

  const handleToggleComplete = async (milestone) => {
    try {
      const newCompleted = !milestone.completed;
      
      await base44.entities.LearningMilestone.update(milestone.id, {
        completed: newCompleted,
        completion_date: newCompleted ? new Date().toISOString() : null
      });

      // Update local state
      setMilestones(prev => prev.map(m => 
        m.id === milestone.id 
          ? { ...m, completed: newCompleted, completion_date: newCompleted ? new Date().toISOString() : null }
          : m
      ));

      setCompletedCount(prev => newCompleted ? prev + 1 : prev - 1);

      // Check for badge eligibility
      if (newCompleted) {
        await checkBadgeEligibility();
      }
      
    } catch (error) {
      console.error("Error updating milestone:", error);
    }
  };

  const checkBadgeEligibility = async () => {
    try {
      const user = await base44.auth.me();
      // Fetch current badges to avoid re-awarding
      const currentBadges = await base44.entities.Badge.filter({ created_by: user.email });
      const completedMilestonesCount = milestones.filter(m => m.completed).length + 1; // +1 because local state hasn't updated yet for the current milestone

      // First milestone badge
      if (completedMilestonesCount === 1 && !currentBadges.some(b => b.badge_type === 'milestone' && b.name === 'Beginner Explorer')) {
        await base44.entities.Badge.create({
          name: "Beginner Explorer",
          description: "Completed your first learning milestone",
          icon: "🏅",
          criteria: "Complete 1st milestone",
          earned_date: new Date().toISOString(),
          badge_type: "milestone",
          rarity: "common"
        });
      }

      // 50% completion badge
      if (milestones.length > 0 && completedMilestonesCount >= milestones.length / 2 && !currentBadges.some(b => b.name === 'Halfway Hero')) {
        await base44.entities.Badge.create({
          name: "Halfway Hero",
          description: "Reached 50% roadmap completion",
          icon: "🎯",
          criteria: "Complete 50% of roadmap",
          earned_date: new Date().toISOString(),
          badge_type: "completion",
          rarity: "rare"
        });
      }

      // 80% completion badge
      if (milestones.length > 0 && completedMilestonesCount >= milestones.length * 0.8 && !currentBadges.some(b => b.name === 'Skill Master')) {
        await base44.entities.Badge.create({
          name: "Skill Master",
          description: "Completed 80% of your learning roadmap",
          icon: "🥇",
          criteria: "Complete 80% of roadmap",
          earned_date: new Date().toISOString(),
          badge_type: "completion",
          rarity: "epic"
        });
      }

      // Full completion badge
      if (milestones.length > 0 && completedMilestonesCount === milestones.length && !currentBadges.some(b => b.name === 'Career Champion')) {
        await base44.entities.Badge.create({
          name: "Career Champion",
          description: "Completed entire learning roadmap",
          icon: "🏆",
          criteria: "Complete 100% of roadmap",
          earned_date: new Date().toISOString(),
          badge_type: "completion",
          rarity: "legendary"
        });
      }
    } catch (error) {
      console.error("Error checking badges:", error);
    }
  };

  const getResourceIcon = (type) => {
    const icons = {
      video: Video,
      article: FileText,
      course: Book,
      project: Code,
      tutorial: Play
    };
    return icons[type] || Book;
  };

  const getCategoryColor = (category) => {
    const colors = {
      Fundamentals: "bg-blue-100 text-blue-700",
      Intermediate: "bg-purple-100 text-purple-700",
      Advanced: "bg-red-100 text-red-700",
      Projects: "bg-emerald-100 text-emerald-700"
    };
    return colors[category] || "bg-gray-100 text-gray-700";
  };

  const progressPercentage = milestones.length > 0 ? (completedCount / milestones.length) * 100 : 0;

  if (isGenerating) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8">
          <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Creating Your Roadmap</h2>
          <p className="text-gray-600 mb-4">
            {retryCount > 0 
              ? `Retrying roadmap generation... (Attempt ${retryCount + 1}/3)`
              : "Generating personalized learning milestones and curating the best resources for you..."
            }
          </p>
          <Progress value={50 + (retryCount * 15)} className="h-2" />
        </Card>
      </div>
    );
  }

  if (error && milestones.length === 0) { // Only show full error page if no milestones could be loaded/generated at all
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center p-8">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Unable to Generate Roadmap</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
            <Button 
              onClick={() => window.location.reload()}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              Try Again
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate(createPageUrl("CareerRecommendations"))}
              className="w-full"
            >
              Back to Careers
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-6">
            <h1 className="text-4xl font-bold mb-2">{career?.title}</h1>
            <p className="text-xl text-gray-600">Your Personalized Learning Roadmap</p>
            {error && milestones.length > 0 && ( // Show error badge if fallback was used but milestones still exist
              <Badge variant="destructive" className="mt-2">
                <AlertCircle className="w-4 h-4 mr-1" /> {error}
              </Badge>
            )}
          </div>

          <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold">{completedCount}/{milestones.length} Milestones</h3>
                  <p className="text-indigo-100">Keep going! You're making great progress</p>
                </div>
                <Trophy className="w-12 h-12 text-yellow-300" />
              </div>
              <Progress value={progressPercentage} className="h-3 bg-indigo-400" />
              <div className="text-right mt-2 text-sm text-indigo-100">
                {Math.round(progressPercentage)}% Complete
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Milestones */}
        <div className="space-y-6">
          {milestones.map((milestone, index) => {
            const isCompleted = milestone.completed;
            const isLocked = index > 0 && !milestones[index - 1].completed;

            return (
              <motion.div
                key={milestone.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`${
                  isCompleted ? 'bg-emerald-50 border-emerald-500' : 
                  isLocked ? 'bg-gray-50 opacity-60' : 
                  'bg-white hover:shadow-lg'
                } transition-all duration-300`}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {/* Status Icon */}
                      <div className="flex-shrink-0">
                        {isCompleted ? (
                          <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-7 h-7 text-white" />
                          </div>
                        ) : isLocked ? (
                          <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                            <Lock className="w-6 h-6 text-gray-500" />
                          </div>
                        ) : (
                          <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                            <Circle className="w-7 h-7 text-indigo-600" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="text-xl font-bold">{milestone.title}</h3>
                              <Badge className={getCategoryColor(milestone.category)}>
                                {milestone.category}
                              </Badge>
                            </div>
                            <p className="text-gray-700">{milestone.description}</p>
                          </div>
                          {!isLocked && (
                            <Button
                              onClick={() => handleToggleComplete(milestone)}
                              variant={isCompleted ? "outline" : "default"}
                              size="sm"
                              className={isCompleted ? "" : "bg-indigo-600 hover:bg-indigo-700"}
                            >
                              {isCompleted ? "Mark Incomplete" : "Mark Complete"}
                            </Button>
                          )}
                        </div>

                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {milestone.estimated_hours}h
                          </div>
                          {isCompleted && milestone.completion_date && (
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700">
                              <Award className="w-3 h-3 mr-1" />
                              Completed {new Date(milestone.completion_date).toLocaleDateString()}
                            </Badge>
                          )}
                        </div>

                        {/* Resources */}
                        {!isLocked && milestone.resources && milestone.resources.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="font-semibold text-sm">Learning Resources:</h4>
                            <div className="grid md:grid-cols-2 gap-2">
                              {milestone.resources.map((resource, idx) => {
                                const ResourceIcon = getResourceIcon(resource.type);
                                return (
                                  <a
                                    key={idx}
                                    href={resource.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                                  >
                                    <ResourceIcon className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                                    <span className="text-sm flex-1 truncate">{resource.title}</span>
                                    <ExternalLink className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                  </a>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Completion Message */}
        {completedCount === milestones.length && milestones.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-300">
              <CardContent className="p-8 text-center">
                <Trophy className="w-16 h-16 text-yellow-600 mx-auto mb-4" />
                <h2 className="text-3xl font-bold mb-2">Congratulations! 🎉</h2>
                <p className="text-lg text-gray-700 mb-4">
                  You've completed your entire learning roadmap for {career?.title}!
                </p>
                <Button 
                  onClick={() => navigate(createPageUrl("Dashboard"))}
                  className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
                >
                  View Your Badges & Achievements
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
