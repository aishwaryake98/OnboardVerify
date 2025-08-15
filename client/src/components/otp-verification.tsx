import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Customer } from "@shared/schema";

interface OtpVerificationProps {
  customer: Customer;
  onVerificationComplete: () => void;
  onSkipVerification: () => void;
}

const otpSchema = z.object({
  otpType: z.enum(["EMAIL", "MOBILE"]),
  otpCode: z.string().min(6, "OTP must be 6 digits").max(6, "OTP must be 6 digits"),
});

type OtpFormData = z.infer<typeof otpSchema>;

export function OtpVerification({ customer, onVerificationComplete, onSkipVerification }: OtpVerificationProps) {
  const { toast } = useToast();
  const [otpSent, setOtpSent] = useState(false);
  const [selectedOtpType, setSelectedOtpType] = useState<"EMAIL" | "MOBILE">("EMAIL");
  const [countdown, setCountdown] = useState(0);

  const form = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otpType: "EMAIL",
      otpCode: "",
    },
  });

  const sendOtpMutation = useMutation({
    mutationFn: async (otpType: "EMAIL" | "MOBILE") => {
      const response = await apiRequest("POST", `/api/customers/${customer.id}/send-otp`, { otpType });
      return response.json();
    },
    onSuccess: () => {
      setOtpSent(true);
      setCountdown(60);
      toast({
        title: "OTP Sent",
        description: `Verification code sent to your ${selectedOtpType.toLowerCase()}`,
      });
      
      // Start countdown
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send OTP",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: async (data: OtpFormData) => {
      const response = await apiRequest("POST", `/api/customers/${customer.id}/verify-otp`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Verification Successful",
        description: "Your identity has been verified successfully",
      });
      onVerificationComplete();
    },
    onError: (error: any) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid OTP code",
        variant: "destructive",
      });
    },
  });

  const handleSendOtp = () => {
    sendOtpMutation.mutate(selectedOtpType);
  };

  const handleVerifyOtp = (data: OtpFormData) => {
    verifyOtpMutation.mutate(data);
  };

  return (
    <Card className="bg-white rounded-xl shadow-lg border border-slate-200">
      <CardHeader className="p-6 border-b border-slate-200 bg-gradient-to-r from-primary-50 to-blue-50">
        <CardTitle className="text-xl font-bold text-slate-900 flex items-center">
          <i className="fas fa-mobile-alt text-primary-600 mr-3"></i>
          Additional Verification
        </CardTitle>
        <CardDescription className="text-slate-600">
          Choose how you'd like to receive your verification code for enhanced security
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        {!otpSent ? (
          <div className="space-y-6">
            {/* OTP Type Selection */}
            <div>
              <Label className="text-sm font-medium text-slate-700 mb-4 block">
                Select verification method:
              </Label>
              <RadioGroup
                value={selectedOtpType}
                onValueChange={(value) => {
                  setSelectedOtpType(value as "EMAIL" | "MOBILE");
                  form.setValue("otpType", value as "EMAIL" | "MOBILE");
                }}
                className="space-y-4"
              >
                <div className="flex items-center space-x-3 p-4 rounded-lg border border-slate-200 hover:border-primary-300 transition-colors">
                  <RadioGroupItem value="EMAIL" id="email" />
                  <Label htmlFor="email" className="flex items-center space-x-3 cursor-pointer flex-1">
                    <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-envelope text-primary-600"></i>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Email Verification</p>
                      <p className="text-sm text-slate-500">{customer.email}</p>
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-4 rounded-lg border border-slate-200 hover:border-primary-300 transition-colors">
                  <RadioGroupItem value="MOBILE" id="mobile" />
                  <Label htmlFor="mobile" className="flex items-center space-x-3 cursor-pointer flex-1">
                    <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-sms text-primary-600"></i>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">SMS Verification</p>
                      <p className="text-sm text-slate-500">{customer.countryCode} {customer.mobile}</p>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex justify-between">
              <Button
                type="button"
                variant="outline"
                onClick={onSkipVerification}
                className="px-6 py-2"
                data-testid="button-skip-otp"
              >
                Skip Verification
              </Button>
              <Button
                type="button"
                onClick={handleSendOtp}
                disabled={sendOtpMutation.isPending}
                className="bg-primary-600 text-white px-6 py-2 hover:bg-primary-700 transition-colors"
                data-testid="button-send-otp"
              >
                {sendOtpMutation.isPending ? (
                  "Sending..."
                ) : (
                  <>
                    Send Code
                    <i className="fas fa-paper-plane ml-2"></i>
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleVerifyOtp)} className="space-y-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-key text-primary-600 text-xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Enter Verification Code</h3>
                <p className="text-sm text-slate-600">
                  We've sent a 6-digit code to your {selectedOtpType.toLowerCase()}{" "}
                  <span className="font-medium">
                    {selectedOtpType === "EMAIL" ? customer.email : `${customer.countryCode} ${customer.mobile}`}
                  </span>
                </p>
              </div>

              <FormField
                control={form.control}
                name="otpCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-slate-700">
                      Verification Code
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="text"
                        maxLength={6}
                        className="text-center text-2xl font-mono tracking-widest h-14"
                        placeholder="000000"
                        data-testid="input-otp-code"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-between items-center">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setOtpSent(false);
                    form.reset();
                  }}
                  className="text-slate-600"
                  data-testid="button-change-method"
                >
                  Change Method
                </Button>
                
                <div className="flex items-center space-x-4">
                  {countdown > 0 ? (
                    <span className="text-sm text-slate-500">
                      Resend in {countdown}s
                    </span>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSendOtp}
                      disabled={sendOtpMutation.isPending}
                      className="text-sm"
                      data-testid="button-resend-otp"
                    >
                      Resend Code
                    </Button>
                  )}
                  
                  <Button
                    type="submit"
                    disabled={verifyOtpMutation.isPending}
                    className="bg-primary-600 text-white px-6 py-2 hover:bg-primary-700 transition-colors"
                    data-testid="button-verify-otp"
                  >
                    {verifyOtpMutation.isPending ? "Verifying..." : "Verify"}
                  </Button>
                </div>
              </div>
            </form>
          </Form>
        )}
      </CardContent>
    </Card>
  );
}