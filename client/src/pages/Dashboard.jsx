import { FilePenLineIcon, LoaderCircleIcon, PencilIcon, PlusIcon, TrashIcon, UploadCloud, UploadCloudIcon, XIcon, ShieldCheckIcon } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { dummyResumeData } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import api from '../configs/api'
import pdfToText from 'react-pdftotext'
import AtsChecker from '../components/AtsChecker'

const Dashboard = () => {

  const { user, token } = useSelector(state => state.auth)

  const colors = ["#9333ea", "#d97706", "#dc2626", "#0284c7", "#16a34a"]
  const [allResumes, setAllResumes] = useState([])
  const [showCreateResume, setShowCreateResume] = useState(false)
  const [showUploadResume, setShowUploadResume] = useState(false)
  const [showAtsChecker, setShowAtsChecker] = useState(false)
  const [title, setTitle] = useState('')
  const [resume, setResume] = useState(null)
  const [editResumeId, setEditResumeId] = useState('')

  const [isLoading, setIsLoading] = useState(false)

  const navigate = useNavigate()

  const loadAllResumes = async () => {
    try {
      const { data } = await api.get('/api/users/resumes', { headers: { Authorization: token }})
      setAllResumes(data.resumes)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }
  }

  const createResume = async (event) => {
    try {
      event.preventDefault()
      const { data } = await api.post('/api/resumes/create', { title }, { headers: { Authorization: token } })
      setAllResumes([...allResumes, data.resume])
      setTitle('')
      setShowCreateResume(false)
      navigate(`/app/builder/${data.resume._id}`)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }
  }

  const uploadResume = async (event) => {
    event.preventDefault()

    if (isLoading) return

    if (!resume) {
      toast.error('Пожалуйста, сначала выберите PDF-файл.')
      return
    }

    setIsLoading(true)
    try {
      if (resume.type !== 'application/pdf') {
        throw new Error('Поддерживаются только файлы PDF.')
      }

      let resumeText
      try {
        resumeText = await pdfToText(resume)
      } catch (err) {
        throw new Error('Не удалось прочитать PDF-файл. Убедитесь, что файл не защищен паролем и не поврежден.')
      }

      // Optional: limit size to avoid huge prompts / token usage
      const MAX_CHARS = 15000
      if (resumeText.length > MAX_CHARS) {
        resumeText = resumeText.slice(0, MAX_CHARS)
      }

      const { data } = await api.post('/api/ai/upload-resume', { title, resumeText }, { headers: { Authorization: token }})
      setTitle('')
      setResume(null)
      setShowUploadResume(false)
      navigate(`/app/builder/${data.resumeId}`)
    } catch (error) {
      const message = error?.response?.data?.message || error.message || 'Не удалось загрузить резюме.'
      toast.error(message)
    } finally {
      setIsLoading(false)
    }
  }

  const editTitle = async (event) => {
    try {
      event.preventDefault()
      const { data } = await api.put(`/api/resumes/update`, { resumeId: editResumeId, resumeData: { title } }, { headers: { Authorization: token } })
      setAllResumes(allResumes.map(resume => resume._id === editResumeId ? { ...resume, title } : resume))
      setTitle('')
      setEditResumeId('')
      toast.success(data.message)
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }

  }

  const deleteResume = async (resumeId) => {
    try {
      const confirm = window.confirm('Вы уверены, что хотите удалить это резюме?')
      if (confirm) {
        const { data } = await api.delete(`/api/resumes/delete/${resumeId}`, { headers: { Authorization: token } })
        setAllResumes(allResumes.filter(resume => resume._id !== resumeId))
        toast.success(data.message)
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }

  }

  useEffect(() => {
    loadAllResumes()
  }, [])

  return (
    <div className="relative min-h-screen overflow-hidden bg-gray from-indigo-100 via-slate-50 to-white">
      {/* dotted / noise pattern */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(148,163,184,0.25)_1px,_transparent_1px)] [background-size:18px_18px] opacity-40" />

      {/* blur circles */}
      <div className="pointer-events-none absolute -top-40 -left-32 w-[380px] h-[380px] rounded-full bg-indigo-300/35 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-[-80px] w-[420px] h-[420px] rounded-full bg-sky-300/35 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-purple-300/25 blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* Mobile greeting */}
        <p className="text-2xl font-medium mb-6 bg-gradient-to-r from-slate-600 to-slate-800 bg-clip-text text-transparent sm:hidden">
          Привет, {user?.name}
        </p>

        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-slate-900 tracking-tight">
            Ваши резюме
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-500">
            Управляйте своими резюме с легкостью
          </p>
        </div>

        {/* Primary actions */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch justify-center gap-4 md:gap-6 mb-10 md:mb-12">
          {/* 1. Кнопка Создать */}
          <button
            onClick={() => { setShowCreateResume(true); setShowAtsChecker(false); }}
            className="group flex-1 max-w-md mx-auto sm:mx-0 min-w-[280px] rounded-[28px] bg-white/35 border border-white/60 backdrop-blur-xl shadow-[0_18px_60px_rgba(15,23,42,0.18)] px-6 py-5 sm:py-6 flex items-center gap-4 hover:bg-white/45 transition-all"
          >
            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-sky-400 via-indigo-500 to-blue-600 shadow-lg shadow-indigo-500/50">
              <PlusIcon className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-900">
                Создать резюме
              </p>
              <p className="text-xs text-slate-500">
                Начните создавать резюме с ИИ
              </p>
            </div>
          </button>

          {/* 2. Кнопка Загрузить */}
          <button
            onClick={() => { setShowUploadResume(true); setShowAtsChecker(false); }}
            className="group flex-1 max-w-md mx-auto sm:mx-0 min-w-[280px] rounded-[28px] bg-white/35 border border-white/60 backdrop-blur-xl shadow-[0_18px_60px_rgba(15,23,42,0.18)] px-6 py-5 sm:py-6 flex items-center gap-4 hover:bg-white/45 transition-all"
          >
            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-fuchsia-500 via-purple-500 to-violet-500 shadow-lg shadow-purple-500/50">
              <UploadCloudIcon className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-900">
                Загрузить существующий
              </p>
              <p className="text-xs text-slate-500">
                Импортируйте свое резюме
              </p>
            </div>
          </button>

          {/* 3. НОВАЯ КНОПКА: ATS Проверка */}
          <button
            onClick={() => setShowAtsChecker(!showAtsChecker)}
            className="group flex-1 max-w-md mx-auto sm:mx-0 min-w-[280px] rounded-[28px] bg-white/35 border border-emerald-400/40 backdrop-blur-xl shadow-[0_18px_60px_rgba(15,23,42,0.18)] px-6 py-5 sm:py-6 flex items-center gap-4 hover:bg-white/45 transition-all"
          >
            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-emerald-400 via-teal-500 to-green-600 shadow-lg shadow-emerald-500/50">
              <ShieldCheckIcon className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-slate-900">
                Проверка ATS
              </p>
              <p className="text-xs text-slate-500">
                Оцените резюме с помощью ИИ
              </p>
            </div>
          </button>
        </div>
        
        {/* ЕСЛИ НАЖАТА КНОПКА ATS - ПОКАЗЫВАЕМ ЕГО, ИНАЧЕ - ПОКАЗЫВАЕМ СЕТКУ РЕЗЮМЕ */}
        {showAtsChecker ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <AtsChecker userResumes={allResumes} token={token} />
          </div>
        ) : (
          <>
            {/* Recent resumes label */}
            <div className="flex items-center gap-3 text-slate-500 text-xs sm:text-sm mb-4">
              <div className="flex-1 h-px bg-slate-200/70" />
              <span className="uppercase tracking-[0.18em] text-[11px] sm:text-xs text-slate-500">
                Последние резюме
              </span>
              <div className="flex-1 h-px bg-slate-200/70" />
            </div>

            {/* Resumes grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {allResumes.map((resumeItem, index) => {
                const baseColor = colors[index % colors.length];

                return (
                  <div
                    key={resumeItem._id || index}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/app/builder/${resumeItem._id}`)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        navigate(`/app/builder/${resumeItem._id}`)
                      }
                    }}
                    className="relative group rounded-2xl p-3.5 sm:p-4 bg-white/30 border border-white/60 backdrop-blur-xl shadow-[0_18px_50px_rgba(15,23,42,0.16)] overflow-hidden text-left flex flex-col justify-between min-h-[150px] cursor-pointer"
                  >
                    {/* radial wash */}
                    <div
                      className="pointer-events-none absolute inset-0 opacity-80"
                      style={{
                        background: `radial-gradient(circle at top left, ${baseColor}33, transparent 55%)`,
                      }}
                    />

                    <div className="relative flex items-start justify-between gap-2">
                      <div className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/60 border border-white/70 backdrop-blur text-slate-800">
                        <FilePenLineIcon className="w-5 h-5" style={{ color: baseColor }} />
                      </div>

                      <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => deleteResume(resumeItem._id)}
                          className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/55 border border-white/70 backdrop-blur text-slate-600 hover:bg-white/80 hover:text-slate-800 transition-colors"
                          aria-label="Delete resume"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditResumeId(resumeItem._id)
                            setTitle(resumeItem.title)
                          }}
                          className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/55 border border-white/70 backdrop-blur text-slate-600 hover:bg-white/80 hover:text-slate-800 transition-colors"
                          aria-label="Edit resume title"
                        >
                          <PencilIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="relative mt-4 flex-1 flex flex-col justify-between">
                      <p
                        className="text-xs sm:text-sm font-medium text-slate-900 text-center px-1 line-clamp-2"
                        style={{ color: baseColor }}
                      >
                        {resumeItem.title}
                      </p>
                      <p className="mt-3 text-[11px] text-slate-500 text-center">
                        Обновлено {new Date(resumeItem.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </> 
        )} {/* <--- ОБРАТИ ВНИМАНИЕ: ЗДЕСЬ ТЕПЕРЬ ЕСТЬ ЗАКРЫВАЮЩИЙ ТЕГ </> И СКОБКА } */}

        {/* CREATE MODAL */}
        {showCreateResume && (
          <form
            onSubmit={createResume}
            onClick={() => setShowCreateResume(false)}
            className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-[0_24px_80px_rgba(15,23,42,0.45)] p-6 sm:p-7"
            >
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Создать резюме
              </h2>
              <input
                onChange={(e) => setTitle(e.target.value)}
                value={title}
                type="text"
                placeholder="Введите название резюме"
                className="w-full px-4 py-2.5 mb-4 rounded-xl border border-slate-200 bg-white/80 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-transparent"
                required
              />
              <button
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-sm font-semibold shadow-md hover:from-indigo-600 hover:to-blue-600 transition-colors"
              >
                Создать резюме
              </button>
              <button
                type="button"
                onClick={() => { setShowCreateResume(false); setTitle('') }}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors"
                aria-label="Close"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
          </form>
        )}

        {/* UPLOAD MODAL */}
        {showUploadResume && (
          <form
            onSubmit={uploadResume}
            onClick={() => setShowUploadResume(false)}
            className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-[0_24px_80px_rgba(15,23,42,0.45)] p-6 sm:p-7"
            >
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Загрузите резюме
              </h2>
              <input
                onChange={(e) => setTitle(e.target.value)}
                value={title}
                type="text"
                placeholder="Введите название резюме"
                className="w-full px-4 py-2.5 mb-4 rounded-xl border border-slate-200 bg-white/80 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-transparent"
                required
              />
              <div>
                <label htmlFor="resume-input" className="block text-sm text-slate-700">
                  Выберите файл резюме
                  <div className="mt-2 flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white/70 px-4 py-8 text-slate-400 hover:border-indigo-400 hover:text-indigo-600 cursor-pointer transition-colors">
                    {resume ? (
                      <p className="text-indigo-600 text-sm">{resume.name}</p>
                    ) : (
                      <>
                        <UploadCloud className="size-12 stroke-1" />
                        <p className="text-xs sm:text-sm">Загрузить резюме (PDF)</p>
                      </>
                    )}
                  </div>
                </label>
                <input
                  type="file"
                  id="resume-input"
                  accept=".pdf"
                  hidden
                  onChange={(e) => setResume(e.target.files[0])}
                />
              </div>
              <button
                disabled={isLoading}
                className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md hover:from-indigo-600 hover:to-blue-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading && <LoaderCircleIcon className="animate-spin size-4 text-white" />}
                {isLoading ? 'Загрузка...' : 'Загрузить резюме'}
              </button>
              <button
                type="button"
                onClick={() => { setShowUploadResume(false); setTitle('') }}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors"
                aria-label="Close"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
          </form>
        )}

        {/* EDIT TITLE MODAL */}
        {editResumeId && (
          <form
            onSubmit={editTitle}
            onClick={() => setEditResumeId('')}
            className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <div
              onClick={e => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl bg-white/80 backdrop-blur-xl border border-white/80 shadow-[0_24px_80px_rgba(15,23,42,0.45)] p-6 sm:p-7"
            >
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Изменить название резюме
              </h2>
              <input
                onChange={(e) => setTitle(e.target.value)}
                value={title}
                type="text"
                placeholder="Введите название резюме"
                className="w-full px-4 py-2.5 mb-4 rounded-xl border border-slate-200 bg-white/80 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-transparent"
                required
              />
              <button
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-sm font-semibold shadow-md hover:from-indigo-600 hover:to-blue-600 transition-colors"
              >
                Обновить
              </button>
              <button
                type="button"
                onClick={() => { setEditResumeId(''); setTitle('') }}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors"
                aria-label="Close"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default Dashboard