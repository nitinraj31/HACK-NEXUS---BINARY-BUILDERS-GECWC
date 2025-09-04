// Storage utilities and mock data for Hostel Management System

export interface User {
  id: string;
  username: string;
  password: string;
  role: 'Admin' | 'Warden' | 'Student' | 'Staff' | 'Accountant' | 'Security';
  name: string;
  email: string;
  phone: string;
  department?: string;
  year?: string;
  roomNumber?: string;
  studentId?: string;
  isActive: boolean;
  lastLogin?: string;
}

export interface Room {
  id: string;
  number: string;
  type: 'Single' | 'Double' | 'Triple' | 'Quad';
  floor: number;
  hostel: string;
  capacity: number;
  occupied: number;
  students: string[];
  furniture: string[];
  status: 'Available' | 'Occupied' | 'Maintenance' | 'Reserved';
  rent: number;
}

export interface Payment {
  id: string;
  studentId: string;
  type: 'Room Rent' | 'Mess Fee' | 'Laundry' | 'Security Deposit' | 'Electricity' | 'Fine';
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'Pending' | 'Paid' | 'Overdue' | 'Partial';
  installments?: number;
  paidAmount?: number;
}

export interface Complaint {
  id: string;
  studentId: string;
  category: 'Plumbing' | 'Electricity' | 'Cleaning' | 'Security' | 'Mess' | 'WiFi' | 'Other';
  title: string;
  description: string;
  priority: 'Low' | 'Normal' | 'High' | 'Urgent';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  assignedTo?: string;
  createdAt: string;
  resolvedAt?: string;
  feedback?: string;
  rating?: number;
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approvedBy?: string;
  gatePass?: string;
  parentNotified: boolean;
}

export interface Visitor {
  id: string;
  name: string;
  phone: string;
  purpose: string;
  studentId: string;
  checkIn?: string;
  checkOut?: string;
  status: 'Pre-registered' | 'Checked In' | 'Checked Out';
  photo?: string;
}

export interface MealBooking {
  id: string;
  studentId: string;
  date: string;
  meals: ('Breakfast' | 'Lunch' | 'Dinner')[];
  dietType: 'Veg' | 'Non-Veg' | 'Jain' | 'Special';
  specialRequests?: string;
}

// Initialize mock data
export const initializeMockData = () => {
  if (!localStorage.getItem('hms_users')) {
    const mockUsers: User[] = [
      {
        id: '1',
        username: 'admin',
        password: 'admin123',
        role: 'Admin',
        name: 'John Administrator',
        email: 'admin@hostel.edu',
        phone: '+1234567890',
        isActive: true
      },
      {
        id: '2',
        username: 'warden1',
        password: 'warden123',
        role: 'Warden',
        name: 'Sarah Wilson',
        email: 'warden@hostel.edu',
        phone: '+1234567891',
        department: 'Hostel Management',
        isActive: true
      },
      {
        id: '3',
        username: 'student1',
        password: 'student123',
        role: 'Student',
        name: 'Mike Johnson',
        email: 'mike@student.edu',
        phone: '+1234567892',
        year: '2nd Year',
        roomNumber: 'A-201',
        studentId: 'ST001',
        isActive: true
      },
      {
        id: '4',
        username: 'security1',
        password: 'security123',
        role: 'Security',
        name: 'Robert Guard',
        email: 'security@hostel.edu',
        phone: '+1234567893',
        department: 'Security',
        isActive: true
      }
    ];
    localStorage.setItem('hms_users', JSON.stringify(mockUsers));
  }

  if (!localStorage.getItem('hms_rooms')) {
    const mockRooms: Room[] = [
      {
        id: '1',
        number: 'A-201',
        type: 'Double',
        floor: 2,
        hostel: 'Block A',
        capacity: 2,
        occupied: 1,
        students: ['3'],
        furniture: ['Bed 1', 'Bed 2', 'Study Table 1', 'Study Table 2', 'Cupboard 1', 'Cupboard 2'],
        status: 'Occupied',
        rent: 5000
      },
      {
        id: '2',
        number: 'A-202',
        type: 'Double',
        floor: 2,
        hostel: 'Block A',
        capacity: 2,
        occupied: 0,
        students: [],
        furniture: ['Bed 1', 'Bed 2', 'Study Table 1', 'Study Table 2', 'Cupboard 1', 'Cupboard 2'],
        status: 'Available',
        rent: 5000
      },
      {
        id: '3',
        number: 'B-101',
        type: 'Single',
        floor: 1,
        hostel: 'Block B',
        capacity: 1,
        occupied: 0,
        students: [],
        furniture: ['Bed', 'Study Table', 'Cupboard', 'Chair'],
        status: 'Available',
        rent: 7000
      }
    ];
    localStorage.setItem('hms_rooms', JSON.stringify(mockRooms));
  }

  if (!localStorage.getItem('hms_payments')) {
    const mockPayments: Payment[] = [
      {
        id: '1',
        studentId: '3',
        type: 'Room Rent',
        amount: 5000,
        dueDate: '2024-09-01',
        status: 'Paid',
        paidDate: '2024-08-28',
        paidAmount: 5000
      },
      {
        id: '2',
        studentId: '3',
        type: 'Mess Fee',
        amount: 3000,
        dueDate: '2024-09-01',
        status: 'Pending'
      }
    ];
    localStorage.setItem('hms_payments', JSON.stringify(mockPayments));
  }

  if (!localStorage.getItem('hms_complaints')) {
    const mockComplaints: Complaint[] = [
      {
        id: '1',
        studentId: '3',
        category: 'Plumbing',
        title: 'Leaking Tap in Room A-201',
        description: 'The bathroom tap is continuously leaking water',
        priority: 'Normal',
        status: 'In Progress',
        assignedTo: 'Maintenance Staff',
        createdAt: '2024-08-28T10:00:00Z'
      },
      {
        id: '2',
        studentId: '3',
        category: 'WiFi',
        title: 'Slow Internet Connection',
        description: 'Internet speed is very slow in Block A',
        priority: 'Low',
        status: 'Open',
        createdAt: '2024-08-29T09:00:00Z'
      }
    ];
    localStorage.setItem('hms_complaints', JSON.stringify(mockComplaints));
  }

  // Initialize other mock data
  if (!localStorage.getItem('hms_leaves')) {
    localStorage.setItem('hms_leaves', JSON.stringify([]));
  }
  if (!localStorage.getItem('hms_visitors')) {
    localStorage.setItem('hms_visitors', JSON.stringify([]));
  }
  if (!localStorage.getItem('hms_meals')) {
    localStorage.setItem('hms_meals', JSON.stringify([]));
  }
};

// Storage utilities
export const getStorageData = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

export const setStorageData = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const getCurrentUser = (): User | null => {
  const userData = localStorage.getItem('hms_current_user');
  return userData ? JSON.parse(userData) : null;
};

export const setCurrentUser = (user: User | null): void => {
  if (user) {
    localStorage.setItem('hms_current_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('hms_current_user');
  }
};

// Authentication
export const authenticateUser = (username: string, password: string): User | null => {
  const users = getStorageData<User>('hms_users');
  const user = users.find(u => u.username === username && u.password === password && u.isActive);
  if (user) {
    user.lastLogin = new Date().toISOString();
    setStorageData('hms_users', users);
    setCurrentUser(user);
  }
  return user || null;
};

export const logout = (): void => {
  setCurrentUser(null);
};

// Generate unique IDs
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};