import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase, CareerPath, LearningMilestone } from '../lib/supabase';
import { CheckCircle, Circle, Clock, ExternalLink, Trophy, Loader2, Video, FileText, Book } from 'lucide-react';

const fallbackMilestones = [
  {
    title: 'Programming Fundamentals',
    description: 'Learn the basics including variables, data types, loops, and conditionals.',
    category: 'Fundamentals',
    estimated_hours: 40,
    resources: [
      { title: 'freeCodeCamp - JavaScript Basics', url: 'https://www.freecodecamp.org/learn', type: 'course' },
      { title: 'Python Tutorial for Beginners', url: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc', type: 'video' },
    ]
  },
  {
    title: 'Data Structures & Algorithms',
    description: 'Master essential data structures and learn algorithm design and analysis.',
    category: 'Fundamentals',
    estimated_hours: 60,
    resources: [
      { title: 'Data Structures Course', url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', type: 'video' },
      { title: 'LeetCode Practice', url: 'https://leetcode.com', type: 'tutorial' },
    ]
  },
  {
    title: 'Version Control with Git',
    description: 'Learn Git for source code management and collaboration workflows.',
    category: 'Intermediate',
    estimated_hours: 15,
    resources: [
      { title: 'Git Tutorial', url: 'https://www.youtube.com/watch?v=8JJ101D3knE', type: 'video' },
      { title: 'GitHub Learning Lab', url: 'https://lab.github.com/', type: 'tutorial' },
    ]
  },
  {
    title: 'Build Your Capstone Project',
    description: 'Apply everything you\'ve learned to create a portfolio-worthy project.',
    category: 'Projects',
    estimated_hours: 80,
    resources: [
      { title: 'Project Ideas', url: 'https://github.com/florinpop17/app-ideas', type: 'project' },
      { title: 'Deploy Your Project', url: 'https://vercel.com/docs', type: 'tutorial' },
    ]
  }
];

export default function Roadmap() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const careerId = searchParams.get('career_id');
  const [career, setCareer] = useState<CareerPath | null>(null);
  const [milestones, setMilestones] = useState<LearningMilestone[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadRoadmap();
    }
  }, [user, careerId]);

  const loadRoadmap = async () => {
    if (!user) return;

    try {
      let careerData: CareerPath | null = null;

      if (careerId) {
        const { data } = await supabase
          .from('career_paths')
          .select('*')
          .eq('id', careerId)
          .maybeSingle();
        careerData = data;
      } else {
        const { data } = await supabase
          .from('career_paths')
          .select('*')
          .eq('user_id', user.id)
          .eq('selected', true)
          .maybeSingle();
        careerData = data;
      }

      if (!careerData) {
        navigate('/careers');
        return;
      }

      setCareer(careerData);

      const { data: existingMilestones } = await supabase
        .from('learning_milestones')
        .select('*')
        .eq('career_path_id', careerData.id)
        .order('order_number', { ascending: true });

      if (existingMilestones && existingMilestones.length > 0) {
        setMilestones(existingMilestones);
      } else {
        await generateMilestones(careerData.id);
      }
    } catch (error) {
      console.error('Error loading roadmap:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMilestones = async (careerPathId: string) => {
    if (!user) return;

    try {
      const savedMilestones: LearningMilestone[] = [];

      for (let i = 0; i < fallbackMilestones.length; i++) {
        const milestone = fallbackMilestones[i];
        const { data, error } = await supabase
          .from('learning_milestones')
          .insert({
            user_id: user.id,
            career_path_id: careerPathId,
            ...milestone,
            order_number: i + 1,
            completed: false
          })
          .select()
          .single();

        if (data && !error) {
          savedMilestones.push(data);
        }
      }

      setMilestones(savedMilestones);
    } catch (error) {
      console.error('Error generating milestones:', error);
    }
  };

  const handleToggleComplete = async (milestone: LearningMilestone) => {
    try {
      const newCompleted = !milestone.completed;

      await supabase
        .from('learning_milestones')
        .update({
          completed: newCompleted,
          completion_date: newCompleted ? new Date().toISOString() : null
        })
        .eq('id', milestone.id);

      setMilestones(milestones.map(m =>
        m.id === milestone.id
          ? { ...m, completed: newCompleted, completion_date: newCompleted ? new Date().toISOString() : null }
          : m
      ));

      if (newCompleted) {
        await checkBadges();
      }
    } catch (error) {
      console.error('Error updating milestone:', error);
    }
  };

  const checkBadges = async () => {
    if (!user) return;

    const completedCount = milestones.filter(m => m.completed).length + 1;

    if (completedCount === 1) {
      await supabase.from('badges').insert({
        user_id: user.id,
        name: 'First Steps',
        description: 'Completed your first learning milestone',
        icon: '🏅',
        criteria: 'Complete 1st milestone',
        badge_type: 'milestone',
        rarity: 'common'
      });
    }
  };

  const getResourceIcon = (type: string) => {
    const icons = { video: Video, article: FileText, course: Book, tutorial: Book, project: Book };
    return icons[type as keyof typeof icons] || Book;
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      Fundamentals: 'bg-blue-100 text-blue-700',
      Intermediate: 'bg-purple-100 text-purple-700',
      Advanced: 'bg-red-100 text-red-700',
      Projects: 'bg-emerald-100 text-emerald-700'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  const completedCount = milestones.filter(m => m.completed).length;
  const progressPercentage = milestones.length > 0 ? (completedCount / milestones.length) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Creating your roadmap...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold mb-2">{career?.title}</h1>
          <p className="text-xl text-gray-600">Your Personalized Learning Roadmap</p>
        </div>

        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold">{completedCount}/{milestones.length} Milestones</h3>
              <p className="text-indigo-100">Keep going! You're making great progress</p>
            </div>
            <Trophy className="w-12 h-12 text-yellow-300" />
          </div>
          <div className="w-full bg-indigo-400 rounded-full h-3">
            <div
              className="bg-white h-3 rounded-full transition-all"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="space-y-6">
          {milestones.map((milestone, index) => {
            const isCompleted = milestone.completed;
            const isLocked = index > 0 && !milestones[index - 1].completed;
            const ResourceIcon = milestone.resources?.[0] ? getResourceIcon(milestone.resources[0].type) : Book;

            return (
              <div
                key={milestone.id}
                className={`bg-white/80 backdrop-blur-sm rounded-xl p-6 transition-all ${
                  isCompleted ? 'border-2 border-emerald-500' : isLocked ? 'opacity-60' : 'hover:shadow-lg'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    {isCompleted ? (
                      <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-7 h-7 text-white" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Circle className="w-7 h-7 text-indigo-600" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-xl font-bold">{milestone.title}</h3>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getCategoryColor(milestone.category || '')}`}>
                            {milestone.category}
                          </span>
                        </div>
                        <p className="text-gray-700">{milestone.description}</p>
                      </div>
                      {!isLocked && (
                        <button
                          onClick={() => handleToggleComplete(milestone)}
                          className={`px-4 py-2 rounded-lg font-medium ${
                            isCompleted
                              ? 'border-2 border-gray-300 hover:bg-gray-50'
                              : 'bg-indigo-600 text-white hover:bg-indigo-700'
                          }`}
                        >
                          {isCompleted ? 'Undo' : 'Complete'}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {milestone.estimated_hours}h
                      </div>
                    </div>

                    {!isLocked && milestone.resources && milestone.resources.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm">Resources:</h4>
                        <div className="grid md:grid-cols-2 gap-2">
                          {milestone.resources.map((resource, idx) => {
                            const Icon = getResourceIcon(resource.type);
                            return (
                              <a
                                key={idx}
                                href={resource.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                              >
                                <Icon className="w-4 h-4 text-indigo-600" />
                                <span className="text-sm flex-1 truncate">{resource.title}</span>
                                <ExternalLink className="w-3 h-3 text-gray-400" />
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {completedCount === milestones.length && milestones.length > 0 && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-xl p-8 text-center">
            <Trophy className="w-16 h-16 text-yellow-600 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-2">Congratulations! 🎉</h2>
            <p className="text-lg text-gray-700 mb-4">
              You've completed your entire learning roadmap for {career?.title}!
            </p>
            <button
              onClick={() => navigate('/badges')}
              className="py-3 px-6 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-medium rounded-lg hover:from-yellow-600 hover:to-orange-600"
            >
              View Your Badges
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
