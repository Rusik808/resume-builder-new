import Resume from "../models/Resume.js";
import ai from "../configs/ai.js";

// Centralized handler for AI-related errors so we can surface
// helpful messages (including 429) back to the client.
const handleAIError = (res, error, context) => {
    const status = error?.status || error?.response?.status || 500;

    console.error(`OpenAI error in ${context}:`, {
        status,
        message: error?.message,
        type: error?.error?.type,
        code: error?.error?.code,
    });

    if (status === 429) {
        return res.status(429).json({
            message: "AI rate limit reached. Please wait a bit and try again.",
        });
    }

    if (status === 401 || status === 403) {
        return res.status(status).json({
            message:
                "AI credentials are invalid or unauthorized. Please check server API key configuration.",
        });
    }

    return res.status(500).json({
        message: "AI service is currently unavailable. Please try again later.",
    });
};

// controller for enhancing a resume's professional summary

// POST: /api/ai/enhance-pro-sum
export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent) {
            return res.status(400).json({ message: "Missing required fields" });
        }
        

        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                {
                    role: "system",
                    content:
                        "You are an expert in resume writing. IMPORTANT: Reply in the SAME language as the user's input. If the input is Russian, reply in Russian. If English, reply in English. Your task is to enhance the professional summary of a resume. The summary should be 1-2 sentences also highlighting key skills, experience, and career objectives. Make it compelling and ATS-friendly. and only return text no options or anything else.",
                },
                {
                    role: "user",
                    content: userContent,
                },
            ],
        });

        const enhancedContent = response.choices[0].message.content;
        return res.status(200).json({ enhancedContent });
    } catch (error) {
        return handleAIError(res, error, "enhanceProfessionalSummary");
    }
};

// controller for enhancing a resume's job description
// POST: /api/ai/enhance-job-desc
export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                {
                    role: "system",
                    content:
                        "You are an expert in resume writing. IMPORTANT: Reply in the SAME language as the user's input. If the input is Russian, reply in Russian. If English, reply in English. Your task is to enhance the job description of a resume. The job description should be only in 1-2 sentences also highlighting key responsibilities and achievements. Use action verbs and quantifiable results where possible. Make it ATS-friendly. and only return text no options or anything else.",
                },
                {
                    role: "user",
                    content: userContent,
                },
            ],
        });

        const enhancedContent = response.choices[0].message.content;
        return res.status(200).json({ enhancedContent });
    } catch (error) {
        return handleAIError(res, error, "enhanceJobDescription");
    }
};

// controller for uploading a resume to the database
// POST: api/ai/upload-resume
export const uploadResume = async (req, res) => {
    try {
        const { resumeText, title } = req.body;
        const userId = req.userId;

        if (!resumeText) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const systemPrompt = "You are an expert AI Agent to extract data from resume.";

        const userPrompt = `extract data from this resume: ${resumeText}
        
        Provide data in the following JSON format with no additional text before or after:

        {
        professional_summary: {type: String, default: ""},
        skills: [{ type: String }],
        personal_info: {
            image: {type: String, default: ''},
            full_name: {type: String, default: ''},
            profession: {type: String, default: ''},
            email: {type: String, default: ''},
            phone: {type: String, default: ''},
            location: {type: String, default: ''},
            linkedin: {type: String, default: ''},
            website: {type: String, default: ''},
        },
        experience: [
            {
                company: { type: String },
                position: { type: String },
                start_date: { type: String },
                end_date: { type: String },
                description: { type: String },
                is_current: { type: Boolean },
            }
        ],
        project: [
            {
                name: { type: String },
                type: { type: String },
                description: { type: String },
            }
        ],
        education: [
            {
                institution: { type: String },
                degree: { type: String },
                field: { type: String },
                graduation_date: { type: String },
                gpa: { type: String },
            }
        ],
        }
        `;

        const response = await ai.chat.completions.create({
            model: process.env.OPENAI_MODEL,
            messages: [
                {
                    role: "system",
                    content: systemPrompt,
                },
                {
                    role: "user",
                    content: userPrompt,
                },
            ],
            response_format: { type: "json_object" },
        });

        const extractedData = response.choices[0].message.content;
        const parsedData = JSON.parse(extractedData);
        const newResume = await Resume.create({ userId, title, ...parsedData });

        res.json({ resumeId: newResume._id });
    } catch (error) {
        // Handle malformed JSON separately so users get a clearer message
        if (error instanceof SyntaxError) {
            console.error("Failed to parse AI JSON response in uploadResume:", error);
            return res.status(500).json({
                message:
                    "Failed to parse AI response. Please try again or shorten the resume text.",
            });
        }

        return handleAIError(res, error, "uploadResume");
    }
};