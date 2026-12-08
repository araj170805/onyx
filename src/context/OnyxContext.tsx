import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Activity,
  AppPortal,
  Attraction,
  BookingStatus,
  DemoUser,
  Destination,
  Guide,
  ItineraryItem,
  NotificationItem,
  RefundRequest,
  Restaurant,
  SearchFilters,
  ServiceType,
  Stay,
  StayCategory,
  SupportTicket,
  TravellerPage,
  TravellerParty,
  TravellerProfile,
  Trip,
  TripBookingItem,
  TripType,
  Vehicle,
  Vendor,
  VendorCategory,
  WorkflowLog,
  WorkflowType,
} from '../types/onyx';
import {
  INITIAL_ACTIVITIES,
  INITIAL_ATTRACTIONS,
  INITIAL_DEMO_USERS,
  INITIAL_DESTINATIONS,
  INITIAL_GUIDES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILE,
  INITIAL_REFUNDS,
  INITIAL_RESTAURANTS,
  INITIAL_STAYS,
  INITIAL_TICKETS,
  INITIAL_TRIPS,
  INITIAL_VEHICLES,
  INITIAL_VENDORS,
  INITIAL_WORKFLOW_LOGS,
} from '../data/mockData';

const STORAGE_KEY = 'onyx_platform_demo_v1';

interface PersistedState {
  destinations: Destination[];
  stays: Stay[];
  vehicles: Vehicle[];
  guides: Guide[];
  restaurants: Restaurant[];
  attractions: Attraction[];
  activities: Activity[];
  trips: Trip[];
  vendors: Vendor[];
  tickets: SupportTicket[];
  notifications: NotificationItem[];
  refunds: RefundRequest[];
  profile: TravellerProfile;
  demoUsers: DemoUser[];
  workflowLogs: WorkflowLog[];
  activeVendorId: string;
  travellerParty: TravellerParty;
}

const DEFAULT_PARTY: TravellerParty = {
  tripType: 'couple',
  adults: 2,
  children: 0,
  childAges: [],
};

const getInitialPersistedState = (): PersistedState => ({
  destinations: INITIAL_DESTINATIONS,
  stays: INITIAL_STAYS,
  vehicles: INITIAL_VEHICLES,
  guides: INITIAL_GUIDES,
  restaurants: INITIAL_RESTAURANTS,
  attractions: INITIAL_ATTRACTIONS,
  activities: INITIAL_ACTIVITIES,
  trips: INITIAL_TRIPS,
  vendors: INITIAL_VENDORS,
  tickets: INITIAL_TICKETS,
  notifications: INITIAL_NOTIFICATIONS,
  refunds: INITIAL_REFUNDS,
  profile: INITIAL_PROFILE,
  demoUsers: INITIAL_DEMO_USERS,
  workflowLogs: INITIAL_WORKFLOW_LOGS,
  activeVendorId: 'vendor-1',
  travellerParty: DEFAULT_PARTY,
});

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone?: 'info' | 'success' | 'warning';
}

interface OnyxContextValue extends PersistedState {
  activePortal: AppPortal;
  setActivePortal: (portal: AppPortal) => void;
  travellerPage: TravellerPage;
  navigateTraveller: (page: TravellerPage, params?: {
    destinationId?: string;
    stayId?: string;
    guideId?: string;
    restaurantId?: string;
    tripId?: string;
    stayCategory?: StayCategory | 'All';
    experiencesTab?: 'attractions' | 'activities';
    assistantPrompt?: string;
  }) => void;
  aiAssistantRequest: { id: number; prompt: string } | null;
  stayCategoryPreset: StayCategory | 'All';
  setStayCategoryPreset: (cat: StayCategory | 'All') => void;
  experiencesTabPreset: 'attractions' | 'activities';
  setExperiencesTabPreset: (tab: 'attractions' | 'activities') => void;
  selectedDestinationId: string;
  selectedStayId: string;
  selectedGuideId: string;
  selectedRestaurantId: string;
  selectedTripId: string;
  setSelectedTripId: (id: string) => void;
  activeTripId: string;
  setActiveTripId: (id: string) => void;
  searchFilters: SearchFilters;
  setSearchFilters: React.Dispatch<React.SetStateAction<SearchFilters>>;
  toast: ToastMessage | null;
  showToast: (title: string, detail?: string, tone?: 'info' | 'success' | 'warning') => void;
  demoDrawerOpen: boolean;
  setDemoDrawerOpen: (open: boolean) => void;
  signInModalOpen: boolean;
  setSignInModalOpen: (open: boolean) => void;
  setActiveVendorId: (id: string) => void;
  setTripType: (tripType: TripType) => void;
  updateTravellerParty: (party: TravellerParty) => void;

  // Trip & Booking actions
  addItineraryAndBookingToTrip: (params: {
    tripId?: string;
    serviceType: ServiceType;
    serviceId: string;
    vendorId: string;
    title: string;
    subtitle: string;
    dateRange: string;
    quantityLabel: string;
    capacityInfo?: string;
    occupancyLimit?: number;
    basePrice: number;
    taxRate?: number;
    day?: number;
    time?: string;
    durationMinutes?: number;
    location: string;
    workflowType?: WorkflowType;
    contactPerson?: string;
    contactPhone?: string;
  }) => void;
  addAttractionToTrip: (attraction: Attraction, day?: number, time?: string) => void;
  createTripFromPlanner: (trip: Trip) => void;
  updateTripItems: (tripId: string, items: ItineraryItem[]) => void;
  updateTripMeta: (tripId: string, patch: Partial<Pick<Trip, 'startDate' | 'endDate' | 'travellersCount' | 'party'>>) => void;
  approveTripPlan: (tripId: string) => void;
  simulateCheckoutPayment: (tripId: string, outcome: 'success' | 'fail', methodLabel: string) => void;
  requestRefundForBooking: (tripId: string, bookingId: string, reason: string) => void;

  // Vendor actions
  vendorUpdateBookingStatus: (bookingId: string, status: BookingStatus, note?: string) => void;
  vendorUpdateStayPrice: (stayId: string, roomId: string, newPrice: number) => void;
  vendorToggleStayAvailability: (stayId: string, label: string) => void;
  vendorAddServiceListing: (payload: {
    name: string;
    type: Stay['type'];
    destinationId: string;
    location: string;
    pricePerNight: number;
    shortDescription: string;
  }) => void;
  registerNewVendor: (payload: {
    businessName: string;
    category: VendorCategory;
    ownerName: string;
    email: string;
    phone: string;
    address: string;
    destinationId: string;
    servicesSummary: string;
    docName: string;
  }) => void;

  // Admin actions
  adminVerifyVendor: (vendorId: string, status: 'Verified' | 'Rejected') => void;
  adminResolveRefund: (refundId: string, decision: 'Refunded' | 'Rejected') => void;
  adminUpdateTicket: (
    ticketId: string,
    updates: { status?: SupportTicket['status']; assignedTo?: string; replyText?: string }
  ) => void;
  adminAddDestination: (dest: Omit<Destination, 'id' | 'popularScore' | 'featured'>) => void;

  // Traveller profile, tickets, notifications, workflows
  createSupportTicket: (payload: {
    tripId?: string;
    subject: string;
    category: SupportTicket['category'];
    priority: SupportTicket['priority'];
    message: string;
  }) => void;
  toggleSavedDestination: (destId: string) => void;
  toggleSavedStay: (stayId: string) => void;
  toggleSavedRestaurant: (restaurantId: string) => void;
  toggleSavedGuide: (guideId: string) => void;
  toggleSavedAttraction: (attractionId: string) => void;
  toggleSavedActivity: (activityId: string) => void;
  updateTravellerProfile: (patch: Partial<TravellerProfile>) => void;
  markNotificationRead: (id: string) => void;
  addWorkflowLog: (log: Omit<WorkflowLog, 'id' | 'timestamp'>) => void;
  resetDemo: () => void;
}

const OnyxContext = createContext<OnyxContextValue | null>(null);

export const OnyxProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const initial = getInitialPersistedState();
        return {
          ...initial,
          ...parsed,
          profile: { ...initial.profile, ...parsed.profile },
        };
      }
    } catch {
      // Ignore corrupt storage
    }
    return getInitialPersistedState();
  });

  const [activePortal, setActivePortal] = useState<AppPortal>('traveller');
  const [travellerPage, setTravellerPage] = useState<TravellerPage>('home');
  const [aiAssistantRequest, setAiAssistantRequest] = useState<{ id: number; prompt: string } | null>(null);
  const [selectedDestinationId, setSelectedDestinationId] = useState<string>('bhitarkanika');
  const [selectedStayId, setSelectedStayId] = useState<string>('stay-bhitarkanika-cottage');
  const [selectedGuideId, setSelectedGuideId] = useState<string>('guide-arvind');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>('rest-magadha-table');
  const [selectedTripId, setSelectedTripId] = useState<string>('ONYX-TRIP-2026-841');
  const [activeTripId, setActiveTripId] = useState<string>('ONYX-TRIP-2026-841');
  const [stayCategoryPreset, setStayCategoryPreset] = useState<StayCategory | 'All'>('All');
  const [experiencesTabPreset, setExperiencesTabPreset] = useState<'attractions' | 'activities'>('attractions');
  const [demoDrawerOpen, setDemoDrawerOpen] = useState<boolean>(false);
  const [signInModalOpen, setSignInModalOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    destinationQuery: 'Bhitarkanika, Odisha',
    checkIn: '2026-12-18',
    checkOut: '2026-12-20',
    travellers: state.travellerParty.adults + state.travellerParty.children,
    party: state.travellerParty,
    budget: 'Any',
  });

  const updateTravellerParty = (party: TravellerParty) => {
    const total = Math.max(1, party.adults + party.children);
    setState((prev) => ({ ...prev, travellerParty: party }));
    setSearchFilters((prev) => ({ ...prev, travellers: total, party }));
  };

  const setTripType = (tripType: TripType) => {
    let next: TravellerParty;
    if (tripType === 'individual') {
      next = { tripType, adults: 1, children: 0, childAges: [] };
    } else if (tripType === 'couple') {
      next = { tripType, adults: 2, children: 0, childAges: [] };
    } else if (tripType === 'family') {
      next = { tripType, adults: 2, children: 2, childAges: [5, 9] };
    } else {
      next = { tripType, adults: 8, children: 0, childAges: [] };
    }
    updateTravellerParty(next);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = (title: string, detail?: string, tone: 'info' | 'success' | 'warning' = 'info') => {
    const id = String(Date.now());
    setToast({ id, title, detail, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4200);
  };

  const navigateTraveller: OnyxContextValue['navigateTraveller'] = (page, params) => {
    setActivePortal('traveller');
    const assistantPrompt = params?.assistantPrompt;
    if (params?.destinationId) setSelectedDestinationId(params.destinationId);
    if (params?.stayId) setSelectedStayId(params.stayId);
    if (params?.guideId) setSelectedGuideId(params.guideId);
    if (params?.restaurantId) setSelectedRestaurantId(params.restaurantId);
    if (params?.tripId) setSelectedTripId(params.tripId);
    if (params?.stayCategory) setStayCategoryPreset(params.stayCategory);
    if (params?.experiencesTab) setExperiencesTabPreset(params.experiencesTab);
    if (page === 'ai-assistant') {
      setAiAssistantRequest((current) =>
        assistantPrompt
          ? { id: (current?.id || 0) + 1, prompt: assistantPrompt }
          : null
      );
    }
    setTravellerPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nowTime = () =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  const addWorkflowLog = (log: Omit<WorkflowLog, 'id' | 'timestamp'>) => {
    setState((prev) => ({
      ...prev,
      workflowLogs: [
        { ...log, id: `wf-${Date.now()}`, timestamp: nowTime() },
        ...prev.workflowLogs.slice(0, 24),
      ],
    }));
  };

  const pushNotification = (notif: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
    setState((prev) => ({
      ...prev,
      notifications: [
        { ...notif, id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: 'Just now', read: false },
        ...prev.notifications,
      ],
    }));
  };

  const addItineraryAndBookingToTrip: OnyxContextValue['addItineraryAndBookingToTrip'] = (params) => {
    const targetTripId = params.tripId || activeTripId || state.trips[0]?.id;
    const taxRate = params.taxRate ?? 0.12;
    const taxes = Math.round(params.basePrice * taxRate);
    const totalAmount = params.basePrice + taxes;
    const newBookingId = `BK-${Math.floor(1000 + Math.random() * 8999)}`;

    const newBooking: TripBookingItem = {
      id: newBookingId,
      tripId: targetTripId,
      serviceType: params.serviceType,
      serviceId: params.serviceId,
      vendorId: params.vendorId,
      title: params.title,
      subtitle: params.subtitle,
      dateRange: params.dateRange,
      quantityLabel: params.quantityLabel,
      capacityInfo: params.capacityInfo,
      occupancyLimit: params.occupancyLimit,
      basePrice: params.basePrice,
      taxes,
      totalAmount,
      status: 'Draft', // Never auto-confirm when added to itinerary
      workflowType: params.workflowType || 'vendor-assisted',
      contactPerson: params.contactPerson,
      contactPhone: params.contactPhone,
      createdAt: `2026-12-06 ${nowTime()}`,
    };

    const newItem: ItineraryItem = {
      id: `item-${Date.now()}`,
      day: params.day || 1,
      time: params.time || '15:00',
      durationMinutes: params.durationMinutes || 120,
      title: params.title,
      location: params.location,
      travelNote: 'Added from ONYX discovery (Draft — requires approval)',
      category: params.serviceType,
      linkedServiceId: params.serviceId,
      linkedServiceName: params.title,
      estimatedCost: totalAmount,
    };

    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((trip) =>
        trip.id === targetTripId
          ? {
              ...trip,
              items: [...trip.items, newItem],
              bookings: [...trip.bookings, newBooking],
            }
          : trip
      ),
    }));

    showToast(
      'Added to Trip as Draft',
      `${params.title} was added to ${targetTripId}. Review & approve in Trip Summary to send booking request.`,
      'success'
    );
  };

  const addAttractionToTrip: OnyxContextValue['addAttractionToTrip'] = (attraction, day = 2, time = '15:30') => {
    const targetTripId = activeTripId || state.trips[0]?.id;
    const newItem: ItineraryItem = {
      id: `item-${Date.now()}`,
      day,
      time,
      durationMinutes: 120,
      title: attraction.name,
      location: attraction.location,
      travelNote: `Suggested duration: ${attraction.suggestedDuration}`,
      category: 'attraction',
      linkedServiceId: attraction.id,
      linkedServiceName: attraction.name,
      estimatedCost: 0,
    };

    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((trip) =>
        trip.id === targetTripId ? { ...trip, items: [...trip.items, newItem] } : trip
      ),
    }));

    showToast('Attraction Added to Itinerary', `${attraction.name} added to Day ${day}.`, 'success');
  };

  const createTripFromPlanner: OnyxContextValue['createTripFromPlanner'] = (trip) => {
    setState((prev) => ({
      ...prev,
      trips: [trip, ...prev.trips],
    }));
    setActiveTripId(trip.id);
    setSelectedTripId(trip.id);
    showToast('Trip Saved to Dashboard', `${trip.title} created as Draft.`, 'success');
  };

  const updateTripItems: OnyxContextValue['updateTripItems'] = (tripId, items) => {
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? { ...t, items } : t)),
    }));
  };

  const updateTripMeta: OnyxContextValue['updateTripMeta'] = (tripId, patch) => {
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === tripId ? { ...t, ...patch } : t)),
    }));
  };

  const approveTripPlan: OnyxContextValue['approveTripPlan'] = (tripId) => {
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((trip) => {
        if (trip.id !== tripId) return trip;
        return {
          ...trip,
          approvedByTraveller: true,
          status: trip.status === 'Draft' ? 'Upcoming' : trip.status,
          bookings: trip.bookings.map((b) =>
            b.status === 'Draft'
              ? {
                  ...b,
                  status: b.workflowType === 'api-simulated' ? 'Awaiting payment' : 'Pending vendor',
                }
              : b
          ),
        };
      }),
    }));

    addWorkflowLog({
      mode: 'vendor-assisted',
      title: `Traveller Approved Trip ${tripId}`,
      stepDescription:
        'Draft items converted into formal booking requests. Vendor-assisted requests routed to Vendor Portal; API-sim slots moved to Awaiting payment.',
      status: 'success',
    });

    pushNotification({
      channel: 'In-App',
      title: `New Booking Requests for ${tripId}`,
      message: 'A traveller approved their itinerary. Check Pending Requests to accept or decline.',
      targetRole: 'vendor',
    });

    pushNotification({
      channel: 'Email',
      title: `Trip ${tripId} Submitted`,
      message: 'Your approved booking requests have been dispatched to verified ONYX partners.',
      targetRole: 'traveller',
    });

    showToast(
      'Plan Approved & Requests Sent',
      'Draft items are now Pending vendor / Awaiting payment. Vendors can accept them in the Vendor Portal.',
      'success'
    );
  };

  const simulateCheckoutPayment: OnyxContextValue['simulateCheckoutPayment'] = (
    tripId,
    outcome,
    methodLabel
  ) => {
    if (outcome === 'fail') {
      setState((prev) => ({
        ...prev,
        trips: prev.trips.map((trip) =>
          trip.id === tripId ? { ...trip, paymentStatus: 'Failed' } : trip
        ),
      }));

      addWorkflowLog({
        mode: 'exception',
        title: `Simulated Payment Failure (${methodLabel})`,
        stepDescription:
          'Gateway simulation returned DECLINED_TEST_CARD. Bookings preserved in Awaiting payment for retry.',
        status: 'error',
      });

      pushNotification({
        channel: 'SMS',
        title: 'Simulated Payment Unsuccessful',
        message: `Your demo payment via ${methodLabel} for ${tripId} failed. You can retry safely anytime.`,
        targetRole: 'traveller',
      });

      showToast('Simulated Payment Failed', 'Use "Retry Payment" to test recovery.', 'warning');
      return;
    }

    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((trip) => {
        if (trip.id !== tripId) return trip;
        const updatedBookings = trip.bookings.map((b) => {
          if (b.status === 'Awaiting payment' || b.status === 'Pending vendor' || b.status === 'Draft') {
            // Only confirm Awaiting payment or API-sim items immediately; vendor-pending stays Pending vendor until vendor accepts unless awaiting payment
            if (b.status === 'Awaiting payment' || b.workflowType === 'api-simulated') {
              return {
                ...b,
                status: 'Confirmed' as BookingStatus,
                voucherCode: b.voucherCode || `ONYX-VCH-${Math.floor(1000 + Math.random() * 8999)}`,
              };
            }
          }
          return b;
        });
        const allConfirmed = updatedBookings.every((b) => b.status === 'Confirmed' || b.status === 'Completed');
        return {
          ...trip,
          approvedByTraveller: true,
          paymentStatus: allConfirmed ? 'Paid' : 'Partial',
          bookings: updatedBookings,
        };
      }),
    }));

    addWorkflowLog({
      mode: 'api-simulated',
      title: `Simulated Payment Verified (${methodLabel})`,
      stepDescription: `Payment verified for ${tripId}. Eligible items updated to Confirmed and vouchers generated.`,
      status: 'success',
    });

    pushNotification({
      channel: 'Email',
      title: `Payment Confirmation — ${tripId}`,
      message: `Simulated payment via ${methodLabel} succeeded. Confirmed booking vouchers are unlocked in My Trips.`,
      targetRole: 'traveller',
    });

    showToast('Simulated Payment Succeeded', 'Confirmed bookings now display digital vouchers.', 'success');
  };

  const requestRefundForBooking: OnyxContextValue['requestRefundForBooking'] = (tripId, bookingId, reason) => {
    const trip = state.trips.find((t) => t.id === tripId);
    const booking = trip?.bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const newRefund: RefundRequest = {
      id: `REF-${Math.floor(1000 + Math.random() * 8999)}`,
      bookingId,
      tripId,
      travellerName: state.profile.name,
      serviceTitle: booking.title,
      amount: booking.totalAmount,
      reason,
      status: 'Refund pending',
      createdAt: '2026-12-06',
    };

    setState((prev) => ({
      ...prev,
      refunds: [newRefund, ...prev.refunds],
      trips: prev.trips.map((t) =>
        t.id === tripId
          ? {
              ...t,
              bookings: t.bookings.map((b) =>
                b.id === bookingId ? { ...b, status: 'Refund pending' } : b
              ),
            }
          : t
      ),
    }));

    pushNotification({
      channel: 'In-App',
      title: `Refund Requested (${newRefund.id})`,
      message: `${state.profile.name} requested ₹${booking.totalAmount.toLocaleString('en-IN')} refund for ${booking.title}.`,
      targetRole: 'admin',
    });

    showToast('Refund Request Submitted', 'ONYX Admin Operations can approve it in the Refunds tab.', 'info');
  };

  const vendorUpdateBookingStatus: OnyxContextValue['vendorUpdateBookingStatus'] = (
    bookingId,
    status,
    note
  ) => {
    let affectedTitle = bookingId;
    let affectedAmount = 0;
    let affectedVendorId = '';

    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((trip) => ({
        ...trip,
        bookings: trip.bookings.map((b) => {
          if (b.id !== bookingId) return b;
          affectedTitle = b.title;
          affectedAmount = b.totalAmount;
          affectedVendorId = b.vendorId;
          const nextVoucher =
            status === 'Confirmed'
              ? b.voucherCode || `ONYX-VCH-${Math.floor(1000 + Math.random() * 8999)}`
              : b.voucherCode;
          return {
            ...b,
            status,
            voucherCode: nextVoucher,
            notes: note || b.notes,
          };
        }),
      })),
      vendors:
        status === 'Confirmed'
          ? prev.vendors.map((v) =>
              v.id === affectedVendorId ? { ...v, earnings: v.earnings + affectedAmount } : v
            )
          : prev.vendors,
    }));

    addWorkflowLog({
      mode: 'vendor-assisted',
      title: `Vendor Updated ${bookingId} → ${status}`,
      stepDescription: `Vendor action synced across Traveller My Trips and Admin Operations (${affectedTitle}).`,
      status: status === 'Rejected' ? 'warning' : 'success',
    });

    pushNotification({
      channel: 'SMS',
      title: `Booking ${bookingId}: ${status}`,
      message:
        status === 'Confirmed'
          ? `${affectedTitle} is Confirmed! Your ONYX voucher is now available in My Trips.`
          : status === 'Awaiting payment'
          ? `Vendor accepted ${affectedTitle}. Please complete simulated payment in My Trips.`
          : `Vendor marked ${affectedTitle} as ${status}. ONYX Ops can assist with an alternative.`,
      targetRole: 'traveller',
    });

    showToast(`Booking ${bookingId} → ${status}`, 'Shared state updated for Traveller & Admin.', 'success');
  };

  const vendorUpdateStayPrice: OnyxContextValue['vendorUpdateStayPrice'] = (stayId, roomId, newPrice) => {
    setState((prev) => ({
      ...prev,
      stays: prev.stays.map((s) => {
        if (s.id !== stayId) return s;
        const rooms = s.rooms.map((r) => (r.id === roomId ? { ...r, pricePerNight: newPrice } : r));
        const minPrice = Math.min(...rooms.map((r) => r.pricePerNight));
        return { ...s, rooms, pricePerNight: minPrice };
      }),
    }));
    showToast('Room Rate Updated', `Updated demo nightly tariff to ₹${newPrice.toLocaleString('en-IN')}.`, 'success');
  };

  const vendorToggleStayAvailability: OnyxContextValue['vendorToggleStayAvailability'] = (stayId, label) => {
    setState((prev) => ({
      ...prev,
      stays: prev.stays.map((s) => (s.id === stayId ? { ...s, availabilityLabel: label } : s)),
    }));
    showToast('Availability Updated', label, 'info');
  };

  const vendorAddServiceListing: OnyxContextValue['vendorAddServiceListing'] = (payload) => {
    const newStay: Stay = {
      id: `stay-custom-${Date.now()}`,
      destinationId: payload.destinationId,
      vendorId: state.activeVendorId,
      name: payload.name,
      type: payload.type,
      location: payload.location,
      shortDescription: payload.shortDescription,
      overview: payload.shortDescription,
      rating: 4.8,
      reviewCount: 1,
      pricePerNight: payload.pricePerNight,
      amenities: ['Wi-Fi', 'Breakfast Included', 'Concierge'],
      availabilityLabel: 'New listing',
      images: ['/images/stay-hotel.jpg'],
      checkInTime: '14:00',
      checkOutTime: '11:00',
      cancellationPolicy: 'Free cancellation up to 24 hours prior (demo policy).',
      maxOccupancy: 4,
      bedrooms: 1,
      bathrooms: 1,
      suitableFor: ['individual', 'couple', 'family'],
      childPolicy: 'Children welcome; extra bed available on request (demo).',
      rooms: [
        {
          id: `room-custom-${Date.now()}`,
          name: 'Signature Room',
          occupancy: 2,
          bedType: '1 Queen Bed',
          sizeSqFt: 320,
          pricePerNight: payload.pricePerNight,
          availableRooms: 3,
          perks: ['Breakfast included'],
        },
      ],
      reviews: [],
      featured: false,
      popularity: 85,
    };

    setState((prev) => ({
      ...prev,
      stays: [newStay, ...prev.stays],
    }));

    showToast('New Listing Published', `${payload.name} is now live in Traveller Stays.`, 'success');
  };

  const registerNewVendor: OnyxContextValue['registerNewVendor'] = (payload) => {
    const newVendor: Vendor = {
      id: `vendor-${Date.now()}`,
      businessName: payload.businessName,
      category: payload.category,
      ownerName: payload.ownerName,
      email: payload.email,
      phone: payload.phone,
      address: payload.address,
      destinationId: payload.destinationId,
      servicesSummary: payload.servicesSummary,
      verificationStatus: 'Pending',
      documents: [
        {
          id: `doc-${Date.now()}`,
          name: payload.docName || 'Business_Permit.pdf',
          docType: 'Registration & KYC',
          uploadedAt: '2026-12-06',
          previewSummary: `${payload.businessName} · Submitted for ONYX Admin KYC review`,
        },
      ],
      rating: 4.7,
      earnings: 0,
      workflowPreference: 'vendor-assisted',
      joinedAt: '2026-12-06',
    };

    setState((prev) => ({
      ...prev,
      vendors: [newVendor, ...prev.vendors],
      activeVendorId: newVendor.id,
    }));

    pushNotification({
      channel: 'In-App',
      title: `New Vendor Registration: ${payload.businessName}`,
      message: 'Awaiting KYC document verification in Admin Dashboard.',
      targetRole: 'admin',
    });

    showToast('Vendor Application Submitted', 'Switch to Admin Dashboard → Vendor Verification to approve.', 'success');
  };

  const adminVerifyVendor: OnyxContextValue['adminVerifyVendor'] = (vendorId, status) => {
    const target = state.vendors.find((v) => v.id === vendorId);
    setState((prev) => ({
      ...prev,
      vendors: prev.vendors.map((v) =>
        v.id === vendorId ? { ...v, verificationStatus: status } : v
      ),
    }));

    pushNotification({
      channel: 'Email',
      title: `KYC Status Updated: ${status}`,
      message: `${target?.businessName || 'Vendor'} verification marked as ${status} by ONYX Operations.`,
      targetRole: 'vendor',
    });

    showToast(`Vendor ${status}`, `${target?.businessName} updated in shared store.`, 'success');
  };

  const adminResolveRefund: OnyxContextValue['adminResolveRefund'] = (refundId, decision) => {
    const ref = state.refunds.find((r) => r.id === refundId);
    if (!ref) return;

    setState((prev) => ({
      ...prev,
      refunds: prev.refunds.map((r) => (r.id === refundId ? { ...r, status: decision } : r)),
      trips: prev.trips.map((t) =>
        t.id === ref.tripId
          ? {
              ...t,
              bookings: t.bookings.map((b) =>
                b.id === ref.bookingId
                  ? { ...b, status: decision === 'Refunded' ? 'Refunded' : 'Disputed' }
                  : b
              ),
            }
          : t
      ),
    }));

    pushNotification({
      channel: 'Email',
      title: `Refund ${refundId}: ${decision}`,
      message: `Simulated refund of ₹${ref.amount.toLocaleString('en-IN')} for ${ref.serviceTitle} is ${decision}.`,
      targetRole: 'traveller',
    });

    showToast(`Refund ${decision}`, `Booking ${ref.bookingId} updated.`, 'success');
  };

  const adminUpdateTicket: OnyxContextValue['adminUpdateTicket'] = (ticketId, updates) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: updates.status ?? t.status,
          assignedTo: updates.assignedTo ?? t.assignedTo,
          messages: updates.replyText
            ? [...t.messages, { sender: 'ONYX Ops', text: updates.replyText, time: nowTime() }]
            : t.messages,
        };
      }),
    }));

    showToast('Support Ticket Updated', `Ticket ${ticketId} updated by Operations.`, 'info');
  };

  const adminAddDestination: OnyxContextValue['adminAddDestination'] = (dest) => {
    const newDest: Destination = {
      ...dest,
      id: dest.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-3),
      featured: false,
      popularScore: 82,
    };

    setState((prev) => ({
      ...prev,
      destinations: [newDest, ...prev.destinations],
    }));

    showToast('Destination Published', `${dest.name} is now visible in Destination Discovery.`, 'success');
  };

  const createSupportTicket: OnyxContextValue['createSupportTicket'] = (payload) => {
    const newTicket: SupportTicket = {
      id: `TKT-${Math.floor(3100 + Math.random() * 899)}`,
      travellerName: state.profile.name,
      tripId: payload.tripId,
      subject: payload.subject,
      category: payload.category,
      priority: payload.priority,
      status: 'Open',
      assignedTo: 'Unassigned (Queue)',
      messages: [{ sender: 'Traveller', text: payload.message, time: nowTime() }],
      createdAt: `2026-12-06 ${nowTime()}`,
    };

    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
    }));

    pushNotification({
      channel: 'In-App',
      title: `New Support Ticket ${newTicket.id}`,
      message: payload.subject,
      targetRole: 'admin',
    });

    showToast('Support Ticket Created', `${newTicket.id} routed to ONYX Ops.`, 'success');
  };

  const toggleSavedDestination = (destId: string) => {
    setState((prev) => {
      const exists = prev.profile.savedDestinationIds.includes(destId);
      const next = exists
        ? prev.profile.savedDestinationIds.filter((id) => id !== destId)
        : [...prev.profile.savedDestinationIds, destId];
      return { ...prev, profile: { ...prev.profile, savedDestinationIds: next } };
    });
  };

  const toggleSavedStay = (stayId: string) => {
    setState((prev) => {
      const exists = prev.profile.savedStayIds.includes(stayId);
      const next = exists
        ? prev.profile.savedStayIds.filter((id) => id !== stayId)
        : [...prev.profile.savedStayIds, stayId];
      return { ...prev, profile: { ...prev.profile, savedStayIds: next } };
    });
  };

  const toggleSavedCollection = (
    field: 'savedRestaurantIds' | 'savedGuideIds' | 'savedAttractionIds' | 'savedActivityIds',
    itemId: string
  ) => {
    setState((prev) => {
      const savedIds = prev.profile[field] || [];
      const next = savedIds.includes(itemId)
        ? savedIds.filter((id) => id !== itemId)
        : [...savedIds, itemId];
      return { ...prev, profile: { ...prev.profile, [field]: next } };
    });
  };

  const toggleSavedRestaurant = (id: string) => toggleSavedCollection('savedRestaurantIds', id);
  const toggleSavedGuide = (id: string) => toggleSavedCollection('savedGuideIds', id);
  const toggleSavedAttraction = (id: string) => toggleSavedCollection('savedAttractionIds', id);
  const toggleSavedActivity = (id: string) => toggleSavedCollection('savedActivityIds', id);

  const updateTravellerProfile = (patch: Partial<TravellerProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
    showToast('Profile Saved', 'Preferences updated in local demo store.', 'success');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const setActiveVendorId = (id: string) => {
    setState((prev) => ({ ...prev, activeVendorId: id }));
  };

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(getInitialPersistedState());
    setSearchFilters({
      destinationQuery: 'Rajgir, Bihar',
      checkIn: '2026-12-18',
      checkOut: '2026-12-20',
      travellers: 2,
      party: DEFAULT_PARTY,
      budget: 'Any',
    });
    setActivePortal('traveller');
    setTravellerPage('home');
    setAiAssistantRequest(null);
    setSelectedDestinationId('rajgir');
    setSelectedStayId('stay-rajgir-sanctuary');
    setSelectedGuideId('guide-arvind');
    setSelectedTripId('ONYX-TRIP-2026-841');
    setActiveTripId('ONYX-TRIP-2026-841');
    showToast('Preview data restored', 'Bookings, trips, vendors, and logs are back to their starting state.', 'info');
  };

  return (
    <OnyxContext.Provider
      value={{
        ...state,
        activePortal,
        setActivePortal,
        travellerPage,
        navigateTraveller,
        aiAssistantRequest,
        selectedDestinationId,
        selectedStayId,
        selectedGuideId,
        selectedRestaurantId,
        selectedTripId,
        setSelectedTripId,
        activeTripId,
        setActiveTripId,
        stayCategoryPreset,
        setStayCategoryPreset,
        experiencesTabPreset,
        setExperiencesTabPreset,
        searchFilters,
        setSearchFilters,
        toast,
        showToast,
        demoDrawerOpen,
        setDemoDrawerOpen,
        signInModalOpen,
        setSignInModalOpen,
        setActiveVendorId,
        setTripType,
        updateTravellerParty,
        addItineraryAndBookingToTrip,
        addAttractionToTrip,
        createTripFromPlanner,
        updateTripItems,
        updateTripMeta,
        approveTripPlan,
        simulateCheckoutPayment,
        requestRefundForBooking,
        vendorUpdateBookingStatus,
        vendorUpdateStayPrice,
        vendorToggleStayAvailability,
        vendorAddServiceListing,
        registerNewVendor,
        adminVerifyVendor,
        adminResolveRefund,
        adminUpdateTicket,
        adminAddDestination,
        createSupportTicket,
        toggleSavedDestination,
        toggleSavedStay,
        toggleSavedRestaurant,
        toggleSavedGuide,
        toggleSavedAttraction,
        toggleSavedActivity,
        updateTravellerProfile,
        markNotificationRead,
        addWorkflowLog,
        resetDemo,
      }}
    >
      {children}
    </OnyxContext.Provider>
  );
};

export const useOnyx = (): OnyxContextValue => {
  const ctx = useContext(OnyxContext);
  if (!ctx) throw new Error('useOnyx must be used inside OnyxProvider');
  return ctx;
};
