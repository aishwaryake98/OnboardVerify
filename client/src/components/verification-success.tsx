import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { type Customer } from "@shared/schema";

interface VerificationSuccessProps {
  customer: Customer;
  verificationResults: any[];
  onStartNewVerification: () => void;
  onDownloadReport: () => void;
}

export function VerificationSuccess({ 
  customer, 
  verificationResults, 
  onStartNewVerification,
  onDownloadReport 
}: VerificationSuccessProps) {
  const [showDetails, setShowDetails] = useState(false);
  
  const overallStatus = verificationResults.length > 0 ? verificationResults[0].overallStatus : "UNKNOWN";
  const overallScore = verificationResults.length > 0 ? parseFloat(verificationResults[0].overallScore) : 0;
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "PASS": return "bg-success-100 text-success-800";
      case "FAIL": return "bg-error-100 text-error-800"; 
      case "REVIEW": return "bg-warning-100 text-warning-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PASS": return "fas fa-check-circle text-success-600";
      case "FAIL": return "fas fa-times-circle text-error-600";
      case "REVIEW": return "fas fa-exclamation-circle text-warning-600";
      default: return "fas fa-question-circle text-slate-600";
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status) {
      case "PASS": 
        return {
          title: "Verification Successful!",
          description: "The customer's identity has been successfully verified. All documents match the provided information.",
          nextSteps: [
            "Customer account has been approved",
            "Welcome email will be sent automatically", 
            "Customer can now access full platform features",
            "Verification report is available for download"
          ]
        };
      case "FAIL":
        return {
          title: "Verification Failed",
          description: "The verification process could not confirm the customer's identity. Manual review may be required.",
          nextSteps: [
            "Customer account remains pending",
            "Review document quality and information accuracy",
            "Contact customer for additional documentation",
            "Consider manual verification process"
          ]
        };
      case "REVIEW":
        return {
          title: "Manual Review Required", 
          description: "The automated verification needs human review due to unclear matches or document quality issues.",
          nextSteps: [
            "Case assigned to verification team",
            "Manual review will be completed within 24 hours",
            "Customer will be notified of the outcome",
            "Additional documentation may be requested"
          ]
        };
      default:
        return {
          title: "Verification Status Unknown",
          description: "Unable to determine verification status. Please try again.",
          nextSteps: [
            "Retry the verification process",
            "Check document quality and format",
            "Contact support if issue persists"
          ]
        };
    }
  };

  const statusInfo = getStatusMessage(overallStatus);

  return (
    <div className="space-y-6">
      {/* Main Status Card */}
      <Card className="card-enhanced">
        <CardContent className="pt-6">
          <div className="text-center">
            {/* Status Icon */}
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-primary-100 to-primary-200 rounded-full flex items-center justify-center">
              <i className={`${getStatusIcon(overallStatus)} text-3xl`}></i>
            </div>
            
            {/* Status Title */}
            <h2 className="text-2xl font-bold text-slate-900 mb-2">{statusInfo.title}</h2>
            
            {/* Status Badge and Score */}
            <div className="flex items-center justify-center space-x-4 mb-4">
              <Badge className={getStatusColor(overallStatus) + " text-sm px-4 py-2"}>
                {overallStatus}
              </Badge>
              <span className="text-lg font-semibold text-slate-700">
                Score: {Math.round(overallScore)}%
              </span>
            </div>
            
            {/* Description */}
            <p className="text-slate-600 mb-6 max-w-md mx-auto">{statusInfo.description}</p>
            
            {/* Customer Info */}
            <div className="bg-slate-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-slate-900 mb-2">Customer Details</h3>
              <div className="text-sm text-slate-600 space-y-1">
                <p><strong>Name:</strong> {customer.firstName} {customer.lastName}</p>
                <p><strong>Email:</strong> {customer.email}</p>
                <p><strong>Mobile:</strong> {customer.countryCode} {customer.mobile}</p>
                <p><strong>Date of Birth:</strong> {customer.dateOfBirth}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Next Steps */}
      <Card className="card-enhanced">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-900 flex items-center">
            <i className="fas fa-tasks text-primary-600 mr-3"></i>
            Next Steps
          </CardTitle>
          <CardDescription>
            Recommended actions based on verification results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {statusInfo.nextSteps.map((step, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <i className="fas fa-check text-primary-600 text-xs"></i>
                </div>
                <p className="text-sm text-slate-700">{step}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Verification Details */}
      <Card className="card-enhanced">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl font-bold text-slate-900 flex items-center">
              <i className="fas fa-file-alt text-primary-600 mr-3"></i>
              Verification Details
            </CardTitle>
            <Button
              variant="outline"
              onClick={() => setShowDetails(!showDetails)}
              data-testid="button-toggle-details"
            >
              {showDetails ? (
                <>
                  <i className="fas fa-eye-slash mr-2"></i>Hide Details
                </>
              ) : (
                <>
                  <i className="fas fa-eye mr-2"></i>Show Details
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        {showDetails && (
          <CardContent>
            <div className="space-y-4">
              {verificationResults.map((result, index) => (
                <div key={index} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-slate-900">Document {index + 1}</h4>
                    <Badge className={getStatusColor(result.overallStatus)}>
                      {result.overallStatus}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600">
                        <strong>Overall Score:</strong> {Math.round(parseFloat(result.overallScore))}%
                      </p>
                      <p className="text-slate-600">
                        <strong>Processing Time:</strong> {result.processingTime}ms
                      </p>
                    </div>
                    
                    {result.fieldMatches && (
                      <div>
                        <p className="font-medium text-slate-700 mb-2">Field Matches:</p>
                        <div className="space-y-1">
                          {Object.entries(result.fieldMatches).map(([field, match]: [string, any]) => (
                            <div key={field} className="flex justify-between">
                              <span className="capitalize text-slate-600">{field}:</span>
                              <span className={`text-xs px-2 py-1 rounded ${
                                match.status === 'PASS' ? 'bg-success-100 text-success-800' :
                                match.status === 'FAIL' ? 'bg-error-100 text-error-800' :
                                'bg-warning-100 text-warning-800'
                              }`}>
                                {match.status} ({Math.round(match.score)}%)
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {result.aiAnalysis && (
                    <div className="mt-3 p-3 bg-slate-50 rounded-lg">
                      <p className="text-xs text-slate-600 font-medium mb-1">AI Analysis:</p>
                      <p className="text-sm text-slate-700">{result.aiAnalysis}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Button
          onClick={onDownloadReport}
          className="btn-primary-enhanced text-white px-8 py-3 rounded-xl font-medium"
          data-testid="button-download-report"
        >
          <i className="fas fa-download mr-2"></i>
          Download Report
        </Button>
        
        <Button
          onClick={onStartNewVerification}
          variant="outline"
          className="px-8 py-3 rounded-xl font-medium"
          data-testid="button-new-verification"
        >
          <i className="fas fa-plus mr-2"></i>
          New Verification
        </Button>
        
        <Link href="/dashboard">
          <Button
            variant="outline"
            className="px-8 py-3 rounded-xl font-medium w-full sm:w-auto"
            data-testid="button-go-dashboard"
          >
            <i className="fas fa-tachometer-alt mr-2"></i>
            Go to Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}