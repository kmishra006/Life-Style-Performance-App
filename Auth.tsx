import React, { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Activity, Mail, Lock, Chrome } from 'lucide-react';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Ensure user exists in Firestore
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          createdAt: new Date().toISOString(),
          onboardingCompleted: false
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, 'users', result.user.uid), {
          uid: result.user.uid,
          email: result.user.email,
          createdAt: new Date().toISOString(),
          onboardingCompleted: false
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-surface border border-border rounded-lg shadow-editorial p-10"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-serif font-bold text-brand tracking-tight mb-2">
            Performance.
          </h1>
          <p className="text-muted text-sm italic">
            {isLogin ? 'Welcome back to your dashboard.' : 'Start your high-performance journey.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 text-[11px] font-bold uppercase tracking-widest rounded border border-red-100 italic">
            {error}
          </div>
        )}

        <div className="space-y-6">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-3 px-4 py-3 border border-border rounded hover:bg-bg transition-all font-bold text-[11px] uppercase tracking-widest disabled:opacity-50"
          >
            <Chrome size={16} />
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center py-4">
            <div className="flex-grow border-t border-border"></div>
            <span className="flex-shrink mx-4 text-border text-[10px] uppercase font-bold tracking-widest">or</span>
            <div className="flex-grow border-t border-border"></div>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-6">
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-widest text-muted">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-0 py-2 bg-transparent border-b border-border focus:border-brand outline-none transition-all text-sm font-medium"
                placeholder="name@example.com"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-widest text-muted">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-0 py-2 bg-transparent border-b border-border focus:border-brand outline-none transition-all text-sm font-medium"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand text-white rounded font-bold uppercase tracking-widest text-[11px] shadow-lg shadow-brand/10 hover:bg-[#333] transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : isLogin ? 'Authorize Access' : 'Create Profile'}
            </button>
          </form>

          <div className="text-center pt-6">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-[11px] font-bold uppercase tracking-widest text-muted hover:text-brand transition-colors"
            >
              {isLogin ? "New member registration" : 'Existing member login'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
