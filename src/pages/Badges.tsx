import { useState, useEffect } from 'react';
import { useAuth } from '../lib/auth';
import { supabase, Badge } from '../lib/supabase';
import { Trophy, Award, Star, Medal, Crown } from 'lucide-react';
import { format } from 'date-fns';

export default function Badges() {
  const { user } = useAuth();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadBadges();
    }
  }, [user]);

  const loadBadges = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('badges')
        .select('*')
        .eq('user_id', user.id)
        .order('earned_date', { ascending: false });

      if (data) {
        setBadges(data);
      }
    } catch (error) {
      console.error('Error loading badges:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    const colors = {
      common: { bg: 'bg-gray-100', border: 'border-gray-300', text: 'text-gray-700' },
      rare: { bg: 'bg-blue-100', border: 'border-blue-300', text: 'text-blue-700' },
      epic: { bg: 'bg-purple-100', border: 'border-purple-300', text: 'text-purple-700' },
      legendary: { bg: 'bg-yellow-100', border: 'border-yellow-300', text: 'text-yellow-700' }
    };
    return colors[rarity as keyof typeof colors] || colors.common;
  };

  const getRarityIcon = (rarity: string) => {
    const icons = {
      common: Star,
      rare: Medal,
      epic: Trophy,
      legendary: Crown
    };
    return icons[rarity as keyof typeof icons] || Star;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading badges...</p>
        </div>
      </div>
    );
  }

  const badgesByRarity = ['legendary', 'epic', 'rare', 'common'].map(rarity => ({
    rarity,
    count: badges.filter(b => b.rarity === rarity).length
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center">
          <div className="inline-block p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl mb-4">
            <Trophy className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-2">
            Your <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">Achievements</span>
          </h1>
          <p className="text-xl text-gray-600">{badges.length} badges earned on your learning journey!</p>
        </div>

        <div className="grid md:grid-cols-4 gap-4">
          {badgesByRarity.map(({ rarity, count }) => {
            const colors = getRarityColor(rarity);
            const Icon = getRarityIcon(rarity);

            return (
              <div key={rarity} className={`${colors.bg} border-2 ${colors.border} rounded-xl p-4 text-center`}>
                <Icon className={`w-8 h-8 mx-auto mb-2 ${colors.text}`} />
                <div className={`text-2xl font-bold ${colors.text}`}>{count}</div>
                <div className={`text-sm capitalize ${colors.text}`}>{rarity}</div>
              </div>
            );
          })}
        </div>

        {badges.length > 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Award className="w-6 h-6" />
              All Badges
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {badges.map((badge) => {
                const colors = getRarityColor(badge.rarity);
                const Icon = getRarityIcon(badge.rarity);

                return (
                  <div
                    key={badge.id}
                    className={`${colors.bg} border-2 ${colors.border} rounded-xl p-6 hover:shadow-lg transition-shadow`}
                  >
                    <div className="text-center mb-3">
                      <div className="text-6xl mb-2">{badge.icon}</div>
                      <Icon className={`w-5 h-5 mx-auto ${colors.text}`} />
                    </div>
                    <h4 className="font-bold text-lg text-center mb-2">{badge.name}</h4>
                    <p className="text-sm text-gray-700 text-center mb-3">{badge.description}</p>
                    <div className="text-center">
                      <span className={`text-xs px-3 py-1 rounded-full border ${colors.border} ${colors.bg} ${colors.text}`}>
                        {badge.criteria}
                      </span>
                    </div>
                    {badge.earned_date && (
                      <div className="text-xs text-gray-500 text-center mt-2">
                        Earned {format(new Date(badge.earned_date), 'MMM d, yyyy')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-12 text-center shadow-lg">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-700">No Badges Yet</h3>
            <p className="text-gray-600">Complete learning milestones to start earning badges!</p>
          </div>
        )}
      </div>
    </div>
  );
}
