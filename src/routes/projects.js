const express = require('express');
const router = express.Router();
const {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { authenticate, authorize } = require('../middleware/auth');
const { createProjectValidator, updateProjectValidator } = require('../validators');
const { validate } = require('../middleware/errorHandler');

/**
 * @route   POST /projects
 * @desc    Create a new project
 * @access  Private (admin, manager)
 */
router.post(
  '/',
  authenticate,
  authorize('admin', 'manager'),
  createProjectValidator,
  validate,
  createProject
);

/**
 * @route   GET /projects
 * @desc    List all projects (optional status filter + pagination)
 * @access  Private
 */
router.get('/', authenticate, getAllProjects);

/**
 * @route   GET /projects/:id
 * @desc    Get project by ID with DPRs
 * @access  Private
 */
router.get('/:id', authenticate, getProjectById);

/**
 * @route   PUT /projects/:id
 * @desc    Update project
 * @access  Private (admin, manager)
 */
router.put(
  '/:id',
  authenticate,
  authorize('admin', 'manager'),
  updateProjectValidator,
  validate,
  updateProject
);

/**
 * @route   DELETE /projects/:id
 * @desc    Delete project
 * @access  Private (admin only)
 */
router.delete('/:id', authenticate, authorize('admin'), deleteProject);

module.exports = router;
