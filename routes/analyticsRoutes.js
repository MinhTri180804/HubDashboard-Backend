import express from 'express';
import { getTodoAnalytics, getTodoSummary, getTodoPerformance } from '../controllers/analyticsController.js';

const router = express.Router();

// Analytics routes
router.get('/todos/reports', getTodoAnalytics);
router.get('/todos/summary', getTodoSummary);
router.get('/todos/performance', getTodoPerformance);

export default router;
