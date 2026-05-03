const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getTasksByProject,
  getDashboard,
  createTask,
  updateTask,
  deleteTask
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/project/:projectId', getTasksByProject);

router.post('/', [
  body('title').trim().notEmpty().withMessage('Task title is required'),
  body('project').notEmpty().withMessage('Project is required')
], createTask);

router.route('/:id')
  .put(updateTask)
  .delete(deleteTask);

module.exports = router;
