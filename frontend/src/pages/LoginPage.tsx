import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { Target, Lock, User, AlertCircle } from 'lucide-react';

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, accessToken } = useAuthStore();
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  if (accessToken) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    try {
      setLoading(true);
      setError(null);
      await login(values.username, values.password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 selection:bg-blue-100 selection:text-blue-900">
      <div className="w-full max-w-[440px]">
        {/* Brand Head */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-200 mx-auto mb-6 transform hover:scale-105 transition-transform duration-300">
            <Target className="text-white w-10 h-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2 font-serif italic">ProPlanner</h1>
          <p className="text-slate-500 font-medium">Elevate your daily execution.</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-executive p-8 md:p-10 shadow-xl border border-slate-100 animate-in fade-in zoom-in duration-500">
          <h2 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tight">Sign in to your account</h2>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl flex items-center gap-3 animate-in slide-in-from-top-4 duration-300">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Username</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <User className="w-5 h-5" />
                </div>
                <input
                  {...register('username')}
                  className={`w-full bg-slate-50 border ${errors.username ? 'border-red-300 focus:ring-red-100' : 'border-slate-200 focus:ring-blue-100 focus:border-blue-500'} rounded-xl py-3.5 pl-12 pr-4 transition-all duration-200 outline-none focus:ring-4 font-medium text-slate-900`}
                  placeholder="Enter your username"
                />
              </div>
              {errors.username && <p className="text-xs font-bold text-red-500 ml-1">{errors.username.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  {...register('password')}
                  type="password"
                  className={`w-full bg-slate-50 border ${errors.password ? 'border-red-300 focus:ring-red-100' : 'border-slate-200 focus:ring-blue-100 focus:border-blue-500'} rounded-xl py-3.5 pl-12 pr-4 transition-all duration-200 outline-none focus:ring-4 font-medium text-slate-900`}
                  placeholder="••••••••"
                />
              </div>
              {errors.password && <p className="text-xs font-bold text-red-500 ml-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all duration-300 shadow-lg shadow-blue-200 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                 <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-slate-50">
            <div className="bg-blue-50/50 border border-blue-100/50 rounded-2xl p-4 flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 shrink-0" />
              <div className="space-y-1">
                <p className="text-xs font-black text-blue-900 uppercase tracking-widest">Demo Credentials</p>
                <p className="text-xs font-bold text-blue-700/70">
                  User: <span className="text-blue-900">demo_user</span> / Pass: <span className="text-blue-900">password123</span>
                </p>
              </div>
            </div>
          </div>

          <p className="text-center text-sm font-medium text-slate-400 mt-8">
            Dont have an account? <a href="#" className="text-blue-600 font-bold hover:underline">Contact Support</a>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 mt-10 font-medium">
          &copy; 2026 ProPlanner App. Built for peak Productivity.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
