import { storage } from '../storage';
import { sendOTPEmail } from './emailService';
import { sendOTPSMS } from './smsService';

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendOTP(customerId: string, type: 'EMAIL' | 'MOBILE'): Promise<{ success: boolean; message: string }> {
  try {
    const customer = await storage.getCustomer(customerId);
    if (!customer) {
      return { success: false, message: 'Customer not found' };
    }

    const otpCode = generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 10); // 10 minutes expiry

    // Save OTP to database
    const otpRecord = await storage.createOtpVerification({
      customerId,
      otpType: type,
      otpCode,
      isVerified: false,
      expiresAt,
    });

    let sendSuccess = false;
    let destination = '';

    if (type === 'EMAIL') {
      destination = customer.email;
      sendSuccess = await sendOTPEmail(customer.email, otpCode);
    } else if (type === 'MOBILE') {
      destination = `${customer.countryCode}${customer.mobile}`;
      sendSuccess = await sendOTPSMS(destination, otpCode);
    }

    if (sendSuccess) {
      return { 
        success: true, 
        message: `OTP sent successfully to ${destination}` 
      };
    } else {
      return { 
        success: false, 
        message: `Failed to send OTP to ${destination}` 
      };
    }
  } catch (error) {
    console.error('OTP sending error:', error);
    return { 
      success: false, 
      message: 'Failed to send OTP due to server error' 
    };
  }
}

export async function verifyOTP(customerId: string, otpCode: string, type: 'EMAIL' | 'MOBILE'): Promise<{ success: boolean; message: string }> {
  try {
    const otpRecord = await storage.getLatestOtpVerification(customerId, type);
    
    if (!otpRecord) {
      return { success: false, message: 'No OTP found. Please request a new one.' };
    }

    if (otpRecord.isVerified) {
      return { success: false, message: 'OTP has already been used.' };
    }

    if (new Date() > otpRecord.expiresAt) {
      return { success: false, message: 'OTP has expired. Please request a new one.' };
    }

    if (otpRecord.otpCode !== otpCode) {
      return { success: false, message: 'Invalid OTP code.' };
    }

    // Mark OTP as verified
    await storage.markOtpAsVerified(otpRecord.id);

    return { 
      success: true, 
      message: `${type.toLowerCase()} verification successful` 
    };
  } catch (error) {
    console.error('OTP verification error:', error);
    return { 
      success: false, 
      message: 'Failed to verify OTP due to server error' 
    };
  }
}