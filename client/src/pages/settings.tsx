import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function SettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    verification: {
      fuzzyMatchThreshold: 75,
      aiReviewThreshold: 65,
      autoApproveThreshold: 85,
      enableAIVerification: true,
      enableOTPVerification: true,
      otpExpirationMinutes: 10,
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      slackWebhook: "",
      notificationFrequency: "immediate",
    },
    security: {
      sessionTimeout: 30,
      requireTwoFactor: false,
      allowedFileTypes: ["image/jpeg", "image/png", "application/pdf"],
      maxFileSize: 5,
    },
    api: {
      rateLimitPerMinute: 100,
      enableLogging: true,
      logLevel: "info",
    }
  });

  const handleSaveSettings = () => {
    // In a real app, this would save to the backend
    toast({
      title: "Settings Saved",
      description: "Your system settings have been updated successfully.",
    });
  };

  const updateVerificationSetting = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      verification: {
        ...prev.verification,
        [key]: value
      }
    }));
  };

  const updateNotificationSetting = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value
      }
    }));
  };

  const updateSecuritySetting = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      security: {
        ...prev.security,
        [key]: value
      }
    }));
  };

  const updateApiSetting = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      api: {
        ...prev.api,
        [key]: value
      }
    }));
  };

  return (
    <div className="min-h-screen animated-bg">
      {/* Header */}
      <header className="bg-gradient-glass border-b border-slate-200/50 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center shadow-lg cursor-pointer">
                  <i className="fas fa-shield-alt text-white text-lg"></i>
                </div>
              </Link>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                  SecureOnboard
                </h1>
                <p className="text-sm text-slate-600">AI-Powered Identity Verification</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/dashboard" className="text-slate-600 hover:text-primary-600 transition-all duration-300 font-medium">Dashboard</Link>
              <Link href="/verifications" className="text-slate-600 hover:text-primary-600 transition-all duration-300 font-medium">Verifications</Link>
              <Link href="/settings" className="text-primary-600 font-medium border-b-2 border-primary-600 pb-1">Settings</Link>
              <Link href="/new-customer">
                <Button className="btn-primary-enhanced text-white px-6 py-3 rounded-xl font-medium">
                  <i className="fas fa-user-plus mr-2"></i>New Customer
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Settings</h2>
          <p className="text-slate-600">Configure your verification system parameters and preferences</p>
        </div>

        <div className="space-y-6">
          {/* Verification Settings */}
          <Card className="card-enhanced">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-900 flex items-center">
                <i className="fas fa-check-double text-primary-600 mr-3"></i>
                Verification Settings
              </CardTitle>
              <CardDescription>
                Configure how documents are processed and verified
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="fuzzy-threshold" className="text-sm font-medium text-slate-700">
                    Fuzzy Match Threshold (%)
                  </Label>
                  <Input
                    id="fuzzy-threshold"
                    type="number"
                    min="0"
                    max="100"
                    value={settings.verification.fuzzyMatchThreshold}
                    onChange={(e) => updateVerificationSetting('fuzzyMatchThreshold', parseInt(e.target.value))}
                    className="mt-2"
                    data-testid="input-fuzzy-threshold"
                  />
                  <p className="text-xs text-slate-500 mt-1">Minimum score required for automatic approval</p>
                </div>

                <div>
                  <Label htmlFor="ai-threshold" className="text-sm font-medium text-slate-700">
                    AI Review Threshold (%)
                  </Label>
                  <Input
                    id="ai-threshold"
                    type="number"
                    min="0"
                    max="100"
                    value={settings.verification.aiReviewThreshold}
                    onChange={(e) => updateVerificationSetting('aiReviewThreshold', parseInt(e.target.value))}
                    className="mt-2"
                    data-testid="input-ai-threshold"
                  />
                  <p className="text-xs text-slate-500 mt-1">Score below which AI review is triggered</p>
                </div>

                <div>
                  <Label htmlFor="auto-approve" className="text-sm font-medium text-slate-700">
                    Auto-Approve Threshold (%)
                  </Label>
                  <Input
                    id="auto-approve"
                    type="number"
                    min="0"
                    max="100"
                    value={settings.verification.autoApproveThreshold}
                    onChange={(e) => updateVerificationSetting('autoApproveThreshold', parseInt(e.target.value))}
                    className="mt-2"
                    data-testid="input-auto-approve"
                  />
                  <p className="text-xs text-slate-500 mt-1">Score above which verification is auto-approved</p>
                </div>

                <div>
                  <Label htmlFor="otp-expiration" className="text-sm font-medium text-slate-700">
                    OTP Expiration (minutes)
                  </Label>
                  <Input
                    id="otp-expiration"
                    type="number"
                    min="1"
                    max="60"
                    value={settings.verification.otpExpirationMinutes}
                    onChange={(e) => updateVerificationSetting('otpExpirationMinutes', parseInt(e.target.value))}
                    className="mt-2"
                    data-testid="input-otp-expiration"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Enable AI Verification</Label>
                    <p className="text-xs text-slate-500">Use AI for unclear document matches</p>
                  </div>
                  <Switch
                    checked={settings.verification.enableAIVerification}
                    onCheckedChange={(checked) => updateVerificationSetting('enableAIVerification', checked)}
                    data-testid="switch-ai-verification"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Enable OTP Verification</Label>
                    <p className="text-xs text-slate-500">Require additional verification via OTP</p>
                  </div>
                  <Switch
                    checked={settings.verification.enableOTPVerification}
                    onCheckedChange={(checked) => updateVerificationSetting('enableOTPVerification', checked)}
                    data-testid="switch-otp-verification"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className="card-enhanced">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-900 flex items-center">
                <i className="fas fa-bell text-primary-600 mr-3"></i>
                Notification Settings
              </CardTitle>
              <CardDescription>
                Configure how you receive alerts and updates
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium text-slate-700">Email Notifications</Label>
                    <p className="text-xs text-slate-500">Receive updates via email</p>
                  </div>
                  <Switch
                    checked={settings.notifications.emailNotifications}
                    onCheckedChange={(checked) => updateNotificationSetting('emailNotifications', checked)}
                    data-testid="switch-email-notifications"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium text-slate-700">SMS Notifications</Label>
                    <p className="text-xs text-slate-500">Receive critical alerts via SMS</p>
                  </div>
                  <Switch
                    checked={settings.notifications.smsNotifications}
                    onCheckedChange={(checked) => updateNotificationSetting('smsNotifications', checked)}
                    data-testid="switch-sms-notifications"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="slack-webhook" className="text-sm font-medium text-slate-700">
                  Slack Webhook URL
                </Label>
                <Input
                  id="slack-webhook"
                  type="url"
                  value={settings.notifications.slackWebhook}
                  onChange={(e) => updateNotificationSetting('slackWebhook', e.target.value)}
                  placeholder="https://hooks.slack.com/services/..."
                  className="mt-2"
                  data-testid="input-slack-webhook"
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-slate-700">Notification Frequency</Label>
                <Select
                  value={settings.notifications.notificationFrequency}
                  onValueChange={(value) => updateNotificationSetting('notificationFrequency', value)}
                >
                  <SelectTrigger className="mt-2" data-testid="select-notification-frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="immediate">Immediate</SelectItem>
                    <SelectItem value="hourly">Hourly Digest</SelectItem>
                    <SelectItem value="daily">Daily Digest</SelectItem>
                    <SelectItem value="weekly">Weekly Summary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card className="card-enhanced">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-900 flex items-center">
                <i className="fas fa-shield-alt text-primary-600 mr-3"></i>
                Security Settings
              </CardTitle>
              <CardDescription>
                Configure security and access controls
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="session-timeout" className="text-sm font-medium text-slate-700">
                    Session Timeout (minutes)
                  </Label>
                  <Input
                    id="session-timeout"
                    type="number"
                    min="5"
                    max="480"
                    value={settings.security.sessionTimeout}
                    onChange={(e) => updateSecuritySetting('sessionTimeout', parseInt(e.target.value))}
                    className="mt-2"
                    data-testid="input-session-timeout"
                  />
                </div>

                <div>
                  <Label htmlFor="max-file-size" className="text-sm font-medium text-slate-700">
                    Max File Size (MB)
                  </Label>
                  <Input
                    id="max-file-size"
                    type="number"
                    min="1"
                    max="50"
                    value={settings.security.maxFileSize}
                    onChange={(e) => updateSecuritySetting('maxFileSize', parseInt(e.target.value))}
                    className="mt-2"
                    data-testid="input-max-file-size"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium text-slate-700">Require Two-Factor Authentication</Label>
                  <p className="text-xs text-slate-500">Enable 2FA for admin access</p>
                </div>
                <Switch
                  checked={settings.security.requireTwoFactor}
                  onCheckedChange={(checked) => updateSecuritySetting('requireTwoFactor', checked)}
                  data-testid="switch-two-factor"
                />
              </div>
            </CardContent>
          </Card>

          {/* API Settings */}
          <Card className="card-enhanced">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-900 flex items-center">
                <i className="fas fa-code text-primary-600 mr-3"></i>
                API Settings
              </CardTitle>
              <CardDescription>
                Configure API access and logging
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="rate-limit" className="text-sm font-medium text-slate-700">
                    Rate Limit (requests/minute)
                  </Label>
                  <Input
                    id="rate-limit"
                    type="number"
                    min="10"
                    max="1000"
                    value={settings.api.rateLimitPerMinute}
                    onChange={(e) => updateApiSetting('rateLimitPerMinute', parseInt(e.target.value))}
                    className="mt-2"
                    data-testid="input-rate-limit"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium text-slate-700">Log Level</Label>
                  <Select
                    value={settings.api.logLevel}
                    onValueChange={(value) => updateApiSetting('logLevel', value)}
                  >
                    <SelectTrigger className="mt-2" data-testid="select-log-level">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="error">Error</SelectItem>
                      <SelectItem value="warn">Warning</SelectItem>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="debug">Debug</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium text-slate-700">Enable API Logging</Label>
                  <p className="text-xs text-slate-500">Log all API requests and responses</p>
                </div>
                <Switch
                  checked={settings.api.enableLogging}
                  onCheckedChange={(checked) => updateApiSetting('enableLogging', checked)}
                  data-testid="switch-api-logging"
                />
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleSaveSettings}
              className="btn-primary-enhanced text-white px-8 py-3 rounded-xl font-medium"
              data-testid="button-save-settings"
            >
              <i className="fas fa-save mr-2"></i>
              Save Settings
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}