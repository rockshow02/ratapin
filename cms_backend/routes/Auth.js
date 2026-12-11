// routes/auth.js - COMPLETE VERSION WITH ALL NOTIFICATIONS FIXED
const express = require('express');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { authenticateToken, adminOnly } = require('../middleware/Auth');
const notificationHelpers = require('../utils/notificationHelper');
const { Op } = require('sequelize');

const router = express.Router();

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// ------------------------------
// REGISTER USER (ADMIN ONLY)
// ------------------------------
router.post('/register', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { username, name, email, password, role, avatar, bio } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required'
      });
    }

    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    if (username) {
      const existingUsername = await User.findOne({ where: { username } });
      if (existingUsername) {
        return res.status(400).json({
          success: false,
          message: 'Username already taken'
        });
      }
    }

    const newUser = await User.create({
      username: username || email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, ''),
      name,
      email,
      password,
      role: role || 'editor',
      avatar: avatar || null,
      bio: bio || null
    });

    // NOTIFICATION - USER CREATED
    await notificationHelpers.userCreated(newUser.name, req.user.id);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        id: newUser.id,
        username: newUser.username,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        avatar: newUser.avatar
      }
    });
  } catch (error) {
    console.error('Register error:', error);

    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: error.errors.map(e => e.message).join(', ')
      });
    }

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'Username or email already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message
    });
  }
});

// ------------------------------
// LOGIN
// ------------------------------
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    await user.update({ lastLogin: new Date() });

    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          username: user.username,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar
        },
        token,
        expiresIn: '7d'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message
    });
  }
});

// ------------------------------
// GET CURRENT USER
// ------------------------------
router.get('/me', authenticateToken, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        id: req.user.id,
        username: req.user.username,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        avatar: req.user.avatar,
        bio: req.user.bio,
        isActive: req.user.isActive,
        lastLogin: req.user.lastLogin,
        createdAt: req.user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get user info'
    });
  }
});

// ------------------------------
// CHANGE PASSWORD
// ------------------------------
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    const isPasswordValid = await req.user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    await req.user.update({ password: newPassword });

    // NOTIFICATION - PASSWORD CHANGED
    await notificationHelpers.passwordChanged(req.user.id);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: error.message
    });
  }
});

// ------------------------------
// UPDATE OWN PROFILE (WITH AVATAR FIX)
// ------------------------------
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, username, avatar, bio } = req.body;

    // Check username duplicate
    if (username && username !== req.user.username) {
      const existingUser = await User.findOne({
        where: {
          username,
          id: { [Op.ne]: req.user.id }
        }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Username already taken'
        });
      }
    }

    let finalAvatar = req.user.avatar;

    // ------------------------------------
    // FIX AVATAR: MOVE FROM /temp → /users
    // ------------------------------------
    if (avatar && avatar !== req.user.avatar) {
      const fs = require('fs');
      const path = require('path');

      const tempPath = path.join(__dirname, `../uploads/temp/${avatar}`);
      const destPath = path.join(__dirname, `../uploads/users/${avatar}`);

      // Create folder if not exists
      const usersDir = path.join(__dirname, '../uploads/users');
      if (!fs.existsSync(usersDir)) fs.mkdirSync(usersDir, { recursive: true });

      // Move file from temp → users
      if (fs.existsSync(tempPath)) {
        fs.renameSync(tempPath, destPath);
      }

      // Remove old avatar
      if (req.user.avatar) {
        const oldPath = path.join(__dirname, `../${req.user.avatar.replace(process.env.BASE_URL, '')}`);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }

      finalAvatar = `/uploads/users/${avatar}`;
    }

    // Update user
    await req.user.update({
      name: name || req.user.name,
      username: username || req.user.username,
      avatar: finalAvatar,
      bio: bio ?? req.user.bio
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: req.user
    });

  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message
    });
  }
});


// ------------------------------
// GET ALL USERS (ADMIN ONLY)
// ------------------------------
router.get('/users', authenticateToken, adminOnly, async (req, res) => {
  try {
    const users = await User.findAll({
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get users'
    });
  }
});

// ------------------------------
// GET USER BY ID (ADMIN ONLY)
// ------------------------------
router.get('/users/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get user'
    });
  }
});

// ------------------------------
// UPDATE USER (ADMIN ONLY)
// ------------------------------
router.put('/users/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { username, name, email, role, isActive, avatar, bio } = req.body;

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (username && username !== user.username) {
      const existingUsername = await User.findOne({
        where: {
          username,
          id: { [Op.ne]: user.id }
        }
      });

      if (existingUsername) {
        return res.status(400).json({
          success: false,
          message: 'Username already taken'
        });
      }
    }

    if (email && email !== user.email) {
      const existingEmail = await User.findOne({
        where: {
          email,
          id: { [Op.ne]: user.id }
        }
      });

      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: 'Email already taken'
        });
      }
    }

    await user.update({
      username: username || user.username,
      name: name || user.name,
      email: email || user.email,
      role: role || user.role,
      isActive: isActive !== undefined ? isActive : user.isActive,
      avatar: avatar !== undefined ? avatar : user.avatar,
      bio: bio !== undefined ? bio : user.bio
    });

    // NOTIFICATION
    await notificationHelpers.userUpdated(user.name, req.user.id);

    res.json({
      success: true,
      message: 'User updated successfully',
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
});

// ------------------------------
// DELETE USER (ADMIN ONLY)
// ------------------------------
router.delete('/users/:id', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    if (parseInt(id) === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const userName = user.name;
    await user.destroy();

    // NOTIFICATION
    await notificationHelpers.userDeleted(userName, req.user.id);

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
});

// ------------------------------
// BULK DELETE USERS
// ------------------------------
router.post('/users/bulk-delete', authenticateToken, adminOnly, async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'IDs array is required'
      });
    }

    if (ids.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own account'
      });
    }

    const deletedCount = await User.destroy({
      where: { id: ids }
    });

    // NOTIFICATION
    await notificationHelpers.usersBulkDeleted(deletedCount, req.user.id);

    res.json({
      success: true,
      message: `${deletedCount} user(s) deleted successfully`,
      deletedCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to bulk delete users',
      error: error.message
    });
  }
});

module.exports = router;
