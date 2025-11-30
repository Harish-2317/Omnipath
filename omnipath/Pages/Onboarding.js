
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
import { Progress } from "@/components/ui/progress";
import { GraduationCap, Target, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    age: "",
    gender: "",
    education_level: "",
    field_of_study: "",
    work_domain: "",
    career_goals: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    checkExistingProfile();
  }, []);

  const checkExistingProfile = async () => {
    try {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      
      if (profiles.length > 0 && profiles[0].onboarding_completed) {
        navigate(createPageUrl("Dashboard"));
      }
    } catch (error) {
      console.error("Error checking profile:", error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const user = await base44.auth.me();
      const profiles = await base44.entities.UserProfile.filter({ created_by: user.email });
      
      if (profiles.length > 0) {
        await base44.entities.UserProfile.update(profiles[0].id, {
          ...formData,
          age: parseInt(formData.age) || null
        });
      } else {
        await base44.entities.UserProfile.create({
          ...formData,
          age: parseInt(formData.age) || null
        });
      }
      
      navigate(createPageUrl("LearningStyleQuiz"));
    } catch (error) {
      console.error("Error saving profile:", error);
    }
    setIsSubmitting(false);
  };

  const isStepValid = () => {
    if (step === 1) {
      return formData.age && formData.education_level;
    }
    if (step === 2) {
      return formData.field_of_study && formData.work_domain;
    }
    return true;
  };

  const progress = (step / 3) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-block p-3 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-2">
            Welcome to <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">OmniPath</span>
          </h1>
          <p className="text-lg text-gray-600">Let's discover your perfect career journey!</p>
        </motion.div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Step {step} of 3</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Form Card */}
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          <Card className="bg-white/80 backdrop-blur-lg shadow-2xl border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl">
                {step === 1 && <><GraduationCap className="w-6 h-6 text-indigo-600" /> About You</>}
                {step === 2 && <><Target className="w-6 h-6 text-purple-600" /> Your Interests</>}
                {step === 3 && <><Sparkles className="w-6 h-6 text-pink-600" /> Your Goals</>}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {step === 1 && (
                <>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="age">Age *</Label>
                      <Input
                        id="age"
                        type="number"
                        placeholder="Enter your age"
                        value={formData.age}
                        onChange={(e) => handleInputChange('age', e.target.value)}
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

                  <div>
                    <Label htmlFor="education">Educational Qualification *</Label>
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
                </>
              )}

              {step === 2 && (
                <>
                  <div>
                    <Label htmlFor="field">Field of Study / Major *</Label>
                    <Input
                      id="field"
                      placeholder="e.g., Computer Science, Business, Psychology"
                      value={formData.field_of_study}
                      onChange={(e) => handleInputChange('field_of_study', e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="domain">Interested Work Domain *</Label>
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
                </>
              )}

              {step === 3 && (
                <>
                  <div>
                    <Label htmlFor="goals">Career Goals & Aspirations (Optional)</Label>
                    <Textarea
                      id="goals"
                      placeholder="Tell us about your career goals, dream job, or what you want to achieve..."
                      value={formData.career_goals}
                      onChange={(e) => handleInputChange('career_goals', e.target.value)}
                      className="mt-1 h-32"
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      This helps us create a more personalized learning roadmap for you
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Next Step: Learning Style Quiz</h4>
                    <p className="text-sm text-gray-700">
                      After completing your profile, you'll take a quick 5-minute quiz to identify your learning style. 
                      This helps us recommend the best learning resources for you!
                    </p>
                  </div>
                </>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={handleBack}
                  disabled={step === 1}
                  className="px-8"
                >
                  Back
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={!isStepValid() || isSubmitting}
                  className="px-8 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                >
                  {isSubmitting ? (
                    "Saving..."
                  ) : step === 3 ? (
                    <>Continue to Quiz <ArrowRight className="w-4 h-4 ml-2" /></>
                  ) : (
                    <>Next <ArrowRight className="w-4 h-4 ml-2" /></>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
