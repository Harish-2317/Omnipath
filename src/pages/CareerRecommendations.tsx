import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { supabase, CareerPath } from '../lib/supabase';
import { Sparkles, DollarSign, TrendingUp, ArrowRight, Loader2 } from 'lucide-react';

const fallbackCareers = [
  {
    title: 'Full Stack Developer',
    match_percentage: 94,
    description: 'Build complete web applications from front-end to back-end using modern frameworks and databases.',
    required_skills: ['React', 'Node.js', 'JavaScript', 'TypeScript', 'SQL', 'REST APIs'],
    salary_range: { min: 80000, max: 140000, currency: 'USD' },
    market_demand: 'very_high',
    growth_potential: 'excellent',
    education_level: 'Bachelor\'s degree',
    work_environment: 'Office/Remote'
  },
  {
    title: 'Data Scientist',
    match_percentage: 90,
    description: 'Extract insights from complex data using statistical analysis and machine learning to drive business decisions.',
    required_skills: ['Python', 'SQL', 'Statistics', 'Machine Learning', 'Data Visualization'],
    salary_range: { min: 95000, max: 150000, currency: 'USD' },
    market_demand: 'very_high',
    growth_potential: 'excellent',
    education_level: 'Bachelor\'s or Master\'s degree',
    work_environment: 'Office/Remote'
  },
  {
    title: 'UX/UI Designer',
    match_percentage: 88,
    description: 'Create intuitive and beautiful user interfaces while ensuring exceptional user experience across digital products.',
    required_skills: ['Figma', 'User Research', 'Prototyping', 'UI Design', 'HTML/CSS'],
    salary_range: { min: 70000, max: 125000, currency: 'USD' },
    market_demand: 'high',
    growth_potential: 'very_good',
    education_level: 'Bachelor\'s degree',
    work_environment: 'Office/Remote'
  }
];

export default function CareerRecommendations() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [careers, setCareers] = useState<CareerPath[]>([]);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      loadCareers();
    }
  }, [user]);

  const loadCareers = async () => {
    if (!user) return;

    try {
      const { data: existingCareers } = await supabase
        .from('career_paths')
        .select('*')
        .eq('user_id', user.id);

      if (existingCareers && existingCareers.length > 0) {
        setCareers(existingCareers.sort((a, b) => b.match_percentage - a.match_percentage));
      } else {
        await generateCareers();
      }
    } catch (error) {
      console.error('Error loading careers:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCareers = async () => {
    if (!user) return;

    try {
      const savedCareers: CareerPath[] = [];

      for (const career of fallbackCareers) {
        const { data, error } = await supabase
          .from('career_paths')
          .insert({
            user_id: user.id,
            ...career,
            selected: false
          })
          .select()
          .single();

        if (data && !error) {
          savedCareers.push(data);
        }
      }

      setCareers(savedCareers);
    } catch (error) {
      console.error('Error generating careers:', error);
    }
  };

  const handleSelectCareer = async (careerId: string) => {
    if (!user) return;

    setSelecting(careerId);
    try {
      await supabase
        .from('career_paths')
        .update({ selected: false })
        .eq('user_id', user.id);

      await supabase
        .from('career_paths')
        .update({ selected: true })
        .eq('id', careerId);

      navigate(`/roadmap?career_id=${careerId}`);
    } catch (error) {
      console.error('Error selecting career:', error);
      setSelecting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Analyzing Your Profile</h2>
          <p className="text-gray-600">Finding the perfect career matches for you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center">
          <div className="inline-block p-3 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-2">
            Your Perfect <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Career Matches</span>
          </h1>
          <p className="text-xl text-gray-600">Based on your profile, here are your top career recommendations</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {careers.map((career, index) => (
            <div
              key={career.id}
              className={`bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-xl transition-all ${
                index === 0 ? 'border-4 border-indigo-500' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                  #{index + 1} Match
                </span>
                <div className="text-right">
                  <div className="text-3xl font-bold text-indigo-600">{career.match_percentage}%</div>
                  <div className="text-xs text-gray-500">Match Score</div>
                </div>
              </div>

              <h3 className="text-2xl font-bold mb-2">{career.title}</h3>
              <p className="text-gray-700 mb-4">{career.description}</p>

              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span className="text-gray-600">
                    ${(career.salary_range?.min/1000).toFixed(0)}K - ${(career.salary_range?.max/1000).toFixed(0)}K
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-600 capitalize">{career.market_demand?.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="mb-4">
                <h4 className="text-sm font-semibold mb-2">Key Skills:</h4>
                <div className="flex flex-wrap gap-1">
                  {career.required_skills?.slice(0, 4).map((skill, idx) => (
                    <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleSelectCareer(career.id)}
                disabled={selecting === career.id}
                className="w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 flex items-center justify-center"
              >
                {selecting === career.id ? 'Generating Roadmap...' : 'Choose This Path'}
                {selecting !== career.id && <ArrowRight className="w-4 h-4 ml-2" />}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
