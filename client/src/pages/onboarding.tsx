import { useState, useEffect } from "react";
import { Link } from "wouter";
import { StepIndicator } from "@/components/step-indicator";
import { CustomerForm } from "@/components/customer-form";
import { DocumentUpload } from "@/components/document-upload";
import { VerificationProcess } from "@/components/verification-process";
import { VerificationSidebar } from "@/components/verification-sidebar";
import { OtpVerification } from "@/components/otp-verification";
import { PhotoUpload } from "@/components/photo-upload";
import { EnhancedOtpVerification } from "@/components/enhanced-otp-verification";
import { Button } from "@/components/ui/button";
import { type Customer, type InsertCustomer } from "@shared/schema";

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<InsertCustomer | null>(null);
  const [uploadedDocuments, setUploadedDocuments] = useState<any[]>([]);
  const [verificationResults, setVerificationResults] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showOtpVerification, setShowOtpVerification] = useState(false);

  // Load saved form data from localStorage on component mount
  useEffect(() => {
    const savedFormData = localStorage.getItem('customerFormData');
    if (savedFormData) {
      setFormData(JSON.parse(savedFormData));
    }
  }, []);

  // Save form data to localStorage whenever it changes
  useEffect(() => {
    if (formData) {
      localStorage.setItem('customerFormData', JSON.stringify(formData));
    }
  }, [formData]);

  const handleCustomerSubmit = (customerData: Customer) => {
    setCustomer(customerData);
    setFormData(null); // Clear form data after successful submission
    localStorage.removeItem('customerFormData');
    setCurrentStep(2);
  };

  const handleFormDataChange = (data: InsertCustomer) => {
    setFormData(data);
  };

  const handleClearForm = () => {
    setFormData(null);
    localStorage.removeItem('customerFormData');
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

  const handleStartNewVerification = () => {
    setCurrentStep(1);
    setCustomer(null);
    setUploadedDocuments([]);
    setVerificationResults([]);
    setShowOtpVerification(false);
    setIsProcessing(false);
    // Don't clear form data - let user decide with clear button
  };

  const handleOtpVerificationComplete = async () => {
    setShowOtpVerification(false);
    setCurrentStep(3);
    
    // Automatically start verification after OTP completion
    if (customer && uploadedDocuments.length > 0) {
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
    }
  };

  const handleSkipOtpVerification = () => {
    setShowOtpVerification(false);
    setCurrentStep(3);
  };

  const handleShowOtpVerification = () => {
    setShowOtpVerification(true);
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
              <Link href="/settings" className="text-slate-600 hover:text-primary-600 transition-all duration-300 font-medium">Settings</Link>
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <StepIndicator currentStep={currentStep} />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            {currentStep === 1 && (
              <CustomerForm 
                onSubmit={handleCustomerSubmit}
                onFormDataChange={handleFormDataChange}
                onClearForm={handleClearForm}
                initialData={formData}
                data-testid="customer-form"
              />
            )}
            
            {currentStep === 2 && customer && (
              <div className="space-y-6">
                <DocumentUpload
                  customerId={customer.id}
                  onDocumentsUploaded={handleDocumentsUploaded}
                  onStartVerification={handleShowOtpVerification}
                  onBackToForm={handleBackToForm}
                  uploadedDocuments={uploadedDocuments}
                  data-testid="document-upload"
                />
                <PhotoUpload
                  customerId={customer.id}
                  onPhotoUploaded={() => {}}
                />
                <EnhancedOtpVerification
                  customerId={customer.id}
                  customerEmail={customer.email}
                  customerMobile={`${customer.countryCode}${customer.mobile}`}
                  onVerificationComplete={(type) => {
                    console.log(`${type} verification completed`);
                  }}
                />
              </div>
            )}
            
            {showOtpVerification && customer && (
              <OtpVerification
                customer={customer}
                onVerificationComplete={handleOtpVerificationComplete}
                onSkipVerification={handleSkipOtpVerification}
                data-testid="otp-verification"
              />
            )}
            
            {currentStep === 3 && customer && (
              <VerificationProcess
                isProcessing={isProcessing}
                verificationResults={verificationResults}
                onBackToUpload={handleBackToUpload}
                customer={customer}
                onStartNewVerification={handleStartNewVerification}
                data-testid="verification-process"
              />
            )}
          </div>
          
          <div className="space-y-6">
            <VerificationSidebar 
              currentStep={currentStep}
              verificationResults={verificationResults}
              customer={customer}
              onStartNewVerification={handleStartNewVerification}
              data-testid="verification-sidebar"
            />
          </div>
        </div>
      </main>
    </div>
  );
}
