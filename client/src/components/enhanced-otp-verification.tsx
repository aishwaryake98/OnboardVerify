import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useErrorToast } from "@/hooks/use-error-toast";
import { Mail, Smartphone, CheckCircle, Clock } from "lucide-react";

interface EnhancedOtpVerificationProps {
  customerId: string;
  customerEmail: string;
  customerMobile: string;
  onVerificationComplete: (type: string) => void;
}

export function EnhancedOtpVerification({ 
  customerId, 
  customerEmail, 
  customerMobile, 
  onVerificationComplete 
}: EnhancedOtpVerificationProps) {
  const { toast } = useToast();
  const { showError, showValidationError } = useErrorToast();
  const [otpCode, setOtpCode] = useState("");
  const [verificationMethod, setVerificationMethod] = useState<"EMAIL" | "MOBILE" | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [verified, setVerified] = useState<{ email: boolean; mobile: boolean }>({
    email: false,
    mobile: false
  });

  const sendOtpMutation = useMutation({
    mutationFn: async (type: "EMAIL" | "MOBILE") => {
      const response = await apiRequest("POST", `/api/customers/${customerId}/send-otp`, { type });
      return response.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: "OTP sent successfully",
        description: `Verification code sent to your ${variables.toLowerCase()}`,
      });
      setOtpSent(true);
      setVerificationMethod(variables);
    },
    onError: (error: any) => {
      showError(error, {
        title: "Failed to Send Verification Code",
        description: "Please check your connection and try again."
      });
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async () => {
      if (!verificationMethod) throw new Error("No verification method selected");
      
      const response = await apiRequest("POST", `/api/customers/${customerId}/verify-otp`, {
        otpCode,
        type: verificationMethod,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.verified) {
        setVerified(prev => ({
          ...prev,
          [verificationMethod!.toLowerCase()]: true
        }));
        
        toast({
          title: "Verification successful",
          description: `${verificationMethod} verified successfully`,
        });
        
        onVerificationComplete(verificationMethod!);
        resetForm();
      }
    },
    onError: (error: any) => {
      showError(error, {
        title: "Verification Failed",
        description: "Please check your code and try again."
      });
    },
  });

  const resetForm = () => {
    setOtpCode("");
    setOtpSent(false);
    setVerificationMethod(null);
  };

  const handleSendOtp = (type: "EMAIL" | "MOBILE") => {
    sendOtpMutation.mutate(type);
  };

  const handleVerifyOtp = () => {
    if (!otpCode || otpCode.length !== 6) {
      showValidationError("OTP Code", "Please enter a 6-digit verification code");
      return;
    }
    verifyOtpMutation.mutate();
  };

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-slate-200">
      <CardHeader className="p-6 border-b border-slate-200">
        <CardTitle className="text-lg font-semibold text-slate-900 flex items-center">
          <CheckCircle className="text-primary-600 mr-3" size={24} />
          Verify Contact Information
        </CardTitle>
        <CardDescription className="text-sm text-slate-600">
          Verify your email and mobile number with OTP codes
        </CardDescription>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Email Verification */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Mail className="text-slate-500 mr-2" size={20} />
                <span className="text-sm font-medium text-slate-700">Email</span>
                {verified.email && <CheckCircle className="text-green-600 ml-2" size={16} />}
              </div>
              <span className="text-sm text-slate-600" data-testid="text-customer-email">
                {customerEmail}
              </span>
            </div>
            
            {!verified.email && (
              <Button
                onClick={() => handleSendOtp("EMAIL")}
                disabled={sendOtpMutation.isPending || (otpSent && verificationMethod === "EMAIL")}
                variant="outline"
                size="sm"
                className="w-full"
                data-testid="button-send-email-otp"
              >
                {sendOtpMutation.isPending && verificationMethod === "EMAIL" 
                  ? "Sending..." 
                  : otpSent && verificationMethod === "EMAIL"
                  ? "OTP Sent to Email" 
                  : "Send Email OTP"
                }
              </Button>
            )}
          </div>

          {/* Mobile Verification */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Smartphone className="text-slate-500 mr-2" size={20} />
                <span className="text-sm font-medium text-slate-700">Mobile</span>
                {verified.mobile && <CheckCircle className="text-green-600 ml-2" size={16} />}
              </div>
              <span className="text-sm text-slate-600" data-testid="text-customer-mobile">
                {customerMobile}
              </span>
            </div>
            
            {!verified.mobile && (
              <Button
                onClick={() => handleSendOtp("MOBILE")}
                disabled={sendOtpMutation.isPending || (otpSent && verificationMethod === "MOBILE")}
                variant="outline"
                size="sm"
                className="w-full"
                data-testid="button-send-mobile-otp"
              >
                {sendOtpMutation.isPending && verificationMethod === "MOBILE" 
                  ? "Sending..." 
                  : otpSent && verificationMethod === "MOBILE"
                  ? "OTP Sent to Mobile" 
                  : "Send Mobile OTP"
                }
              </Button>
            )}
          </div>

          {/* OTP Input and Verification */}
          {otpSent && verificationMethod && (
            <div className="space-y-4 p-4 bg-slate-50 rounded-lg border">
              <div className="flex items-center text-sm text-slate-600">
                <Clock className="mr-2" size={16} />
                OTP sent to your {verificationMethod.toLowerCase()}. Enter the 6-digit code:
              </div>
              
              <div className="space-y-3">
                <Input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="text-center text-lg tracking-widest"
                  data-testid="input-otp-code"
                />
                
                <div className="flex space-x-2">
                  <Button
                    onClick={handleVerifyOtp}
                    disabled={verifyOtpMutation.isPending || otpCode.length !== 6}
                    className="flex-1"
                    data-testid="button-verify-otp"
                  >
                    {verifyOtpMutation.isPending ? "Verifying..." : "Verify OTP"}
                  </Button>
                  
                  <Button
                    onClick={resetForm}
                    variant="outline"
                    className="flex-1"
                    data-testid="button-cancel-otp"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Verification Status */}
          {(verified.email || verified.mobile) && (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <CheckCircle className="text-green-600 mr-2" size={20} />
                <span className="text-sm text-green-700" data-testid="text-verification-status">
                  {verified.email && verified.mobile 
                    ? "Both email and mobile verified successfully"
                    : verified.email 
                    ? "Email verified successfully"
                    : "Mobile verified successfully"
                  }
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}