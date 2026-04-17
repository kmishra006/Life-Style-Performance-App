import { useState, useEffect } from 'react';
import { getLifestyleInsights } from '../lib/gemini';
import { Sparkles, ArrowRight, Brain, Zap, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface Insight {
  title: string;
  content: string;
  impact: 'high' | 'medium' | 'low';
}

export default function Recommendations({ logs }: { logs: any[] }) {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    if (logs.length < 2) return;
    setLoading(true);
    try {
      const data = await getLifestyleInsights(logs);
      if (data?.insights) {
        setInsights(data.insights);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (logs.length >= 2 && insights.length === 0) {
      fetchInsights();
    }
  }, [logs]);

  if (logs.length < 2) {
    return (
      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-2xl border border-blue-100 flex items-start space-x-4">
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
          <Brain size={20} />
        </div>
        <div>
          <h4 className="font-display font-bold text-slate-900">AI Engine Training...</h4>
          <p className="text-sm text-slate-600 mt-1">Log at least 2 days of data for the AI to start generating personalized performance insights.</p>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles className="text-accent" size={24} />
          <h2 className="text-2xl font-serif font-bold text-brand tracking-tight">Readiness Forecast</h2>
        </div>
        <button 
          onClick={fetchInsights}
          disabled={loading}
          className="text-xs font-bold uppercase tracking-widest text-muted hover:text-brand disabled:opacity-50"
        >
          {loading ? 'Analyzing...' : 'Refresh AI Model'}
        </button>
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="h-48 bg-slate-50 animate-pulse rounded-xl border border-border"></div>
        ) : (
          insights.map((insight, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="ml-panel group relative overflow-hidden"
            >
              <div className="ml-graphic shrink-0">
                {insight.impact === 'high' ? '88%' : insight.impact === 'medium' ? '65%' : '42%'}
              </div>
              <div className="ml-text">
                <h3 className="text-xl font-serif font-bold text-brand mb-2">{insight.title}</h3>
                <p className="text-sm text-muted leading-relaxed max-w-2xl">{insight.content}</p>
                <div className="mt-4 flex items-center space-x-4">
                   <div className={cn(
                    "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded",
                    insight.impact === 'high' ? "bg-accent/10 text-accent" : "bg-slate-100 text-muted"
                  )}>
                    {insight.impact} priority
                  </div>
                  <button className="text-[11px] font-bold uppercase tracking-widest text-brand hover:underline underline-offset-4 decoration-accent flex items-center">
                    Optimize Now <ArrowRight size={14} className="ml-1" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {!loading && insights.length === 0 && logs.length >= 2 && (
         <button 
          onClick={fetchInsights}
          className="w-full py-12 border border-dashed border-border rounded-xl text-muted text-sm font-medium hover:bg-white transition-all font-serif italic"
        >
          Initialize Performance Analysis Engine
        </button>
      )}
    </section>
  );
}
