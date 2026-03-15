const API_BASE_URL = 'http://localhost:5000/api';

// Types
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin';
  tournamentsJoined?: number;
  totalSpent?: number;
  wins?: number;
}

export interface Tournament {
  _id: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  location: string;
  price: number;
  maxParticipants: number;
  participants: User[];
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  rules?: string[];
  prizePool?: number;
  organizer?: string;
}

export interface Payment {
  _id: string;
  user: User;
  tournament: Tournament;
  amount: number;
  status: 'Pending' | 'Completed' | 'Failed' | 'Refunded';
  paymentMethod?: string;
  transactionId?: string;
  paymentDate?: string;
  cashfreeOrderId?: string;
  cashfreePaymentId?: string;
  cashfreePaymentStatus?: string;
  cashfreePaymentMethod?: string;
  cashfreePaymentUrl?: string;
  paymentUrl?: string;
  orderId?: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface CreateTournamentData {
  title: string;
  description?: string;
  date: string;
  time?: string;
  location: string;
  price: number;
  maxParticipants: number;
  rules?: string[];
  prizePool?: number;
  organizer?: string;
}

export interface CreatePaymentData {
  tournamentId: string;
  amount: number;
  paymentMethod?: string;
}

// API Client
class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Handle different types of options.headers
    if (options.headers) {
      if (Array.isArray(options.headers)) {
        // Convert array of tuples to object
        options.headers.forEach(([key, value]) => {
          headers[key] = value;
        });
      } else if (typeof options.headers === 'object' && options.headers !== null) {
        // Spread object headers
        Object.assign(headers, options.headers);
      } else if (typeof options.headers === 'string') {
        // If it's a string, we'll let fetch handle it
        // but we'll still add our Content-Type
      }
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API Error:', {
        status: response.status,
        statusText: response.statusText,
        url,
        error: errorText
      });
      const error = await response.json().catch(() => ({ message: 'Network error' }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // User endpoints
  async register(data: RegisterData): Promise<LoginResponse> {
    return this.request<LoginResponse>('/users/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: LoginData): Promise<LoginResponse> {
    return this.request<LoginResponse>('/users/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getProfile(): Promise<User> {
    return this.request<User>('/users/profile');
  }

  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/users');
  }

  // Tournament endpoints
  async getTournaments(): Promise<Tournament[]> {
    return this.request<Tournament[]>('/tournaments');
  }

  async getTournament(id: string): Promise<Tournament> {
    return this.request<Tournament>(`/tournaments/${id}`);
  }

  async createTournament(data: CreateTournamentData): Promise<Tournament> {
    return this.request<Tournament>('/tournaments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTournament(id: string, data: Partial<CreateTournamentData>): Promise<Tournament> {
    return this.request<Tournament>(`/tournaments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTournament(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/tournaments/${id}`, {
      method: 'DELETE',
    });
  }

  async joinTournament(id: string): Promise<Tournament> {
    return this.request<Tournament>(`/tournaments/${id}/join`, {
      method: 'POST',
    });
  }

  async leaveTournament(id: string): Promise<Tournament> {
    return this.request<Tournament>(`/tournaments/${id}/leave`, {
      method: 'POST',
    });
  }

  // Payment endpoints
  async createPayment(data: CreatePaymentData): Promise<Payment> {
    return this.request<Payment>('/payments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPayments(): Promise<Payment[]> {
    return this.request<Payment[]>('/payments');
  }

  async getUserPayments(): Promise<Payment[]> {
    return this.request<Payment[]>('/payments/user');
  }

  async getPayment(id: string): Promise<Payment> {
    return this.request<Payment>(`/payments/${id}`);
  }

  async updatePaymentStatus(id: string, status: string): Promise<Payment> {
    return this.request<Payment>(`/payments/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async verifyPayment(orderId: string): Promise<Payment> {
    return this.request<Payment>(`/payments/verify/${orderId}`);
  }

  // Admin endpoints
  async adminLogin(data: LoginData): Promise<LoginResponse> {
    return this.request<LoginResponse>('/users/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAdminStats(): Promise<{
    usersCount: number;
    tournamentsCount: number;
    paymentsCount: number;
    revenue: number;
  }> {
    return this.request('/admin/stats');
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
