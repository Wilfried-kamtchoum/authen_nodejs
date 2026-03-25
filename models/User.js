const pool = require('../config/database');

class User {
    // Create new user (no password)
    static async create(userData) {
        const [result] = await pool.execute(
            'INSERT INTO users (name, email, phone, user_type) VALUES (?, ?, ?, ?)', [userData.name, userData.email, userData.phone, userData.user_type || 'regular']
        );
        return result.insertId;
    }

    // Find user by email
    static async findByEmail(email) {
        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE email = ?', [email]
        );
        return rows[0];
    }

    // Find user by ID
    static async findById(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE id = ?', [id]
        );
        return rows[0];
    }

    // Update OTP for user
    static async updateOTP(email, otp, expiry) {
        await pool.execute(
            'UPDATE users SET otp = ?, otp_expiry = ? WHERE email = ?', [otp, expiry, email]
        );
    }

    // Clear OTP after successful verification
    static async clearOTP(email) {
        await pool.execute(
            'UPDATE users SET otp = NULL, otp_expiry = NULL WHERE email = ?', [email]
        );
    }

    // Log OTP attempt
    static async logOTP(userId, otp, purpose) {
        await pool.execute(
            'INSERT INTO otp_logs (user_id, otp, purpose) VALUES (?, ?, ?)', [userId, otp, purpose]
        );
    }

    // Verify OTP
    static async verifyOTP(email, otp) {
        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE email = ? AND otp = ? AND otp_expiry > NOW()', [email, otp]
        );
        return rows[0];
    }
}

module.exports = User;