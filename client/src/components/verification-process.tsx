import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type Customer } from "@shared/schema";

interface VerificationProcessProps {
  isProcessing: boolean;
  verificationResults: any[];
  onBackToUpload: () => void;
  customer: Customer;
}

export function VerificationProcess({
  isProcessing,
  verificationResults,
  onBackToUpload,
  customer,
}: VerificationProcessProps) {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const processingSteps = [
    {
      title: "OCR Text Extraction",
      description: "Extracting text from uploaded documents...",
      icon: "fa-eye",
    },
    {
      title: "Fuzzy Matching",
      description: "Comparing extracted text with form data",
      icon: "fa-search",
    },
    {
      title: "AI Analysis",
      description: "OpenAI GPT reviewing unclear matches",
      icon: "fa-brain",
    },
  ];

  useEffect(() => {
    if (isProcessing) {
      let progressInterval: NodeJS.Timeout;
      let stepInterval: NodeJS.Timeout;

      // Simulate progress
      progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) return 100;
          return prev + Math.random() * 10;
        });
      }, 500);

      // Simulate step progression
      stepInterval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= processingSteps.length - 1) return prev;
          return prev + 1;
        });
      }, 2000);

      return () => {
        clearInterval(progressInterval);
        clearInterval(stepInterval);
      };
    } else {
      setProgress(100);
      setCurrentStep(processingSteps.length);
    }
  }, [isProcessing, processingSteps.length]);

  return (
    <Card className="bg-white rounded-xl shadow-sm border border-slate-200">
      <CardHeader className="p-6 border-b border-slate-200">
        <CardTitle className="text-lg font-semibold text-slate-900 flex items-center">
          <i className="fas fa-search text-primary-600 mr-3"></i>
          AI-Powered Verification
        </CardTitle>
        <CardDescription className="text-sm text-slate-600">
          Processing documents and verifying information using OCR and AI
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6">
        {/* Processing Steps */}
        <div className="space-y-4" data-testid="processing-steps">
          {processingSteps.map((step, index) => {
            const isActive = index === currentStep && isProcessing;
            const isCompleted = index < currentStep || !isProcessing;
            const isPending = index > currentStep;

            return (
              <div
                key={index}
                className={`flex items-center justify-between p-4 rounded-lg ${
                  isActive ? "bg-blue-50" : isCompleted ? "bg-green-50" : "bg-slate-50"
                } ${isPending ? "opacity-50" : ""}`}
                data-testid={`processing-step-${index}`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isActive
                        ? "bg-primary-600"
                        : isCompleted
                        ? "bg-success-600"
                        : "bg-slate-400"
                    }`}
                  >
                    {isActive ? (
                      <i className={`fas ${step.icon} text-white text-sm animate-pulse`}></i>
                    ) : isCompleted ? (
                      <i className="fas fa-check text-white text-sm"></i>
                    ) : (
                      <i className={`fas ${step.icon} text-white text-sm`}></i>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{step.title}</p>
                    <p className="text-sm text-slate-600">{step.description}</p>
                  </div>
                </div>
                <div>
                  {isActive && (
                    <div className="w-6 h-6 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                  )}
                  {isCompleted && (
                    <i className="fas fa-check-circle text-success-600"></i>
                  )}
                  {isPending && (
                    <i className="fas fa-clock text-slate-400"></i>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="mt-6" data-testid="progress-bar">
          <div className="flex justify-between text-sm font-medium text-slate-700 mb-2">
            <span>Processing Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Results */}
        {!isProcessing && verificationResults.length > 0 && (
          <div className="mt-6 space-y-4" data-testid="verification-results">
            <h4 className="font-medium text-slate-900">Verification Complete</h4>
            {verificationResults.map((result, index) => (
              <div
                key={result.id}
                className={`p-4 rounded-lg border ${
                  result.overallStatus === "PASS"
                    ? "bg-success-50 border-success-200"
                    : result.overallStatus === "REVIEW"
                    ? "bg-warning-50 border-warning-200"
                    : "bg-error-50 border-error-200"
                }`}
                data-testid={`result-${index}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Document {index + 1}</span>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      result.overallStatus === "PASS"
                        ? "bg-success-100 text-success-800"
                        : result.overallStatus === "REVIEW"
                        ? "bg-warning-100 text-warning-800"
                        : "bg-error-100 text-error-800"
                    }`}
                  >
                    {result.overallStatus}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  Overall Score: {result.overallScore}
                </p>
                {result.aiAnalysis && (
                  <p className="text-sm text-slate-600 mt-2">
                    AI Analysis: {result.aiAnalysis}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-between mt-6 pt-4 border-t border-slate-200">
          <Button
            type="button"
            variant="ghost"
            onClick={onBackToUpload}
            disabled={isProcessing}
            className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
            data-testid="button-back-to-upload"
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Upload
          </Button>
          
          {!isProcessing && verificationResults.length > 0 && (
            <Button
              type="button"
              onClick={() => {
                const link = document.createElement('a');
                link.href = `/api/customers/${customer.id}/download-report`;
                link.download = `verification-report-${customer.firstName}-${customer.lastName}.json`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              data-testid="button-download-report"
            >
              <i className="fas fa-download mr-2"></i>
              Download Report
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
