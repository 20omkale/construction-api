const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams to access :id from parent
const {
  createDPR,
  getDPRsByProject,
  getDPRById,
  updateDPR,
  deleteDPR,
} = require('../controllers/dprController');
const { authenticate, authorize } = require('../middleware/auth');
const { createDPRValidator } = require('../validators');
const { validate } = require('../middleware/errorHandler');

/**
 * @route   POST /projects/:id/dpr
 * @desc    Create a DPR for a project
 * @access  Private (all authenticated users)
 */
router.post('/', authenticate, createDPRValidator, validate, createDPR);

/**
 * @route   GET /projects/:id/dpr
 * @desc    Get all DPRs for a project (optional date filter)
 * @access  Private
 */
router.get('/', authenticate, getDPRsByProject);

/**
 * @route   GET /projects/:id/dpr/:dprId
 * @desc    Get a single DPR
 * @access  Private
 */
router.get('/:dprId', authenticate, getDPRById);

/**
 * @route   PUT /projects/:id/dpr/:dprId
 * @desc    Update a DPR (creator or admin)
 * @access  Private
 */
router.put('/:dprId', authenticate, updateDPR);

/**
 * @route   DELETE /projects/:id/dpr/:dprId
 * @desc    Delete a DPR
 * @access  Private (admin only)
 */
router.delete('/:dprId', authenticate, authorize('admin'), deleteDPR);

module.exports = router;
