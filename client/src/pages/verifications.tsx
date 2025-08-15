import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";

interface VerificationRecord {
  id: string;
  customerName: string;
  email: string;
  status: "PASS" | "FAIL" | "REVIEW";
  documentType: string;
  createdAt: string;
  overallScore: number;
  aiAnalysis?: string;
}

export default function VerificationsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedVerification, setSelectedVerification] = useState<VerificationRecord | null>(null);

  // Mock data - in real app, this would come from API
  const verifications: VerificationRecord[] = [
    {
      id: "1",
      customerName: "John Doe",
      email: "john@example.com",
      status: "PASS",
      documentType: "Passport",
      createdAt: "2024-08-15T10:30:00Z",
      overallScore: 92,
      aiAnalysis: "All identity fields match strongly. Document appears authentic with clear biometric features."
    },
    {
      id: "2",
      customerName: "Jane Smith", 
      email: "jane@example.com",
      status: "REVIEW",
      documentType: "Driver's License",
      createdAt: "2024-08-15T09:15:00Z",
      overallScore: 75,
      aiAnalysis: "Name and DOB match well, but address shows minor discrepancies. Recommend manual review of address field."
    },
    {
      id: "3",
      customerName: "Mike Johnson",
      email: "mike@example.com", 
      status: "FAIL",
      documentType: "ID Card",
      createdAt: "2024-08-15T08:45:00Z",
      overallScore: 45,
      aiAnalysis: "Significant mismatches in name and date of birth. Document quality poor with potential tampering detected."
    },
    {
      id: "4",
      customerName: "Sarah Wilson",
      email: "sarah@example.com",
      status: "PASS", 
      documentType: "Passport",
      createdAt: "2024-08-14T16:20:00Z",
      overallScore: 88,
      aiAnalysis: "Strong match across all fields. Document verification successful."
    },
    {
      id: "5",
      customerName: "David Brown",
      email: "david@example.com",
      status: "REVIEW",
      documentType: "Driver's License", 
      createdAt: "2024-08-14T14:10:00Z",
      overallScore: 68,
      aiAnalysis: "Core identity verified but address format differs significantly. OCR may have misread address field."
    }
  ];

  const filteredVerifications = verifications.filter(verification => {
    const matchesSearch = verification.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         verification.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || verification.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
      case "PASS": return "fas fa-check-circle";
      case "FAIL": return "fas fa-times-circle";
      case "REVIEW": return "fas fa-exclamation-circle";
      default: return "fas fa-question-circle";
    }
  };

  const downloadReport = (verification: VerificationRecord) => {
    const reportData = {
      customer: verification.customerName,
      email: verification.email,
      status: verification.status,
      score: verification.overallScore,
      documentType: verification.documentType,
      verificationDate: new Date(verification.createdAt).toLocaleDateString(),
      aiAnalysis: verification.aiAnalysis
    };

    const reportContent = `
VERIFICATION REPORT
==================

Customer: ${reportData.customer}
Email: ${reportData.email}
Document Type: ${reportData.documentType}
Verification Date: ${reportData.verificationDate}

RESULTS
-------
Status: ${reportData.status}
Overall Score: ${reportData.score}%

AI ANALYSIS
-----------
${reportData.aiAnalysis}

Report generated on: ${new Date().toLocaleString()}
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `verification-report-${verification.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
              <Link href="/verifications" className="text-primary-600 font-medium border-b-2 border-primary-600 pb-1">Verifications</Link>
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
        {/* Page Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Verifications</h2>
          <p className="text-slate-600">Review and manage all customer verification records</p>
        </div>

        {/* Filters */}
        <Card className="card-enhanced mb-8">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Search & Filter</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search by customer name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                  data-testid="input-search"
                />
              </div>
              <div className="w-full md:w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger data-testid="select-status-filter">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="PASS">Passed</SelectItem>
                    <SelectItem value="FAIL">Failed</SelectItem>
                    <SelectItem value="REVIEW">Under Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Verifications List */}
        <Card className="card-enhanced">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-slate-900">
                Verification Records ({filteredVerifications.length})
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {filteredVerifications.map((verification) => (
                <div key={verification.id} className="border border-slate-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                        <i className={`${getStatusIcon(verification.status)} text-primary-600`}></i>
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-900">{verification.customerName}</h3>
                        <p className="text-sm text-slate-500">{verification.email}</p>
                        <p className="text-sm text-slate-500">{verification.documentType}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <Badge className={getStatusColor(verification.status)}>
                          {verification.status}
                        </Badge>
                        <p className="text-sm text-slate-500 mt-1">
                          Score: {verification.overallScore}%
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-500">
                          {new Date(verification.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-slate-500">
                          {new Date(verification.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedVerification(verification)}
                          data-testid={`button-view-${verification.id}`}
                        >
                          <i className="fas fa-eye mr-2"></i>View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => downloadReport(verification)}
                          data-testid={`button-download-${verification.id}`}
                        >
                          <i className="fas fa-download mr-2"></i>Report
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {verification.aiAnalysis && (
                    <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-700">
                        <strong>AI Analysis:</strong> {verification.aiAnalysis}
                      </p>
                    </div>
                  )}
                </div>
              ))}
              
              {filteredVerifications.length === 0 && (
                <div className="text-center py-8">
                  <i className="fas fa-search text-slate-400 text-3xl mb-4"></i>
                  <p className="text-slate-500">No verifications found matching your criteria</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Detail Modal */}
      {selectedVerification && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900">
                    Verification Details
                  </CardTitle>
                  <CardDescription>
                    {selectedVerification.customerName} - {selectedVerification.documentType}
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedVerification(null)}
                  data-testid="button-close-modal"
                >
                  <i className="fas fa-times"></i>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-2">Customer Information</h4>
                    <p className="text-sm text-slate-600">Name: {selectedVerification.customerName}</p>
                    <p className="text-sm text-slate-600">Email: {selectedVerification.email}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-2">Verification Results</h4>
                    <div className="flex items-center space-x-2 mb-2">
                      <Badge className={getStatusColor(selectedVerification.status)}>
                        {selectedVerification.status}
                      </Badge>
                      <span className="text-sm text-slate-600">Score: {selectedVerification.overallScore}%</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">Document Information</h4>
                  <p className="text-sm text-slate-600">Type: {selectedVerification.documentType}</p>
                  <p className="text-sm text-slate-600">
                    Processed: {new Date(selectedVerification.createdAt).toLocaleString()}
                  </p>
                </div>

                {selectedVerification.aiAnalysis && (
                  <div>
                    <h4 className="font-semibold text-slate-900 mb-2">AI Analysis</h4>
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-700">{selectedVerification.aiAnalysis}</p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => downloadReport(selectedVerification)}
                    data-testid="button-download-modal"
                  >
                    <i className="fas fa-download mr-2"></i>Download Report
                  </Button>
                  <Button
                    onClick={() => setSelectedVerification(null)}
                    data-testid="button-close-modal-bottom"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}