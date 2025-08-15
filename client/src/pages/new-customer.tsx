import { useState } from "react";
import { CustomerForm } from "@/components/customer-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { type Customer, type InsertCustomer } from "@shared/schema";
import { Link, useLocation } from "wouter";

export default function NewCustomerPage() {
  const [, setLocation] = useLocation();
  const [recentCustomers] = useState([
    {
      id: "1",
      name: "John Doe",
      email: "john@example.com",
      status: "VERIFIED",
      createdAt: "2024-08-15T10:30:00Z"
    },
    {
      id: "2", 
      name: "Jane Smith",
      email: "jane@example.com",
      status: "PENDING",
      createdAt: "2024-08-15T09:15:00Z"
    },
    {
      id: "3",
      name: "Mike Johnson",
      email: "mike@example.com",
      status: "FAILED",
      createdAt: "2024-08-15T08:45:00Z"
    }
  ]);

  const handleCustomerSubmit = (customer: Customer) => {
    // Redirect to onboarding with the customer data to continue the flow
    setLocation(`/onboarding?customerId=${customer.id}`);
  };

  const handleFormDataChange = () => {
    // This page doesn't need form persistence
  };

  const handleClearForm = () => {
    // Clear form will be handled by the CustomerForm component
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "VERIFIED": return "bg-success-100 text-success-800";
      case "FAILED": return "bg-error-100 text-error-800";
      case "PENDING": return "bg-warning-100 text-warning-800";
      default: return "bg-slate-100 text-slate-800";
    }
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
                <Button className="btn-primary-enhanced text-white px-6 py-3 rounded-xl font-medium border-b-2 border-primary-600">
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
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Add New Customer</h2>
          <p className="text-slate-600">Start a new identity verification process by entering customer details</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <CustomerForm 
              onSubmit={handleCustomerSubmit}
              onFormDataChange={handleFormDataChange}
              onClearForm={handleClearForm}
              initialData={null}
              data-testid="new-customer-form"
            />
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Info */}
            <Card className="card-enhanced">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-900 flex items-center">
                  <i className="fas fa-info-circle text-primary-600 mr-3"></i>
                  Getting Started
                </CardTitle>
                <CardDescription>Follow these steps for verification</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-primary-600">1</span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Enter Details</p>
                      <p className="text-sm text-slate-600">Fill out customer information form</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-slate-600">2</span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Upload Documents</p>
                      <p className="text-sm text-slate-600">Upload identity documents for verification</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-slate-600">3</span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">AI Verification</p>
                      <p className="text-sm text-slate-600">Automated processing and analysis</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-slate-600">4</span>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Results</p>
                      <p className="text-sm text-slate-600">Review verification outcome</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Accepted Documents */}
            <Card className="card-enhanced">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-900 flex items-center">
                  <i className="fas fa-file-alt text-primary-600 mr-3"></i>
                  Accepted Documents
                </CardTitle>
                <CardDescription>Valid identity documents for verification</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <i className="fas fa-passport text-primary-600"></i>
                    <span className="text-sm text-slate-700">Passport</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <i className="fas fa-id-card text-primary-600"></i>
                    <span className="text-sm text-slate-700">Driver's License</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <i className="fas fa-id-badge text-primary-600"></i>
                    <span className="text-sm text-slate-700">National ID Card</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <i className="fas fa-file-pdf text-primary-600"></i>
                    <span className="text-sm text-slate-700">Government Issued ID</span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-600">
                    <strong>Supported formats:</strong> JPG, PNG, PDF
                    <br />
                    <strong>Max file size:</strong> 5MB per file
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Recent Customers */}
            <Card className="card-enhanced">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-slate-900 flex items-center">
                  <i className="fas fa-clock text-primary-600 mr-3"></i>
                  Recent Customers
                </CardTitle>
                <CardDescription>Latest added customers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentCustomers.map((customer) => (
                    <div key={customer.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div>
                        <p className="font-medium text-slate-900 text-sm">{customer.name}</p>
                        <p className="text-xs text-slate-500">{customer.email}</p>
                      </div>
                      <Badge className={getStatusColor(customer.status) + " text-xs"}>
                        {customer.status}
                      </Badge>
                    </div>
                  ))}
                </div>
                <Link href="/verifications">
                  <Button variant="outline" className="w-full mt-4 text-primary-600 border-primary-200 hover:bg-primary-50">
                    View All Customers
                    <i className="fas fa-arrow-right ml-2"></i>
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}