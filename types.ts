
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export interface Merchant {
  name: string;
  risk: number;
  category: string;
}

export interface Transaction {
  id: string;
  timestamp: string;
  amount: number;
  merchant: string;
  location: string;
  locationRisk: number; // 0-1
  merchantRisk: number; // 0-1
  pinAttempts: number;
  status: 'SAFE' | 'FRAUD';
  riskLevel: RiskLevel;
  probability: number;
  explanation?: {
    redFlags: string[];
    featureContributions: { feature: string; weight: number }[];
  };
}

export interface User {
  username: string;
  role: UserRole;
  isAuthenticated: boolean;
}

export interface AuthState {
  user: User | null;
  failedAttempts: number; // Login failures
  failedPinAttempts: number; // Internal transaction PIN failures
  isLocked: boolean;
}
