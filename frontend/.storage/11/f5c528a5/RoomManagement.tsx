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
import { ArrowLeft, Plus, Edit, Users, Home, Search, Filter, CheckCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getStorageData, setStorageData, generateId, User, Room } from '@/lib/storage';

interface RoomChangeRequest {
  id: string;
  studentId: string;
  currentRoom: string;
  requestedRoom: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
}

export default function RoomManagement() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [filteredRooms, setFilteredRooms] = useState<Room[]>([]);
  const [changeRequests, setChangeRequests] = useState<RoomChangeRequest[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAllocationOpen, setIsAllocationOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate('/dashboard');
      return;
    }
    setCurrentUser(user);

    const allRooms = getStorageData<Room>('hms_rooms');
    const allUsers = getStorageData<User>('hms_users');
    setRooms(allRooms);
    setUsers(allUsers);
    setFilteredRooms(allRooms);

    const requests = getStorageData<RoomChangeRequest>('hms_room_requests');
    setChangeRequests(requests);
  }, [navigate]);

  useEffect(() => {
    let filtered = rooms;
    
    if (filterStatus !== 'All') {
      filtered = filtered.filter(room => room.status === filterStatus);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(room => 
        room.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        room.hostel.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredRooms(filtered);
  }, [rooms, filterStatus, searchTerm]);

  const handleAutoAllocation = () => {
    const availableRooms = rooms.filter(room => room.occupied < room.capacity);
    const unallocatedStudents = users.filter(user => user.role === 'Student' && !user.roomNumber);
    
    if (availableRooms.length === 0 || unallocatedStudents.length === 0) {
      alert('No available rooms or unallocated students found');
      return;
    }

    const updatedRooms = [...rooms];
    const updatedUsers = [...users];
    let allocated = 0;
    
    unallocatedStudents.forEach(student => {
      const suitableRoom = availableRooms.find(room => room.occupied < room.capacity);
      
      if (suitableRoom) {
        suitableRoom.students.push(student.id);
        suitableRoom.occupied += 1;
        if (suitableRoom.occupied >= suitableRoom.capacity) {
          suitableRoom.status = 'Occupied';
        }
        
        const userIndex = updatedUsers.findIndex(u => u.id === student.id);
        if (userIndex !== -1) {
          updatedUsers[userIndex].roomNumber = suitableRoom.number;
        }
        allocated++;
      }
    });
    
    setRooms(updatedRooms);
    setStorageData('hms_rooms', updatedRooms);
    setStorageData('hms_users', updatedUsers);
    setUsers(updatedUsers);
    alert(`Successfully allocated ${allocated} students to rooms`);
  };

  const handleManualAllocation = () => {
    if (!selectedStudent) {
      alert('Please select a student');
      return;
    }

    const availableRooms = rooms.filter(room => room.occupied < room.capacity);
    if (availableRooms.length === 0) {
      alert('No available rooms found');
      return;
    }

    const room = availableRooms[0];
    const updatedRooms = rooms.map(r => 
      r.id === room.id 
        ? { ...r, students: [...r.students, selectedStudent], occupied: r.occupied + 1, status: r.occupied + 1 >= r.capacity ? 'Occupied' : r.status }
        : r
    );
    
    const updatedUsers = users.map(u => 
      u.id === selectedStudent 
        ? { ...u, roomNumber: room.number }
        : u
    );

    setRooms(updatedRooms);
    setUsers(updatedUsers);
    setStorageData('hms_rooms', updatedRooms);
    setStorageData('hms_users', updatedUsers);
    setIsAllocationOpen(false);
    setSelectedStudent('');
    alert('Student allocated successfully');
  };

  const getStudentName = (studentId: string) => {
    const student = users.find(u => u.id === studentId);
    return student ? student.name : 'Unknown Student';
  };

  const getRoomStatusColor = (status: string) => {
    switch (status) {
      case 'Available': return 'bg-green-100 text-green-800';
      case 'Occupied': return 'bg-blue-100 text-blue-800';
      case 'Maintenance': return 'bg-red-100 text-red-800';
      case 'Reserved': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const unallocatedStudents = users.filter(u => u.role === 'Student' && !u.roomNumber);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Room Management</h1>
              <p className="text-gray-600">Manage room allocation, inventory, and inspections</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button onClick={handleAutoAllocation}>
              <Users className="h-4 w-4 mr-2" />
              Auto Allocate
            </Button>
            <Dialog open={isAllocationOpen} onOpenChange={setIsAllocationOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Manual Allocation
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Manual Room Allocation</DialogTitle>
                  <DialogDescription>Assign a student to an available room</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Select Student</Label>
                    <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose unallocated student" />
                      </SelectTrigger>
                      <SelectContent>
                        {unallocatedStudents.map(student => (
                          <SelectItem key={student.id} value={student.id}>
                            {student.name} ({student.studentId})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleManualAllocation} className="w-full">
                    Allocate to Best Available Room
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs defaultValue="rooms" className="space-y-6">
          <TabsList>
            <TabsTrigger value="rooms">Room Directory</TabsTrigger>
            <TabsTrigger value="allocation">Allocation System</TabsTrigger>
            <TabsTrigger value="requests">Change Requests</TabsTrigger>
            <TabsTrigger value="inspection">Inspection</TabsTrigger>
          </TabsList>

          <TabsContent value="rooms" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Room Directory</CardTitle>
                    <CardDescription>Overview of all hostel rooms and their status</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Search rooms..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-64"
                    />
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All Status</SelectItem>
                        <SelectItem value="Available">Available</SelectItem>
                        <SelectItem value="Occupied">Occupied</SelectItem>
                        <SelectItem value="Maintenance">Maintenance</SelectItem>
                        <SelectItem value="Reserved">Reserved</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Room Number</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Hostel</TableHead>
                      <TableHead>Occupancy</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Rent</TableHead>
                      <TableHead>Students</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRooms.map((room) => (
                      <TableRow key={room.id}>
                        <TableCell className="font-medium">{room.number}</TableCell>
                        <TableCell>{room.type}</TableCell>
                        <TableCell>{room.hostel}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span>{room.occupied}/{room.capacity}</span>
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${(room.occupied / room.capacity) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getRoomStatusColor(room.status)}>
                            {room.status}
                          </Badge>
                        </TableCell>
                        <TableCell>₹{room.rent.toLocaleString()}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {room.students.map(studentId => (
                              <div key={studentId} className="text-sm">
                                {getStudentName(studentId)}
                              </div>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="allocation" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Allocation Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Rooms:</span>
                      <span className="font-bold">{rooms.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Occupied:</span>
                      <span className="font-bold text-blue-600">{rooms.filter(r => r.status === 'Occupied').length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Available:</span>
                      <span className="font-bold text-green-600">{rooms.filter(r => r.status === 'Available').length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Unallocated Students:</span>
                      <span className="font-bold text-orange-600">{unallocatedStudents.length}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Priority Allocation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Merit-based Priority
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Special Category
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Physically Challenged
                    </Button>
                    <Button variant="outline" className="w-full justify-start">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Distance-based
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Furniture Inventory</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Beds:</span>
                      <span>456/500</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Study Tables:</span>
                      <span>445/500</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cupboards:</span>
                      <span>432/500</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Chairs:</span>
                      <span>467/500</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="requests" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Room Change Requests</CardTitle>
                <CardDescription>Manage student room change requests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500">
                  <Home className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No room change requests at the moment</p>
                  <p className="text-sm">Students can submit requests through their portal</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inspection" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Digital Room Inspection</CardTitle>
                <CardDescription>Conduct room inspections and maintain records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-4">Inspection Checklist</h4>
                    <div className="space-y-3">
                      {['Bed condition', 'Study table', 'Cupboard', 'Electrical fittings', 'Plumbing', 'Windows', 'Walls & Paint', 'Cleanliness'].map((item) => (
                        <div key={item} className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-4">Recent Inspections</h4>
                    <div className="space-y-3">
                      <div className="p-3 border rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">Room A-201</p>
                            <p className="text-sm text-gray-600">Check-in inspection</p>
                          </div>
                          <Badge className="bg-green-100 text-green-800">Passed</Badge>
                        </div>
                      </div>
                      <div className="p-3 border rounded-lg">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">Room B-101</p>
                            <p className="text-sm text-gray-600">Maintenance check</p>
                          </div>
                          <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}