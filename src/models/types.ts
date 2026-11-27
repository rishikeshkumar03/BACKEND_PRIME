export type VehicleCategory = 'SUV' | 'SEDAN' | 'MINI';

export type ServiceType = 'local' | 'outstation' | 'rental';

export type TripType = 'one-way' | 'round-trip';

export type BookingStatus = 'new' | 'pending' | 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  referenceId: string;
  customerName: string;
  mobileNumber: string;
  whatsappNumber: string;
  email?: string;
  serviceType: ServiceType;
  vehicleCategory: VehicleCategory;
  preferredVehicle?: string;
  pickupLocation: string;
  dropLocation: string;
  viaLocations?: string[];
  journeyDate: string;
  pickupTime: string;
  passengers: number;
  tripType: TripType;
  returnDate?: string;
  additionalRequirements?: string;
  estimatedDistance?: string;
  estimatedDuration?: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  adminNotes?: string;
  notificationStatus?: {
    evolutionAttempted: boolean;
    evolutionSuccess: boolean;
    sentTo?: string[];
    error?: string;
  };
}

export interface Vehicle {
  id: string;
  name: string;
  category: VehicleCategory;
  image: string;
  seats: number;
  luggage: number;
  transmission: 'Manual' | 'Automatic';
  fuel: 'Diesel' | 'Petrol' | 'CNG';
  ac: boolean;
  features: string[];
  isAvailable: boolean;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export interface OwnerConfig {
  owner1Name: string;
  owner1Phone: string;
  owner1Whatsapp: string;
  owner2Name: string;
  owner2Phone: string;
  owner2Whatsapp: string;
  updatedAt: string;
}

export interface EvolutionConfig {
  apiUrl: string;
  apiKey: string;
  instanceName: string;
  autoNotify: boolean;
  connected?: boolean;
  lastChecked?: string;
}

export interface AuditLog {
  id: string;
  ownerName: string;
  ownerPhone: string;
  action: string;
  details: string;
  timestamp: string;
  ip: string;
}

export interface DatabaseSchema {
  bookings: Booking[];
  vehicles: Vehicle[];
  ownerConfig: OwnerConfig;
  evolutionConfig: EvolutionConfig;
  auditLogs: AuditLog[];
}

export interface AuthUser {
  name: string;
  phone: string;
}
