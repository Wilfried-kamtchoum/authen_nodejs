 const express = require('express');
 const cors = require('cors');
 const dotenv = require('dotenv');
 const path = require('path');

 // Load environment variables
 dotenv.config();

 // Import routes
 const authRoutes = require('./routes/authRoutes');

 // Initialize express app
 const app = express();

 // Middleware
 app.use(cors());
 app.use(express.json());
 app.use(express.urlencoded({ extended: true }));

 // Serve static files
 app.use(express.static(path.join(__dirname, 'public')));

 // API Routes
 app.use('/v1/api/auth', authRoutes);

 // Root endpoint
 app.get('/', (req, res) => {
     res.json({
         message: 'Virtual Card Provider API',
         version: '1.0',
         endpoints: {
             auth: {
                 register: 'POST /v1/api/auth/register',
                 login: 'POST /v1/api/auth/login',
                 verifyOTP: 'POST /v1/api/auth/verify-otp',
                 profile: 'GET /v1/api/auth/profile (requires token)'
             }
         }
     });
 });

 // 404 handler
 app.use('*', (req, res) => {
     res.status(404).json({
         success: false,
         message: 'Endpoint not found'
     });
 });

 // Error handling middleware
 app.use((err, req, res, next) => {
     console.error(err.stack);
     res.status(500).json({
         success: false,
         message: 'Internal server error'
     });
 });

 // Start server
 const PORT = process.env.PORT || 3000;
 app.listen(PORT, () => {
     console.log(`Server running on port ${PORT}`);
     console.log(`API Base URL: http://localhost:${PORT}`);
     console.log(`Auth endpoints: http://localhost:${PORT}/v1/api/auth`);
 });