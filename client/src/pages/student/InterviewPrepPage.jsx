import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  MessageSquareCode,
  Send,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { DashboardSkeleton } from '../../components/common/Skeleton';

const InterviewPrepPage = () => {
  const toast = useToast();
  const [questions, setQuestions] = useState([]);
  const [technologies, setTechnologies] = useState([]);
  const [category, setCategory] = useState('all');
  const [technology, setTechnology] = useState('all');
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);

  const loadQuestions = async (cat = category, tech = technology) => {
    try {
      const { data } = await api.get(`/ai/interview/questions?category=${cat}&technology=${tech}`);
      const list = data.questions || [];
      setQuestions(list);
      if (data.technologies) setTechnologies(data.technologies);
      if (list.length > 0) {
        setSelectedQuestion(list[0]);
        setEvaluation(null);
        setAnswer('');
      }
    } catch {
      toast.error('Failed to load interview questions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const handleEvaluate = async (e) => {
    e.preventDefault();
    if (!selectedQuestion || answer.trim().length < 10) {
      toast.error('Please write at least 10 characters for your practice answer.');
      return;
    }
    setEvaluating(true);
    try {
      const { data } = await api.post('/ai/interview/evaluate', {
        question: selectedQuestion.question,
        answer,
        category: selectedQuestion.category,
        technology: selectedQuestion.technology,
      });
      setEvaluation(data.evaluation);
      toast.success('AI feedback generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#101828] dark:text-white flex items-center gap-2">
            <MessageSquareCode className="w-6 h-6 text-[#635BFF]" />
            Interview Preparation Simulator
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Practice Technical &amp; HR questions by technology and receive instant AI answer feedback.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              loadQuestions(e.target.value, technology);
            }}
            className="input-field !w-auto"
          >
            <option value="all">All Categories</option>
            <option value="Technical">Technical</option>
            <option value="HR">HR &amp; Behavioral</option>
          </select>

          <select
            value={technology}
            onChange={(e) => {
              setTechnology(e.target.value);
              loadQuestions(category, e.target.value);
            }}
            className="input-field !w-auto"
          >
            <option value="all">All Topics</option>
            {technologies.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Question Bank */}
        <div className="lg:col-span-5 space-y-3">
          {questions.map((q) => (
            <button
              key={q.id}
              onClick={() => {
                setSelectedQuestion(q);
                setEvaluation(null);
                setAnswer('');
              }}
              className={`w-full text-left saas-card p-4 transition-all ${
                selectedQuestion?.id === q.id
                  ? 'border-[#635BFF] bg-indigo-50/50 dark:bg-indigo-950/30'
                  : 'hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 text-[#635BFF] dark:bg-indigo-950/60 dark:text-[#22D3EE]">
                  {q.category} • {q.technology}
                </span>
                <span className="text-[11px] text-slate-400">{q.difficulty}</span>
              </div>
              <p className="text-sm font-semibold text-[#101828] dark:text-white leading-snug">
                {q.question}
              </p>
            </button>
          ))}
        </div>

        {/* Practice Session */}
        <div className="lg:col-span-7 space-y-5">
          {selectedQuestion && (
            <div className="saas-card p-6 space-y-5">
              <div>
                <span className="text-xs font-semibold text-[#635BFF] dark:text-[#22D3EE]">
                  Active Practice Prompt ({selectedQuestion.technology})
                </span>
                <h2 className="font-display text-xl font-bold text-[#101828] dark:text-white mt-1">
                  {selectedQuestion.question}
                </h2>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/60 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5" />
                <span><strong>Prep Tip:</strong> {selectedQuestion.tips}</span>
              </div>

              <form onSubmit={handleEvaluate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Your Answer
                  </label>
                  <textarea
                    rows={6}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type your structured response here as if speaking to an interviewer..."
                    className="input-field"
                  />
                </div>
                <button type="submit" disabled={evaluating} className="btn-primary">
                  <Send className="w-4 h-4" />
                  {evaluating ? 'Evaluating Answer...' : 'Submit for AI Feedback'}
                </button>
              </form>
            </div>
          )}

          {evaluation && (
            <div className="saas-card p-6 space-y-4 border-[#635BFF]/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#635BFF]" />
                  <h3 className="font-display font-bold text-lg text-[#101828] dark:text-white">
                    {evaluation.verdict}
                  </h3>
                </div>
                <span className="px-3.5 py-1 rounded-full text-sm font-bold bg-[#635BFF] text-white">
                  {evaluation.score}% Score
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 space-y-2">
                  <p className="font-semibold text-emerald-700 dark:text-emerald-400">What Worked Well</p>
                  {(evaluation.strengths || []).map((s, i) => (
                    <p key={i} className="flex items-start gap-1.5 text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      {s}
                    </p>
                  ))}
                </div>
                <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 space-y-2">
                  <p className="font-semibold text-amber-700 dark:text-amber-400">To Make It Stronger</p>
                  {(evaluation.improvements || []).map((s, i) => (
                    <p key={i} className="text-slate-700 dark:text-slate-300">• {s}</p>
                  ))}
                </div>
              </div>

              {evaluation.sampleAnswer && (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-semibold text-[#101828] dark:text-white mb-1">High-Scoring Answer Guide:</p>
                  {evaluation.sampleAnswer}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewPrepPage;
