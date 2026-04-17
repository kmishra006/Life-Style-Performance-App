import React from 'react';
import { LogOut, LayoutDashboard, Calendar, Activity, User as UserIcon } from 'lucide-react';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';

interface Props {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Layout({ children, activeTab, setActiveTab }: Props) {
  const user = auth.currentUser;

  const tabs = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'logs', label: 'Analytics', icon: Calendar },
    { id: 'add', label: 'Model Training', icon: Activity },
    { id: 'profile', label: 'Settings', icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-bg flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-[240px] bg-surface border-r border-border md:min-h-screen p-10 flex flex-col shrink-0">
        <div className="mb-14">
          <h1 className="text-xl font-serif font-bold tracking-tight text-brand">Performance.</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center space-x-3 py-3 px-0 transition-all duration-200 text-sm",
                  activeTab === tab.id 
                    ? "text-brand font-semibold border-l-2 border-accent pl-4 -ml-[40px] md:-ml-10" 
                    : "text-muted hover:text-brand"
                )}
              >
                {! (activeTab === tab.id) && <Icon size={18} className="mr-3 ml-2" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-6 border-t border-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold overflow-hidden">
              { user?.photoURL ? <img src={user.photoURL} alt="Avatar" referrerPolicy="no-referrer" /> : user?.email?.[0]?.toUpperCase() }
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-[13px] font-semibold text-brand truncate">{user?.displayName || 'James Miller'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-14 overflow-auto">
        {children}
      </main>
    </div>
  );
}
