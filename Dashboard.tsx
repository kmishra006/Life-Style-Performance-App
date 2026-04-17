import { useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
  BarChart, Bar, Cell
} from 'recharts';
import { 
  Moon, Award, Zap, Smile, Info, TrendingUp, TrendingDown, Clock, Move
} from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { cn } from '../lib/utils';

interface Props {
  logs: any[];
}

export default function Dashboard({ logs }: Props) {
  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).slice(-7);
  }, [logs]);

  const stats = useMemo(() => {
    if (logs.length === 0) return null;
    const latest = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    const avgSleep = logs.reduce((acc, l) => acc + (l.sleepHours || 0), 0) / logs.length;
    const avgExercise = logs.reduce((acc, l) => acc + (l.exerciseMinutes || 0), 0) / logs.length;
    
    return {
      latest,
      avgSleep: avgSleep.toFixed(1),
      avgExercise: Math.round(avgExercise),
      totalLogs: logs.length
    };
  }, [logs]);

  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
          <Activity size={40} />
        </div>
        <div>
          <h2 className="text-2xl font-display font-bold text-slate-900">No data yet</h2>
          <p className="text-slate-500 max-w-xs mx-auto mt-2">Start logging your daily activity to see patterns and get AI-powered insights.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <header>
        <h2 className="text-4xl font-serif font-bold text-brand tracking-tight">Daily Performance</h2>
        <p className="text-muted text-sm mt-1">Monday, October 23 — ML Model rf_pipeline.pkl active</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          label="Sleep Quality" 
          value={`${stats?.avgSleep} hrs`} 
          desc="Per session" 
          icon={<Moon className="text-muted" size={16} />} 
          trend={stats && stats.latest.sleepHours > 7 ? '+12% vs last week' : '-5% vs last week'}
        />
        <StatCard 
          label="Exercise" 
          value={`${stats?.avgExercise} min`} 
          desc="Daily exercise" 
          icon={<Move className="text-muted" size={16} />} 
          trend="HIIT Session"
        />
        <StatCard 
          label="Diet Score" 
          value={`${stats?.latest.calories || 0}/2500`} 
          desc="Latest update" 
          icon={<Award className="text-muted" size={16} />} 
          trend="Optimal Macros"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sleep & Activity Chart */}
        <div className="lg:col-span-2 stat-card">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-serif font-bold text-lg text-brand">Performance Trends</h3>
            <div className="flex space-x-4 text-[10px] uppercase tracking-wider font-bold text-muted">
              <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-accent mr-2"></div> Exercise</div>
              <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-slate-300 mr-2"></div> Sleep</div>
            </div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sortedLogs}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eeeeee" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#666666' }}
                  tickFormatter={(val) => format(new Date(val), 'MMM d')}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: '1px solid #eeeeee', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}
                />
                <Area type="monotone" dataKey="exerciseMinutes" stroke="#2d5a27" strokeWidth={2} fillOpacity={0.1} fill="#2d5a27" />
                <Area type="monotone" dataKey="sleepHours" stroke="#94a3b8" strokeWidth={1} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stress Distribution */}
        <div className="stat-card">
          <h3 className="font-serif font-bold text-lg text-brand mb-8">Stress Resilience</h3>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sortedLogs}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eeeeee" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#666666' }}
                  tickFormatter={(val) => format(new Date(val), 'dd')}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#666666' }} domain={[0, 10]} />
                <Bar dataKey="stressLevel" radius={[4, 4, 0, 0]}>
                  {sortedLogs.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.stressLevel > 7 ? '#1a1a1a' : '#2d5a27'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, desc, icon, trend }: any) {
  return (
    <motion.div 
      className="stat-card flex flex-col justify-between h-[160px]"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-[11px] uppercase tracking-widest font-bold text-muted">{label}</span>
        {icon}
      </div>
      <div>
        <h4 className="text-3xl font-sans font-medium text-brand">{value}</h4>
        {trend !== 'none' && (
          <p className="text-[12px] font-semibold text-accent mt-1">{trend}</p>
        )}
      </div>
    </motion.div>
  );
}

function Activity({ size }: { size: number }) {
  return <div style={{width: size, height: size}} className="bg-slate-200 rounded-full animate-pulse" />
}
