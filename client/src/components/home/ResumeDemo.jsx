// ============================================================
// ResumeDemo — Интерактивная демо-функция конструктора резюме
// Стек: React (hooks) + Tailwind CSS + React Router + Redux
// ============================================================

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

// ─── Данные ─────────────────────────────────────────────────

const DRAFT_RESUME = {
  name: "Аскарулы Расул",
  position: "программист, ищу работу",
  about:
    "Я программист, умею писать код на Python и JavaScript. Работал в нескольких компаниях, делал разные проекты. Хочу найти хорошую работу с нормальной зарплатой. Люблю решать задачи и учиться новому.",
  experience: [
    {
      title: "Разработчик",
      company: "ООО Рога и Копыта",
      period: "2021 — 2023",
      description: "Делал сайты и всякое по мелочи. Помогал команде.",
    },
    {
      title: "Стажёр",
      company: "IT-компания",
      period: "2020 — 2021",
      description: "Учился и помогал старшим. Немного писал код.",
    },
  ],
  skills: ["Python", "JavaScript", "SQL", "Git", "React"],
};

const IMPROVED_RESUME = {
  name: "Аскарулы Расул",
  position: "Full-Stack разработчик · Python & JavaScript",
  about:
    "Опытный Full-Stack разработчик с более чем 3 годами коммерческой практики. Специализируюсь на создании масштабируемых веб-приложений с использованием Python (Django, FastAPI) и JavaScript (React, Node.js). Ориентирован на написание чистого, сопровождаемого кода и постоянное совершенствование профессиональных компетенций.",
  experience: [
    {
      title: "Разработчик",
      company: "ООО Рога и Копыта",
      period: "2021 — 2023",
      description:
        "Разрабатывал и поддерживал корпоративные веб-сервисы, участвовал в архитектурных решениях, сократил время отклика ключевых API на 40% за счёт оптимизации запросов к БД.",
    },
    {
      title: "Стажёр",
      company: "IT-компания",
      period: "2020 — 2021",
      description:
        "Освоил стек Python/Django под руководством Senior-разработчиков, реализовал 5 микрофич в production-среде в течение первых трёх месяцев.",
    },
  ],
  skills: ["Python", "JavaScript", "React", "Django", "FastAPI", "SQL", "Git", "Docker", "REST API"],
};

// ─── Компонент: спиннер загрузки ────────────────────────────

function Loader() {
  return (
    <svg
      className="animate-spin h-4 w-4 text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

// ─── Компонент: прогресс-бар ─────────────────────────────────

function ProgressBar({ progress }) {
  return (
    <div className="mt-3 h-1 w-full rounded-full bg-gray-100 overflow-hidden">
      <div
        className="h-full rounded-full bg-blue-600 transition-all duration-300 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

// ─── Компонент: блок опыта работы ───────────────────────────

function ExperienceItem({ item, improved }) {
  return (
    <div className="mb-4 last:mb-0">
      <p className="text-sm font-medium text-gray-900">{item.title}</p>
      <p className="text-xs text-gray-400 mb-1">
        {item.company} · {item.period}
      </p>
      <p
        className={`text-sm leading-relaxed transition-colors duration-500 ${
          improved ? "text-gray-700" : "text-gray-500"
        }`}
      >
        {item.description}
      </p>
    </div>
  );
}

// ─── Компонент: тег навыка ───────────────────────────────────

function SkillTag({ skill, improved }) {
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all duration-500 ${
        improved
          ? "bg-blue-50 border-blue-200 text-blue-800"
          : "bg-gray-50 border-gray-200 text-gray-600"
      }`}
    >
      {skill}
    </span>
  );
}

// ─── Компонент: CTA блок ─────────────────────────────────────
// navigate + user из Redux — логика маршрутизации здесь

function CTABlock({ visible }) {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  if (!visible) return null;

  const handleCreate = () => {
    // Авторизован → в кабинет, нет → на регистрацию
    navigate(user ? "/app" : "/app?state=register");
  };

  return (
    <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-fadeIn">
      <div>
        <p className="text-sm font-medium text-gray-900">
          Хотите создать своё резюме?
        </p>
        <p className="text-xs text-gray-500 mt-0.5">
          Профессиональное резюме за несколько минут с помощью ИИ
        </p>
      </div>
      <button
        onClick={handleCreate}
        className="shrink-0 px-5 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium
                   hover:bg-gray-700 active:scale-95 transition-all duration-150"
      >
        Создать резюме →
      </button>
    </div>
  );
}

// ─── Компонент: карточка резюме ──────────────────────────────

function DemoResume({ resume, improved, loading, progress, onImprove, showCTA }) {
  return (
    <div className="mt-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm animate-fadeIn">

      {/* Шапка резюме */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-1">
            Пример резюме
          </p>
          <h2 className="text-lg font-semibold text-gray-900">{resume.name}</h2>
          <p
            className={`text-sm mt-0.5 transition-colors duration-500 ${
              improved ? "text-blue-600 font-medium" : "text-gray-500"
            }`}
          >
            {resume.position}
          </p>
        </div>

        {/* Бейдж статуса */}
        <span
          className={`text-[11px] font-medium px-2.5 py-1 rounded-md border transition-all duration-500 ${
            improved
              ? "bg-green-50 border-green-200 text-green-700"
              : "bg-amber-50 border-amber-200 text-amber-700"
          }`}
        >
          {improved ? "AI улучшено" : "Черновик"}
        </span>
      </div>

      {/* О себе */}
      <section className="mb-5">
        <h3 className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2 pb-1 border-b border-gray-100">
          О себе
        </h3>
        <p
          className={`text-sm leading-relaxed transition-colors duration-500 ${
            improved ? "text-gray-700" : "text-gray-500"
          }`}
        >
          {resume.about}
        </p>
      </section>

      {/* Опыт работы */}
      <section className="mb-5">
        <h3 className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2 pb-1 border-b border-gray-100">
          Опыт работы
        </h3>
        {resume.experience.map((item, i) => (
          <ExperienceItem key={i} item={item} improved={improved} />
        ))}
      </section>

      {/* Навыки */}
      <section className="mb-5">
        <h3 className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 mb-2 pb-1 border-b border-gray-100">
          Навыки
        </h3>
        <div className="flex flex-wrap gap-2">
          {resume.skills.map((skill, i) => (
            <SkillTag key={i} skill={skill} improved={improved} />
          ))}
        </div>
      </section>

      {/* Кнопка «Улучшить с ИИ» — скрывается после улучшения */}
      {!improved && (
        <button
          disabled={loading}
          onClick={onImprove}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white
                      bg-blue-600 border-none transition-all duration-150
                      ${
                        loading
                          ? "opacity-60 cursor-not-allowed"
                          : "hover:bg-blue-700 active:scale-95 cursor-pointer"
                      }`}
        >
          {loading ? (
            <>
              <Loader />
              Обработка...
            </>
          ) : (
            <>
              {/* Иконка искры */}
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 1L9.5 6.5H15L10.5 9.5L12 15L8 12L4 15L5.5 9.5L1 6.5H6.5L8 1Z"
                  fill="white"
                />
              </svg>
              Улучшить с помощью ИИ
            </>
          )}
        </button>
      )}

      {/* Прогресс-бар — виден только во время загрузки */}
      {loading && <ProgressBar progress={progress} />}

      {/* CTA блок — появляется после улучшения */}
      <CTABlock visible={showCTA} />
    </div>
  );
}

// ─── Главный экспортируемый компонент ───────────────────────
// Hero.jsx вызывает: <ResumeDemo /> — без пропсов

export default function ResumeDemo() {
  const [loading, setLoading]   = useState(false);
  const [progress, setProgress] = useState(0);
  const [improved, setImproved] = useState(false);
  const [showCTA, setShowCTA]   = useState(false);
  const [resume, setResume]     = useState(DRAFT_RESUME);

  const timerRef = useRef(null);

  // Запуск AI-улучшения
  const handleImprove = () => {
    if (loading || improved) return;

    setLoading(true);
    setProgress(0);

    const DURATION = 9000; // мс — общая длительность «обработки»
    const INTERVAL = 120;  // мс — частота обновления прогресс-бара
    const STEPS    = DURATION / INTERVAL;
    let step = 0;

    timerRef.current = setInterval(() => {
      step++;
      // Прогресс идёт до 95% — последние 5% добавляются по завершении
      setProgress(Math.min(95, Math.round((step / STEPS) * 100)));
      if (step >= STEPS) clearInterval(timerRef.current);
    }, INTERVAL);

    setTimeout(() => {
      clearInterval(timerRef.current);
      setProgress(100);

      // Небольшая пауза на финальное состояние прогресс-бара, затем подмена данных
      setTimeout(() => {
        setResume(IMPROVED_RESUME);
        setImproved(true);
        setLoading(false);

        // CTA появляется с небольшой задержкой после улучшения
        setTimeout(() => setShowCTA(true), 500);
      }, 400);
    }, DURATION);
  };

  // Чистим таймер при размонтировании компонента
  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <DemoResume
      resume={resume}
      improved={improved}
      loading={loading}
      progress={progress}
      onImprove={handleImprove}
      showCTA={showCTA}
    />
  );
}
