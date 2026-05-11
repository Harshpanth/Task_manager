const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const prisma = require('../prismaClient');

const router = express.Router();

router.use(authMiddleware);

// GET /api/dashboard/:projectId
router.get('/:projectId', async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId, 10);
    const userId = req.user.userId;

    if (isNaN(projectId)) {
      return res.status(400).json({ error: 'Valid projectId is required' });
    }

    // Verify membership
    const membership = await prisma.projectMember.findUnique({
      where: { userId_projectId: { userId, projectId } }
    });

    if (!membership) {
      return res.status(403).json({ error: 'Access denied to this project' });
    }

    const tasks = await prisma.task.findMany({
      where: { projectId },
      include: {
        assignee: { select: { name: true } }
      }
    });

    const totalTasks = tasks.length;
    
    const byStatus = {
      TODO: tasks.filter(t => t.status === 'TODO').length,
      IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS').length,
      DONE: tasks.filter(t => t.status === 'DONE').length
    };

    const userCountMap = {};
    tasks.forEach(t => {
      const name = t.assignee ? t.assignee.name : 'Unassigned';
      userCountMap[name] = (userCountMap[name] || 0) + 1;
    });

    const byUser = Object.keys(userCountMap).map(userName => ({
      userName,
      count: userCountMap[userName]
    }));

    const now = new Date();
    const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < now && t.status !== 'DONE');

    res.json({
      totalTasks,
      byStatus,
      byUser,
      overdueTasks
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching dashboard stats' });
  }
});

module.exports = router;
