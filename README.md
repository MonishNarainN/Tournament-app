# Tournament Booking System

A full-stack tournament management application with digital payment integration.

## Features

- **User Authentication**: Register and login for users and admins
- **Tournament Management**: Create, view, and manage tournaments
- **Digital Payments**: 100% online payment processing
- **Admin Dashboard**: Comprehensive admin controls and statistics
- **User Dashboard**: Personal tournament history and booking

## Tech Stack

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React with TypeScript
- Vite for development
- Tailwind CSS for styling
- Shadcn/ui components
- React Query for data fetching
- React Router for navigation

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd tournament-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the `tournament-backend` directory:
```env
MONGO_URI=mongodb://127.0.0.1:27017/tournamentDB
JWT_SECRET=your_jwt_secret_here
PORT=5000
FRONTEND_URL=http://localhost:5173
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd tournament-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

### Quick Start (Windows)

Use the provided batch file to start both servers:
```bash
start-dev.bat
```

## API Endpoints

### Authentication
- `POST /api/users/register` - User registration
- `POST /api/users/login` - User login
- `POST /api/admin/login` - Admin login
- `GET /api/users/profile` - Get user profile (protected)

### Tournaments
- `GET /api/tournaments` - Get all tournaments
- `GET /api/tournaments/:id` - Get tournament by ID
- `POST /api/tournaments` - Create tournament (admin only)
- `PUT /api/tournaments/:id` - Update tournament (admin only)
- `DELETE /api/tournaments/:id` - Delete tournament (admin only)
- `POST /api/tournaments/:id/join` - Join tournament (user only)
- `POST /api/tournaments/:id/leave` - Leave tournament (user only)

### Payments
- `POST /api/payments` - Create payment
- `GET /api/payments` - Get all payments (admin only)
- `GET /api/payments/user` - Get user payments
- `GET /api/payments/:id` - Get payment by ID
- `PUT /api/payments/:id/status` - Update payment status (admin only)

### Admin
- `GET /api/admin/stats` - Get admin statistics

## Database Schema

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  role: 'user' | 'admin',
  tournamentsJoined: Number,
  totalSpent: Number,
  wins: Number
}
```

### Tournament
```javascript
{
  title: String,
  description: String,
  date: Date,
  time: String,
  location: String,
  price: Number,
  maxParticipants: Number,
  participants: [User],
  status: 'upcoming' | 'active' | 'completed' | 'cancelled',
  rules: [String],
  prizePool: Number,
  organizer: String
}
```

### Payment
```javascript
{
  user: ObjectId (ref: User),
  tournament: ObjectId (ref: Tournament),
  amount: Number,
  status: 'Pending' | 'Completed' | 'Failed' | 'Refunded',
  paymentMethod: 'UPI' | 'Card' | 'Wallet' | 'Net Banking',
  transactionId: String,
  paymentDate: Date
}
```

## Usage

1. **User Registration**: Visit the homepage and sign up as a user
2. **Admin Access**: Use admin credentials to access admin dashboard
3. **Tournament Booking**: Browse available tournaments and book slots
4. **Payment Processing**: Complete payments digitally through the platform
5. **Tournament Management**: Admins can create, update, and manage tournaments

## Development

### Backend Development
- The backend uses nodemon for auto-restart during development
- API endpoints are organized by feature in separate route files
- Middleware handles authentication and authorization

### Frontend Development
- React Query provides caching and synchronization for API calls
- Context API manages authentication state
- Custom hooks abstract data fetching logic
- TypeScript ensures type safety

## Production Deployment

1. Set production environment variables
2. Build the frontend: `npm run build`
3. Use a process manager like PM2 for the backend
4. Set up MongoDB Atlas or similar cloud database
5. Configure reverse proxy (nginx) for production

## License

This project is licensed under the MIT License.
