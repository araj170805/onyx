export type AppPortal = 'traveller' | 'vendor' | 'admin';

export type TravellerPage =
  | 'home'
  | 'destinations'
  | 'destination-detail'
  | 'stays'
  | 'stay-detail'
  | 'transport'
  | 'guides'
  | 'guide-detail'
  | 'food'
  | 'food-detail'
  | 'experiences'
  | 'planner'
  | 'ai-assistant'
  | 'my-trips'
  | 'trip-detail'
  | 'checkout'
  | 'how-it-works'
  | 'profile';

export type BookingStatus =
  | 'Draft'
  | 'Pending vendor'
  | 'Awaiting payment'
  | 'Confirmed'
  | 'In progress'
  | 'Completed'
  | 'Rejected'
  | 'Expired'
  | 'Cancelled'
  | 'Refund pending'
  | 'Refunded'
  | 'Disputed';

export type PhaseTag = 'Phase 1 · MVP' | 'Phase 2' | 'Phase 3';

export type WorkflowType = 'manual' | 'vendor-assisted' | 'api-simulated';

export type DestinationCategory = 'Nature' | 'Heritage' | 'Adventure' | 'Spiritual' | 'Leisure';

export interface Destination {
  id: string;
  name: string;
  state: string;
  region: 'East' | 'North' | 'West' | 'Himalayas' | 'Coast';
  categories: DestinationCategory[];
  tagline: string;
  description: string;
  editorialIntro: string;
  bestTime: string;
  climateNote: string;
  nearestHub: string;
  heroImage: string;
  gallery: string[];
  highlights: string[];
  thingsToDo: string[];
  coordinates: { lat: number; lng: number; mapX: number; mapY: number };
  featured: boolean;
  popularScore: number;
  phase: PhaseTag;
}

export type TripType = 'individual' | 'couple' | 'family' | 'group';

export interface TravellerParty {
  tripType: TripType;
  adults: number;
  children: number;
  childAges: number[];
}

export type StayCategory =
  | 'Cottage'
  | 'Villa'
  | '1 BHK'
  | '2 BHK Duplex'
  | 'Hotel'
  | 'Resort'
  | 'Hostel'
  | 'Homestay'
  | 'Guest House';

export interface RoomOption {
  id: string;
  name: string;
  occupancy: number;
  bedType: string;
  sizeSqFt: number;
  pricePerNight: number;
  availableRooms: number;
  perks: string[];
  extraBedAvailable?: boolean;
  interconnected?: boolean;
}

export interface ReviewItem {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
  demoLabel: boolean;
}

export interface Stay {
  id: string;
  destinationId: string;
  vendorId: string;
  name: string;
  type: StayCategory;
  location: string;
  shortDescription: string;
  overview: string;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  amenities: string[];
  availabilityLabel: string;
  images: string[];
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  maxOccupancy: number;
  bedrooms?: number;
  bathrooms?: number;
  suitableFor: TripType[];
  childPolicy: string;
  rooms: RoomOption[];
  reviews: ReviewItem[];
  featured: boolean;
  popularity: number;
}

export type VehicleCategory =
  | 'Auto'
  | 'Sedan'
  | 'SUV'
  | 'Tempo Traveller'
  | 'Local cab'
  | 'Outstation taxi';

export interface Vehicle {
  id: string;
  vendorId: string;
  destinationId: string;
  name: string;
  category: VehicleCategory;
  operatorName: string;
  driverName: string;
  driverPhone: string;
  seatingCapacity: number;
  luggageCapacity: string;
  ac: boolean;
  baseFare: number;
  perKmRate: number;
  sampleRoute: string;
  sampleDistanceKm: number;
  sampleEstimateFare: number;
  image: string;
  features: string[];
  rating: number;
  available: boolean;
  recommendedMinPax?: number;
  recommendedMaxPax?: number;
  suitableFor?: TripType[];
}

export interface Guide {
  id: string;
  vendorId: string;
  destinationId: string;
  name: string;
  avatar: string;
  languages: string[];
  specialities: string[];
  experienceYears: number;
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  dailyRate: number;
  about: string;
  expertiseAreas: string[];
  availableSlots: string[];
  reviews: ReviewItem[];
  verified: boolean;
  maxGroupSize?: number;
  suitableFor?: TripType[];
}

export type RestaurantCategory =
  | 'Local cuisine'
  | 'Fine dining'
  | 'Cafes'
  | 'Family restaurants'
  | 'Street food experiences';

export interface Restaurant {
  id: string;
  destinationId: string;
  vendorId: string;
  name: string;
  category: RestaurantCategory;
  cuisine: string;
  location: string;
  openingHours: string;
  rating: number;
  priceCategory: '₹' | '₹₹' | '₹₹₹';
  avgCostForTwo: number;
  supportsReservation: boolean;
  description: string;
  images: string[];
  menuPreview: { item: string; price: number; note: string }[];
  timeSlots: string[];
  phase: PhaseTag;
  suitableFor?: TripType[];
  diningTags?: string[];
}

export interface Attraction {
  id: string;
  destinationId: string;
  name: string;
  location: string;
  category: DestinationCategory;
  description: string;
  openingHours: string;
  entryFee: string;
  suggestedDuration: string;
  bestTime: string;
  image: string;
  suitableFor?: TripType[];
  childAgeNote?: string;
}

export interface Activity {
  id: string;
  destinationId: string;
  vendorId: string;
  name: string;
  category: DestinationCategory;
  description: string;
  dateLabel: string;
  timeSlots: string[];
  duration: string;
  samplePrice: number;
  image: string;
  phase: PhaseTag;
  suitableFor?: TripType[];
  childAgeNote?: string;
}

export type ServiceType = 'stay' | 'transport' | 'guide' | 'restaurant' | 'activity';

export interface ItineraryItem {
  id: string;
  day: number;
  time: string;
  durationMinutes: number;
  title: string;
  location: string;
  travelNote?: string;
  category: ServiceType | 'attraction' | 'custom';
  linkedServiceId?: string;
  linkedServiceName?: string;
  estimatedCost: number;
}

export interface TripBookingItem {
  id: string;
  tripId: string;
  serviceType: ServiceType | 'attraction';
  serviceId: string;
  vendorId: string;
  title: string;
  subtitle: string;
  dateRange: string;
  quantityLabel: string;
  capacityInfo?: string;
  occupancyLimit?: number;
  basePrice: number;
  taxes: number;
  totalAmount: number;
  status: BookingStatus;
  workflowType: WorkflowType;
  voucherCode?: string;
  contactPerson?: string;
  contactPhone?: string;
  notes?: string;
  createdAt: string;
}

export interface Trip {
  id: string;
  title: string;
  destinationId: string;
  destinationName: string;
  startDate: string;
  endDate: string;
  travellersCount: number;
  party?: TravellerParty;
  interests: string[];
  budgetTier: 'Essential' | 'Signature' | 'Luxury';
  status: 'Upcoming' | 'Current' | 'Past' | 'Draft';
  approvedByTraveller: boolean;
  items: ItineraryItem[];
  bookings: TripBookingItem[];
  paymentStatus: 'Unpaid' | 'Partial' | 'Paid' | 'Failed' | 'Refunded';
  createdAt: string;
}

export type VendorCategory =
  | 'Hotels & Resorts'
  | 'Hostels & Homestays'
  | 'Villa Operators'
  | 'Transport Providers'
  | 'Drivers'
  | 'Local Guides'
  | 'Restaurants'
  | 'Activity Operators';

export interface VendorDocument {
  id: string;
  name: string;
  docType: string;
  uploadedAt: string;
  previewSummary: string;
}

export interface Vendor {
  id: string;
  businessName: string;
  category: VendorCategory;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  destinationId: string;
  servicesSummary: string;
  verificationStatus: 'Pending' | 'Verified' | 'Rejected';
  documents: VendorDocument[];
  rating: number;
  earnings: number;
  workflowPreference: WorkflowType;
  joinedAt: string;
}

export interface SupportTicket {
  id: string;
  travellerName: string;
  tripId?: string;
  subject: string;
  category: 'Booking' | 'Payment & Refund' | 'Vendor Coordination' | 'Itinerary Help';
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Review' | 'Resolved';
  assignedTo: string;
  messages: { sender: 'Traveller' | 'ONYX Ops'; text: string; time: string }[];
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  channel: 'Email' | 'SMS' | 'WhatsApp (Phase 2)' | 'Push (Phase 2)' | 'In-App';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetRole: AppPortal;
}

export interface RefundRequest {
  id: string;
  bookingId: string;
  tripId: string;
  travellerName: string;
  serviceTitle: string;
  amount: number;
  reason: string;
  status: 'Refund pending' | 'Refunded' | 'Rejected';
  createdAt: string;
}

export interface WorkflowLog {
  id: string;
  mode: WorkflowType | 'exception';
  title: string;
  stepDescription: string;
  status: 'success' | 'pending' | 'warning' | 'error';
  timestamp: string;
}

export interface TravellerProfile {
  name: string;
  email: string;
  phone: string;
  homeCity: string;
  preferredPace: 'Relaxed' | 'Balanced' | 'Active';
  dietaryPreference: string;
  savedDestinationIds: string[];
  savedStayIds: string[];
  savedRestaurantIds: string[];
  savedGuideIds: string[];
  savedAttractionIds: string[];
  savedActivityIds: string[];
  demoNote: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  city: string;
  tripsCount: number;
  status: 'Active' | 'Flagged';
  joinedAt: string;
}

export interface SearchFilters {
  destinationQuery: string;
  checkIn: string;
  checkOut: string;
  travellers: number;
  party: TravellerParty;
  budget: 'Any' | 'Under ₹5,000' | '₹5,000 – ₹12,000' | '₹12,000+';
}
