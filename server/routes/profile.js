const express = require('express');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @route   GET /api/profile
// @desc    Get current user profile
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Calculate profile completion
    user.calculateProfileCompletion();
    await user.save();

    res.json({
      status: 'success',
      data: {
        user
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   PUT /api/profile
// @desc    Update user profile
// @access  Private
router.put('/', [
  auth,
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  body('phone')
    .optional()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage('Please enter a valid phone number'),
  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Please enter a valid date of birth'),
  body('gender')
    .optional()
    .isIn(['male', 'female', 'other', 'prefer-not-to-say'])
    .withMessage('Please select a valid gender'),
  body('state')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('State cannot be empty'),
  body('city')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('City cannot be empty'),
  body('pincode')
    .optional()
    .matches(/^[1-9][0-9]{5}$/)
    .withMessage('Please enter a valid pincode'),
  body('currentEducationLevel')
    .optional()
    .isIn(['10th', '12th', 'undergraduate', 'postgraduate', 'diploma', 'other'])
    .withMessage('Please select a valid education level'),
  body('stream')
    .optional()
    .isIn(['science', 'commerce', 'arts', 'engineering', 'medical', 'other'])
    .withMessage('Please select a valid stream'),
  body('currentYear')
    .optional()
    .isIn(['1', '2', '3', '4', '1st', '2nd', '3rd', '4th', 'graduate', 'other'])
    .withMessage('Please select a valid year'),
  body('careerInterests')
    .optional()
    .isArray()
    .withMessage('Career interests must be an array'),
  body('preferredLanguage')
    .optional()
    .isIn(['english', 'hindi', 'bengali', 'tamil', 'telugu', 'marathi', 'gujarati', 'kannada', 'malayalam', 'punjabi', 'odia', 'assamese'])
    .withMessage('Please select a valid language')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'firstName', 'lastName', 'phone', 'dateOfBirth', 'gender',
      'state', 'city', 'pincode', 'currentEducationLevel', 'stream',
      'currentYear', 'institution', 'careerInterests', 'preferredLanguage'
    ];

    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    // Update notification preferences if provided
    if (req.body.notifications) {
      user.notifications = { ...user.notifications, ...req.body.notifications };
    }

    // Calculate updated profile completion
    user.calculateProfileCompletion();

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      status: 'success',
      message: 'Profile updated successfully',
      data: {
        user: userResponse
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   POST /api/profile/personality
// @desc    Update personality traits from assessment
// @access  Private
router.post('/personality', [
  auth,
  body('personalityTraits')
    .isObject()
    .withMessage('Personality traits must be an object'),
  body('personalityTraits.openness')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Openness must be between 0 and 100'),
  body('personalityTraits.conscientiousness')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Conscientiousness must be between 0 and 100'),
  body('personalityTraits.extraversion')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Extraversion must be between 0 and 100'),
  body('personalityTraits.agreeableness')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Agreeableness must be between 0 and 100'),
  body('personalityTraits.neuroticism')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Neuroticism must be between 0 and 100')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Update personality traits
    user.personalityTraits = req.body.personalityTraits;
    
    // Calculate updated profile completion
    user.calculateProfileCompletion();

    await user.save();

    // Remove password from response
    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      status: 'success',
      message: 'Personality traits updated successfully',
      data: {
        user: userResponse
      }
    });

  } catch (error) {
    console.error('Update personality error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   DELETE /api/profile
// @desc    Delete user account
// @access  Private
router.delete('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Instead of deleting, mark account as inactive
    user.isActive = false;
    await user.save();

    res.json({
      status: 'success',
      message: 'Account deactivated successfully'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

// @route   GET /api/profile/stats
// @desc    Get user profile statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    const stats = {
      profileCompletion: user.profileCompletion,
      totalLogins: user.totalLogins,
      memberSince: user.createdAt,
      lastActive: user.lastActiveAt,
      hasPersonalityAssessment: !!(
        user.personalityTraits?.openness !== undefined &&
        user.personalityTraits?.conscientiousness !== undefined &&
        user.personalityTraits?.extraversion !== undefined &&
        user.personalityTraits?.agreeableness !== undefined &&
        user.personalityTraits?.neuroticism !== undefined
      ),
      careerInterestsCount: user.careerInterests?.length || 0,
      isEmailVerified: user.isEmailVerified
    };

    res.json({
      status: 'success',
      data: {
        stats
      }
    });

  } catch (error) {
    console.error('Get profile stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

module.exports = router;