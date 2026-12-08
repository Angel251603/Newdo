export type UserRole = 'client' | 'stylist';

export interface UserProfile {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  avatar?: string;
}

export interface StylistProfile extends UserProfile {
  specialty: string[];
  priceRange: { min: number; max: number };
  location: string;
  bio: string;
  portfolio: string[];
  rating: number;
}

export interface ClientProfile extends UserProfile {
  budget: { min: number; max: number };
  stylePreferences: string[];
  location: string;
}