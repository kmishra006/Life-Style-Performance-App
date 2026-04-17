import React, { useState } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { CheckCircle, Moon, Activity as ActivityIcon, Utensils, Zap, Smile, FileText } from 'lucide-react';
import { cn } from '../lib/utils';

export default function LogEntry({ onComplete }: { onComplete: () => void }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    sleepHours: 7,
    exerciseMinutes: 30,
    calories: 2000,
    stressLevel: 5,
    mood: 'neutral',
    notes: ''
  });

  const moods = [
    { id: 'great', label: 'Great', color: 'text-green-500' },
    { id: 'good', label: 'Good', color: 'text-emerald-400' },
    { id: 'neutral', label: 'Neutral', color: 'text-slate-400' },
    { id: 'bad', label: 'Bad', color: 'text-orange-400' },
    { id: 'awful', label: 'Awful', color: 'text-red-400' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'logs'), {
        ...formData,
        userId: auth.currentUser.uid,
        createdAt: new Date().toISOString()
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onComplete();
      }, 1500);
    } catch (error) {
      console.error("Error adding log:", error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center justify-center h-64 text-center"
      >
        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
          <CheckCircle size={32} />
        </div>
        <h3 className="text-xl font-display font-bold text-slate-900">Log Saved!</h3>
        <p className="text-slate-500">Your performance metrics have been updated.</p>
      </motion.div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <header className="mb-10">
        <h2 className="text-3xl font-serif font-bold text-brand tracking-tight">Performance Log</h2>
        <p className="text-muted text-sm mt-1">Capture your key metrics to build your performance profile.</p>
      </header>

      <form onSubmit={handleSubmit} className="bg-surface p-8 rounded-lg border border-border shadow-editorial space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-widest text-muted">Sleep Duration (Hrs)</label>
            <input
              type="number"
              min="0"
              max="24"
              step="0.5"
              required
              value={formData.sleepHours}
              onChange={(e) => setFormData({ ...formData, sleepHours: parseFloat(e.target.value) })}
              className="w-full px-0 py-2 bg-transparent border-b border-border focus:border-brand outline-none transition-all text-sm font-medium"
              placeholder="e.g. 7.5"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-widest text-muted">Caloric Intake</label>
            <input
              type="number"
              min="0"
              required
              value={formData.calories}
              onChange={(e) => setFormData({ ...formData, calories: parseInt(e.target.value) })}
              className="w-full px-0 py-2 bg-transparent border-b border-border focus:border-brand outline-none transition-all text-sm font-medium"
              placeholder="e.g. 2400"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-widest text-muted">Active Time (Mins)</label>
            <input
              type="number"
              min="0"
              required
              value={formData.exerciseMinutes}
              onChange={(e) => setFormData({ ...formData, exerciseMinutes: parseInt(e.target.value) })}
              className="w-full px-0 py-2 bg-transparent border-b border-border focus:border-brand outline-none transition-all text-sm font-medium"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-widest text-muted">Stress Level (1-10)</label>
            <div className="flex items-center space-x-6 py-2">
              <input
                type="range"
                min="1"
                max="10"
                value={formData.stressLevel}
                onChange={(e) => setFormData({ ...formData, stressLevel: parseInt(e.target.value) })}
                className="flex-1 accent-brand h-1"
              />
              <span className="text-sm font-bold text-brand">{formData.stressLevel}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-[11px] font-bold uppercase tracking-widest text-muted">Overall Mood</label>
          <div className="flex flex-wrap gap-3">
            {moods.map((mood) => (
              <button
                key={mood.id}
                type="button"
                onClick={() => setFormData({ ...formData, mood: mood.id })}
                className={cn(
                  "py-2 px-6 rounded border text-[11px] font-bold uppercase tracking-widest transition-all",
                  formData.mood === mood.id 
                    ? "bg-brand text-white border-brand shadow-md" 
                    : "bg-surface text-muted border-border hover:border-brand/30"
                )}
              >
                {mood.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 pt-4">
          <label className="text-[11px] font-bold uppercase tracking-widest text-muted">Additional Observations</label>
          <textarea
            rows={2}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full py-2 bg-transparent border-b border-border focus:border-brand outline-none transition-all text-sm resize-none"
            placeholder="Notes on recovery, mood, or context..."
          />
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={loading}
            className="px-10 py-3 bg-brand text-white rounded font-bold uppercase tracking-widest text-[11px] shadow-lg shadow-brand/10 hover:bg-[#333] transition-all disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Generate Performance Insight'}
          </button>
        </div>
      </form>
    </div>
  );
}
