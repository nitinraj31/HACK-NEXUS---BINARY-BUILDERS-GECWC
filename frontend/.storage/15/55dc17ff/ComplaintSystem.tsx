import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Plus, AlertTriangle, CheckCircle, Clock, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getStorageData, setStorageData, generateId, User, Complaint } from '@/lib/storage';

export default function ComplaintSystem() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredComplaints, setFilteredComplaints] = useState<Complaint[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [isComplaintOpen, setIsComplaintOpen] = useState(false);
  const [newComplaint, setNewComplaint] = useState({
    category: 'Plumbing',
    title: '',
    description: '',
    priority: 'Normal'
  });
  const navigate = useNavigate();

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate('/dashboard');
      return;
    }
    setCurrentUser(user);

    const allComplaints = getStorageData<Complaint>('hms_complaints');
    const allUsers = getStorageData<User>('hms_users');
    setComplaints(allComplaints);
    setUsers(allUsers);
    setFilteredComplaints(allComplaints);
  }, [navigate]);

  useEffect(() => {
    let filtered = complaints;
    
    if (filterStatus !== 'All') {
      filtered = filtered.filter(complaint => complaint.status === filterStatus);
    }
    
    if (filterCategory !== 'All') {
      filtered = filtered.filter(complaint => complaint.category === filterCategory);
    }
    
    // If user is a student, only show their complaints
    if (currentUser?.role === 'Student') {
      filtered = filtered.filter(complaint => complaint.studentId === currentUser.id);
    }
    
    setFilteredComplaints(filtered);
  }, [complaints, filterStatus, filterCategory, currentUser]);

  const handleSubmitComplaint = () => {
    if (!newComplaint.title || !newComplaint.description) {
      alert('Please fill in all required fields');
      return;
    }

    const complaint: Complaint = {
      id: generateId(),
      studentId: currentUser?.id || '',
      category: newComplaint.category as Complaint['category'],
      title: newComplaint.title,
      description: newComplaint.description,
      priority: newComplaint.priority as Complaint['priority'],
      status: 'Open',
      createdAt: new Date().toISOString()
    };

    const updatedComplaints = [...complaints, complaint];
    setComplaints(updatedComplaints);
    setStorageData('hms_complaints', updatedComplaints);
    setIsComplaintOpen(false);
    setNewComplaint({
      category: 'Plumbing',
      title: '',
      description: '',
      priority: 'Normal'
    });
    alert('Complaint submitted successfully');
  };

  const handleUpdateComplaintStatus = (complaintId: string, newStatus: Complaint['status']) => {
    const updatedComplaints = complaints.map(c => 
      c.id === complaintId 
        ? { 
            ...c, 
            status: newStatus,
            resolvedAt: newStatus === 'Resolved' ? new Date().toISOString() : c.resolvedAt,
            assignedTo: newStatus === 'In Progress' && !c.assignedTo ? 'Maintenance Staff' : c.assignedTo
          }
        : c
    );
    setComplaints(updatedComplaints);
    setStorageData('hms_complaints', updatedComplaints);
  };

  const getStudentName = (studentId: string) => {
    const student = users.find(u => u.id === studentId);
    return student ? student.name : 'Unknown Student';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open': return 'bg-red-100 text-red-800';
      case 'In Progress': return 'bg-yellow-100 text-yellow-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      case 'Closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Urgent': return 'bg-red-100 text-red-800';
      case 'High': return 'bg-orange-100 text-orange-800';
      case 'Normal': return 'bg-blue-100 text-blue-800';
      case 'Low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const canManageComplaints = currentUser?.role === 'Admin' || currentUser?.role === 'Warden' || currentUser?.role === 'Staff';

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Complaint & Maintenance System</h1>
              <p className="text-gray-600">Submit and track maintenance requests and complaints</p>
            </div>
          </div>
          <Dialog open={isComplaintOpen} onOpenChange={setIsComplaintOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Complaint
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Submit New Complaint</DialogTitle>
                <DialogDescription>Describe your issue and we'll assign it to the appropriate team</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={newComplaint.category} onValueChange={(value) => setNewComplaint({ ...newComplaint, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Plumbing">Plumbing</SelectItem>
                      <SelectItem value="Electricity">Electricity</SelectItem>
                      <SelectItem value="Cleaning">Cleaning</SelectItem>
                      <SelectItem value="Security">Security</SelectItem>
                      <SelectItem value="Mess">Mess</SelectItem>
                      <SelectItem value="WiFi">WiFi</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={newComplaint.priority} onValueChange={(value) => setNewComplaint({ ...newComplaint, priority: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Low">Low</SelectItem>
                      <SelectItem value="Normal">Normal</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={newComplaint.title}
                    onChange={(e) => setNewComplaint({ ...newComplaint, title: e.target.value })}
                    placeholder="Brief description of the issue"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newComplaint.description}
                    onChange={(e) => setNewComplaint({ ...newComplaint, description: e.target.value })}
                    placeholder="Detailed description of the problem"
                    rows={4}
                  />
                </div>
                <div className="flex space-x-2">
                  <Button onClick={handleSubmitComplaint} className="flex-1">
                    Submit Complaint
                  </Button>
                  <Button variant="outline" onClick={() => setIsComplaintOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Complaints</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{complaints.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Open Issues</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {complaints.filter(c => c.status === 'Open').length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {complaints.filter(c => c.status === 'In Progress').length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {complaints.filter(c => c.status === 'Resolved').length}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Complaint Management</CardTitle>
                <CardDescription>Track and resolve student complaints</CardDescription>
              </div>
              <div className="flex space-x-2">
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Categories</SelectItem>
                    <SelectItem value="Plumbing">Plumbing</SelectItem>
                    <SelectItem value="Electricity">Electricity</SelectItem>
                    <SelectItem value="Cleaning">Cleaning</SelectItem>
                    <SelectItem value="Security">Security</SelectItem>
                    <SelectItem value="Mess">Mess</SelectItem>
                    <SelectItem value="WiFi">WiFi</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Status</SelectItem>
                    <SelectItem value="Open">Open</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Resolved">Resolved</SelectItem>
                    <SelectItem value="Closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  {canManageComplaints && <TableHead>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredComplaints.map((complaint) => (
                  <TableRow key={complaint.id}>
                    <TableCell className="font-medium">{complaint.title}</TableCell>
                    <TableCell>{complaint.category}</TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(complaint.priority)}>
                        {complaint.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>{getStudentName(complaint.studentId)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(complaint.status)}>
                        {complaint.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{new Date(complaint.createdAt).toLocaleDateString()}</TableCell>
                    {canManageComplaints && (
                      <TableCell>
                        <div className="flex space-x-2">
                          {complaint.status === 'Open' && (
                            <Button 
                              size="sm" 
                              onClick={() => handleUpdateComplaintStatus(complaint.id, 'In Progress')}
                            >
                              Assign
                            </Button>
                          )}
                          {complaint.status === 'In Progress' && (
                            <Button 
                              size="sm" 
                              onClick={() => handleUpdateComplaintStatus(complaint.id, 'Resolved')}
                            >
                              Resolve
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}