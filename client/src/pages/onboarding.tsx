import { useState } from "react";
import { StepIndicator } from "@/components/step-indicator";
import { CustomerForm } from "@/components/customer-form";
import { DocumentUpload } from "@/components/document-upload";
import { VerificationProcess } from "@/components/verification-process";
import { VerificationSidebar } from "@/components/verification-sidebar";
import { type Customer } from "@shared/schema";

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [uploadedDocuments, setUploadedDocuments] = useState<any[]>([]);
  const [verificationResults, setVerificationResults] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCustomerSubmit = (customerData: Customer) => {
    setCustomer(customerData);
    setCurrentStep(2);
  };

  const handleDocumentsUploaded = (documents: any[]) => {
    setUploadedDocuments(documents);
  };

  const handleStartVerification = async () => {
    if (!customer || uploadedDocuments.length === 0) return;
    
    setCurrentStep(3);
    setIsProcessing(true);
    
    try {
      const response = await fetch(`/api/customers/${customer.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!response.ok) {
        throw new Error('Verification failed');
      }
      
      const data = await response.json();
      setVerificationResults(data.verificationResults);
    } catch (error) {
      console.error('Verification error:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBackToForm = () => {
    setCurrentStep(1);
  };

  const handleBackToUpload = () => {
    setCurrentStep(2);
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <i className="fas fa-shield-alt text-white text-sm"></i>
              </div>
              <h1 className="text-xl font-semibold text-slate-900">SecureOnboard</h1>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <a href="#" className="text-slate-600 hover:text-slate-900 transition-colors">Dashboard</a>
              <a href="#" className="text-slate-600 hover:text-slate-900 transition-colors">Verifications</a>
              <a href="#" className="text-slate-600 hover:text-slate-900 transition-colors">Settings</a>
              <button className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors">
                <i className="fas fa-user-plus mr-2"></i>New Customer
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <StepIndicator currentStep={currentStep} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {currentStep === 1 && (
              <CustomerForm 
                onSubmit={handleCustomerSubmit}
                data-testid="customer-form"
              />
            )}
            
            {currentStep === 2 && customer && (
              <DocumentUpload
                customerId={customer.id}
                onDocumentsUploaded={handleDocumentsUploaded}
                onStartVerification={handleStartVerification}
                onBackToForm={handleBackToForm}
                uploadedDocuments={uploadedDocuments}
                data-testid="document-upload"
              />
            )}
            
            {currentStep === 3 && customer && (
              <VerificationProcess
                isProcessing={isProcessing}
                verificationResults={verificationResults}
                onBackToUpload={handleBackToUpload}
                data-testid="verification-process"
              />
            )}
          </div>
          
          <div className="space-y-6">
            <VerificationSidebar 
              currentStep={currentStep}
              verificationResults={verificationResults}
              customer={customer}
              data-testid="verification-sidebar"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
