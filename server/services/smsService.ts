import { sendEmail } from './emailService';

// Note: SendGrid doesn't provide SMS services directly.
// For SMS, you would typically use services like Twilio, AWS SNS, or similar.
// For now, we'll simulate SMS by sending an email notification.
// In production, replace this with a proper SMS service.

export async function sendSMS(phoneNumber: string, message: string): Promise<boolean> {
  try {
    // Simulate SMS sending - in production, use Twilio or similar service
    console.log(`[SMS Simulation] Sending SMS to ${phoneNumber}: ${message}`);
    
    // For demo purposes, we'll send an email notification about the SMS
    // In production, replace this with actual SMS service
    const emailResult = await sendEmail({
      to: 'admin@verification.com', // In production, this would be actual SMS
      from: 'noreply@verification.com',
      subject: `SMS Sent to ${phoneNumber}`,
      text: `SMS would be sent to ${phoneNumber} with message: ${message}`,
    });
    
    return true; // Always return true for simulation
  } catch (error) {
    console.error('SMS simulation error:', error);
    return false;
  }
}

export async function sendOTPSMS(phoneNumber: string, otpCode: string): Promise<boolean> {
  const message = `Your verification code is: ${otpCode}. This code will expire in 10 minutes.`;
  return await sendSMS(phoneNumber, message);
}