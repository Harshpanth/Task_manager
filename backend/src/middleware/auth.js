const jwt = require('jsonwebtoken');
const prisma = require('../prismaClient');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication token missing or invalid' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach user payload to request
    req.user = decoded; 
    // Decoded payload structure: { userId: number, email: string }
    
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Middleware to check if user is an ADMIN of the project
const requireAdmin = async (req, res, next) => {
  try {
    const projectId = parseInt(req.params.id || req.body.projectId || req.query.projectId, 10);
    
    if (isNaN(projectId)) {
      return res.status(400).json({ error: 'Valid projectId is required' });
    }

    // Check project membership
    const member = await prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId: req.user.userId,
          projectId: projectId
        }
      }
    });

    if (!member || member.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied. Project Admin rights required.' });
    }

    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error checking admin rights' });
  }
};

module.exports = { authMiddleware, requireAdmin };
