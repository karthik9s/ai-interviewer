import { useState } from 'react';
import { Brain, User, GraduationCap, Briefcase, TrendingUp, ArrowRight, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

// Dropdown choices. The role field also accepts any role typed by the candidate.
export const roleOptions = [
  'Python Developer',
  'Data Analyst',
  'Data Scientist',
  'Data Engineer',
  'AI Engineer',
  'Machine Learning Engineer',
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Java Developer',
  'Mobile App Developer',
  'DevOps Engineer',
  'Cloud Engineer',
  'QA / Test Engineer',
  'Cybersecurity Analyst',
  'Business Analyst',
  'Software Engineer',
];

const OTHER = '__other__';
const experienceLevels = ['Fresher', 'Junior', 'Mid-Level', 'Senior'];

export default function SetupPage({ onStart, onBack, isLoading, error }) {
  const [form, setForm] = useState({
    candidateName: '',
    course: '',
    roleChoice: '',   // a value from roleOptions, or OTHER
    customRole: '',   // used when roleChoice === OTHER
    experience: '',
  });
  const [errors, setErrors] = useState({});

  const finalRole = form.roleChoice === OTHER ? form.customRole.trim() : form.roleChoice;

  const validate = () => {
    const newErrors = {};
    if (!form.candidateName.trim()) newErrors.candidateName = 'Please enter your name.';
    if (!form.course.trim()) newErrors.course = 'Please enter your course (e.g. B.Tech CSE, MCA, Self-taught).';
    if (!form.roleChoice) newErrors.role = 'Please select a role.';
    if (form.roleChoice === OTHER && !form.customRole.trim()) newErrors.role = 'Please type the role you want.';
    if (!form.experience) newErrors.experience = 'Please select your level.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onStart({
        candidateName: form.candidateName.trim(),
        course: form.course.trim(),
        role: finalRole,
        experience: form.experience,
      });
    }
  };

  const inputClass = (field) =>
    `w-full bg-slate-800/60 border rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all duration-200 ${
      errors[field]
        ? 'border-red-500/60 focus:ring-red-500/40'
        : 'border-slate-700 focus:ring-blue-500/40 focus:border-blue-500/60'
    }`;

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4 py-16">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-lg">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors duration-200 cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span className="text-sm">Back to Home</span>
        </button>

        <div className="glass rounded-3xl border border-slate-700/60 p-8 md:p-10 shadow-2xl glow-blue">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Brain size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Setup Interview</h1>
              <p className="text-slate-400 text-sm">Tell us a little about you. You'll answer 10 questions for your role.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label htmlFor="candidateName" className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <User size={14} className="text-blue-400" />
                Full name <span className="text-red-400">*</span>
              </label>
              <input
                id="candidateName"
                type="text"
                autoComplete="name"
                aria-invalid={!!errors.candidateName}
                placeholder="Enter your full name"
                value={form.candidateName}
                onChange={(e) => setForm({ ...form, candidateName: e.target.value })}
                className={inputClass('candidateName')}
                disabled={isLoading}
              />
              {errors.candidateName && <p className="mt-1.5 text-xs text-red-400">{errors.candidateName}</p>}
            </div>

            {/* Course */}
            <div>
              <label htmlFor="course" className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <GraduationCap size={14} className="text-amber-400" />
                Course / background <span className="text-red-400">*</span>
              </label>
              <input
                id="course"
                type="text"
                aria-invalid={!!errors.course}
                placeholder="e.g. B.Tech CSE, MCA, Self-taught"
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className={inputClass('course')}
                disabled={isLoading}
              />
              {errors.course && <p className="mt-1.5 text-xs text-red-400">{errors.course}</p>}
            </div>

            {/* Role */}
            <div>
              <label htmlFor="roleChoice" className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <Briefcase size={14} className="text-purple-400" />
                Role you want to practice <span className="text-red-400">*</span>
              </label>
              <select
                id="roleChoice"
                aria-invalid={!!errors.role}
                value={form.roleChoice}
                onChange={(e) => setForm({ ...form, roleChoice: e.target.value })}
                className={`${inputClass('role')} appearance-none cursor-pointer`}
                disabled={isLoading}
              >
                <option value="" disabled>Select a role...</option>
                {roleOptions.map((r) => (
                  <option key={r} value={r} className="bg-slate-800 text-white">{r}</option>
                ))}
                <option value={OTHER} className="bg-slate-800 text-white">Other (type my own role)</option>
              </select>
              {form.roleChoice === OTHER && (
                <input
                  type="text"
                  placeholder="Type your role, e.g. Site Reliability Engineer"
                  value={form.customRole}
                  onChange={(e) => setForm({ ...form, customRole: e.target.value })}
                  className={`${inputClass('role')} mt-3`}
                  disabled={isLoading}
                />
              )}
              {errors.role && <p className="mt-1.5 text-xs text-red-400">{errors.role}</p>}
            </div>

            {/* Level */}
            <div>
              <span id="levelLabel" className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-2">
                <TrendingUp size={14} className="text-emerald-400" />
                Experience level <span className="text-red-400">*</span>
              </span>
              <div role="group" aria-labelledby="levelLabel" className="grid grid-cols-2 gap-3">
                {experienceLevels.map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setForm({ ...form, experience: level })}
                    aria-pressed={form.experience === level}
                    disabled={isLoading}
                    className={`py-3 rounded-xl border text-sm font-medium transition-all duration-200 cursor-pointer ${
                      form.experience === level
                        ? 'bg-gradient-to-r from-blue-600/30 to-purple-600/30 border-blue-500/60 text-white shadow-lg shadow-blue-500/10'
                        : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
              {errors.experience && <p className="mt-1.5 text-xs text-red-400">{errors.experience}</p>}
            </div>

            {error && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-lg hover:opacity-90 transition-all duration-300 hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Preparing your first question...
                </>
              ) : (
                <>
                  Start Interview
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
