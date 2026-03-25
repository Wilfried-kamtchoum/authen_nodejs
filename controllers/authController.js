const User = require('../models/User');
const { generateOTP, generateOTPExpiry } = require('../utils/otpGenerator');
const { sendOTPEmail } = require('../utils/emailService');
const { generateToken } = require('../utils/jwt');

class AuthController {
    // 1. Register User (no password)
    static async register(req, res) {
        try {
            const { name, email, phone, user_type } = req.body;

            // Check if user already exists
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already registered'
                });
            }

            // Create user
            const userId = await User.create({
                name,
                email,
                phone,
                user_type
            });

            res.status(201).json({
                success: true,
                message: 'Registration successful! Please login with your email.',
                data: {
                    id: userId,
                    name,
                    email,
                    user_type
                }
            });
        } catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error during registration'
            });
        }
    }

    // 2. Login - Send OTP
    static async login(req, res) {
        try {
            const { email } = req.body;

            // Check if user exists
            const user = await User.findByEmail(email);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Email not registered. Please register first.'
                });
            }

            // Generate OTP
            const otp = generateOTP();
            const otpExpiry = generateOTPExpiry();

            // Save OTP to database
            await User.updateOTP(email, otp, otpExpiry);

            // Log OTP attempt
            await User.logOTP(user.id, otp, 'login');

            // Send OTP via email
            const emailSent = await sendOTPEmail(email, otp);

            if (!emailSent) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to send OTP email'
                });
            }

            res.json({
                success: true,
                message: 'OTP sent to your email',
                data: {
                    email: email,
                    // For development/testing, include OTP in response
                    otp: process.env.NODE_ENV === 'development' ? otp : undefined
                }
            });
        } catch (error) {
            console.error('Login error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error during login'
            });
        }
    }

    // 3. Verify OTP
    static async verifyOTP(req, res) {
        try {
            const { email, otp } = req.body;

            // Verify OTP
            const user = await User.verifyOTP(email, otp);
            if (!user) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid or expired OTP'
                });
            }

            // Clear OTP after successful verification
            await User.clearOTP(email);

            // Generate JWT token
            const token = generateToken(user.id, user.email, user.user_type);

            res.json({
                success: true,
                message: 'Login successful',
                data: {
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        phone: user.phone,
                        user_type: user.user_type
                    }
                }
            });
        } catch (error) {
            console.error('OTP verification error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error during OTP verification'
            });
        }
    }

    // 4. Get Current User Profile
    static async getProfile(req, res) {
        try {
            const user = await User.findById(req.user.id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found'
                });
            }

            res.json({
                success: true,
                data: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    user_type: user.user_type,
                    created_at: user.created_at
                }
            });
        } catch (error) {
            console.error('Profile error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error fetching profile'
            });
        }
    }
}

module.exports = AuthController;