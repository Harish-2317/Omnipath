
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Trophy, 
  Target, 
  Flame,
  Award,
  TrendingUp,
  CheckCircle,
  Star,
  Sparkles,
  ArrowRight,
  BookOpen,
  RefreshCw,
  Settings,
  Edit
} from "lucide-react";
import { motion } from "framer-motion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [selectedCareer, setSelectedCareer] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [badges, setBadges] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const user = await base44.auth.me();
      
      // Load profile
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      if (profiles.length === 0) {
        navigate(createPageUrl("Onboarding"));
        return;
      }
      setProfile(profiles[0]);

      // Load selected career
      const careers = await base44.entities.CareerPath.filter({ 
        created_by: user.email,
        selected: true 
      });
      if (careers.length > 0) {
        setSelectedCareer(careers[0]);
        
        // Load milestones
        const userMilestones = await base44.entities.LearningMilestone.filter({ 
          created_by: user.email,
          career_path_id: careers[0].id 
        });
        setMilestones(userMilestones.sort((a, b) => a.order - b.order));
      }

      // Load badges
      const userBadges = await base44.entities.Badge.filter({ created_by: user.email });
      setBadges(userBadges.sort((a, b) => new Date(b.earned_date) - new Date(a.earned_date)));

    } catch (error) {
      console.error("Error loading dashboard:", error);
    }
    setIsLoading(false);
  };

  const handleResetGoals = async () => {
    setIsResetting(true);
    try {
      const user = await base44.auth.me();
      
      // Delete all career paths
      const careers = await base44.entities.CareerPath.filter({ created_by: user.email });
      for (const career of careers) {
        await base44.entities.CareerPath.delete(career.id);
      }
      
      // Delete all milestones
      const allMilestones = await base44.entities.LearningMilestone.filter({ created_by: user.email });
      for (const milestone of allMilestones) {
        await base44.entities.LearningMilestone.delete(milestone.id);
      }
      
      // Navigate to career recommendations
      navigate(createPageUrl("CareerRecommendations"));
    } catch (error) {
      console.error("Error resetting goals:", error);
    }
    setIsResetting(false);
  };

  const handleChangeCareer = async () => {
    navigate(createPageUrl("CareerRecommendations"));
  };

  const getCompletedCount = () => milestones.filter(m => m.completed).length;
  const getProgressPercentage = () => {
    if (milestones.length === 0) return 0;
    return (getCompletedCount() / milestones.length) * 100;
  };

  const getRarityColor = (rarity) => {
    const colors = {
      common: "bg-gray-100 text-gray-700 border-gray-300",
      rare: "bg-blue-100 text-blue-700 border-blue-300",
      epic: "bg-purple-100 text-purple-700 border-purple-300",
      legendary: "bg-yellow-100 text-yellow-700 border-yellow-300"
    };
    return colors[rarity] || colors.common;
  };

  const getLearningStyleIcon = (style) => {
    const styles = {
      visual: "👁️",
      auditory: "👂",
      kinesthetic: "🤸",
      reading_writing: "📝"
    };
    return styles[style] || "🧠";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!profile?.onboarding_completed) {
    navigate(createPageUrl("Onboarding"));
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Welcome back! 👋
              </h1>
              <p className="text-xl text-gray-600">
                Continue your journey to becoming a {selectedCareer?.title || "professional"}
              </p>
            </div>
            {badges.length > 0 && (
              <div className="text-center bg-white rounded-lg px-4 py-2 shadow-sm">
                <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-1" />
                <div className="text-2xl font-bold">{badges.length}</div>
                <div className="text-xs text-gray-600">Badges</div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white hover:shadow-xl transition-shadow">
              <CardContent className="p-6 text-center">
                <Target className="w-8 h-8 mx-auto mb-2" />
                <div className="text-3xl font-bold">{getCompletedCount()}/{milestones.length}</div>
                <div className="text-sm opacity-90">Milestones</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white hover:shadow-xl transition-shadow">
              <CardContent className="p-6 text-center">
                <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                <div className="text-3xl font-bold">{Math.round(getProgressPercentage())}%</div>
                <div className="text-sm opacity-90">Progress</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white hover:shadow-xl transition-shadow">
              <CardContent className="p-6 text-center">
                <Flame className="w-8 h-8 mx-auto mb-2" />
                <div className="text-3xl font-bold">7</div>
                <div className="text-sm opacity-90">Day Streak</div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white hover:shadow-xl transition-shadow">
              <CardContent className="p-6 text-center">
                <Award className="w-8 h-8 mx-auto mb-2" />
                <div className="text-3xl font-bold">{badges.length}</div>
                <div className="text-sm opacity-90">Achievements</div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Learning Progress */}
          <div className="lg:col-span-2 space-y-6">
            {selectedCareer ? (
              <>
                <Card className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Your Learning Journey
                      </CardTitle>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="flex items-center gap-2">
                            <RefreshCw className="w-4 h-4" />
                            Change Path
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Change Career Path?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will let you choose a different career path. Your current progress will be saved.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleChangeCareer}>
                              Continue
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="font-semibold">{selectedCareer.title}</span>
                        <span className="text-sm text-gray-600">
                          {getCompletedCount()}/{milestones.length} completed
                        </span>
                      </div>
                      <Progress value={getProgressPercentage()} className="h-3" />
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="bg-blue-50 p-4 rounded-lg hover:bg-blue-100 transition-colors">
                        <div className="text-sm text-blue-600 mb-1">Total Learning Time</div>
                        <div className="text-2xl font-bold text-blue-700">
                          {milestones.reduce((sum, m) => sum + (m.estimated_hours || 0), 0)}h
                        </div>
                      </div>
                      <div className="bg-emerald-50 p-4 rounded-lg hover:bg-emerald-100 transition-colors">
                        <div className="text-sm text-emerald-600 mb-1">Skills to Master</div>
                        <div className="text-2xl font-bold text-emerald-700">
                          {selectedCareer.required_skills?.length || 0}
                        </div>
                      </div>
                    </div>

                    <Button 
                      onClick={() => navigate(createPageUrl(`Roadmap?career_id=${selectedCareer.id}`))}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                    >
                      Continue Learning <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </CardContent>
                </Card>

                {/* Next Milestone */}
                {milestones.length > 0 && (
                  <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5 text-blue-600" />
                        Next Milestone
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {(() => {
                        const nextMilestone = milestones.find(m => !m.completed);
                        return nextMilestone ? (
                          <div>
                            <h4 className="font-semibold text-lg mb-2">{nextMilestone.title}</h4>
                            <p className="text-gray-700 mb-3">{nextMilestone.description}</p>
                            <Badge className="bg-blue-100 text-blue-700">
                              {nextMilestone.estimated_hours}h estimated
                            </Badge>
                          </div>
                        ) : (
                          <div className="text-center py-4">
                            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                            <p className="font-semibold text-emerald-700">All milestones completed! 🎉</p>
                          </div>
                        );
                      })()}
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card className="hover:shadow-xl transition-shadow">
                <CardContent className="p-12 text-center">
                  <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Start Your Journey</h3>
                  <p className="text-gray-600 mb-6">
                    Take our career assessment to get personalized recommendations
                  </p>
                  <Button 
                    onClick={() => navigate(createPageUrl("Onboarding"))}
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  >
                    Get Started <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <Card className="hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Your Profile</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(createPageUrl("Profile"))}
                    className="text-indigo-600 hover:text-indigo-700"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-sm text-gray-600">Learning Style</div>
                  <div className="font-semibold capitalize flex items-center gap-2">
                    <span className="text-2xl">{getLearningStyleIcon(profile?.learning_style?.primary)}</span>
                    {profile?.learning_style?.primary?.replace('_', ' ')}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Work Domain</div>
                  <div className="font-semibold capitalize">
                    {profile?.work_domain?.replace('_', ' ')}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Education</div>
                  <div className="font-semibold capitalize">
                    {profile?.education_level?.replace('_', ' ')}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => navigate(createPageUrl("Profile"))}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Update Profile
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start text-orange-600 hover:text-orange-700"
                      disabled={isResetting}
                    >
                      <RefreshCw className={`w-4 h-4 mr-2 ${isResetting ? 'animate-spin' : ''}`} />
                      Reset Goals
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Reset Your Goals?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will delete your current career path and all learning progress. You'll be able to choose a new career path. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={handleResetGoals}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Reset Everything
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>

            {/* Badges & Achievements */}
            <Card className="hover:shadow-xl transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  Recent Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                {badges.length > 0 ? (
                  <div className="space-y-3">
                    {badges.slice(0, 4).map((badge) => (
                      <motion.div 
                        key={badge.id}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={`p-3 rounded-lg border-2 ${getRarityColor(badge.rarity)} hover:scale-105 transition-transform cursor-pointer`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{badge.icon}</span>
                          <div className="flex-1">
                            <div className="font-semibold">{badge.name}</div>
                            <div className="text-xs opacity-75">{badge.description}</div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    {badges.length > 4 && (
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => navigate(createPageUrl("Badges"))}
                      >
                        View All {badges.length} Badges
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <Trophy className="w-12 h-12 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">Complete milestones to earn badges!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Motivation */}
            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 hover:shadow-xl transition-shadow">
              <CardContent className="p-6 text-center">
                <Sparkles className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <p className="font-semibold text-purple-900 mb-1">Keep it up!</p>
                <p className="text-sm text-purple-700">
                  You're {Math.round(getProgressPercentage())}% closer to your career goals
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
