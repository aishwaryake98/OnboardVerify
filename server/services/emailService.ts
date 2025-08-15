import { MailService } from '@sendgrid/mail';

let mailService: MailService | null = null;

function initializeMailService() {
  if (!mailService && process.env.SENDGRID_API_KEY) {
    mailService = new MailService();
    mailService.setApiKey(process.env.SENDGRID_API_KEY);
  }
  return mailService;
}

interface EmailParams {
  to: string;
  from?: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    const service = initializeMailService();
    if (!service) {
      console.log('SendGrid not configured, simulating email send to:', params.to);
      return true; // Return true for development without SendGrid
    }
    
    await service.send({
      to: params.to,
      from: params.from ? params.from : 'noreply@verification.com',
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}

export async function sendOTPEmail(email: string, otpCode: string): Promise<boolean> {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Verification Code</h2>
      <p>Your verification code is:</p>
      <div style="background: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #333;">${otpCode}</span>
      </div>
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this code, please ignore this email.</p>
    </div>
  `;

  return await sendEmail({
    to: email,
    from: 'noreply@verification.com',
    subject: 'Your Verification Code',
    text: `Your verification code is: ${otpCode}. This code will expire in 10 minutes.`,
    html: htmlContent,
  });
}