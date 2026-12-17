const express = require('express');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const v = require('../middleware/validators');
const auth = require('../controllers/authController');
const users = require('../controllers/userController');
const tasks = require('../controllers/taskController');
const { authLimiter } = require('../middleware/rateLimit');

const router = express.Router();

// Auth
router.post('/auth/register', authLimiter, v.registerRules, validate, auth.register);
router.post('/auth/login', authLimiter, v.loginRules, validate, auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', protect, auth.me);

// Profile
router.get('/users/profile', protect, users.getProfile);
router.put('/users/profile', protect, v.profileRules, validate, users.updateProfile);
router.patch('/users/change-password', protect, v.changePasswordRules, validate, users.changePassword);

// Tasks -- every route below requires a verified JWT
router.use('/tasks', protect);
router.post('/tasks', v.createTaskRules, validate, tasks.createTask);
router.get('/tasks', v.taskListQuery, validate, tasks.getTasks);
router.get('/tasks/stats', v.statsQuery, validate, tasks.getStats); // must be before /:id
router.get('/tasks/:id', v.taskIdParam, validate, tasks.getTask);
router.put('/tasks/:id', v.updateTaskRules, validate, tasks.updateTask);
router.patch('/tasks/:id/complete', v.taskIdParam, validate, tasks.setComplete);
router.delete('/tasks/:id', v.taskIdParam, validate, tasks.deleteTask);

module.exports = router;
