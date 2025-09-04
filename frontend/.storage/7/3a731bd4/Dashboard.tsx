import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  LogOut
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
    totalRevenue: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate('/');
      return;
    }
    setCurrentUser(user);

    // Calculate stats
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

    setStats({
      totalStudents: students.length,
      occupiedRooms: occupiedRooms.length,
      totalRooms: rooms.length,
      pendingComplaints: pendingComplaints.length,
      pendingPayments: pendingPayments.length,
      totalRevenue
    });
  }, [navigate]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navigationItems = [
    { id: 'users', label: 'User Management', icon: Users, path: '/users' },
    { id: 'rooms', label: 'Room Management', icon: Home, path: '/rooms' },
    { id: 'finance', label: 'Financial System', icon: DollarSign, path: '/finance' },
    { id: 'mess', label: 'Mess Services', icon: Utensils, path: '/mess' },
    { id: 'complaints', label: 'Complaints', icon: AlertTriangle, path: '/complaints' },
    { id: 'security', label: 'Security & Leave', icon: Shield, path: '/security' },
    { id: 'health', label: 'Health & Wellness', icon: Heart, path: '/health' },
    { id: 'services', label: 'Extra Services', icon: Settings, path: '/services' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' }
  ];

  const getAccessibleItems = () => {
    if (!currentUser) return [];
    
    switch (currentUser.role) {
      case 'Admin':
        return navigationItems;
      case 'Warden':
        return navigationItems.filter(item => 
          ['users', 'rooms', 'complaints', 'security', 'health', 'analytics'].includes(item.id)
        );
      case 'Student':
        return navigationItems.filter(item => 
          ['rooms', 'finance', 'mess', 'complaints', 'security', 'health', 'services'].includes(item.id)
        );
      case 'Accountant':
        return navigationItems.filter(item => 
          ['finance', 'analytics'].includes(item.id)
        );
      case 'Security':
        return navigationItems.filter(item => 
          ['security', 'analytics'].includes(item.id)
        );
      case 'Staff':
        return navigationItems.filter(item => 
          ['complaints', 'services'].includes(item.id)
        );
      default:
        return [];
    }
  };

  if (!currentUser) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Hostel Management System</h1>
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
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
              <CardTitle className="text-sm font-medium">Pending Complaints</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingComplaints}</div>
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
        </div>

        {/* Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {getAccessibleItems().map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(item.path)}>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </CardTitle>
                  <CardDescription>
                    Access {item.label.toLowerCase()} features and settings
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {/* Recent Activity */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">New complaint submitted</p>
                  <p className="text-xs text-muted-foreground">Room A-201 - Plumbing issue</p>
                </div>
                <span className="text-xs text-muted-foreground">2 hours ago</span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Payment received</p>
                  <p className="text-xs text-muted-foreground">Student ST001 - Room rent</p>
                </div>
                <span className="text-xs text-muted-foreground">5 hours ago</span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Room allocation updated</p>
                  <p className="text-xs text-muted-foreground">Room B-101 assigned to new student</p>
                </div>
                <span className="text-xs text-muted-foreground">1 day ago</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}