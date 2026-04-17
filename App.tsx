import { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from './lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import LogEntry from './components/LogEntry';
import Recommendations from './components/Recommendations';
import { Activity, Clock, List, LayoutDashboard as DashIcon } from 'lucide-react';
import { format } from 'date-fns';

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [logs, setLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLogs([]);
      return;
    }

    const q = query(
      collection(db, 'logs'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLogs(docs);
      setLogsLoading(false);
    }, (error) => {
      console.error("Firestore Listen Error:", error);
      setLogsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <Activity className="text-accent animate-pulse" size={48} />
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <div className="max-w-6xl mx-auto space-y-12">
        {activeTab === 'dashboard' && (
          <>
            <Recommendations logs={logs} />
            <Dashboard logs={logs} />
          </>
        )}

        {activeTab === 'logs' && (
          <div className="space-y-8">
            <header>
              <h2 className="text-3xl font-serif font-bold text-brand tracking-tight">Analytics History</h2>
              <p className="text-muted text-sm italic">Comprehensive record of your performance variables.</p>
            </header>
            
            <div className="stat-card p-0 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-bg border-b border-border">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Date</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Sleep</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Exercise</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Mood</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-muted uppercase tracking-widest">Stress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-bg transition-colors">
                      <td className="px-6 py-4 text-[13px] font-medium">{format(new Date(log.date), 'MMM d, yyyy')}</td>
                      <td className="px-6 py-4 text-[13px]">{log.sleepHours}h</td>
                      <td className="px-6 py-4 text-[13px]">{log.exerciseMinutes}m</td>
                      <td className="px-6 py-4 text-[13px] capitalize">
                        <span className="px-2 py-1 rounded-sm text-[10px] font-bold bg-bg border border-border text-brand uppercase tracking-tighter">
                          {log.mood}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="w-16 bg-border h-1 rounded-full overflow-hidden">
                          <div 
                            className="bg-accent h-full" 
                            style={{ width: `${(log.stressLevel / 10) * 100}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-muted italic text-sm">No performance data archived.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'add' && (
          <LogEntry onComplete={() => setActiveTab('dashboard')} />
        )}

        {activeTab === 'profile' && (
          <div className="max-w-xl mx-auto space-y-8">
            <header className="text-center">
              <div className="inline-flex w-24 h-24 rounded-full bg-slate-200 mb-4 items-center justify-center text-3xl font-bold bg-gradient-to-br from-brand to-slate-700 text-white overflow-hidden shadow-editorial">
                { user.photoURL ? <img src={user.photoURL} alt="Avatar" referrerPolicy="no-referrer" /> : user.email?.[0]?.toUpperCase() }
              </div>
              <h2 className="text-3xl font-serif font-bold text-brand tracking-tight">{user.displayName || 'James Miller'}</h2>
              <p className="text-muted text-sm">{user.email}</p>
            </header>

            <div className="stat-card space-y-8">
              <h3 className="font-serif font-bold text-xl text-brand">System Preferences</h3>
              <div className="space-y-4">
                <div className="p-4 bg-bg border border-border rounded flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-brand uppercase tracking-widest">Push Notifications</p>
                    <p className="text-[11px] text-muted italic">Daily reminders to log your data</p>
                  </div>
                  <div className="w-10 h-5 bg-accent rounded-full relative">
                    <div className="absolute right-1 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
                <div className="p-4 bg-bg border border-border rounded flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-brand uppercase tracking-widest">Email Updates</p>
                    <p className="text-[11px] text-muted italic">Weekly performance summary</p>
                  </div>
                  <div className="w-10 h-5 bg-border rounded-full relative">
                    <div className="absolute left-1 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
              </div>
              <button 
                onClick={() => auth.signOut()}
                className="w-full py-3 text-brand font-bold uppercase tracking-widest text-[11px] border border-border hover:bg-bg transition-all"
              >
                Terminate Session
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
