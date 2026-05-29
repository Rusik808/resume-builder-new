import express from "express";
import cors from "cors";
import "dotenv/config";
import rateLimit from "express-rate-limit";
import connectDB from "./configs/db.js";
import userRouter from "./routes/userRoutes.js";
import resumeRouter from "./routes/resumeRoutes.js";
import aiRouter from "./routes/aiRoutes.js";
import atsRouter from './routes/atsRoutes.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Database connection
await connectDB();

// Increase JSON body limit a bit to safely handle extracted resume text
app.use(express.json({ limit: "1mb" }));
app.use(cors());

// Per-IP limiter specifically for AI routes to avoid hammering OpenAI
const aiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // limit each IP to 10 AI requests per minute
    standardHeaders: true,
    legacyHeaders: false,
});

app.get("/", (req, res) => res.send("Server is Live.."));
app.use("/api/users", userRouter);
app.use("/api/resumes", resumeRouter);
app.use("/api/ai", aiLimiter, aiRouter);
app.use("/api/ats", atsRouter);

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
