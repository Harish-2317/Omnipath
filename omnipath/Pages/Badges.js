import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge as BadgeUI } from "@/components/ui/badge";
import { Trophy, Award, Star, Medal, Crown } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function Badges() {
  const [badges, setBadges] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadBadges();
  }, []);

  const loadBadges = async () => {
    try {
      const user = await base44.auth.me();
      const userBadges = await base44.entities.Badge.filter({ created_by: user.email });
      setBadges(userBadges.sort((a, b) => new Date(b.earned_date) - new Date(a.earned_date)));
    } catch (error) {
      console.error("Error loading badges:", error);
    }
    setIsLoading(false);
  };

  const getRarityColor = (rarity) => {
    const colors = {
      common: { bg: "bg-gray-100", border: "border-gray-300", text: "text-gray-700" },
      rare: { bg: "bg-blue-100", border: "border-blue-300", text: "text-blue-700" },
      epic: { bg: "bg-purple-100", border: "border-purple-300", text: "text-purple-700" },
      legendary: { bg: "bg-yellow-100", border: "border-yellow-300", text: "text-yellow-700" }
    };
    return colors[rarity] || colors.common;
  };

  const getRarityIcon = (rarity) => {
    const icons = {
      common: Star,
      rare: Medal,
      epic: Trophy,
      legendary: Crown
    };
    return icons[rarity] || Star;
  };

  const groupedBadges = badges.reduce((acc, badge) => {
    if (!acc[badge.badge_type]) {
      acc[badge.badge_type] = [];
    }
    acc[badge.badge_type].push(badge);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading badges...</p>
        </div>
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
          <div className="inline-block p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl mb-4">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Your <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">Achievements</span>
          </h1>
          <p className="text-xl text-gray-600">
            {badges.length} badges earned on your learning journey!
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-4">
          {['common', 'rare', 'epic', 'legendary'].map((rarity, index) => {
            const count = badges.filter(b => b.rarity === rarity).length;
            const colors = getRarityColor(rarity);
            const Icon = getRarityIcon(rarity);
            
            return (
              <motion.div
                key={rarity}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`${colors.bg} border-2 ${colors.border}`}>
                  <CardContent className="p-4 text-center">
                    <Icon className={`w-8 h-8 mx-auto mb-2 ${colors.text}`} />
                    <div className={`text-2xl font-bold ${colors.text}`}>{count}</div>
                    <div className={`text-sm capitalize ${colors.text}`}>{rarity}</div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Badges by Type */}
        {badges.length > 0 ? (
          Object.entries(groupedBadges).map(([type, typeBadges], typeIndex) => (
            <motion.div
              key={type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + typeIndex * 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="capitalize flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    {type.replace('_', ' ')} Badges
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {typeBadges.map((badge, index) => {
                      const colors = getRarityColor(badge.rarity);
                      const Icon = getRarityIcon(badge.rarity);
                      
                      return (
                        <motion.div
                          key={badge.id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.6 + index * 0.05 }}
                        >
                          <Card className={`${colors.bg} border-2 ${colors.border} hover:shadow-lg transition-shadow`}>
                            <CardContent className="p-6">
                              <div className="text-center mb-3">
                                <div className="text-6xl mb-2">{badge.icon}</div>
                                <Icon className={`w-5 h-5 mx-auto ${colors.text}`} />
                              </div>
                              <h4 className="font-bold text-lg text-center mb-2">{badge.name}</h4>
                              <p className="text-sm text-gray-700 text-center mb-3">
                                {badge.description}
                              </p>
                              <div className="text-center">
                                <BadgeUI variant="outline" className={`${colors.bg} ${colors.text} text-xs`}>
                                  {badge.criteria}
                                </BadgeUI>
                              </div>
                              {badge.earned_date && (
                                <div className="text-xs text-gray-500 text-center mt-2">
                                  Earned {format(new Date(badge.earned_date), 'MMM d, yyyy')}
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <Card>
            <CardContent className="p-12 text-center">
              <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-700">No Badges Yet</h3>
              <p className="text-gray-600">
                Complete learning milestones to start earning badges and achievements!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}