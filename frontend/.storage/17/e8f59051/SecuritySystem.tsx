import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Calendar, Users, Shield, Eye, AlertTriangle, QrCode } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getStorageData, setStorageData, generateId, User, LeaveRequest, Visitor } from '@/lib/storage';

export default function SecuritySystem() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);
  const [isVisitorOpen, setIsVisitorOpen] = useState(false);
  const [newLeave, setNewLeave] = useState({
    fromDate: '',
    toDate: '',
    reason: ''
  });
  const [newVisitor, setNewVisitor] = useState({
    name: '',
    phone: '',
    purpose: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate('/dashboard');
      return;
    }
    setCurrentUser(user);

    const allLeaves = getStorageData<LeaveRequest>('hms_leaves');
    const allVisitors = getStorageData<Visitor>('hms_visitors');
    const allUsers = getStorageData<User>('hms_users');
    setLeaveRequests(allLeaves);
    setVisitors(allVisitors);
    setUsers(allUsers);
  }, [navigate]);

  const handleSubmitLeave = () => {
    if (!newLeave.fromDate || !newLeave.toDate || !newLeave.reason) {
      alert('Please fill in all required fields');
      return;
    }

    const leaveRequest: LeaveRequest = {
      id: generateId(),
      studentId: currentUser?.id || '',
      fromDate: newLeave.fromDate,
      toDate: newLeave.toDate,
      reason: newLeave.reason,
      status: 'Pending',
      parentNotified: false
    };

    const updatedLeaves = [...leaveRequests, leaveRequest];
    setLeaveRequests(updatedLeaves);
    setStorageData('hms_leaves', updatedLeaves);
    setIsLeaveOpen(false);
    setNewLeave({ fromDate: '', toDate: '', reason: '' });
    alert('Leave request submitted successfully');
  };

  const handleRegisterVisitor = () => {
    if (!newVisitor.name || !newVisitor.phone || !newVisitor.purpose) {
      alert('Please fill in all required fields');
      return;
    }

    const visitor: Visitor = {
      id: generateId(),
      name: newVisitor.name,
      phone: newVisitor.phone,
      purpose: newVisitor.purpose,
      studentId: currentUser?.id || '',
      status: 'Pre-registered'
    };

    const updatedVisitors = [...visitors, visitor];
    setVisitors(updatedVisitors);
    setStorageData('hms_visitors', updatedVisitors);
    setIsVisitorOpen(false);
    setNewVisitor({ name: '', phone: '', purpose: '' });
    alert('Visitor registered successfully');
  };

  const handleApproveLeave = (leaveId: string) => {
    const updatedLeaves = leaveRequests.map(leave => 
      leave.id === leaveId 
        ? { 
            ...leave, 
            status: 'Approved' as const, 
            approvedBy: currentUser?.id,
            gatePass: `GP${Date.now()}`,
            parentNotified: true
          }
        : leave
    );
    setLeaveRequests(updatedLeaves);
    setStorageData('hms_leaves', updatedLeaves);
  };

  const handleCheckInVisitor = (visitorId: string) => {
    const updatedVisitors = visitors.map(visitor => 
      visitor.id === visitorId 
        ? { 
            ...visitor, 
            status: 'Checked In' as const,
            checkIn: new Date().toISOString()
          }
        : visitor
    );
    setVisitors(updatedVisitors);
    setStorageData('hms_visitors', updatedVisitors);
  };

  const getStudentName = (studentId: string) => {
    const student = users.find(u => u.id === studentId);
    return student ? student.name : 'Unknown Student';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      case 'Checked In': return 'bg-blue-100 text-blue-800';
      case 'Checked Out': return 'bg-gray-100 text-gray-800';
      case 'Pre-registered': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const canManageSecurity = currentUser?.role === 'Admin' || currentUser?.role === 'Warden' || currentUser?.role === 'Security';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Security & Leave Management</h1>
              <p className="text-gray-600">Manage leave requests, visitor access, and security monitoring</p>
            </div>
          </div>
          <div className="flex space-x-2">
            {currentUser?.role === 'Student' && (
              <>
                <Dialog open={isLeaveOpen} onOpenChange={setIsLeaveOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Calendar className="h-4 w-4 mr-2" />
                      Request Leave
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Submit Leave Request</DialogTitle>
                      <DialogDescription>Request permission to leave the hostel</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="fromDate">From Date</Label>
                        <Input
                          id="fromDate"
                          type="date"
                          value={newLeave.fromDate}
                          onChange={(e) => setNewLeave({ ...newLeave, fromDate: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="toDate">To Date</Label>
                        <Input
                          id="toDate"
                          type="date"
                          value={newLeave.toDate}
                          onChange={(e) => setNewLeave({ ...newLeave, toDate: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="reason">Reason</Label>
                        <Textarea
                          id="reason"
                          value={newLeave.reason}
                          onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
                          placeholder="Reason for leave"
                          rows={3}
                        />
                      </div>
                      <Button onClick={handleSubmitLeave} className="w-full">
                        Submit Leave Request
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog open={isVisitorOpen} onOpenChange={setIsVisitorOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline">
                      <Users className="h-4 w-4 mr-2" />
                      Register Visitor
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Register Visitor</DialogTitle>
                      <DialogDescription>Pre-register a visitor for hostel entry</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="visitorName">Visitor Name</Label>
                        <Input
                          id="visitorName"
                          value={newVisitor.name}
                          onChange={(e) => setNewVisitor({ ...newVisitor, name: e.target.value })}
                          placeholder="Full name of visitor"
                        />
                      </div>
                      <div>
                        <Label htmlFor="visitorPhone">Phone Number</Label>
                        <Input
                          id="visitorPhone"
                          value={newVisitor.phone}
                          onChange={(e) => setNewVisitor({ ...newVisitor, phone: e.target.value })}
                          placeholder="Contact number"
                        />
                      </div>
                      <div>
                        <Label htmlFor="purpose">Purpose of Visit</Label>
                        <Textarea
                          id="purpose"
                          value={newVisitor.purpose}
                          onChange={(e) => setNewVisitor({ ...newVisitor, purpose: e.target.value })}
                          placeholder="Reason for visit"
                          rows={3}
                        />
                      </div>
                      <Button onClick={handleRegisterVisitor} className="w-full">
                        Register Visitor
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>
        </div>

        {/* Security Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Leave Requests</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{leaveRequests.filter(l => l.status === 'Pending').length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Visitors Today</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{visitors.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Security Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">0</div>
              <p className="text-xs text-muted-foreground">All clear</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Students Present</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">245</div>
              <p className="text-xs text-muted-foreground">Out of 250 total</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="leaves" className="space-y-6">
          <TabsList>
            <TabsTrigger value="leaves">Leave Management</TabsTrigger>
            <TabsTrigger value="visitors">Visitor Management</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="security">Security Monitoring</TabsTrigger>
          </TabsList>

          <TabsContent value="leaves" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Leave Requests</CardTitle>
                <CardDescription>Manage student leave applications and approvals</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>From Date</TableHead>
                      <TableHead>To Date</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Gate Pass</TableHead>
                      {canManageSecurity && <TableHead>Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leaveRequests.map((leave) => (
                      <TableRow key={leave.id}>
                        <TableCell className="font-medium">
                          {getStudentName(leave.studentId)}
                        </TableCell>
                        <TableCell>{new Date(leave.fromDate).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(leave.toDate).toLocaleDateString()}</TableCell>
                        <TableCell>{leave.reason}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(leave.status)}>
                            {leave.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {leave.gatePass && (
                            <div className="flex items-center space-x-2">
                              <QrCode className="h-4 w-4" />
                              <span className="text-sm">{leave.gatePass}</span>
                            </div>
                          )}
                        </TableCell>
                        {canManageSecurity && (
                          <TableCell>
                            {leave.status === 'Pending' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleApproveLeave(leave.id)}
                              >
                                Approve
                              </Button>
                            )}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="visitors" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Visitor Management</CardTitle>
                <CardDescription>Track visitor registrations and check-ins</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Visitor Name</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Purpose</TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead>Status</TableHead>
                      {canManageSecurity && <TableHead>Actions</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visitors.map((visitor) => (
                      <TableRow key={visitor.id}>
                        <TableCell className="font-medium">{visitor.name}</TableCell>
                        <TableCell>{visitor.phone}</TableCell>
                        <TableCell>{visitor.purpose}</TableCell>
                        <TableCell>{getStudentName(visitor.studentId)}</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(visitor.status)}>
                            {visitor.status}
                          </Badge>
                        </TableCell>
                        {canManageSecurity && (
                          <TableCell>
                            {visitor.status === 'Pre-registered' && (
                              <Button 
                                size="sm" 
                                onClick={() => handleCheckInVisitor(visitor.id)}
                              >
                                Check In
                              </Button>
                            )}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Attendance Monitoring</CardTitle>
                <CardDescription>Track student entry/exit and roll call attendance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Entry/Exit Logs</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center p-2 border rounded">
                          <span>Mike Johnson</span>
                          <div className="flex items-center space-x-2">
                            <Badge className="bg-green-100 text-green-800">Entry</Badge>
                            <span className="text-sm text-gray-600">08:30 AM</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center p-2 border rounded">
                          <span>Sarah Wilson</span>
                          <div className="flex items-center space-x-2">
                            <Badge className="bg-red-100 text-red-800">Exit</Badge>
                            <span className="text-sm text-gray-600">07:45 PM</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Roll Call Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <span>Present:</span>
                          <span className="font-bold text-green-600">245</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Absent:</span>
                          <span className="font-bold text-red-600">5</span>
                        </div>
                        <div className="flex justify-between">
                          <span>On Leave:</span>
                          <span className="font-bold text-yellow-600">3</span>
                        </div>
                        <Button className="w-full mt-4">
                          Conduct Roll Call
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Security Monitoring</CardTitle>
                <CardDescription>Monitor security systems and emergency alerts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center space-x-2">
                        <Shield className="h-5 w-5" />
                        <span>CCTV Status</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Main Gate:</span>
                          <Badge className="bg-green-100 text-green-800">Online</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Corridors:</span>
                          <Badge className="bg-green-100 text-green-800">Online</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Common Areas:</span>
                          <Badge className="bg-green-100 text-green-800">Online</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Access Control</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Smart Locks:</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>RFID Readers:</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Biometric:</span>
                          <Badge className="bg-green-100 text-green-800">Active</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Emergency Systems</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Fire Alarms:</span>
                          <Badge className="bg-green-100 text-green-800">Normal</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Panic Buttons:</span>
                          <Badge className="bg-green-100 text-green-800">Ready</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span>Emergency Exits:</span>
                          <Badge className="bg-green-100 text-green-800">Clear</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}