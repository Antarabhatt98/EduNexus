import React, { useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import { EDUCATION_LEVELS } from '../data/challenges';
import { StudentProfile } from '../types/edunexus';
import { GlassCard } from './GlassCard';

interface StudentProfileFormModalProps {
  initialProfile?: StudentProfile | null;
  onSave: (data: {
    name: string;
    educationLevel: string;
    institution: string;
    interests: string[];
    bio: string;
  }) => void;
  onClose?: () => void;
  isModal?: boolean;
}

export const StudentProfileFormModal: React.FC<StudentProfileFormModalProps> = ({
  initialProfile,
  onSave,
  onClose,
  isModal = true,
}) => {
  const [name, setName] = useState(initialProfile?.name || '');
  const [educationLevel, setEducationLevel] = useState(
    initialProfile?.educationLevel || EDUCATION_LEVELS[1]
  );
  const [institution, setInstitution] = useState(initialProfile?.institution || '');
  const [interestsInput, setInterestsInput] = useState(
    initialProfile?.interests.join(', ') || 'Problem Solving, Technology, Business Strategy'
  );
  const [bio, setBio] = useState(initialProfile?.bio || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    const interests = interestsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      name: name.trim(),
      educationLevel,
      institution: institution.trim() || 'Independent Learner',
      interests: interests.length > 0 ? interests : ['Real-World Learning'],
      bio:
        bio.trim() ||
        'Curious learner building an evidence-based skill portfolio on EduNexus.',
    });
  };

  const formContent = (
    <GlassCard className="w-full max-w-xl p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 text-white">
            <UserPlus className="h-5 w-5" />
          </div>
          <div className="text-left">
            <h3 className="font-display text-xl font-bold text-white">
              {initialProfile ? 'Edit Student Profile' : 'Create Your Student Profile'}
            </h3>
            <p className="text-xs text-[#C4B5FD]">
              Saved locally for your iridescent skill portfolio.
            </p>
          </div>
        </div>
        {isModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="dark-capsule-btn rounded-xl p-1.5 text-[#C4B5FD] hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
        {error && (
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#C4B5FD]">
            Full Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g., Priya Chatterjee"
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder-[#C4B5FD]/50 outline-none focus:border-violet-400"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#C4B5FD]">
              Education Level
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#1C0C2C] px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#C4B5FD]">
              School / College / Institution
            </label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g., Presidency University"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder-[#C4B5FD]/50 outline-none focus:border-violet-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#C4B5FD]">
            Interests (comma-separated)
          </label>
          <input
            type="text"
            value={interestsInput}
            onChange={(e) => setInterestsInput(e.target.value)}
            placeholder="e.g., Entrepreneurship, Sustainability, AI, Analytics"
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder-[#C4B5FD]/50 outline-none focus:border-violet-400"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#C4B5FD]">
            Short Introduction
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell recruiters and mentors what real-world problems excite you..."
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder-[#C4B5FD]/50 outline-none focus:border-violet-400"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="dark-capsule-btn rounded-full px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="pearl-pill-btn rounded-full px-5 py-2.5 text-xs font-bold"
          >
            {initialProfile ? 'Save Changes' : 'Create Profile & Continue'}
          </button>
        </div>
      </form>
    </GlassCard>
  );

  if (!isModal) {
    return <div className="flex justify-center py-2">{formContent}</div>;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090310]/75 p-4 backdrop-blur-md">
      {formContent}
    </div>
  );
};
