import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Home, 
  DollarSign, 
  AlertTriangle, 
  Calendar, 
  Shield, 
  Utensils,
  Heart,
  Settings,
  BarChart3,
  Bell,
  LogOut,
  FileText,
  Wrench,
  Eye,
  CreditCard
} from 'lucide-react';
import { getCurrentUser, logout, getStorageData, User, Room, Payment, Complaint } from '@/lib/storage';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [stats, setStats] = useState({
    totalStudents: 0,
    occupiedRooms: 0,
    totalRooms: 0,
    pendingComplaints: 0,
    pendingPayments: 0,
    totalRevenue: 0,
    myComplaints: 0,
    myPayments: 0,
    assignedTasks: 0,
    visitorsToday: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate('/');
      return;
    }
    setCurrentUser(user);

    // Calculate role-specific stats
    const users = getStorageData<User>('hms_users');
    const rooms = getStorageData<Room>('hms_rooms');
    const payments = getStorageData<Payment>('hms_payments');
    const complaints = getStorageData<Complaint>('hms_complaints');

    const students = users.filter(u => u.role === 'Student');
    const occupiedRooms = rooms.filter(r => r.status === 'Occupied');
    const pendingComplaints = complaints.filter(c => c.status === 'Open' || c.status === 'In Progress');
    const pendingPayments = payments.filter(p => p.status === 'Pending' || p.status === 'Overdue');
    const paidPayments = payments.filter(p => p.status === 'Paid');
    const totalRevenue = paidPayments.reduce((sum, p) => sum + (p.paidAmount || 0), 0);

    // Role-specific stats
    const myComplaints = complaints.filter(c => c.studentId === user.id).length;
    const myPayments = payments.filter(p => p.studentId === user.id && (p.status === 'Pending' || p.status === 'Overdue')).length;
    const assignedTasks = complaints.filter(c => c.assignedTo === user.name && c.status === 'In Progress').length;

    setStats({
      totalStudents: students.length,
      occupiedRooms: occupiedRooms.length,
      totalRooms: rooms.length,
      pendingComplaints: pendingComplaints.length,
      pendingPayments: pendingPayments.length,
      totalRevenue,
      myComplaints,
      myPayments,
      assignedTasks,
      visitorsToday: 5 // Mock data
    });
  }, [navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderAdminDashboard = () => (
    <div className="space-y-8">
      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStudents}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Room Occupancy</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.occupiedRooms}/{stats.totalRooms}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((stats.occupiedRooms / stats.totalRooms) * 100)}% occupied
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingComplaints}</div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/users')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>User Management</span>
            </CardTitle>
            <CardDescription>Manage all system users and permissions</CardDescription>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/rooms')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Home className="h-5 w-5" />
              <span>Room Management</span>
            </CardTitle>
            <CardDescription>Room allocation and inventory tracking</CardDescription>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/finance')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5" />
              <span>Financial System</span>
            </CardTitle>
            <CardDescription>Complete financial management</CardDescription>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/complaints')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Complaints</span>
            </CardTitle>
            <CardDescription>All complaints and maintenance</CardDescription>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/security')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Security System</span>
            </CardTitle>
            <CardDescription>Complete security monitoring</CardDescription>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/analytics')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Analytics</span>
            </CardTitle>
            <CardDescription>System analytics and reports</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );

  const renderStudentDashboard = () => (
    <div className="space-y-8">
      {/* Student Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Room</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentUser?.roomNumber || 'Not Assigned'}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.myPayments}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Complaints</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.myComplaints}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mess Balance</CardTitle>
            <Utensils className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹450</div>
          </CardContent>
        </Card>
      </div>

      {/* Student Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/finance')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CreditCard className="h-5 w-5" />
              <span>My Payments</span>
            </CardTitle>
            <CardDescription>View and pay hostel fees</CardDescription>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/complaints')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Submit Complaint</span>
            </CardTitle>
            <CardDescription>Report issues and track resolution</CardDescription>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/security')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Leave Requests</span>
            </CardTitle>
            <CardDescription>Request leave and register visitors</CardDescription>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/mess')}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Utensils className="h-5 w-5" />
              <span>Mess Services</span>
            </CardTitle>
            <CardDescription>Book meals and view menu</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );

  if (!currentUser) {
    return <div>Loading...</div>;
  }

  const renderDashboardContent = () => {
    switch (currentUser.role) {
      case 'Admin':
        return renderAdminDashboard();
      case 'Student':
        return renderStudentDashboard();
      default:
        return (
          <div className="text-center py-8">
            <h2 className="text-xl font-semibold mb-4">{currentUser.role} Dashboard</h2>
            <p className="text-gray-600 mb-6">Welcome to your personalized dashboard</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/complaints')}>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5" />
                    <span>My Tasks</span>
                  </CardTitle>
                  <CardDescription>View assigned tasks and responsibilities</CardDescription>
                </CardHeader>
              </Card>
              <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate('/analytics')}>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Reports</span>
                  </CardTitle>
                  <CardDescription>Access relevant reports and analytics</CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {currentUser.role} Dashboard - Hostel Management System
              </h1>
              <p className="text-sm text-gray-600">Welcome back, {currentUser.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="capitalize">{currentUser.role}</Badge>
              <Button variant="ghost" size="sm">
                <Bell className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderDashboardContent()}
      </div>
    </div>
  );
}