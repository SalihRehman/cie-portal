import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { activity, metricTrend, publishingRate, testResults } from '../controllers/dashboardController.js';

export const publishing = Router().use(authenticate).get('/success-rate', publishingRate);
export const tests = Router().use(authenticate).get('/results', testResults);

const dashboard = Router();
dashboard.use(authenticate);
dashboard.get('/activity', activity);
dashboard.get('/trend', metricTrend);

export default dashboard;
