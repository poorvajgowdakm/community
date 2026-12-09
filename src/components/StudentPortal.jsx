import React, { useState } from 'react';
import {
  LayoutDashboard,
  Compass,
  Target,
  ClipboardCheck,
  Award,
  TrendingUp,
  MessageSquare,
  User,
  Flame,
  Zap,
  CheckCircle2,
  Clock,
  Send,
  X,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from 'recharts';
import PortalLayout from './PortalLayout';
import { useApp } from '../context/AppContext';
import { LEARNING_TRACKS, BADGES } from '../data/seedData';
import { calcNormalizedSkillGain } from '../utils/calculations';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tracks', label: 'My Learning Tracks', icon: Compass },
  { id: 'quests', label: 'Explore Quests', icon: Target },
  { id: 'assessments', label: 'My Assessments', icon: ClipboardCheck },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'progress', label: 'My Progress', icon: TrendingUp },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  { id: 'profile', label: 'Profile', icon: User },
];

const SKILL_KEYS = [
  { key: 'communication', label: 'Communication' },
  { key: 'leadership', label: 'Leadership' },
  { key: 'teamwork', label: 'Teamwork' },
  { key: 'problemSolving', label: 'Problem-Solving' },
  { key: 'environmental', label: 'Environmental' },
  { key: 'digital', label: 'Digital Resp.' },
];

export default function StudentPortal() {
  const { data, currentUser, submitQuest, submitAssessment, addFeedback } = useApp();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedQuest, setSelectedQuest] = useState(null);
  const [lang, setLang] = useState('kn');
  const [questResponse, setQuestResponse] = useState('');
  const [quizAnswers, setQuizAnswers] = useState({});
  const [trackFilter, setTrackFilter] = useState('all');

  // Assessment form state
  const [asmType, setAsmType] = useState('baseline');
  const [asmScores, setAsmScores] = useState({
    communication: 3,
    leadership: 3,
    teamwork: 3,
    problemSolving: 3,
    environmental: 3,
    digital: 3,
  });

  // Feedback form state
  const [fbText, setFbText] = useState('');
  const [fbRating, setFbRating] = useState(5);

  const student = data.students.find((s) => s.id === currentUser?.profileId) || data.students[0];
  const school = data.schools.find((s) => s.id === student.schoolId);
  const group = data.studentGroups.find((g) => g.id === student.groupId);
  const track = LEARNING_TRACKS.find((t) => t.id === student.trackId);

  const mySubmissions = data.questSubmissions.filter((s) => s.studentId === student.id);
  const completedCount = mySubmissions.filter((s) => s.status === 'approved').length;
  const pendingCount = mySubmissions.filter((s) => s.status === 'pending').length;

  const myBaseline = data.assessments.find((a) => a.studentId === student.id && a.type === 'baseline');
  const myFinal = data.assessments.find((a) => a.studentId === student.id && a.type === 'final');

  const radarData = SKILL_KEYS.map((sk) => ({
    skill: sk.label,
    Baseline: myBaseline ? myBaseline.scores[sk.key] : 0,
    Final: myFinal ? myFinal.scores[sk.key] : 0,
  }));

  const xpProgressPct = Math.min(100, Math.round(((student.xp % 150) / 150) * 100));

  const handleOpenQuest = (q) => {
    setSelectedQuest(q);
    setQuestResponse('');
    setQuizAnswers({});
  };

  const handleQuestSubmit = (e) => {
    e.preventDefault();
    if (!questResponse.trim()) return;
    submitQuest(selectedQuest.id, student.id, questResponse.trim());
    setSelectedQuest(null);
  };

  return (
    <PortalLayout
      portalName="SkillQuest Student"
      portalBadgeColor="bg-[#D1FAE5] text-emerald-800"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#D1FAE5] text-emerald-800 text-xs font-bold mb-2">
                {track?.name} Track • {student.classLevel}
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900">Welcome back, {student.name}!</h2>
              <p className="text-sm text-slate-500 mt-1">
                {school?.name} • Group: <strong>{group?.name}</strong>
              </p>
            </div>
            <button
              onClick={() => setActiveTab('quests')}
              className="px-5 py-3 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold shadow-xs transition-all cursor-pointer shrink-0"
            >
              Explore Quests
            </button>
          </div>

          {/* Bento Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Total XP</span>
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{student.xp} XP</p>
              <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-[#10B981] rounded-full" style={{ width: `${xpProgressPct}%` }} />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Level {student.level} ({xpProgressPct}% to next)</p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Completed Quests</span>
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{completedCount}</p>
              <p className="text-xs text-slate-500 mt-1">{pendingCount} pending review</p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Weekly Streak</span>
                <Flame className="w-4 h-4 text-orange-500" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{student.streak} Days</p>
              <p className="text-xs text-slate-500 mt-1">Keep learning daily!</p>
            </div>

            <div className="bg-white rounded-2xl p-5 border border-slate-200/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Badges Earned</span>
                <Award className="w-4 h-4 text-purple-500" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-2">{student.badges.length}</p>
              <p className="text-xs text-slate-500 mt-1">of {BADGES.length} total badges</p>
            </div>
          </div>

          {/* Chart + Recent Submissions */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80">
              <h3 className="text-base font-bold text-slate-900 mb-4">Skill Growth (Baseline vs Final)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={radarData}>
                    <XAxis dataKey="skill" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Baseline" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Final" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200/80">
              <h3 className="text-base font-bold text-slate-900 mb-4">Recent Quest Submissions</h3>
              {mySubmissions.length === 0 ? (
                <p className="text-sm text-slate-500">No submissions yet. Start a quest!</p>
              ) : (
                <div className="space-y-3">
                  {mySubmissions.slice(0, 4).map((sub) => {
                    const q = data.quests.find((item) => item.id === sub.questId);
                    return (
                      <div key={sub.id} className="p-3.5 rounded-2xl bg-[#F8FAF9] border border-slate-100">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-800">{q?.title}</p>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize ${
                              sub.status === 'approved'
                                ? 'bg-[#D1FAE5] text-emerald-800'
                                : 'bg-[#FEF3C7] text-amber-800'
                            }`}
                          >
                            {sub.status}
                          </span>
                        </div>
                        {sub.volunteerComment && (
                          <p className="text-xs text-slate-600 mt-1.5">Mentor: “{sub.volunteerComment}”</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tracks' && (
        <div className="grid md:grid-cols-3 gap-6">
          {LEARNING_TRACKS.map((t) => {
            const isCurrent = t.id === student.trackId;
            return (
              <div
                key={t.id}
                className={`bg-white rounded-3xl p-6 border ${
                  isCurrent ? 'border-[#10B981] ring-2 ring-[#10B981]/20' : 'border-slate-200/80'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold"
                    style={{ backgroundColor: t.bg, color: t.color }}
                  >
                    {t.ageGroup}
                  </span>
                  {isCurrent && (
                    <span className="text-xs font-bold text-[#10B981]">Current Track</span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-slate-900">{t.name}</h3>
                <p className="text-sm text-slate-600 mt-1">{t.tagline}</p>
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-2">Topics Covered</p>
                  <div className="flex flex-wrap gap-1.5">
                    {t.topics.map((topic) => (
                      <span key={topic} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'quests' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['all', 'explorers', 'builders', 'pathfinders'].map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTrackFilter(tf)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                    trackFilter === tf
                      ? 'bg-[#10B981] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tf === 'all' ? 'All Tracks' : tf}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.quests
              .filter((q) => trackFilter === 'all' || q.trackId === trackFilter)
              .map((q) => {
                const sub = mySubmissions.find((s) => s.questId === q.id);
                return (
                  <div
                    key={q.id}
                    className="bg-white rounded-3xl p-5 border border-slate-200/80 flex flex-col justify-between hover:shadow-md transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-1 rounded-lg bg-[#E0F2FE] text-sky-800 text-[11px] font-bold">
                          {q.coMapping.join(', ')}
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-amber-800 text-[11px] font-bold">
                          +{q.xpReward} XP
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900">{q.title}</h3>
                      <p className="text-xs text-slate-600 mt-1.5 line-clamp-3">{q.description}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {q.estimatedTime}
                      </span>
                      {sub ? (
                        <span
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize ${
                            sub.status === 'approved'
                              ? 'bg-[#D1FAE5] text-emerald-800'
                              : 'bg-[#FEF3C7] text-amber-800'
                          }`}
                        >
                          {sub.status}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleOpenQuest(q)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Start Quest
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {activeTab === 'assessments' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Skill Self-Assessment (1–5)</h3>
            <p className="text-xs text-slate-500 mb-4">
              Rate your confidence before (Baseline) and after (Final) completing your mentoring module.
            </p>

            <div className="flex gap-2 mb-5">
              {['baseline', 'final'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setAsmType(t)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize cursor-pointer ${
                    asmType === t ? 'bg-[#10B981] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {t} Assessment
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {SKILL_KEYS.map((sk) => (
                <div key={sk.key} className="flex items-center justify-between gap-4">
                  <span className="text-sm font-medium text-slate-700">{sk.label}</span>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAsmScores((prev) => ({ ...prev, [sk.key]: val }))}
                        className={`w-8 h-8 rounded-lg text-xs font-bold cursor-pointer ${
                          asmScores[sk.key] === val
                            ? 'bg-[#10B981] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => submitAssessment(student.id, asmType, asmScores)}
              className="mt-6 w-full py-3 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
            >
              Save {asmType === 'baseline' ? 'Baseline' : 'Final'} Assessment
            </button>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/80">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Before &amp; After Radar</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 5]} />
                  <Radar name="Baseline" dataKey="Baseline" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.3} />
                  <Radar name="Final" dataKey="Final" stroke="#10B981" fill="#10B981" fillOpacity={0.4} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'achievements' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BADGES.map((b) => {
            const unlocked = student.badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`bg-white rounded-3xl p-6 border ${
                  unlocked ? 'border-emerald-200 shadow-xs' : 'border-slate-200/60 opacity-60'
                }`}
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: b.bg, color: b.color }}
                >
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{b.name}</h3>
                <p className="text-xs text-slate-600 mt-1">{b.description}</p>
                <span
                  className={`inline-block mt-3 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    unlocked ? 'bg-[#D1FAE5] text-emerald-800' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'progress' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Normalized Skill Gain Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="py-3 px-3">Skill</th>
                  <th className="py-3 px-3">Baseline</th>
                  <th className="py-3 px-3">Final</th>
                  <th className="py-3 px-3">Absolute Gain</th>
                  <th className="py-3 px-3">Normalized Gain (%)</th>
                </tr>
              </thead>
              <tbody>
                {SKILL_KEYS.map((sk) => {
                  const base = myBaseline ? myBaseline.scores[sk.key] : 0;
                  const fin = myFinal ? myFinal.scores[sk.key] : 0;
                  const gain = myBaseline && myFinal ? calcNormalizedSkillGain(base, fin, 5) : 0;
                  return (
                    <tr key={sk.key} className="border-b border-slate-100">
                      <td className="py-3 px-3 font-semibold text-slate-800">{sk.label}</td>
                      <td className="py-3 px-3">{base || '—'}</td>
                      <td className="py-3 px-3">{fin || '—'}</td>
                      <td className="py-3 px-3">{myBaseline && myFinal ? `+${fin - base}` : '—'}</td>
                      <td className="py-3 px-3 font-bold text-[#10B981]">{myBaseline && myFinal ? `${gain}%` : '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'feedback' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Share Mentoring Feedback</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!fbText.trim()) return;
                addFeedback({
                  fromRole: 'student',
                  fromId: student.id,
                  fromName: student.name,
                  targetType: 'session',
                  targetId: 'general',
                  rating: fbRating,
                  comment: fbText.trim(),
                });
                setFbText('');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Rating (1–5)</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setFbRating(r)}
                      className={`w-9 h-9 rounded-xl text-xs font-bold cursor-pointer ${
                        fbRating === r ? 'bg-[#10B981] text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Feedback</label>
                <textarea
                  rows={4}
                  value={fbText}
                  onChange={(e) => setFbText(e.target.value)}
                  placeholder="Share what you enjoyed or what could be improved..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#10B981]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Send className="w-4 h-4" /> Submit Feedback
              </button>
            </form>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200/80">
            <h3 className="text-lg font-bold text-slate-900 mb-4">My Submitted Feedback</h3>
            <div className="space-y-3">
              {data.feedback
                .filter((f) => f.fromId === student.id)
                .map((f) => (
                  <div key={f.id} className="p-4 rounded-2xl bg-[#F8FAF9] border border-slate-100">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                      <span>Rating: {f.rating}/5</span>
                      <span>{f.createdAt}</span>
                    </div>
                    <p className="text-sm text-slate-800">{f.comment}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 max-w-xl">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Student Profile</h3>
          <div className="space-y-3 text-sm">
            <p><span className="text-slate-500">Name:</span> <strong>{student.name}</strong></p>
            <p><span className="text-slate-500">Class:</span> <strong>{student.classLevel}</strong></p>
            <p><span className="text-slate-500">School:</span> <strong>{school?.name}</strong></p>
            <p><span className="text-slate-500">Group:</span> <strong>{group?.name}</strong></p>
            <p><span className="text-slate-500">Learning Track:</span> <strong>{track?.name}</strong></p>
          </div>
        </div>
      )}

      {/* Quest Modal */}
      {selectedQuest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="bg-card rounded-card max-w-2xl w-full p-6 border border-rule relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-pill bg-mint text-accent-deep text-xs font-semibold tabular-nums">
                  {selectedQuest.totalMarks || 20} Marks
                </span>
                {selectedQuest.languageToggle && (
                  <button
                    type="button"
                    onClick={() => setLang((prev) => (prev === 'kn' ? 'en' : 'kn'))}
                    className="hm-btn text-xs min-h-[34px] px-3"
                  >
                    {lang === 'kn' ? 'Switch to English' : 'ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಿ'}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedQuest(null)}
                className="p-2 rounded-stock text-muted hover:bg-paper-2 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-xl font-semibold text-ink">
              {typeof selectedQuest.title === 'object' ? selectedQuest.title[lang] : selectedQuest.title}
            </h3>
            <p className="text-sm text-muted mt-1">
              {typeof selectedQuest.description === 'object' ? selectedQuest.description[lang] : selectedQuest.description}
            </p>

            {selectedQuest.sections ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  let score = 0;
                  let qIndex = 0;
                  selectedQuest.sections.forEach((sec) => {
                    sec.questions.forEach((q) => {
                      if (quizAnswers[qIndex] === q.correct) {
                        score += q.marks || 2;
                      }
                      qIndex += 1;
                    });
                  });
                  submitQuest(selectedQuest.id, student.id, `Score: ${score}/${selectedQuest.totalMarks}`, score);
                  setSelectedQuest(null);
                }}
                className="mt-5 space-y-6"
              >
                {(() => {
                  let globalIdx = 0;
                  return selectedQuest.sections.map((sec, sIdx) => (
                    <div key={sIdx} className="space-y-3">
                      <h4 className="text-sm font-semibold text-ink border-b border-rule pb-1.5">
                        {typeof sec.heading === 'object' ? sec.heading[lang] : sec.heading}
                      </h4>
                      {sec.questions.map((q) => {
                        const idx = globalIdx++;
                        return (
                          <div key={idx} className="p-4 rounded-stock bg-paper border border-rule space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium text-ink">
                                <span className="tabular-nums font-semibold mr-1.5">{idx + 1}.</span>
                                {typeof q.text === 'object' ? q.text[lang] : q.text}
                              </p>
                              <span className="text-xs font-semibold text-muted shrink-0 tabular-nums">
                                {q.marks || 2}m
                              </span>
                            </div>

                            {q.code && (
                              <pre className="p-3 rounded-input bg-ink text-paper text-xs font-mono overflow-x-auto" lang="en">
                                <code>{q.code}</code>
                              </pre>
                            )}

                            <div className="space-y-1.5 pt-1">
                              {q.options.map((opt, oIdx) => (
                                <label
                                  key={oIdx}
                                  className="flex items-center gap-2.5 p-2 rounded-input hover:bg-paper-2 text-sm text-ink-2 cursor-pointer"
                                >
                                  <input
                                    type="radio"
                                    name={`q-${idx}`}
                                    required
                                    checked={quizAnswers[idx] === oIdx}
                                    onChange={() => setQuizAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                                  />
                                  <span>{typeof opt === 'object' ? opt[lang] : opt}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ));
                })()}

                <button type="submit" className="hm-btn hm-btn--primary w-full">
                  Submit Answers ({selectedQuest.totalMarks} Marks)
                </button>
              </form>
            ) : null}
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
