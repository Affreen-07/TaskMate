
const express = require('express');
const crypto = require('crypto');

const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

const router = express.Router();

// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();

        if (!email) {
            return res.status(400).json({
                message: 'Please provide your email address.'
            });
        }

        const user = await User.findOne({ email });

        // Don't reveal whether an account exists.
        if (!user) {
            return res.status(200).json({
                message: 'If an account exists, a reset link will be sent.'
            });
        }

        // Generate a secure random token.
        const resetToken = crypto.randomBytes(32).toString('hex');

        // Store only the hashed token in MongoDB.
        user.resetPasswordToken = crypto
            .createHash('sha256')
            .update(resetToken)
            .digest('hex');

        // Token expires after 15 minutes.
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        const resetLink =
            `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        await sendEmail({
            to: user.email,
            subject: 'TaskMate - Password Reset',
            htmlContent: `
                <h2>Password Reset Request</h2>
                <p>You requested to reset your TaskMate password.</p>
                <p>Click the link below to create a new password:</p>
                <a href="${resetLink}">Reset My Password</a>
                <p>This link expires in 15 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
            `
        });

        return res.status(200).json({
            message: 'If an account exists, a reset link will be sent.'
        });

    } catch (error) {
        console.error('Forgot password error:', error);

        return res.status(500).json({
            message: 'Unable to process your request right now.'
        });
    }
});

// RESET PASSWORD
router.post('/reset-password/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters long.'
            });
        }

        // Hash the token received from the reset link.
        const hashedToken = crypto
            .createHash('sha256')
            .update(token)
            .digest('hex');

        // Find user with a valid, unexpired reset token.
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: 'Reset link is invalid or has expired.'
            });
        }

        // Hash and save the new password.
        const bcrypt = require('bcryptjs');

        user.password = await bcrypt.hash(password, 12);

        // Make the reset link unusable after successful reset.
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;

        await user.save();

        return res.status(200).json({
            message: 'Password reset successful! Please log in.'
        });

    } catch (error) {
        console.error('Reset password error:', error);

        return res.status(500).json({
            message: 'Unable to reset password right now.'
        });
    }
});


module.exports = router;
