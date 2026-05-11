const express = require('express');
const { authMiddleware, requireAdmin } = require('../middleware/auth');
const prisma = require('../prismaClient');

const router = express.Router();

router.use(authMiddleware);

// GET /api/projects -> list projects where user is admin or member
router.get('/', async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const projects = await prisma.project.findMany({
      where: {
        members: {
          some: {
            userId: userId
          }
        }
      },
      include: {
        admin: {
          select: { id: true, name: true, email: true }
        },
        members: {
          where: { userId: userId },
          select: { role: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(projects);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching projects' });
  }
});

// POST /api/projects -> create project
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;
    const userId = req.user.userId;

    if (!title) {
      return res.status(400).json({ error: 'Project title is required' });
    }

    const project = await prisma.project.create({
      data: {
        title,
        description,
        adminId: userId,
        members: {
          create: {
            userId: userId,
            role: 'ADMIN'
          }
        }
      }
    });

    res.status(201).json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error creating project' });
  }
});

// GET /api/projects/:id -> get single project with members
router.get('/:id', async (req, res) => {
  try {
    const projectId = parseInt(req.params.id, 10);
    const userId = req.user.userId;

    // Verify user is part of the project
    const membership = await prisma.projectMember.findUnique({
      where: { userId_projectId: { userId, projectId } }
    });

    if (!membership) {
      return res.status(403).json({ error: 'Access denied to this project' });
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        admin: { select: { id: true, name: true, email: true } },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true } }
          }
        }
      }
    });

    res.json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error fetching project details' });
  }
});

// POST /api/projects/:id/members -> [admin only] add member by email
router.post('/:id/members', requireAdmin, async (req, res) => {
  try {
    const projectId = parseInt(req.params.id, 10);
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const userToAdd = await prisma.user.findUnique({ where: { email } });
    if (!userToAdd) {
      return res.status(404).json({ error: 'User with this email not found' });
    }

    const existingMember = await prisma.projectMember.findUnique({
      where: { userId_projectId: { userId: userToAdd.id, projectId } }
    });

    if (existingMember) {
      return res.status(400).json({ error: 'User is already a member of this project' });
    }

    const newMember = await prisma.projectMember.create({
      data: {
        userId: userToAdd.id,
        projectId,
        role: 'MEMBER'
      },
      include: {
        user: { select: { id: true, name: true, email: true } }
      }
    });

    res.status(201).json(newMember);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error adding member' });
  }
});

// DELETE /api/projects/:id/members/:userId -> [admin only] remove member
router.delete('/:id/members/:userId', requireAdmin, async (req, res) => {
  try {
    const projectId = parseInt(req.params.id, 10);
    const userIdToRemove = parseInt(req.params.userId, 10);

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    
    if (project.adminId === userIdToRemove) {
      return res.status(400).json({ error: 'Cannot remove the project admin' });
    }

    await prisma.projectMember.delete({
      where: { userId_projectId: { userId: userIdToRemove, projectId } }
    });

    res.json({ message: 'Member removed successfully' });
  } catch (err) {
    console.error(err);
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Member not found in this project' });
    }
    res.status(500).json({ error: 'Server error removing member' });
  }
});

// DELETE /api/projects/:id -> [admin only] delete project
router.delete('/:id', async (req, res) => {
  try {
    const projectId = parseInt(req.params.id, 10);
    const userId = req.user.userId;

    const project = await prisma.project.findUnique({ where: { id: projectId } });
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    if (project.adminId !== userId) {
      return res.status(403).json({ error: 'Only the project admin can delete the project' });
    }

    await prisma.project.delete({ where: { id: projectId } });
    
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error deleting project' });
  }
});

module.exports = router;
