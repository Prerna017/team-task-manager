const Task = require('../models/Task');
const Project = require('../models/Project');
const { validationResult } = require('express-validator');

// @desc    Get tasks for a project
// @route   GET /api/tasks/project/:projectId
// @access  Private
exports.getTasksByProject = async (req, res) => {
  try {
    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email')
      .sort('-createdAt');

    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/tasks/dashboard
// @access  Private
exports.getDashboard = async (req, res) => {
  try {
    let matchQuery = {};

    if (req.user.role !== 'admin') {
      // Members see only tasks assigned to them or in their projects
      const memberProjects = await Project.find({
        $or: [{ owner: req.user.id }, { members: req.user.id }]
      }).select('_id');

      const projectIds = memberProjects.map(p => p._id);
      matchQuery = {
        $or: [
          { assignee: req.user._id },
          { project: { $in: projectIds } }
        ]
      };
    }

    // Get all relevant tasks
    const tasks = await Task.find(matchQuery)
      .populate('assignee', 'name email avatar')
      .populate('project', 'name color')
      .populate('createdBy', 'name')
      .sort('-createdAt');

    // Stats
    const totalTasks = tasks.length;
    const todoTasks = tasks.filter(t => t.status === 'todo').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
    const doneTasks = tasks.filter(t => t.status === 'done').length;
    const overdueTasks = tasks.filter(t =>
      t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done'
    ).length;

    // Recent tasks (last 10)
    const recentTasks = tasks.slice(0, 10);

    // Overdue task details
    const overdueTasksList = tasks
      .filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done')
      .slice(0, 10);

    // Priority breakdown
    const highPriority = tasks.filter(t => t.priority === 'high' && t.status !== 'done').length;
    const mediumPriority = tasks.filter(t => t.priority === 'medium' && t.status !== 'done').length;
    const lowPriority = tasks.filter(t => t.priority === 'low' && t.status !== 'done').length;

    res.status(200).json({
      success: true,
      data: {
        stats: {
          total: totalTasks,
          todo: todoTasks,
          inProgress: inProgressTasks,
          done: doneTasks,
          overdue: overdueTasks
        },
        priority: { high: highPriority, medium: mediumPriority, low: lowPriority },
        recentTasks,
        overdueTasksList
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
exports.createTask = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // Verify project exists
    const project = await Project.findById(req.body.project);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    // Check project access
    if (req.user.role !== 'admin' &&
        project.owner.toString() !== req.user.id &&
        !project.members.some(m => m.toString() === req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to add tasks to this project' });
    }

    req.body.createdBy = req.user.id;
    const task = await Task.create(req.body);

    const populated = await Task.findById(task._id)
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('project', 'name');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Members can only update status of tasks assigned to them
    if (req.user.role !== 'admin') {
      const isAssignee = task.assignee && task.assignee.toString() === req.user.id;
      const isCreator = task.createdBy.toString() === req.user.id;

      if (!isAssignee && !isCreator) {
        return res.status(403).json({ success: false, message: 'Not authorized to update this task' });
      }
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('assignee', 'name email avatar')
      .populate('createdBy', 'name email')
      .populate('project', 'name');

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private (Admin or task creator)
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    // Only admin or task creator can delete
    if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this task' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
