import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

interface DashboardStats {
  totalCustomers: number;
  totalVerifications: number;
  passedVerifications: number;
  failedVerifications: number;
  pendingVerifications: number;
}

export default function DashboardPage() {
  const [timeRange, setTimeRange] = useState("7d");

  // Mock data - in real app, this would come from API
  const stats: DashboardStats = {
    totalCustomers: 1247,
    totalVerifications: 2156,
    passedVerifications: 1823,
    failedVerifications: 198,
    pendingVerifications: 135,
  };

  const recentVerifications = [
    {
      id: "1",
      customerName: "John Doe",
      status: "PASS",
      createdAt: "2024-08-15T10:30:00Z",
      documentType: "Passport"
    },
    {
      id: "2", 
      customerName: "Jane Smith",
      status: "REVIEW",
      createdAt: "2024-08-15T09:15:00Z",
      documentType: "Driver's License"
    },
    {
      id: "3",
      customerName: "Mike Johnson", 
      status: "FAIL",
      createdAt: "2024-08-15T08:45:00Z",
      documentType: "ID Card"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PASS": return "bg-success-100 text-success-800";
      case "FAIL": return "bg-error-100 text-error-800";
      case "REVIEW": return "bg-warning-100 text-warning-800";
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
              <Link href="/dashboard" className="text-primary-600 font-medium border-b-2 border-primary-600 pb-1">Dashboard</Link>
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
        {/* Page Title */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Dashboard</h2>
          <p className="text-slate-600">Monitor your verification system performance and activity</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="card-enhanced">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-700">Total Customers</CardTitle>
              <i className="fas fa-users text-primary-600"></i>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats.totalCustomers.toLocaleString()}</div>
              <p className="text-xs text-success-600 mt-1">
                <i className="fas fa-arrow-up mr-1"></i>+12% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="card-enhanced">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-700">Total Verifications</CardTitle>
              <i className="fas fa-file-check text-primary-600"></i>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats.totalVerifications.toLocaleString()}</div>
              <p className="text-xs text-success-600 mt-1">
                <i className="fas fa-arrow-up mr-1"></i>+8% from last week
              </p>
            </CardContent>
          </Card>

          <Card className="card-enhanced">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-700">Success Rate</CardTitle>
              <i className="fas fa-chart-line text-primary-600"></i>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {Math.round((stats.passedVerifications / stats.totalVerifications) * 100)}%
              </div>
              <p className="text-xs text-success-600 mt-1">
                <i className="fas fa-arrow-up mr-1"></i>+2% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="card-enhanced">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-700">Pending Reviews</CardTitle>
              <i className="fas fa-clock text-warning-600"></i>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats.pendingVerifications}</div>
              <p className="text-xs text-warning-600 mt-1">
                <i className="fas fa-exclamation-triangle mr-1"></i>Requires attention
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="card-enhanced">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold text-slate-900">Recent Verifications</CardTitle>
                <CardDescription>Latest identity verification results</CardDescription>
              </div>
              <Link href="/verifications">
                <Button variant="outline" className="text-primary-600 border-primary-200 hover:bg-primary-50">
                  View All
                  <i className="fas fa-arrow-right ml-2"></i>
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentVerifications.map((verification) => (
                <div key={verification.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                      <i className="fas fa-id-card text-primary-600"></i>
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">{verification.customerName}</p>
                      <p className="text-sm text-slate-500">{verification.documentType}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <Badge className={getStatusColor(verification.status)}>
                      {verification.status}
                    </Badge>
                    <span className="text-sm text-slate-500">
                      {new Date(verification.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Link href="/new-customer">
            <Card className="card-enhanced cursor-pointer group">
              <CardContent className="flex items-center justify-center py-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-200 transition-colors">
                    <i className="fas fa-user-plus text-primary-600 text-xl"></i>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">Add New Customer</h3>
                  <p className="text-sm text-slate-600">Start a new verification process</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/verifications">
            <Card className="card-enhanced cursor-pointer group">
              <CardContent className="flex items-center justify-center py-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-success-200 transition-colors">
                    <i className="fas fa-search text-success-600 text-xl"></i>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">Review Verifications</h3>
                  <p className="text-sm text-slate-600">Check pending and completed verifications</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/settings">
            <Card className="card-enhanced cursor-pointer group">
              <CardContent className="flex items-center justify-center py-8">
                <div className="text-center">
                  <div className="w-16 h-16 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-warning-200 transition-colors">
                    <i className="fas fa-cog text-warning-600 text-xl"></i>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">System Settings</h3>
                  <p className="text-sm text-slate-600">Configure verification parameters</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </main>
    </div>
  );
}