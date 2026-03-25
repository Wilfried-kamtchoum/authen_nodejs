const otpGenerator = require('otp-generator');

const generateOTP = () => {
    return otpGenerator.generate(6, {
        digits: true,
        lowerCaseAlphabets: false,
        upperCaseAlphabets: false,
        specialChars: false
    });
};

const generateOTPExpiry = (minutes = 10) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + minutes);
    return now;
};

module.exports = { generateOTP, generateOTPExpiry };