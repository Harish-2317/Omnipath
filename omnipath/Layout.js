import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Home,
  Target,
  Map,
  Trophy,
  User,
  LogOut,
  Sparkles
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: Home,
  },
  {
    title: "Career Match",
    url: createPageUrl("CareerRecommendations"),
    icon: Target,
  },
  {
    title: "Learning Roadmap",
    url: createPageUrl("Roadmap"),
    icon: Map,
  },
  {
    title: "Badges",
    url: createPageUrl("Badges"),
    icon: Trophy,
  },
  {
    title: "Profile",
    url: createPageUrl("Profile"),
    icon: User,
  },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.log("User not authenticated");
    }
  };

  const handleLogout = async () => {
    await base44.auth.logout();
    window.location.reload();
  };

  // Special routes that don't need sidebar
  const specialRoutes = ['/Onboarding', '/LearningStyleQuiz'];
  const isSpecialRoute = specialRoutes.some(route => location.pathname.includes(route));

  if (isSpecialRoute) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --primary: #4f46e5;
          --primary-light: #6366f1;
          --secondary: #9333ea;
          --accent: #ec4899;
          --background: #fafafa;
        }
        
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
          background: linear-gradient(135deg, #faf5ff 0%, #ede9fe 100%);
        }
        
        .gradient-text {
          background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 50%, var(--accent) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* Custom Login Page Styling */
        .auth-page {
          background: linear-gradient(135deg, #eef2ff 0%, #f3e8ff 50%, #fce7f3 100%) !important;
        }

        .auth-card {
          background: rgba(255, 255, 255, 0.9) !important;
          backdrop-filter: blur(12px) !important;
          border: 1px solid rgba(99, 102, 241, 0.1) !important;
          box-shadow: 0 20px 60px rgba(79, 70, 229, 0.15) !important;
        }

        .auth-button {
          background: linear-gradient(135deg, #4f46e5 0%, #9333ea 100%) !important;
        }

        .auth-button:hover {
          background: linear-gradient(135deg, #4338ca 0%, #7e22ce 100%) !important;
        }
      `}</style>
      
      <div className="min-h-screen flex w-full">
        <Sidebar className="border-r border-purple-200/50 bg-white/80 backdrop-blur-sm">
          <SidebarHeader className="border-b border-purple-200/50 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-xl gradient-text">OmniPath</h2>
                <p className="text-xs text-gray-500">Your Learning Journey</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-medium text-gray-500 uppercase tracking-wider px-3 py-3">
                Navigation
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 hover:text-indigo-700 transition-all duration-200 rounded-xl px-3 py-3 ${
                          location.pathname === item.url ? 'bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 border-l-4 border-indigo-600' : ''
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="mt-8">
              <SidebarGroupLabel className="text-xs font-medium text-gray-500 uppercase tracking-wider px-3 py-3">
                Quick Stats
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <div className="px-3 space-y-3">
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-3 rounded-lg">
                    <div className="text-xs text-indigo-600 mb-1">Learning Streak</div>
                    <div className="text-2xl font-bold text-indigo-700">7 days 🔥</div>
                  </div>
                  <div className="bg-gradient-to-br from-emerald-50 to-teal-50 p-3 rounded-lg">
                    <div className="text-xs text-emerald-600 mb-1">Total Progress</div>
                    <div className="text-2xl font-bold text-emerald-700">65% ⭐</div>
                  </div>
                </div>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-purple-200/50 p-4">
            {user && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {user.full_name?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">
                      {user.full_name || 'User'}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col bg-gray-50/50">
          {/* Mobile Header */}
          <header className="bg-white/80 backdrop-blur-sm border-b border-purple-200/50 px-6 py-4 md:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-gray-100 p-2 rounded-lg transition-colors duration-200" />
              <h1 className="text-xl font-bold gradient-text">OmniPath</h1>
            </div>
          </header>

          {/* Main Content */}
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}