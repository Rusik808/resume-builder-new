import ai from "../configs/ai.js"; 

const buildJobMatchPrompt = (resumeText, jobDescription) => {
  return `
Ты — эксперт по ATS (Applicant Tracking Systems) и подбору персонала.
Твоя задача: проанализировать резюме кандидата и сравнить его с описанием вакансии.

Верни ТОЛЬКО валидный JSON объект (без markdown-разметки) следующей структуры:
{
  "matchScore": 85,
  "summary": "краткое резюме анализа",
  "matchedSkills": ["навык1"],
  "missingSkills": ["навык2"],
  "recommendations": [
    { "priority": "high", "title": "Заголовок", "description": "Описание" }
  ],
  "keywordsFound": ["слово1"],
  "keywordsMissing": ["слово2"]
}

--- РЕЗЮМЕ КАНДИДАТА ---
${resumeText}

--- ОПИСАНИЕ ВАКАНСИИ ---
${jobDescription}
`;
};

const buildGeneralAuditPrompt = (resumeText) => {
  return `
Ты — эксперт по ATS (Applicant Tracking Systems). Проведи аудит резюме.
Оцени наличие измеримых результатов, сильных глаголов и правильной структуры.

Верни ТОЛЬКО валидный JSON объект (без markdown-разметки) следующей структуры:
{
  "matchScore": 70,
  "summary": "краткое резюме аудита",
  "strengths": ["сильная сторона"],
  "missingSkills": ["чего не хватает"],
  "recommendations": [
    { "priority": "medium", "title": "Заголовок", "description": "Описание" }
  ],
  "atsIssues": ["проблема ATS"]
}

--- РЕЗЮМЕ КАНДИДАТА ---
${resumeText}
`;
};

export const analyzeAts = async (req, res) => {
  console.log("1. ATS: Запрос получен от клиента");
  
  try {
    const { resumeText, jobDescription } = req.body;

    if (!resumeText) {
      console.log("❌ Ошибка: нет текста резюме");
      return res.status(400).json({ message: "Текст резюме обязателен" });
    }

    const hasJobDescription = jobDescription && jobDescription.trim().length > 20;
    const prompt = hasJobDescription
      ? buildJobMatchPrompt(resumeText.trim(), jobDescription.trim())
      : buildGeneralAuditPrompt(resumeText.trim());

    console.log("2. ATS: Отправляем запрос в твой рабочий ИИ (ai.js)...");

    
    const response = await ai.chat.completions.create({
      model: process.env.OPENAI_MODEL, 
      messages: [
        {
          role: "system",
          content: "You are an ATS expert. Output MUST be valid JSON only. No markdown, no text."
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" }, // Заставляем выдать JSON
    });

    console.log("3. ATS: Ответ от ИИ успешно получен!");

    const extractedData = response.choices[0].message.content;
    let analysisData;
    
    try {
      const cleaned = extractedData.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      analysisData = JSON.parse(cleaned);
      console.log("4. ATS: JSON успешно распарсен");
    } catch (e) {
      console.log("❌ Ошибка парсинга JSON:", extractedData);
      return res.status(500).json({ message: "ИИ вернул неверный формат" });
    }

    console.log("5. ATS: Отправляем успешный ответ на фронтенд 🚀");

    return res.status(200).json({
      success: true,
      mode: hasJobDescription ? "job_match" : "general_audit",
      data: analysisData,
    });

  } catch (error) {
    console.error("❌ ФАТАЛЬНАЯ ОШИБКА В ATS КОНТРОЛЛЕРЕ:", error);
    return res.status(500).json({ message: "Ошибка сервера при анализе ATS", error: error.message });
  }
};