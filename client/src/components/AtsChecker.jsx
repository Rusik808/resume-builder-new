// AtsChecker.jsx
import { useState, useEffect, useRef } from "react";
import api from "../configs/api";

// ─────────────────────────────────────────────
// Вспомогательные компоненты
// ─────────────────────────────────────────────

const CircularProgress = ({ score, mode }) => {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  const getColor = (value) => {
    if (value >= 80) return "#22c55e"; // Зеленый
    if (value >= 60) return "#f59e0b"; // Желтый
    if (value >= 40) return "#f97316"; // Оранжевый
    return "#ef4444";                  // Красный
  };

  const color = getColor(animatedScore);

  useEffect(() => {
    let start = 0;
    const duration = 1500;
    const step = score / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= score) {
        setAnimatedScore(score);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [score]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-44 h-44">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 180 180">
          <circle
            cx="90" cy="90" r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="12"
            className="text-slate-100"
          />
          <circle
            cx="90" cy="90" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: "stroke-dashoffset 0.05s linear, stroke 0.3s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-slate-800" style={{ color }}>
            {animatedScore}
          </span>
          <span className="text-sm text-slate-400 font-medium">из 100</span>
        </div>
      </div>
      <p className="text-sm font-semibold text-slate-600 text-center">
        {mode === "job_match" ? "Совпадение с вакансией" : "Общая оценка ATS"}
      </p>
    </div>
  );
};

const SkeletonLoader = () => (
  <div className="animate-pulse space-y-5">
    <div className="flex justify-center">
      <div className="w-44 h-44 rounded-full bg-slate-200/60" />
    </div>
    {[1, 2, 3].map((i) => (
      <div key={i} className="rounded-2xl bg-white/50 border border-white/60 p-5 space-y-3">
        <div className="h-4 w-1/3 rounded-full bg-slate-200/80" />
        <div className="h-3 w-full rounded-full bg-slate-200/60" />
        <div className="h-3 w-5/6 rounded-full bg-slate-200/60" />
      </div>
    ))}
  </div>
);

const PriorityBadge = ({ priority }) => {
  const styles = {
    high: "bg-red-100 text-red-700",
    medium: "bg-amber-100 text-amber-700",
    low: "bg-sky-100 text-sky-700",
  };
  const labels = { high: "Высокий", medium: "Средний", low: "Низкий" };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${styles[priority] || styles.low}`}>
      {labels[priority] || priority}
    </span>
  );
};

const SkillTag = ({ label, variant = "neutral" }) => {
  const styles = {
    found: "bg-emerald-50 text-emerald-700 border-emerald-200",
    missing: "bg-red-50 text-red-700 border-red-200",
    neutral: "bg-slate-50 text-slate-700 border-slate-200",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border ${styles[variant]}`}>
      {variant === "found" && <span className="text-emerald-500">✓</span>}
      {variant === "missing" && <span className="text-red-400">✗</span>}
      {label}
    </span>
  );
};

// ─────────────────────────────────────────────
// Основной компонент AtsChecker
// ─────────────────────────────────────────────

const AtsChecker = ({ userResumes = [], token }) => {
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const resultsRef = useRef(null);
  const mode = jobDescription.trim().length > 20 ? "job_match" : "general_audit";
  const selectedResume = userResumes.find((r) => r._id === selectedResumeId);

  const handleAnalyze = async () => {
    if (!selectedResumeId || !selectedResume) {
      setError("Пожалуйста, выберите резюме для анализа.");
      return;
    }

    setError(null);
    setResult(null);
    setIsLoading(true);

    try {
      const resumeText = `
        Профессия: ${selectedResume.personalInfo?.profession || ''}
        О себе: ${selectedResume.professionalSummary || ''}
        Навыки: ${selectedResume.skills?.join(', ') || ''}
        Опыт работы: ${selectedResume.experience?.map(exp => `${exp.position} в ${exp.company}. Обязанности: ${exp.description}`).join(' | ') || ''}
        Образование: ${selectedResume.education?.map(ed => `${ed.degree} в ${ed.institution}`).join(' | ') || ''}
      `;

      const response = await api.post(
        "/api/ats/analyze",
        {
          resumeText,
          jobDescription: jobDescription.trim() || "",
        },
        {
          headers: { 
            "Content-Type": "application/json",
            Authorization: token 
          },
        }
      );

      if (response.data.success) {
        setResult(response.data);
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      } else {
        setError(response.data.message || "Неизвестная ошибка анализа.");
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Не удалось выполнить анализ. Проверьте подключение и попробуйте снова.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6">
      <div className="space-y-6">

        {/* ── Заголовок страницы ── */}
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center gap-2 bg-emerald-100/80 text-emerald-700 text-xs font-bold px-4 py-1.5 rounded-full border border-emerald-200">
            <span>✨</span>
            <span>Powered by Gemini AI</span>
          </div>
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
            Умная ATS проверка
          </h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            Оцените качество вашего резюме или узнайте процент совпадения с конкретной вакансией.
          </p>
        </div>

        {/* ── Карточка формы анализа ── */}
        <div className="bg-white/60 backdrop-blur-xl rounded-[28px] shadow-[0_18px_50px_rgba(15,23,42,0.06)] border border-white/80 p-6 md:p-8 space-y-6">

          {/* Выбор резюме */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-700">
              Выберите резюме <span className="text-red-500">*</span>
            </label>
            {userResumes.length === 0 ? (
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
                <span className="text-lg">⚠️</span>
                <span>У вас нет сохранённых резюме. Создайте резюме в конструкторе.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {userResumes.map((resume) => (
                  <button
                    key={resume._id}
                    onClick={() => setSelectedResumeId(resume._id)}
                    className={`
                      flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 text-left
                      ${selectedResumeId === resume._id
                        ? "border-indigo-400 bg-indigo-50/50 shadow-sm"
                        : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
                      }
                    `}
                  >
                    <div className={`
                      w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0
                      ${selectedResumeId === resume._id ? "bg-indigo-100" : "bg-slate-100"}
                    `}>
                      📄
                    </div>
                    <div className="overflow-hidden flex-1">
                      <p className={`font-semibold truncate text-sm ${
                        selectedResumeId === resume._id ? "text-indigo-800" : "text-slate-700"
                      }`}>
                        {resume.title || "Без названия"}
                      </p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {resume.updatedAt ? `Обновлено: ${new Date(resume.updatedAt).toLocaleDateString("ru-RU")}` : "Резюме"}
                      </p>
                    </div>
                    {selectedResumeId === resume._id && (
                      <span className="ml-auto text-indigo-500 flex-shrink-0 font-bold">✓</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative flex items-center gap-4 py-2">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400 font-medium px-3 py-1 bg-white rounded-full border border-slate-200 shadow-sm">
              + Описание вакансии (опционально)
            </span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Поле для описания вакансии */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-sm font-semibold text-slate-700">
                Текст вакансии
                <span className="ml-2 text-[10px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                  необязательно
                </span>
              </label>
              <span className={`text-xs font-medium px-3 py-1 rounded-full border ${
                mode === "job_match"
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : "bg-slate-50 text-slate-500 border-slate-200"
              }`}>
                {mode === "job_match" ? "🎯 Сравнение с вакансией" : "🔍 Общий аудит"}
              </span>
            </div>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Вставьте текст вакансии (требования, обязанности, стек).&#10;&#10;Если оставить поле пустым, ИИ проведет общий аудит качества вашего резюме."
              rows={5}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white/80 text-slate-700 text-sm placeholder-slate-400 focus:outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100/50 resize-none transition-all"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isLoading || !selectedResumeId}
            className="w-full py-4 px-8 rounded-2xl font-bold text-sm sm:text-base bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-center gap-3"
          >
            {isLoading ? (
              <>
                <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>ИИ анализирует резюме...</span>
              </>
            ) : (
              <>
                <span>🚀</span>
                <span>Начать анализ</span>
              </>
            )}
          </button>

          {error && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm">
              <span className="text-lg flex-shrink-0">❌</span>
              <p>{error}</p>
            </div>
          )}
        </div>

        {/* ── Блок результатов ── */}
        <div ref={resultsRef}>
          {isLoading && (
            <div className="bg-white/60 backdrop-blur-xl rounded-[28px] shadow-[0_18px_50px_rgba(15,23,42,0.06)] border border-white/80 p-6 md:p-8">
              <SkeletonLoader />
            </div>
          )}

          {result && !isLoading && (
            <div className="space-y-6">
              {/* Главная карточка с оценкой */}
              <div className="bg-white/70 backdrop-blur-xl rounded-[28px] shadow-[0_18px_50px_rgba(15,23,42,0.06)] border border-white/80 p-6 md:p-8">
                <div className="flex flex-col md:flex-row items-center gap-8">
                  <div className="flex-shrink-0">
                    <CircularProgress score={result.data.matchScore} mode={result.mode} />
                  </div>
                  <div className="flex-1 space-y-4 text-center md:text-left">
                    <h2 className="text-2xl font-bold text-slate-800">
                      {result.mode === "job_match" ? "Анализ совместимости" : "Оценка качества резюме"}
                    </h2>
                    <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                      {result.data.summary}
                    </p>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mt-4">
                      <div
                        className="h-full rounded-full transition-all duration-1000"
                        style={{
                          width: `${result.data.matchScore}%`,
                          background: result.data.matchScore >= 80 ? "#22c55e" : result.data.matchScore >= 60 ? "#f59e0b" : result.data.matchScore >= 40 ? "#f97316" : "#ef4444",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Навыки: найденные и отсутствующие */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {(result.data.matchedSkills?.length > 0 || result.data.strengths?.length > 0 || result.data.keywordsFound?.length > 0) && (
                  <div className="bg-white/60 backdrop-blur-md rounded-3xl shadow-sm border border-white/80 p-6 space-y-4">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <span className="text-xl">✅</span>
                      {result.mode === "job_match" ? "Совпадающие навыки" : "Сильные стороны"}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {(result.data.matchedSkills || result.data.strengths || result.data.keywordsFound || []).map((skill, i) => (
                        <SkillTag key={i} label={skill} variant="found" />
                      ))}
                    </div>
                  </div>
                )}

                {result.data.missingSkills?.length > 0 && (
                  <div className="bg-white/60 backdrop-blur-md rounded-3xl shadow-sm border border-white/80 p-6 space-y-4">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <span className="text-xl">⚠️</span>
                      {result.mode === "job_match" ? "Недостающие навыки" : "Что стоит добавить"}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.data.missingSkills.map((skill, i) => (
                        <SkillTag key={i} label={skill} variant="missing" />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Ключевые слова из вакансии */}
              {result.mode === "job_match" && result.data.keywordsMissing?.length > 0 && (
                <div className="bg-white/60 backdrop-blur-md rounded-3xl shadow-sm border border-white/80 p-6 space-y-4">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <span className="text-xl">🔑</span>
                    Ключевые слова из вакансии, которых нет в резюме
                  </h3>
                  <p className="text-sm text-slate-500">
                    Добавьте эти слова в резюме, чтобы ATS-система не отклонила его автоматически.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {result.data.keywordsMissing.map((kw, i) => (
                      <SkillTag key={i} label={kw} variant="missing" />
                    ))}
                  </div>
                </div>
              )}

              {/* Проблемы ATS */}
              {result.mode === "general_audit" && result.data.atsIssues?.length > 0 && (
                <div className="bg-amber-50/80 backdrop-blur-sm rounded-3xl border border-amber-200/60 p-6 space-y-3">
                  <h3 className="font-bold text-amber-800 flex items-center gap-2">
                    <span className="text-xl">🔧</span>
                    Проблемы с ATS-совместимостью
                  </h3>
                  <ul className="space-y-2">
                    {result.data.atsIssues.map((issue, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-amber-700">
                        <span className="mt-0.5 font-bold">•</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Рекомендации */}
              {result.data.recommendations?.length > 0 && (
                <div className="bg-white/70 backdrop-blur-xl rounded-[28px] shadow-[0_18px_50px_rgba(15,23,42,0.04)] border border-white/80 p-6 md:p-8 space-y-5">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2 text-lg">
                    <span className="text-xl">💡</span>
                    Рекомендации по улучшению
                  </h3>
                  <div className="space-y-3">
                    {result.data.recommendations.map((rec, i) => (
                      <div
                        key={i}
                        className="group flex gap-4 p-5 rounded-2xl bg-white border border-slate-100 hover:border-indigo-100 hover:shadow-sm transition-all duration-200"
                      >
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 font-bold text-sm flex items-center justify-center">
                          {i + 1}
                        </div>
                        <div className="space-y-2 flex-1">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <p className="font-bold text-sm text-slate-800">{rec.title}</p>
                            <PriorityBadge priority={rec.priority} />
                          </div>
                          <p className="text-sm text-slate-500 leading-relaxed">
                            {rec.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Кнопка сброса */}
              <div className="text-center pt-4 pb-8">
                <button
                  onClick={() => {
                    setResult(null);
                    setError(null);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors py-2 px-4 rounded-full hover:bg-white"
                >
                  ← Провести новый анализ
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AtsChecker;