import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  User as UserIcon, 
  Save,
  ArrowLeft,
  RefreshCw,
  GraduationCap,
  Briefcase,
  Target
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

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRetakingQuiz, setIsRetakingQuiz] = useState(false);
  const [formData, setFormData] = useState({
    age: "",
    gender: "",
    education_level: "",
    field_of_study: "",
    work_domain: "",
    career_goals: ""
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      
      if (profiles.length === 0) {
        navigate(createPageUrl("Onboarding"));
        return;
      }

      const userProfile = profiles[0];
      setProfile(userProfile);
      setFormData({
        age: userProfile.age || "",
        gender: userProfile.gender || "",
        education_level: userProfile.education_level || "",
        field_of_study: userProfile.field_of_study || "",
        work_domain: userProfile.work_domain || "",
        career_goals: userProfile.career_goals || ""
      });
    } catch (error) {
      console.error("Error loading profile:", error);
    }
    setIsLoading(false);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await base44.entities.UserProfile.update(profile.id, {
        ...formData,
        age: parseInt(formData.age) || null
      });
      
      setProfile(prev => ({ ...prev, ...formData }));
      
      // Show success message (you can add a toast notification here)
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile. Please try again.");
    }
    setIsSaving(false);
  };

  const handleRetakeQuiz = async () => {
    setIsRetakingQuiz(true);
    try {
      // Reset quiz completion status
      await base44.entities.UserProfile.update(profile.id, {
        quiz_completed: false,
        learning_style: null
      });
      
      // Navigate to quiz
      navigate(createPageUrl("LearningStyleQuiz"));
    } catch (error) {
      console.error("Error resetting quiz:", error);
    }
    setIsRetakingQuiz(false);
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
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Profile <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Settings</span>
              </h1>
              <p className="text-lg text-gray-600">Update your information and preferences</p>
            </div>
            <Button
              variant="outline"
              onClick={() => navigate(createPageUrl("Dashboard"))}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
          </div>
        </motion.div>

        {/* Learning Style Card */}
        {profile?.learning_style && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {getLearningStyleIcon(profile.learning_style.primary)}
                  Your Learning Style
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm text-gray-600 mb-2">Primary Style</div>
                  <Badge className="text-lg px-4 py-2 bg-indigo-100 text-indigo-700">
                    {profile.learning_style.primary?.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Retake Learning Style Quiz
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Retake Learning Style Quiz?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will reset your current learning style assessment. You'll take the quiz again to update your learning preferences.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleRetakeQuiz}>
                        Continue
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Personal Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserIcon className="w-5 h-5" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    placeholder="Enter your age"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender (Optional)</Label>
                  <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Education & Career */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                Education & Career Interests
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="education">Educational Qualification</Label>
                <Select value={formData.education_level} onValueChange={(value) => handleInputChange('education_level', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select your education level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high_school">High School</SelectItem>
                    <SelectItem value="undergraduate">Undergraduate (UG)</SelectItem>
                    <SelectItem value="postgraduate">Postgraduate (PG)</SelectItem>
                    <SelectItem value="phd">PhD</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="field">Field of Study / Major</Label>
                <Input
                  id="field"
                  placeholder="e.g., Computer Science, Business, Psychology"
                  value={formData.field_of_study}
                  onChange={(e) => handleInputChange('field_of_study', e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="domain">Interested Work Domain</Label>
                <Select value={formData.work_domain} onValueChange={(value) => handleInputChange('work_domain', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Choose your area of interest" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="artificial_intelligence">Artificial Intelligence & ML</SelectItem>
                    <SelectItem value="web_development">Web Development</SelectItem>
                    <SelectItem value="mobile_development">Mobile Development</SelectItem>
                    <SelectItem value="data_science">Data Science & Analytics</SelectItem>
                    <SelectItem value="cybersecurity">Cybersecurity</SelectItem>
                    <SelectItem value="cloud_computing">Cloud Computing</SelectItem>
                    <SelectItem value="devops">DevOps & Infrastructure</SelectItem>
                    <SelectItem value="ui_ux_design">UI/UX Design</SelectItem>
                    <SelectItem value="digital_marketing">Digital Marketing</SelectItem>
                    <SelectItem value="finance">Finance & FinTech</SelectItem>
                    <SelectItem value="healthcare">Healthcare & MedTech</SelectItem>
                    <SelectItem value="business_analytics">Business Analytics</SelectItem>
                    <SelectItem value="product_management">Product Management</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Career Goals */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Career Goals & Aspirations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Tell us about your career goals, dream job, or what you want to achieve..."
                value={formData.career_goals}
                onChange={(e) => handleInputChange('career_goals', e.target.value)}
                className="h-32"
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* Save Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex justify-end gap-3"
        >
          <Button
            variant="outline"
            onClick={() => navigate(createPageUrl("Dashboard"))}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}