# Hostel Management System Backend

This is the backend server for the Hostel Management System, built with Node.js, Express, and MongoDB.

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Copy `.env` file and update the values as needed
   - Make sure MongoDB is running locally or update `MONGODB_URI` to your MongoDB connection string

4. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Payments
- `GET /api/payments` - Get all payments
- `GET /api/payments/:id` - Get payment by ID
- `POST /api/payments` - Create new payment
- `PATCH /api/payments/:id` - Update payment
- `DELETE /api/payments/:id` - Delete payment

## Database Schema

### User
- name: String (required)
- email: String (required, unique)
- password: String (required)
- role: String (enum: ['Admin', 'Student', 'Staff'])
- studentId: String (unique)
- roomNumber: String
- phone: String
- address: String
- isActive: Boolean

### Payment
- studentId: ObjectId (ref: User)
- type: String (enum: ['Room Rent', 'Mess Fee', 'Security Deposit', 'Other'])
- amount: Number (required)
- paidAmount: Number
- dueDate: Date (required)
- paidDate: Date
- status: String (enum: ['Pending', 'Paid', 'Overdue', 'Partial'])
- paymentMethod: String (enum: ['Cash', 'Bank Transfer', 'UPI', 'Card'])

## Environment Variables

- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Environment (development/production)

## Development

- Use `npm run dev` for development with nodemon
- Use `npm start` for production
