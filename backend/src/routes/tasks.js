const express = require('express');
const { authMiddleware, requireAdmin } = require('../middleware/auth');
const prisma = require('../prismaClient');

const router = express.Router();

router.use(authMiddleware);

// GET /api/tasks?projectId=X -> get all tasks for a project
router.get('/', async (req, res) => {
  try {
    const projectId = parseInt(req.query.projectId, 10);
    const userId = req.user.userId;

    if (!projectId) {
      return res.status(400).json({ error: 'projectId query parameter is required' });
    }

    // Check membership
    const membership = await prisma.projectMember.findUnique({
      where: { userId_projectId: { userId, projectId } }
    });

    if (!membership) {
      return res.status(403).json({ error: 'Access denied to this project' });
    }

    const tasks = await prisma.task.findMany({
      where: { projectId },
      include: {
        assignee: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching tasks' });
  }
});

// POST /api/tasks -> [admin only] create task
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { title, description, dueDate, priority, projectId, assignedTo } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ error: 'Title and projectId are required' });
    }

    let parsedDueDate = null;
    if (dueDate) {
      parsedDueDate = new Date(dueDate);
      if (isNaN(parsedDueDate.getTime())) {
        return res.status(400).json({ error: 'Invalid due date format' });
      }
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        dueDate: parsedDueDate,
        priority: priority || 'MEDIUM',
        status: 'TODO',
        projectId: parseInt(projectId, 10),
        assignedTo: assignedTo ? parseInt(assignedTo, 10) : null
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } }
      }
    });

    res.status(201).json(task);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating task' });
  }
});

// PATCH /api/tasks/:id -> update status (members: only their own tasks; admin: any task)
router.patch('/:id', async (req, res) => {
  try {
    const taskId = parseInt(req.params.id, 10);
    const { status, title, description, dueDate, priority, assignedTo } = req.body;
    const userId = req.user.userId;

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await prisma.projectMember.findUnique({
      where: { userId_projectId: { userId, projectId: task.projectId } }
    });

    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const isAdmin = membership.role === 'ADMIN';
    const isAssignee = task.assignedTo === userId;

    if (!isAdmin && !isAssignee) {
      return res.status(403).json({ error: 'Not authorized to update this task' });
    }

    // Members can only update status. Admins can update anything.
    const dataToUpdate = {};
    if (status) dataToUpdate.status = status;
    
    if (isAdmin) {
      if (title) dataToUpdate.title = title;
      if (description !== undefined) dataToUpdate.description = description;
      if (dueDate) dataToUpdate.dueDate = new Date(dueDate);
      if (priority) dataToUpdate.priority = priority;
      if (assignedTo !== undefined) dataToUpdate.assignedTo = assignedTo ? parseInt(assignedTo, 10) : null;
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: dataToUpdate,
      include: {
        assignee: { select: { id: true, name: true, email: true } }
      }
    });

    res.json(updatedTask);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating task' });
  }
});

// DELETE /api/tasks/:id -> [admin only] delete task
router.delete('/:id', async (req, res) => {
  try {
    const taskId = parseInt(req.params.id, 10);
    const userId = req.user.userId;

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const membership = await prisma.projectMember.findUnique({
      where: { userId_projectId: { userId, projectId: task.projectId } }
    });

    if (!membership || membership.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Admin access required to delete tasks' });
    }

    await prisma.task.delete({ where: { id: taskId } });

    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting task' });
  }
});

module.exports = router;
