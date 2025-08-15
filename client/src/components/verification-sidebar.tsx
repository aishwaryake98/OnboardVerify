import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type Customer } from "@shared/schema";

interface VerificationSidebarProps {
  currentStep: number;
  verificationResults: any[];
  customer: Customer | null;
  onStartNewVerification: () => void;
}

export function VerificationSidebar({
  currentStep,
  verificationResults,
  customer,
  onStartNewVerification,
}: VerificationSidebarProps) {
  const getOverallStatus = () => {
    if (verificationResults.length === 0) return null;
    
    const hasFailure = verificationResults.some(r => r.overallStatus === "FAIL");
    const hasReview = verificationResults.some(r => r.overallStatus === "REVIEW");
    
    if (hasFailure) return "FAIL";
    if (hasReview) return "REVIEW";
    return "PASS";
  };

  const getOverallScore = () => {
    if (verificationResults.length === 0) return 0;
    
    const totalScore = verificationResults.reduce((sum, result) => {
      return sum + parseFloat(result.overallScore || "0");
    }, 0);
    
    return Math.round((totalScore / verificationResults.length) * 100);
  };

  const overallStatus = getOverallStatus();
  const overallScore = getOverallScore();

  return (
    <div className="space-y-6">
      {/* Security Notice */}
      <Card className="bg-primary-50 border border-primary-200">
        <CardContent className="p-6">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
              <i className="fas fa-shield-alt text-white text-sm"></i>
            </div>
            <div>
              <h3 className="font-semibold text-primary-900 mb-2">Secure Processing</h3>
              <p className="text-sm text-primary-800 leading-relaxed">
                Your documents are processed using bank-level encryption and are automatically deleted after verification is complete.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requirements Checklist */}
      <Card className="bg-white shadow-sm border border-slate-200">
        <CardHeader className="p-6">
          <CardTitle className="font-semibold text-slate-900 flex items-center">
            <i className="fas fa-clipboard-check text-slate-600 mr-2"></i>
            Requirements Checklist
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-3">
            <div className="flex items-center space-x-3" data-testid="checklist-form">
              <i className={`fas ${currentStep >= 1 ? 'fa-check-circle text-success-500' : 'fa-circle text-slate-300'}`}></i>
              <span className="text-sm text-slate-600">Complete all required fields</span>
            </div>
            <div className="flex items-center space-x-3" data-testid="checklist-upload">
              <i className={`fas ${currentStep >= 2 ? 'fa-check-circle text-success-500' : 'fa-circle text-slate-300'}`}></i>
              <span className="text-sm text-slate-600">Upload valid ID document</span>
            </div>
            <div className="flex items-center space-x-3" data-testid="checklist-verify">
              <i className={`fas ${currentStep >= 3 ? 'fa-check-circle text-success-500' : 'fa-circle text-slate-300'}`}></i>
              <span className="text-sm text-slate-600">Verify information matches</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Supported Documents */}
      <Card className="bg-white shadow-sm border border-slate-200">
        <CardHeader className="p-6">
          <CardTitle className="font-semibold text-slate-900 flex items-center">
            <i className="fas fa-id-card text-slate-600 mr-2"></i>
            Supported Documents
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 pt-0">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <i className="fas fa-id-badge text-primary-600"></i>
              <span className="text-sm text-slate-700">Driver's License</span>
            </div>
            <div className="flex items-center space-x-3">
              <i className="fas fa-passport text-primary-600"></i>
              <span className="text-sm text-slate-700">Passport</span>
            </div>
            <div className="flex items-center space-x-3">
              <i className="fas fa-address-card text-primary-600"></i>
              <span className="text-sm text-slate-700">National ID Card</span>
            </div>
            <div className="flex items-center space-x-3">
              <i className="fas fa-file-alt text-primary-600"></i>
              <span className="text-sm text-slate-700">Utility Bill (Address)</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Verification Results */}
      {verificationResults.length > 0 && (
        <Card className="bg-white shadow-sm border border-slate-200" data-testid="verification-results-sidebar">
          <CardHeader className="p-6">
            <CardTitle className="font-semibold text-slate-900 flex items-center">
              <i className="fas fa-chart-line text-slate-600 mr-2"></i>
              Verification Results
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 pt-0">
            {/* Overall Status */}
            <div className={`mb-4 p-4 rounded-lg border ${
              overallStatus === "PASS"
                ? "bg-success-50 border-success-200"
                : overallStatus === "REVIEW"
                ? "bg-warning-50 border-warning-200"
                : "bg-error-50 border-error-200"
            }`} data-testid="overall-status">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <i className={`fas ${
                    overallStatus === "PASS"
                      ? "fa-check-circle text-success-600"
                      : overallStatus === "REVIEW"
                      ? "fa-exclamation-triangle text-warning-600"
                      : "fa-times-circle text-error-600"
                  }`}></i>
                  <span className={`font-medium ${
                    overallStatus === "PASS"
                      ? "text-success-800"
                      : overallStatus === "REVIEW"
                      ? "text-warning-800"
                      : "text-error-800"
                  }`}>
                    {overallStatus || "PENDING"}
                  </span>
                </div>
                <span className={`text-sm ${
                  overallStatus === "PASS"
                    ? "text-success-700"
                    : overallStatus === "REVIEW"
                    ? "text-warning-700"
                    : "text-error-700"
                }`}>
                  {overallScore}% Match
                </span>
              </div>
            </div>

            {/* Field-by-Field Results */}
            {verificationResults.length > 0 && verificationResults[0].fieldMatches && (
              <div className="space-y-3" data-testid="field-results">
                {Object.entries(verificationResults[0].fieldMatches).map(([field, result]: [string, any]) => (
                  <div key={field} className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 capitalize">
                      {field.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    <div className="flex items-center space-x-2">
                      <i className={`fas ${
                        result.status === "MATCH"
                          ? "fa-check text-success-500"
                          : result.status === "PARTIAL"
                          ? "fa-exclamation-triangle text-warning-500"
                          : "fa-times text-error-500"
                      }`}></i>
                      <span className={`font-medium ${
                        result.status === "MATCH"
                          ? "text-success-700"
                          : result.status === "PARTIAL"
                          ? "text-warning-700"
                          : "text-error-700"
                      }`}>
                        {result.status === "MATCH" ? "Match" : result.status === "PARTIAL" ? "Partial" : "No Match"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="mt-6 pt-4 border-t border-slate-200 space-y-2">
              <Button 
                onClick={() => {
                  if (customer) {
                    const link = document.createElement('a');
                    link.href = `/api/customers/${customer.id}/download-report`;
                    link.download = `verification-report-${customer.firstName}-${customer.lastName}.json`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }
                }}
                className="w-full bg-primary-600 text-white hover:bg-primary-700 transition-colors"
                data-testid="button-download-report"
              >
                <i className="fas fa-download mr-2"></i>
                Download Report
              </Button>
              <Button 
                onClick={onStartNewVerification}
                variant="outline"
                className="w-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                data-testid="button-new-verification"
              >
                <i className="fas fa-redo mr-2"></i>
                Start New Verification
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
