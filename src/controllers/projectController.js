const { Op } = require('sequelize');
const { Project, User, DailyReport } = require('../models');

/**
 * POST /projects
 * Create a new project (admin/manager only)
 */
const createProject = async (req, res, next) => {
  try {
    const { name, description, start_date, end_date, status, budget, location } = req.body;

    const project = await Project.create({
      name: name.trim(),
      description: description || null,
      start_date,
      end_date,
      status: status || 'planned',
      budget: budget || null,
      location: location || null,
      created_by: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: {
        projectId: project.id,
        ...project.toJSON(),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /projects
 * List all projects with optional filters, pagination
 */
const getAllProjects = async (req, res, next) => {
  try {
    const { status, limit = 10, offset = 0, search } = req.query;

    const where = {};
    if (status) {
      const validStatuses = ['planned', 'active', 'completed'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
        });
      }
      where.status = status;
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
        { location: { [Op.like]: `%${search}%` } },
      ];
    }

    const parsedLimit = Math.min(parseInt(limit) || 10, 100);
    const parsedOffset = parseInt(offset) || 0;

    const { count, rows: projects } = await Project.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email', 'role'],
        },
      ],
      limit: parsedLimit,
      offset: parsedOffset,
      order: [['created_at', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      data: {
        total: count,
        limit: parsedLimit,
        offset: parsedOffset,
        projects,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /projects/:id
 * Get single project details including DPRs
 */
const getProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email', 'role'],
        },
        {
          model: DailyReport,
          as: 'dailyReports',
          include: [
            {
              model: User,
              as: 'reporter',
              attributes: ['id', 'name', 'email'],
            },
          ],
          order: [['date', 'DESC']],
        },
      ],
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project with id ${id} not found`,
      });
    }

    return res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /projects/:id
 * Update project details
 */
const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, start_date, end_date, status, budget, location } = req.body;

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project with id ${id} not found`,
      });
    }

    // Only admin can update any project; manager can only update their own
    if (req.user.role === 'manager' && project.created_by !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Managers can only update their own projects',
      });
    }

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (description !== undefined) updates.description = description;
    if (start_date !== undefined) updates.start_date = start_date;
    if (end_date !== undefined) updates.end_date = end_date;
    if (status !== undefined) updates.status = status;
    if (budget !== undefined) updates.budget = budget;
    if (location !== undefined) updates.location = location;

    await project.update(updates);
    await project.reload();

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /projects/:id
 * Delete project (admin only)
 */
const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project with id ${id} not found`,
      });
    }

    await project.destroy();

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
      data: { deletedProjectId: parseInt(id) },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
