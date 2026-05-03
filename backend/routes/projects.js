const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getProjects)
  .post(
    authorize('admin'),
    [body('name').trim().notEmpty().withMessage('Project name is required')],
    createProject
  );

router.route('/:id')
  .get(getProject)
  .put(
    authorize('admin'),
    [body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty')],
    updateProject
  )
  .delete(authorize('admin'), deleteProject);

router.post('/:id/members', authorize('admin'), addMember);
router.delete('/:id/members/:userId', authorize('admin'), removeMember);

module.exports = router;
