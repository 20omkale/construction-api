const { DailyReport, Project, User } = require('../models');

/**
 * POST /projects/:id/dpr
 * Create a Daily Progress Report for a project
 */
const createDPR = async (req, res, next) => {
  try {
    const { id: project_id } = req.params;
    const { date, work_description, weather, worker_count } = req.body;

    // Verify project exists
    const project = await Project.findByPk(project_id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project with id ${project_id} not found`,
      });
    }

    // Prevent DPR on completed projects (business rule)
    if (project.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot add DPR to a completed project',
      });
    }

    const dpr = await DailyReport.create({
      project_id: parseInt(project_id),
      user_id: req.user.id,
      date,
      work_description: work_description.trim(),
      weather: weather || null,
      worker_count: parseInt(worker_count) || 0,
    });

    return res.status(201).json({
      success: true,
      message: 'Daily Progress Report created successfully',
      data: {
        dprId: dpr.id,
        ...dpr.toJSON(),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /projects/:id/dpr
 * List all DPRs for a project, optional date filter
 */
const getDPRsByProject = async (req, res, next) => {
  try {
    const { id: project_id } = req.params;
    const { date, limit = 20, offset = 0 } = req.query;

    // Verify project exists
    const project = await Project.findByPk(project_id, {
      attributes: ['id', 'name', 'status'],
    });
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project with id ${project_id} not found`,
      });
    }

    const where = { project_id: parseInt(project_id) };
    if (date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({
          success: false,
          message: 'date query param must be in YYYY-MM-DD format',
        });
      }
      where.date = date;
    }

    const parsedLimit = Math.min(parseInt(limit) || 20, 100);
    const parsedOffset = parseInt(offset) || 0;

    const { count, rows: dprs } = await DailyReport.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name', 'email', 'role'],
        },
      ],
      limit: parsedLimit,
      offset: parsedOffset,
      order: [['date', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      data: {
        project,
        total: count,
        limit: parsedLimit,
        offset: parsedOffset,
        dprs,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /projects/:id/dpr/:dprId
 * Get a single DPR by ID
 */
const getDPRById = async (req, res, next) => {
  try {
    const { id: project_id, dprId } = req.params;

    const dpr = await DailyReport.findOne({
      where: { id: dprId, project_id: parseInt(project_id) },
      include: [
        { model: User, as: 'reporter', attributes: ['id', 'name', 'email', 'role'] },
        { model: Project, as: 'project', attributes: ['id', 'name', 'status'] },
      ],
    });

    if (!dpr) {
      return res.status(404).json({
        success: false,
        message: `DPR with id ${dprId} not found in project ${project_id}`,
      });
    }

    return res.status(200).json({ success: true, data: dpr });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /projects/:id/dpr/:dprId
 * Update a DPR (only by the creator or admin)
 */
const updateDPR = async (req, res, next) => {
  try {
    const { id: project_id, dprId } = req.params;
    const { date, work_description, weather, worker_count } = req.body;

    const dpr = await DailyReport.findOne({
      where: { id: dprId, project_id: parseInt(project_id) },
    });

    if (!dpr) {
      return res.status(404).json({
        success: false,
        message: `DPR with id ${dprId} not found in project ${project_id}`,
      });
    }

    // Only the creator or admin can update
    if (req.user.role !== 'admin' && dpr.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own DPRs',
      });
    }

    const updates = {};
    if (date !== undefined) updates.date = date;
    if (work_description !== undefined) updates.work_description = work_description.trim();
    if (weather !== undefined) updates.weather = weather;
    if (worker_count !== undefined) updates.worker_count = parseInt(worker_count);

    await dpr.update(updates);
    await dpr.reload();

    return res.status(200).json({
      success: true,
      message: 'DPR updated successfully',
      data: dpr,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /projects/:id/dpr/:dprId
 * Delete a DPR (admin only)
 */
const deleteDPR = async (req, res, next) => {
  try {
    const { id: project_id, dprId } = req.params;

    const dpr = await DailyReport.findOne({
      where: { id: dprId, project_id: parseInt(project_id) },
    });

    if (!dpr) {
      return res.status(404).json({
        success: false,
        message: `DPR with id ${dprId} not found in project ${project_id}`,
      });
    }

    await dpr.destroy();

    return res.status(200).json({
      success: true,
      message: 'DPR deleted successfully',
      data: { deletedDprId: parseInt(dprId) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createDPR, getDPRsByProject, getDPRById, updateDPR, deleteDPR };
