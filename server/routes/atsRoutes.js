import express from 'express';
import { analyzeAts } from '../controllers/atsController.js';
import protect from "../middlewares/authMiddleware.js"; 

const router = express.Router();

// Маршрут: POST /api/ats/analyze
// Добавляем protect, чтобы запросы к ИИ могли делать только авторизованные пользователи
router.post("/analyze", protect, analyzeAts);

export default router;