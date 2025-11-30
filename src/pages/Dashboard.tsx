import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase, UserProfile, CareerPath, LearningMilestone, Badge } from '../lib/supabase';
import {
  Trophy,
  Target,
  Flame,
  Award,
  CheckCircle,
  Star,
  ArrowRight,
  BookOpen,
  Settings,
  LogOut
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<CareerPath | null>(null);
  const [milestones, setMilestones] = useState<LearningMilestone[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profiles || !profiles.onboarding_completed) {
        navigate('/onboarding');
        return;
      }

      setProfile(profiles);

      const { data: careers } = await supabase
        .from('career_paths')
        .select('*')
        .eq('user_id', user.id)
        .eq('selected', true)
        .maybeSingle();

      if (careers) {
        setSelectedCareer(careers);

        const { data: milestonesData } = await supabase
          .from('learning_milestones')
          .select('*')
          .eq('career_path_id', careers.id)
          .order('order_number', { ascending: true });

        if (milestonesData) {
          setMilestones(milestonesData);
        }
      }

      const { data: badgesData } = await supabase
        .from('badges')
        .select('*')
        .eq('user_id', user.id)
        .order('earned_date', { ascending: false });

      if (badgesData) {
        setBadges(badgesData);
      }

    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCompletedCount = () => milestones.filter(m => m.completed).length;
  const getProgressPercentage = () => {
    if (milestones.length === 0) return 0;
    return Math.round((getCompletedCount() / milestones.length) * 100);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2">Welcome back! 👋</h1>
            <p className="text-xl text-gray-600">
              {selectedCareer ? `Continue your journey to becoming a ${selectedCareer.title}` : 'Start your learning journey'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate('/profile')}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <Settings className="w-6 h-6 text-gray-600" />
            </button>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
            >
              <LogOut className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-xl p-6 text-center">
            <Target className="w-8 h-8 mx-auto mb-2" />
            <div className="text-3xl font-bold">{getCompletedCount()}/{milestones.length}</div>
            <div className="text-sm opacity-90">Milestones</div>
          </div>

          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl p-6 text-center">
            <CheckCircle className="w-8 h-8 mx-auto mb-2" />
            <div className="text-3xl font-bold">{getProgressPercentage()}%</div>
            <div className="text-sm opacity-90">Progress</div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-red-600 text-white rounded-xl p-6 text-center">
            <Flame className="w-8 h-8 mx-auto mb-2" />
            <div className="text-3xl font-bold">7</div>
            <div className="text-sm opacity-90">Day Streak</div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white rounded-xl p-6 text-center">
            <Award className="w-8 h-8 mx-auto mb-2" />
            <div className="text-3xl font-bold">{badges.length}</div>
            <div className="text-sm opacity-90">Achievements</div>
          </div>
        </div>

        {selectedCareer ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Your Learning Journey</h2>
              <button
                onClick={() => navigate('/careers')}
                className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
              >
                Change Path
              </button>
            </div>
            <p className="text-gray-600 mb-4">{selectedCareer.title}</p>
            <div className="mb-4">
              <div className="flex justify-between mb-2">
                <span className="font-semibold">Progress</span>
                <span className="text-sm text-gray-600">{getCompletedCount()}/{milestones.length} completed</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 h-3 rounded-full transition-all"
                  style={{ width: `${getProgressPercentage()}%` }}
                ></div>
              </div>
            </div>
            <button
              onClick={() => navigate('/roadmap')}
              className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 flex items-center justify-center"
            >
              Continue Learning <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-12 text-center shadow-lg">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Start Your Journey</h3>
            <p className="text-gray-600 mb-6">
              Get personalized career recommendations based on your profile
            </p>
            <button
              onClick={() => navigate('/careers')}
              className="py-3 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 inline-flex items-center"
            >
              Get Started <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          </div>
        )}

        {badges.length > 0 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-500" />
                Recent Badges
              </h2>
              <button
                onClick={() => navigate('/badges')}
                className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
              >
                View All
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {badges.slice(0, 4).map((badge) => (
                <div
                  key={badge.id}
                  className="p-4 rounded-lg border-2 border-yellow-200 bg-yellow-50 text-center"
                >
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <div className="font-semibold text-sm">{badge.name}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
