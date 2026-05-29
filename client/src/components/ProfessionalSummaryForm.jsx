import { Loader2, Sparkles } from 'lucide-react'
import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import api from '../configs/api'
import toast from 'react-hot-toast'

const ProfessionalSummaryForm = ({data, onChange, setResumeData}) => {

  const { token } = useSelector(state => state.auth)
  const [isGenerating, setIsGenerating] = useState(false)

  const generateSummary = async () => {
    try {
      setIsGenerating(true)
      const prompt = `enhance my professional summary "${data}"`;
      const response = await api.post('/api/ai/enhance-pro-sum', {userContent: prompt}, {headers: { Authorization: token }})
      setResumeData(prev => ({...prev, professional_summary: response.data.enhancedContent}))
    } catch (error) {
      toast.error(error?.response?.data?.message || error.message)
    }
    finally{
      setIsGenerating(false)
    }
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <div>
            <h3 className='flex items-center gap-2 text-lg font-semibold text-gray-900'> Профессиональное резюме </h3>
            <p className='text-sm text-gray-500'>Добавьте краткое содержание к своему резюме здесь</p>
        </div>
        <button disabled={isGenerating} onClick={generateSummary} className='flex items-center gap-2 px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors disabled:opacity-50'>
          {isGenerating ? (<Loader2 className="size-4 animate-spin"/>) : (<Sparkles className="size-4" />)}
            {isGenerating ? "улучшение..." : "ИИ Улучшение"}
            
        </button>
      </div>

      <div className="mt-6">
        <textarea value={data || ""} onChange={(e)=> onChange(e.target.value)} rows={7} className='w-full p-3 px-4 mt-2 border text-sm border-gray-300 rounded-lg focus:ring focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors resize-none' placeholder='Напишите убедительное профессиональное резюме, в котором подчеркните ваши ключевые сильные стороны и карьерные цели...'/>
        <p className='text-xs text-gray-500 max-w-4/5 mx-auto text-center'>Совет: Будьте кратки (3-4 предложения) и сосредоточьтесь на своих наиболее значимых достижениях и навыках.</p>
      </div>
    </div>
  )
}

export default ProfessionalSummaryForm
