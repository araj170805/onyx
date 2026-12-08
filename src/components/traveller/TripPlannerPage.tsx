import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Sparkles,
  AlertTriangle,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Edit3,
  Clock,
  MapPin,
  BedDouble,
  Car,
  Compass,
  Utensils,
  RefreshCw,
  ChevronUp,
  X,
  Navigation,
  Baby,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { ItineraryItem, Trip, TripBookingItem, TripType } from '../../types/onyx';
import { OnyxImage, StatusBadge } from '../common/OnyxUI';
import {
  TRIP_TYPE_META,
  TripTypeAndMemberSelector,
  formatPartySummary,
} from '../common/TripTypeSelector';

const STEPS = [
  { title: 'Destination', heading: 'Where would you like to travel?', desc: 'Choose your primary region to tailor stays, routes, and local guides.' },
  { title: 'Who is travelling?', heading: 'Who are you travelling with?', desc: 'Your trip type and party breakdown personalise room occupancy, vehicles, and activities.' },
  { title: 'Dates & duration', heading: 'When are you planning to go?', desc: 'Select your check-in and check-out dates to structure day-wise pacing.' },
  { title: 'Interests', heading: 'What shapes your ideal journey?', desc: 'Pick themes to prioritise monuments, culinary stops, or quiet nature.' },
  { title: 'Budget', heading: 'Choose your comfort tier', desc: 'Estimates scale dynamically with your group size and duration.' },
  { title: 'Suggested itinerary', heading: 'Your day-wise timeline', desc: 'Edit times, replace services, add experiences, or resolve timing overlaps.' },
  { title: 'Select services', heading: 'Refine stays, rides, guides & dining', desc: 'All recommendations below respect your party occupancy and capacity.' },
  { title: 'Review your trip', heading: 'Review & approve your journey', desc: 'Verify grouped services, occupancy, and estimated totals before dispatching requests.' },
];

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

export const detectItineraryConflicts = (items: ItineraryItem[]) => {
  const conflicts: Record<string, string> = {};
  const byDay = new Map<number, ItineraryItem[]>();
  items.forEach((it) => {
    const arr = byDay.get(it.day) || [];
    arr.push(it);
    byDay.set(it.day, arr);
  });

  byDay.forEach((dayItems, day) => {
    const sorted = [...dayItems].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
    for (let i = 0; i < sorted.length - 1; i++) {
      const curr = sorted[i];
      const next = sorted[i + 1];
      const currEnd = toMinutes(curr.time) + curr.durationMinutes;
      const nextStart = toMinutes(next.time);
      if (currEnd > nextStart) {
        const msg = `Day ${day} overlap with "${next.title}" (${next.time})`;
        conflicts[curr.id] = msg;
        conflicts[next.id] = `Day ${day} overlaps with earlier item "${curr.title}"`;
      }
    }
  });
  return conflicts;
};

export const TripPlannerPage: React.FC = () => {
  const {
    destinations,
    stays,
    vehicles,
    guides,
    restaurants,
    attractions,
    activities,
    travellerParty,
    selectedDestinationId,
    setTripType,
    updateTravellerParty,
    searchFilters,
    setSearchFilters,
    createTripFromPlanner,
    approveTripPlan,
    navigateTraveller,
    showToast,
  } = useOnyx();

  const [step, setStep] = useState(0);
  const [destinationId, setDestinationId] = useState(selectedDestinationId);
  const [startDate, setStartDate] = useState(searchFilters.checkIn || '2026-12-22');
  const [endDate, setEndDate] = useState(searchFilters.checkOut || '2026-12-24');
  const [interests, setInterests] = useState<string[]>(['Heritage', 'Spirituality', 'Nature', 'Food']);
  const [budgetTier, setBudgetTier] = useState<'Essential' | 'Signature' | 'Luxury'>('Signature');

  const totalTravellers = travellerParty.adults + travellerParty.children;
  const tripType = travellerParty.tripType;

  // Context-aware initial picks
  const pickBestStay = (tType: TripType, pax: number, destId: string) => {
    const pool = stays.filter((s) => s.destinationId === destId || destId === 'rajgir');
    const fitting = pool.filter((s) => s.maxOccupancy >= pax);
    const list = fitting.length > 0 ? fitting : stays.filter((s) => s.maxOccupancy >= pax);
    if (tType === 'individual') return list.find((s) => s.type === 'Hostel') || list[0] || stays[0];
    if (tType === 'family') return list.find((s) => s.rooms.some((r) => r.interconnected)) || list[0] || stays[0];
    if (tType === 'group') return list.find((s) => s.maxOccupancy >= 8) || list[0] || stays[0];
    return list[0] || stays[0];
  };

  const pickBestVehicle = (pax: number) => {
    const fitting = vehicles.filter((v) => v.seatingCapacity >= pax);
    if (pax <= 2) return fitting.find((v) => v.category === 'Sedan') || fitting[0] || vehicles[0];
    if (pax <= 4) return fitting.find((v) => v.category === 'SUV') || fitting[0] || vehicles[1];
    if (pax <= 6) return fitting.find((v) => v.category === 'SUV') || fitting[0] || vehicles[1];
    return fitting.find((v) => v.category === 'Tempo Traveller') || fitting[0] || vehicles[3];
  };

  const [selectedStayId, setSelectedStayId] = useState<string>(() =>
    pickBestStay(tripType, totalTravellers, destinationId).id
  );
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(() =>
    pickBestVehicle(totalTravellers).id
  );
  const [selectedGuideId, setSelectedGuideId] = useState<string>('guide-arvind');
  const [selectedRestaurantIds, setSelectedRestaurantIds] = useState<string[]>(['rest-magadha-table']);
  const [selectedAttractionIds, setSelectedAttractionIds] = useState<string[]>([
    'attr-shanti-stupa',
    'attr-nalanda',
  ]);
  const [selectedActivityIds, setSelectedActivityIds] = useState<string[]>(['act-nalanda-walk']);

  const [serviceTab, setServiceTab] = useState<
    'stays' | 'transport' | 'guides' | 'restaurants' | 'activities'
  >('stays');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [addExpModalOpen, setAddExpModalOpen] = useState(false);

  const nights = useMemo(() => {
    const d1 = new Date(startDate).getTime();
    const d2 = new Date(endDate).getTime();
    const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
    return diff > 0 && diff <= 14 ? diff : 2;
  }, [startDate, endDate]);

  const buildContextItinerary = (
    destId: string,
    tType: TripType,
    pax: number,
    stayId: string,
    vehId: string,
    guideId: string
  ): ItineraryItem[] => {
    const d = destinations.find((x) => x.id === destId) || destinations[0];
    const stayObj = stays.find((s) => s.id === stayId) || stays[0];
    const vehObj = vehicles.find((v) => v.id === vehId) || vehicles[0];
    const guideObj = guides.find((g) => g.id === guideId) || guides[0];
    const restObj =
      tType === 'family'
        ? restaurants.find((r) => r.id === 'rest-kund-family') || restaurants[0]
        : tType === 'individual'
        ? restaurants.find((r) => r.id === 'rest-bodhi-veranda') || restaurants[1]
        : restaurants[0];

    return [
      {
        id: `plan-1-${Date.now()}`,
        day: 1,
        time: '11:30',
        durationMinutes: 110,
        title: `Arrival & ${vehObj.category} Transfer to ${d.name}`,
        location: `${d.nearestHub.split('·')[0].trim()} → ${d.name}`,
        travelNote: `~2 hr scenic highway drive · ${vehObj.seatingCapacity}-seat ${vehObj.category}`,
        category: 'transport',
        linkedServiceId: vehObj.id,
        linkedServiceName: vehObj.name,
        estimatedCost: vehObj.sampleEstimateFare,
      },
      {
        id: `plan-2-${Date.now()}`,
        day: 1,
        time: '14:00',
        durationMinutes: 60,
        title: `Check-in at ${stayObj.name}`,
        location: stayObj.location,
        travelNote: `Fitted for ${pax} guests · ${stayObj.type}`,
        category: 'stay',
        linkedServiceId: stayObj.id,
        linkedServiceName: stayObj.name,
        estimatedCost: stayObj.pricePerNight * nights,
      },
      {
        id: `plan-3-${Date.now()}`,
        day: 1,
        time: '16:15',
        durationMinutes: 110,
        title:
          tType === 'family'
            ? 'Vishwa Shanti Stupa Ropeway & Hilltop Gardens'
            : d.highlights[0] || `Sunset Walk in ${d.name}`,
        location: `${d.name} Valley`,
        travelNote: '15 min cab ride from hotel · Chairlift ascent',
        category: 'attraction',
        linkedServiceId: 'attr-shanti-stupa',
        linkedServiceName: 'Vishwa Shanti Stupa',
        estimatedCost: 120 * pax,
      },
      {
        id: `plan-4-${Date.now()}`,
        day: 1,
        time: '19:30',
        durationMinutes: 90,
        title: `Dinner at ${restObj.name}`,
        location: restObj.location,
        travelNote: `${TRIP_TYPE_META[tType].label}-suited dining`,
        category: 'restaurant',
        linkedServiceId: restObj.id,
        linkedServiceName: restObj.name,
        estimatedCost: Math.round((restObj.avgCostForTwo / 2) * pax),
      },
      {
        id: `plan-5-${Date.now()}`,
        day: 2,
        time: '07:00',
        durationMinutes: 150,
        title:
          tType === 'family'
            ? `Morning Nature & Heritage Trail with ${guideObj.name}`
            : `Dawn Heritage Walk with ${guideObj.name}`,
        location: `${d.name} Heritage Ridge`,
        travelNote: `20 min morning drive · Private ${pax}-guest session`,
        category: 'guide',
        linkedServiceId: guideObj.id,
        linkedServiceName: guideObj.name,
        estimatedCost: guideObj.dailyRate,
      },
      {
        id: `plan-6-${Date.now()}`,
        day: 2,
        time: '10:30',
        durationMinutes: 160,
        title:
          tType === 'family'
            ? 'Rajgir Nature Safari & Nalanda Courtyard Visit'
            : 'Nalanda Mahavihara UNESCO Ruins Tour',
        location: 'Nalanda / Swarnagiri',
        travelNote: '25 min scenic drive between sites',
        category: 'attraction',
        linkedServiceId: tType === 'family' ? 'attr-glass-bridge' : 'attr-nalanda',
        linkedServiceName:
          tType === 'family'
            ? 'Rajgir Glass Skywalk & Nature Safari'
            : 'Nalanda Mahavihara UNESCO Ruins',
        estimatedCost: (tType === 'family' ? 250 : 40) * pax,
      },
    ];
  };

  const [items, setItems] = useState<ItineraryItem[]>(() =>
    buildContextItinerary(
      destinationId,
      tripType,
      totalTravellers,
      selectedStayId,
      selectedVehicleId,
      selectedGuideId
    )
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const dest = destinations.find((d) => d.id === destinationId) || destinations[0];
  const selectedStay = stays.find((s) => s.id === selectedStayId) || stays[0];
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];
  const selectedGuide = guides.find((g) => g.id === selectedGuideId) || guides[0];

  // Check if current stay/vehicle no longer fits when party size changes
  const stayCapacityWarning =
    selectedStay && selectedStay.maxOccupancy < totalTravellers
      ? `${selectedStay.name} supports max ${selectedStay.maxOccupancy} guests, but your party now has ${totalTravellers}.`
      : null;
  const vehicleCapacityWarning =
    selectedVehicle && selectedVehicle.seatingCapacity < totalTravellers
      ? `${selectedVehicle.name} seats ${selectedVehicle.seatingCapacity}, which is too small for ${totalTravellers} travellers.`
      : null;

  const conflicts = useMemo(() => detectItineraryConflicts(items), [items]);
  const conflictCount = Object.keys(conflicts).length;

  // Room count needed for selected stay
  const stayRoomOption =
    selectedStay?.rooms.find((r) => r.occupancy >= totalTravellers) ||
    selectedStay?.rooms[selectedStay.rooms.length - 1] ||
    selectedStay?.rooms[0];
  const stayRoomsNeeded = stayRoomOption
    ? Math.max(1, Math.ceil(totalTravellers / stayRoomOption.occupancy))
    : 1;

  const pricing = useMemo(() => {
    const stayBase = (stayRoomOption?.pricePerNight || selectedStay.pricePerNight) * stayRoomsNeeded * nights;
    const stayTaxes = Math.round(stayBase * 0.12);
    const vehBase = selectedVehicle ? selectedVehicle.sampleEstimateFare : 0;
    const vehTaxes = Math.round(vehBase * 0.05);
    const guideBase = selectedGuide ? selectedGuide.dailyRate : 0;
    const guideTaxes = Math.round(guideBase * 0.05);
    const restBase = selectedRestaurantIds.reduce((acc, id) => {
      const r = restaurants.find((x) => x.id === id);
      return acc + (r ? Math.round((r.avgCostForTwo / 2) * totalTravellers) : 0);
    }, 0);
    const actBase = selectedActivityIds.reduce((acc, id) => {
      const a = activities.find((x) => x.id === id);
      return acc + (a ? a.samplePrice * totalTravellers : 0);
    }, 0);
    const subtotal = stayBase + vehBase + guideBase + restBase + actBase;
    const taxes = stayTaxes + vehTaxes + guideTaxes;
    return {
      stayBase,
      stayTaxes,
      vehBase,
      vehTaxes,
      guideBase,
      guideTaxes,
      restBase,
      actBase,
      subtotal,
      taxes,
      total: subtotal + taxes,
    };
  }, [
    stayRoomOption,
    selectedStay,
    stayRoomsNeeded,
    nights,
    selectedVehicle,
    selectedGuide,
    selectedRestaurantIds,
    selectedActivityIds,
    restaurants,
    activities,
    totalTravellers,
  ]);

  const regenerateSuggestedItinerary = (overrideType?: TripType, overridePax?: number) => {
    const tType = overrideType ?? tripType;
    const pax = overridePax ?? totalTravellers;
    const bestStay = pickBestStay(tType, pax, destinationId);
    const bestVeh = pickBestVehicle(pax);
    const guideObj = guides.find((g) => g.destinationId === destinationId) || guides[0];

    setSelectedStayId(bestStay.id);
    setSelectedVehicleId(bestVeh.id);
    setSelectedGuideId(guideObj.id);
    setItems(buildContextItinerary(destinationId, tType, pax, bestStay.id, bestVeh.id, guideObj.id));
    showToast(
      'Context-Aware Plan Updated',
      `Matched ${bestStay.name} & ${bestVeh.name} for ${pax} travellers.`,
      'success'
    );
  };

  const handleTripTypeChange = (nextType: TripType) => {
    setTripType(nextType);
    const nextPax =
      nextType === 'individual' ? 1 : nextType === 'couple' ? 2 : nextType === 'family' ? 4 : 8;
    // Update stay/vehicle proactively if needed, or preserve & warn on Step 6
    const bestStay = pickBestStay(nextType, nextPax, destinationId);
    const bestVeh = pickBestVehicle(nextPax);
    if (step < 5) {
      setSelectedStayId(bestStay.id);
      setSelectedVehicleId(bestVeh.id);
      setItems(buildContextItinerary(destinationId, nextType, nextPax, bestStay.id, bestVeh.id, selectedGuideId));
    }
  };

  const toggleInterest = (tag: string) => {
    setInterests((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  };

  const moveItemOrder = (id: string, dir: -1 | 1) => {
    const idx = items.findIndex((i) => i.id === id);
    if (idx < 0) return;
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= items.length) return;
    const copy = [...items];
    const tmp = copy[idx];
    copy[idx] = copy[swapIdx];
    copy[swapIdx] = tmp;
    setItems(copy);
  };

  const finalizeTrip = (approveImmediately: boolean) => {
    const tripId = `ONYX-TRIP-2026-${Math.floor(100 + Math.random() * 899)}`;
    const bookings: TripBookingItem[] = [];

    if (selectedStay && stayRoomOption) {
      bookings.push({
        id: `BK-${Math.floor(1000 + Math.random() * 8999)}`,
        tripId,
        serviceType: 'stay',
        serviceId: selectedStay.id,
        vendorId: selectedStay.vendorId,
        title: `${selectedStay.name} — ${stayRoomOption.name}`,
        subtitle: `${nights} Nights · ${stayRoomsNeeded} ${stayRoomsNeeded === 1 ? 'Room' : 'Rooms'}`,
        dateRange: `${startDate} to ${endDate}`,
        quantityLabel: `${stayRoomsNeeded} Room × ${nights} Nights`,
        capacityInfo: `Occupancy: ${stayRoomOption.occupancy * stayRoomsNeeded} Guests (${stayRoomOption.bedType})`,
        occupancyLimit: stayRoomOption.occupancy * stayRoomsNeeded,
        basePrice: pricing.stayBase,
        taxes: pricing.stayTaxes,
        totalAmount: pricing.stayBase + pricing.stayTaxes,
        status: 'Draft',
        workflowType: 'vendor-assisted',
        createdAt: '2026-12-06',
      });
    }

    if (selectedVehicle) {
      bookings.push({
        id: `BK-${Math.floor(1000 + Math.random() * 8999)}`,
        tripId,
        serviceType: 'transport',
        serviceId: selectedVehicle.id,
        vendorId: selectedVehicle.vendorId,
        title: `${selectedVehicle.name} (${selectedVehicle.category})`,
        subtitle: selectedVehicle.sampleRoute,
        dateRange: startDate,
        quantityLabel: `1 Vehicle · ${selectedVehicle.seatingCapacity} Seats`,
        capacityInfo: `Up to ${selectedVehicle.seatingCapacity} Passengers · ${selectedVehicle.luggageCapacity}`,
        occupancyLimit: selectedVehicle.seatingCapacity,
        basePrice: pricing.vehBase,
        taxes: pricing.vehTaxes,
        totalAmount: pricing.vehBase + pricing.vehTaxes,
        status: 'Draft',
        workflowType: 'api-simulated',
        contactPerson: selectedVehicle.driverName,
        contactPhone: selectedVehicle.driverPhone,
        createdAt: '2026-12-06',
      });
    }

    if (selectedGuide) {
      bookings.push({
        id: `BK-${Math.floor(1000 + Math.random() * 8999)}`,
        tripId,
        serviceType: 'guide',
        serviceId: selectedGuide.id,
        vendorId: selectedGuide.vendorId,
        title: `${selectedGuide.name} — ${selectedGuide.specialities[0]}`,
        subtitle: `Full Day Guided Trail · ${totalTravellers} Travellers`,
        dateRange: startDate,
        quantityLabel: '1 Full Day',
        capacityInfo: `Private group up to ${selectedGuide.maxGroupSize || 12} guests`,
        occupancyLimit: selectedGuide.maxGroupSize || 12,
        basePrice: pricing.guideBase,
        taxes: pricing.guideTaxes,
        totalAmount: pricing.guideBase + pricing.guideTaxes,
        status: 'Draft',
        workflowType: 'vendor-assisted',
        contactPerson: selectedGuide.name,
        createdAt: '2026-12-06',
      });
    }

    selectedRestaurantIds.forEach((rid) => {
      const r = restaurants.find((x) => x.id === rid);
      if (!r) return;
      const base = Math.round((r.avgCostForTwo / 2) * totalTravellers);
      bookings.push({
        id: `BK-${Math.floor(1000 + Math.random() * 8999)}`,
        tripId,
        serviceType: 'restaurant',
        serviceId: r.id,
        vendorId: r.vendorId,
        title: r.supportsReservation ? `Table Reservation: ${r.name}` : `Dining Stop: ${r.name}`,
        subtitle: `${r.cuisine} · ${totalTravellers} Guests`,
        dateRange: `${startDate} · ${r.timeSlots[0] || '19:30'}`,
        quantityLabel: `Party of ${totalTravellers}`,
        capacityInfo: `${totalTravellers} Guests`,
        basePrice: base,
        taxes: Math.round(base * 0.05),
        totalAmount: Math.round(base * 1.05),
        status: 'Draft',
        workflowType: 'manual',
        createdAt: '2026-12-06',
      });
    });

    selectedActivityIds.forEach((aid) => {
      const a = activities.find((x) => x.id === aid);
      if (!a) return;
      const base = a.samplePrice * totalTravellers;
      bookings.push({
        id: `BK-${Math.floor(1000 + Math.random() * 8999)}`,
        tripId,
        serviceType: 'activity',
        serviceId: a.id,
        vendorId: a.vendorId,
        title: a.name,
        subtitle: `${a.duration} · ${a.timeSlots[0]}`,
        dateRange: startDate,
        quantityLabel: `${totalTravellers} Passes`,
        capacityInfo: `${totalTravellers} Travellers`,
        basePrice: base,
        taxes: Math.round(base * 0.05),
        totalAmount: Math.round(base * 1.05),
        status: 'Draft',
        workflowType: 'vendor-assisted',
        createdAt: '2026-12-06',
      });
    });

    const newTrip: Trip = {
      id: tripId,
      title: `${dest.name} ${TRIP_TYPE_META[tripType].label} Journey`,
      destinationId: dest.id,
      destinationName: `${dest.name}, ${dest.state}`,
      startDate,
      endDate,
      travellersCount: totalTravellers,
      party: travellerParty,
      interests,
      budgetTier,
      status: approveImmediately ? 'Upcoming' : 'Draft',
      approvedByTraveller: false,
      items,
      bookings,
      paymentStatus: 'Unpaid',
      createdAt: '2026-12-06',
    };

    createTripFromPlanner(newTrip);
    if (approveImmediately) {
      setTimeout(() => approveTripPlan(tripId), 50);
    }
    navigateTraveller('trip-detail', { tripId });
  };

  // Filtered context lists for Step 7
  const suitableStays = stays.filter((s) => s.maxOccupancy >= totalTravellers);
  const suitableVehicles = vehicles.filter((v) => v.seatingCapacity >= totalTravellers);
  const suitableGuides = guides.filter((g) => !g.maxGroupSize || g.maxGroupSize >= totalTravellers);

  const PersistentSummaryCard = () => (
    <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#E6E8EA]">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#B59A76] font-semibold">
            Live Trip Summary
          </p>
          <p className="font-serif text-xl text-[#24272B] mt-0.5">{dest.name}, {dest.state}</p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-[#26394D]/10 text-[#26394D] text-[10px] font-semibold">
          {TRIP_TYPE_META[tripType].label}
        </span>
      </div>

      <div className="space-y-2.5 text-xs">
        <div className="flex justify-between">
          <span className="text-[#647A91]">Travellers</span>
          <span className="font-medium text-[#24272B] text-right">
            {formatPartySummary(travellerParty)}
          </span>
        </div>
        {travellerParty.children > 0 && (
          <div className="flex justify-between">
            <span className="text-[#647A91]">Child Ages</span>
            <span className="text-[#24272B]">
              {travellerParty.childAges.map((a) => `${a}y`).join(', ')}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-[#647A91]">Dates</span>
          <span className="font-medium text-[#24272B]">
            {startDate} → {endDate} ({nights}n)
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#647A91]">Budget Tier</span>
          <span className="font-medium text-[#24272B]">{budgetTier}</span>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E6E8EA] space-y-1.5 text-xs">
        <p className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold">
          Selected Services (Draft)
        </p>
        <p className="text-[#24272B] truncate">
          • Stay: {selectedStay?.name} ({stayRoomsNeeded} rm)
        </p>
        <p className="text-[#24272B] truncate">
          • Ride: {selectedVehicle?.name} ({selectedVehicle?.seatingCapacity} seats)
        </p>
        <p className="text-[#24272B] truncate">• Guide: {selectedGuide?.name}</p>
        <p className="text-[#647A91]">
          • {selectedRestaurantIds.length} dining · {selectedAttractionIds.length} attractions ·{' '}
          {selectedActivityIds.length} activities
        </p>
      </div>

      <div className="pt-3 border-t border-[#E6E8EA] flex items-baseline justify-between">
        <span className="text-xs text-[#647A91]">Est. Total (incl. taxes)</span>
        <span className="font-serif text-2xl text-[#26394D]">
          ₹{pricing.total.toLocaleString('en-IN')}
        </span>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-28 lg:pb-12">
      {/* Progress Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold">
            Step {step + 1} of {STEPS.length} · Guided Trip Planner
          </p>
          <button
            onClick={() => {
              const destination = destinations.find((item) => item.id === destinationId);
              navigateTraveller('ai-assistant', {
                destinationId,
                assistantPrompt: `Suggest an itinerary for ${totalTravellers} travellers in ${
                  destination?.name || 'my chosen destination'
                }${interests.length ? ` focused on ${interests.join(', ')}` : ''}`,
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#B59A76]/65 bg-white px-3.5 py-2 text-xs font-semibold text-[#26394D] hover:bg-[#F6F7F8] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#B59A76]" />
            Get AI itinerary suggestions
          </button>
        </div>
        <div className="bg-white border border-[#E6E8EA] rounded-2xl p-2.5 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {STEPS.map((s, idx) => {
              const active = step === idx;
              const done = idx < step;
              return (
                <button
                  key={s.title}
                  onClick={() => setStep(idx)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-[#26394D] text-white'
                      : done
                      ? 'bg-[#EEF4EE] text-[#2B593F]'
                      : 'bg-[#F6F7F8] text-[#647A91] hover:text-[#24272B]'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-black/10 flex items-center justify-center text-[10px]">
                    {idx + 1}
                  </span>
                  <span>{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Grid: Focused Step Area + Persistent Desktop Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={step === 7 ? 'lg:col-span-12' : 'lg:col-span-8'}>
          <div className="bg-white border border-[#E6E8EA] rounded-3xl p-6 sm:p-8 min-h-[430px] flex flex-col justify-between">
            <div className="space-y-6">
              {/* Focused Step Heading */}
              <div className="pb-4 border-b border-[#E6E8EA]">
                <h1 className="font-serif text-3xl sm:text-4xl text-[#24272B]">
                  {STEPS[step].heading}
                </h1>
                <p className="text-sm text-[#647A91] mt-1.5">{STEPS[step].desc}</p>
              </div>

              {/* STEP 1: DESTINATION */}
              {step === 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {destinations.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setDestinationId(d.id)}
                      className={`text-left rounded-2xl overflow-hidden border-2 transition-all cursor-pointer flex flex-col justify-between h-full ${
                        destinationId === d.id
                          ? 'border-[#26394D] shadow-md'
                          : 'border-[#E6E8EA] opacity-85 hover:opacity-100'
                      }`}
                    >
                      <div>
                        <div className="h-32">
                          <OnyxImage
                            src={d.heroImage}
                            alt={d.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4">
                          <p className="font-serif text-xl text-[#24272B]">{d.name}</p>
                          <p className="text-xs text-[#647A91]">{d.state}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* STEP 2: WHO IS TRAVELLING? */}
              {step === 1 && (
                <TripTypeAndMemberSelector
                  party={travellerParty}
                  onChangeTripType={handleTripTypeChange}
                  onChangeParty={updateTravellerParty}
                />
              )}

              {/* STEP 3: DATES AND DURATION */}
              {step === 2 && (
                <div className="space-y-5 max-w-xl">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-[#24272B] block mb-1.5">
                        Check-in Date
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => {
                          setStartDate(e.target.value);
                          setSearchFilters((p) => ({ ...p, checkIn: e.target.value }));
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-[#24272B] block mb-1.5">
                        Check-out Date
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => {
                          setEndDate(e.target.value);
                          setSearchFilters((p) => ({ ...p, checkOut: e.target.value }));
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-sm"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center gap-3 text-xs">
                    <Calendar className="w-5 h-5 text-[#B59A76]" />
                    <span>
                      Trip Duration: <strong>{nights} Nights / {nights + 1} Days</strong> in{' '}
                      {dest.name}. Best season: {dest.bestTime.split('(')[0]}.
                    </span>
                  </div>
                </div>
              )}

              {/* STEP 4: INTERESTS */}
              {step === 3 && (
                <div className="flex flex-wrap gap-3">
                  {[
                    'Nature',
                    'Adventure',
                    'Heritage',
                    'Food',
                    'Spirituality',
                    'Relaxation',
                    'Family activities',
                  ].map((tag) => {
                    const active = interests.includes(tag);
                    return (
                      <button
                        key={tag}
                        onClick={() => toggleInterest(tag)}
                        className={`px-5 py-3 rounded-full text-sm font-medium border cursor-pointer transition-all ${
                          active
                            ? 'bg-[#26394D] text-white border-[#26394D]'
                            : 'bg-[#F6F7F8] text-[#24272B] border-[#E6E8EA]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STEP 5: BUDGET */}
              {step === 4 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(
                    [
                      {
                        tier: 'Essential',
                        perPerson: 5500,
                        desc: 'Homestays or design hostels, e-autos/local cabs & self-paced discovery.',
                      },
                      {
                        tier: 'Signature',
                        perPerson: 11500,
                        desc: 'Boutique heritage hotels, private Sedan/SUV & accredited scholar guides.',
                      },
                      {
                        tier: 'Luxury',
                        perPerson: 19500,
                        desc: 'Resort sanctuaries, private stone villas, fine dining & dedicated concierge.',
                      },
                    ] as const
                  ).map((b) => (
                    <button
                      key={b.tier}
                      onClick={() => setBudgetTier(b.tier)}
                      className={`text-left p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between h-full ${
                        budgetTier === b.tier
                          ? 'border-[#26394D] bg-[#F6F7F8]'
                          : 'border-[#E6E8EA] bg-white hover:border-[#B59A76]'
                      }`}
                    >
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-[#B59A76] font-semibold">
                          ~₹{(b.perPerson * totalTravellers).toLocaleString('en-IN')} est. ({totalTravellers} pax)
                        </p>
                        <h3 className="font-serif text-2xl text-[#24272B] mt-1">{b.tier}</h3>
                        <p className="text-xs text-[#647A91] mt-2 leading-relaxed">{b.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* STEP 6: SUGGESTED ITINERARY TIMELINE */}
              {step === 5 && (
                <div className="space-y-5">
                  {/* Top Itinerary Context Strip */}
                  <div className="bg-[#F6F7F8] border border-[#E6E8EA] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-semibold text-[#24272B]">{dest.name}</span>
                      <span>·</span>
                      <span>{TRIP_TYPE_META[tripType].label} ({totalTravellers} pax)</span>
                      <span>·</span>
                      <span>{startDate} → {endDate}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => regenerateSuggestedItinerary()}
                        className="px-3 py-1.5 rounded-full bg-white border border-[#E6E8EA] text-xs font-medium inline-flex items-center gap-1 cursor-pointer hover:border-[#26394D]"
                      >
                        <RefreshCw className="w-3 h-3 text-[#B59A76]" /> Re-fit Plan
                      </button>
                      <button
                        onClick={() => setAddExpModalOpen(true)}
                        className="px-3 py-1.5 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add Another Experience
                      </button>
                    </div>
                  </div>

                  {/* Capacity Warnings if party changed */}
                  {(stayCapacityWarning || vehicleCapacityWarning) && (
                    <div className="p-4 rounded-2xl bg-[#FDF6E9] border border-[#EEDBB5] space-y-1.5 text-xs text-[#8E6520]">
                      <p className="font-semibold flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" /> Capacity Check Needed
                      </p>
                      {stayCapacityWarning && <p>• {stayCapacityWarning}</p>}
                      {vehicleCapacityWarning && <p>• {vehicleCapacityWarning}</p>}
                      <button
                        onClick={() => regenerateSuggestedItinerary()}
                        className="mt-1 underline font-semibold cursor-pointer"
                      >
                        Auto-upgrade stay & vehicle to fit {totalTravellers} travellers →
                      </button>
                    </div>
                  )}

                  {conflictCount > 0 && (
                    <div className="p-3.5 rounded-2xl bg-[#FDF6E9] border border-[#EEDBB5] text-xs text-[#8E6520] flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Overlapping activities detected on the same day. Edit time or move day below.</span>
                    </div>
                  )}

                  {/* Timeline Items with Travel Transitions */}
                  <div className="space-y-3">
                    {items.map((item, idx) => {
                      const conflict = conflicts[item.id];
                      const isEditing = editingId === item.id;
                      const isReplacing = replacingId === item.id;
                      const nextItem = items[idx + 1];

                      return (
                        <React.Fragment key={item.id}>
                          <div
                            className={`p-4 rounded-2xl border transition-all ${
                              conflict
                                ? 'bg-[#FDF6E9]/50 border-[#E0A94F]'
                                : 'bg-[#F6F7F8]/70 border-[#E6E8EA]'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-start gap-3.5">
                                <div className="text-center px-3 py-1.5 rounded-xl bg-white border border-[#E6E8EA] shrink-0">
                                  <p className="text-[10px] uppercase font-semibold text-[#B59A76]">
                                    Day {item.day}
                                  </p>
                                  <p className="text-xs font-semibold text-[#24272B]">{item.time}</p>
                                </div>
                                <div>
                                  {isEditing ? (
                                    <div className="flex flex-wrap gap-2">
                                      <input
                                        type="text"
                                        value={item.title}
                                        onChange={(e) =>
                                          setItems((prev) =>
                                            prev.map((x) =>
                                              x.id === item.id ? { ...x, title: e.target.value } : x
                                            )
                                          )
                                        }
                                        className="px-2.5 py-1 rounded border border-[#26394D] text-xs bg-white"
                                      />
                                      <input
                                        type="time"
                                        value={item.time}
                                        onChange={(e) =>
                                          setItems((prev) =>
                                            prev.map((x) =>
                                              x.id === item.id ? { ...x, time: e.target.value } : x
                                            )
                                          )
                                        }
                                        className="px-2 py-1 rounded border border-[#26394D] text-xs bg-white"
                                      />
                                      <select
                                        value={item.day}
                                        onChange={(e) =>
                                          setItems((prev) =>
                                            prev.map((x) =>
                                              x.id === item.id
                                                ? { ...x, day: Number(e.target.value) }
                                                : x
                                            )
                                          )
                                        }
                                        className="px-2 py-1 rounded border border-[#26394D] text-xs bg-white"
                                      >
                                        {Array.from({ length: nights + 1 }, (_, d) => d + 1).map(
                                          (d) => (
                                            <option key={d} value={d}>
                                              Day {d}
                                            </option>
                                          )
                                        )}
                                      </select>
                                      <button
                                        onClick={() => setEditingId(null)}
                                        className="px-2.5 py-1 rounded bg-[#26394D] text-white text-xs cursor-pointer"
                                      >
                                        Save
                                      </button>
                                    </div>
                                  ) : (
                                    <>
                                      <p className="font-medium text-sm text-[#24272B]">
                                        {item.title}
                                      </p>
                                      <p className="text-[11px] text-[#647A91] flex flex-wrap items-center gap-2.5 mt-0.5">
                                        <span className="inline-flex items-center gap-1">
                                          <MapPin className="w-3 h-3" /> {item.location}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                          <Clock className="w-3 h-3" /> {item.durationMinutes}m
                                        </span>
                                      </p>
                                      {item.linkedServiceName && (
                                        <span className="inline-block mt-1 px-2 py-0.5 rounded bg-white border border-[#E6E8EA] text-[10px] text-[#26394D]">
                                          Associated: {item.linkedServiceName}
                                        </span>
                                      )}
                                    </>
                                  )}
                                  {conflict && (
                                    <p className="text-[11px] text-[#8E6520] font-medium mt-1">
                                      ⚠ {conflict}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-1 self-end sm:self-center">
                                <button
                                  onClick={() => moveItemOrder(item.id, -1)}
                                  disabled={idx === 0}
                                  className="p-1.5 rounded-lg bg-white border border-[#E6E8EA] disabled:opacity-40 cursor-pointer"
                                  title="Move up"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => moveItemOrder(item.id, 1)}
                                  disabled={idx === items.length - 1}
                                  className="p-1.5 rounded-lg bg-white border border-[#E6E8EA] disabled:opacity-40 cursor-pointer"
                                  title="Move down"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setReplacingId(isReplacing ? null : item.id)}
                                  className="px-2 py-1.5 rounded-lg bg-white border border-[#E6E8EA] text-[11px] font-medium cursor-pointer"
                                >
                                  Replace
                                </button>
                                <button
                                  onClick={() => setEditingId(isEditing ? null : item.id)}
                                  className="p-1.5 rounded-lg bg-white border border-[#E6E8EA] cursor-pointer"
                                  title="Edit"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() =>
                                    setItems((prev) => prev.filter((x) => x.id !== item.id))
                                  }
                                  className="p-1.5 rounded-lg bg-white border border-[#E6E8EA] text-[#8A3030] cursor-pointer"
                                  title="Remove"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {isReplacing && (
                              <div className="mt-3 pt-3 border-t border-[#E6E8EA] flex flex-wrap gap-2">
                                <span className="text-[11px] text-[#647A91] self-center">
                                  Swap with:
                                </span>
                                {attractions.slice(0, 4).map((attr) => (
                                  <button
                                    key={attr.id}
                                    onClick={() => {
                                      setItems((prev) =>
                                        prev.map((x) =>
                                          x.id === item.id
                                            ? {
                                                ...x,
                                                title: attr.name,
                                                location: attr.location,
                                                linkedServiceId: attr.id,
                                                linkedServiceName: attr.name,
                                              }
                                            : x
                                        )
                                      );
                                      setReplacingId(null);
                                    }}
                                    className="px-2.5 py-1 rounded-full bg-white border border-[#E6E8EA] hover:border-[#26394D] text-[11px] cursor-pointer"
                                  >
                                    {attr.name}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          {nextItem && nextItem.day === item.day && item.travelNote && (
                            <div className="pl-6 flex items-center gap-2 text-[11px] text-[#647A91]">
                              <Navigation className="w-3 h-3 text-[#B59A76]" />
                              <span>Transition: {item.travelNote}</span>
                            </div>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 7: CONTEXT-AWARE SERVICE SELECTION */}
              {step === 6 && (
                <div className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'stays', label: `Stays (${suitableStays.length})`, icon: BedDouble },
                        { id: 'transport', label: `Transport (${suitableVehicles.length})`, icon: Car },
                        { id: 'guides', label: `Guides (${suitableGuides.length})`, icon: Compass },
                        { id: 'restaurants', label: 'Dining', icon: Utensils },
                        { id: 'activities', label: 'Attractions & Activities', icon: Sparkles },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setServiceTab(t.id)}
                        className={`px-4 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 border cursor-pointer ${
                          serviceTab === t.id
                            ? 'bg-[#26394D] text-white border-[#26394D]'
                            : 'bg-[#F6F7F8] text-[#647A91] border-[#E6E8EA]'
                        }`}
                      >
                        <t.icon className="w-3.5 h-3.5" />
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>

                  {serviceTab === 'stays' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {suitableStays.map((s) => {
                        const picked = selectedStayId === s.id;
                        return (
                          <button
                            key={s.id}
                            onClick={() => setSelectedStayId(s.id)}
                            className={`text-left p-4 rounded-2xl border-2 flex items-start gap-3.5 cursor-pointer ${
                              picked ? 'border-[#26394D] bg-[#F6F7F8]' : 'border-[#E6E8EA]'
                            }`}
                          >
                            <OnyxImage
                              src={s.images[0]}
                              alt={s.name}
                              className="w-20 h-20 rounded-xl object-cover shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-[10px] uppercase tracking-wider text-[#B59A76] font-semibold">
                                {s.type} · Max {s.maxOccupancy} guests
                              </p>
                              <p className="font-serif text-lg text-[#24272B] truncate">{s.name}</p>
                              <p className="text-xs font-semibold text-[#26394D]">
                                ₹{s.pricePerNight.toLocaleString('en-IN')}/night
                              </p>
                              {tripType === 'family' && (
                                <p className="text-[10px] text-[#647A91] mt-1 line-clamp-1">
                                  {s.childPolicy}
                                </p>
                              )}
                            </div>
                            {picked && <CheckCircle2 className="w-5 h-5 text-[#26394D] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {serviceTab === 'transport' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {suitableVehicles.map((v) => {
                        const picked = selectedVehicleId === v.id;
                        return (
                          <button
                            key={v.id}
                            onClick={() => setSelectedVehicleId(v.id)}
                            className={`text-left p-4 rounded-2xl border-2 flex items-center justify-between gap-3 cursor-pointer ${
                              picked ? 'border-[#26394D] bg-[#F6F7F8]' : 'border-[#E6E8EA]'
                            }`}
                          >
                            <div>
                              <p className="text-[10px] uppercase tracking-wider text-[#B59A76] font-semibold">
                                {v.category} · {v.seatingCapacity} Seats
                              </p>
                              <p className="font-serif text-lg text-[#24272B]">{v.name}</p>
                              <p className="text-[11px] text-[#647A91]">{v.sampleRoute}</p>
                              <p className="text-xs font-semibold text-[#26394D] mt-1">
                                Est. ₹{v.sampleEstimateFare.toLocaleString('en-IN')}
                              </p>
                            </div>
                            {picked && <CheckCircle2 className="w-5 h-5 text-[#26394D] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {serviceTab === 'guides' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {suitableGuides.map((g) => {
                        const picked = selectedGuideId === g.id;
                        return (
                          <button
                            key={g.id}
                            onClick={() => setSelectedGuideId(g.id)}
                            className={`text-left p-4 rounded-2xl border-2 flex items-center gap-3.5 cursor-pointer ${
                              picked ? 'border-[#26394D] bg-[#F6F7F8]' : 'border-[#E6E8EA]'
                            }`}
                          >
                            <OnyxImage
                              src={g.avatar}
                              alt={g.name}
                              className="w-14 h-14 rounded-full object-cover shrink-0"
                            />
                            <div className="flex-1">
                              <p className="font-serif text-lg text-[#24272B]">{g.name}</p>
                              <p className="text-[11px] text-[#647A91]">{g.languages.join(', ')}</p>
                              <p className="text-xs font-semibold text-[#26394D] mt-0.5">
                                ₹{g.dailyRate.toLocaleString('en-IN')}/day · Max {g.maxGroupSize || 12} pax
                              </p>
                            </div>
                            {picked && <CheckCircle2 className="w-5 h-5 text-[#26394D] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {serviceTab === 'restaurants' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {restaurants.map((r) => {
                        const checked = selectedRestaurantIds.includes(r.id);
                        return (
                          <label
                            key={r.id}
                            className="p-3.5 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center justify-between cursor-pointer"
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setSelectedRestaurantIds((prev) =>
                                    checked ? prev.filter((x) => x !== r.id) : [...prev, r.id]
                                  )
                                }
                                className="accent-[#26394D]"
                              />
                              <div>
                                <p className="text-xs font-semibold text-[#24272B]">{r.name}</p>
                                <p className="text-[11px] text-[#647A91]">
                                  {r.category} · {r.priceCategory}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-medium text-[#26394D]">
                              ~₹{Math.round((r.avgCostForTwo / 2) * totalTravellers)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {serviceTab === 'activities' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#647A91] mb-2">Attractions</p>
                        <div className="space-y-2">
                          {attractions.map((a) => {
                            const checked = selectedAttractionIds.includes(a.id);
                            return (
                              <label
                                key={a.id}
                                className="p-3 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-start gap-2.5 cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    setSelectedAttractionIds((prev) =>
                                      checked ? prev.filter((x) => x !== a.id) : [...prev, a.id]
                                    )
                                  }
                                  className="mt-0.5 accent-[#26394D]"
                                />
                                <div>
                                  <p className="text-xs font-semibold text-[#24272B]">{a.name}</p>
                                  {a.childAgeNote && (
                                    <p className="text-[10px] text-[#647A91] flex items-center gap-1 mt-0.5">
                                      <Baby className="w-3 h-3 text-[#B59A76]" /> {a.childAgeNote}
                                    </p>
                                  )}
                                </div>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#647A91] mb-2">Guided Activities</p>
                        <div className="space-y-2">
                          {activities.map((a) => {
                            const checked = selectedActivityIds.includes(a.id);
                            return (
                              <label
                                key={a.id}
                                className="p-3 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-start justify-between gap-2 cursor-pointer"
                              >
                                <div className="flex items-start gap-2.5">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      setSelectedActivityIds((prev) =>
                                        checked ? prev.filter((x) => x !== a.id) : [...prev, a.id]
                                      )
                                    }
                                    className="mt-0.5 accent-[#26394D]"
                                  />
                                  <div>
                                    <p className="text-xs font-semibold text-[#24272B]">{a.name}</p>
                                    {a.childAgeNote && (
                                      <p className="text-[10px] text-[#647A91]">{a.childAgeNote}</p>
                                    )}
                                  </div>
                                </div>
                                <span className="text-xs font-semibold text-[#26394D]">
                                  ₹{(a.samplePrice * totalTravellers).toLocaleString('en-IN')}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 8: REVIEW YOUR TRIP (GROUPED SUMMARY) */}
              {step === 7 && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F6F7F8] border border-[#E6E8EA] rounded-2xl p-5 text-xs">
                    <div>
                      <p className="text-[#647A91]">Destination & Dates</p>
                      <p className="font-semibold text-[#24272B] mt-1">
                        {dest.name}, {dest.state}
                      </p>
                      <p className="text-[#647A91]">
                        {startDate} → {endDate} ({nights} nights)
                      </p>
                    </div>
                    <div>
                      <p className="text-[#647A91]">Traveller Party</p>
                      <p className="font-semibold text-[#24272B] mt-1">
                        {TRIP_TYPE_META[tripType].label} · {formatPartySummary(travellerParty)}
                      </p>
                      {travellerParty.children > 0 && (
                        <p className="text-[#647A91]">
                          Child ages: {travellerParty.childAges.map((a) => `${a}y`).join(', ')}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-[#647A91]">Estimated trip cost</p>
                      <p className="font-serif text-3xl text-[#26394D]">
                        ₹{pricing.total.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-[#647A91]">
                        Includes ₹{pricing.taxes.toLocaleString('en-IN')} in taxes
                      </p>
                    </div>
                  </div>

                  {/* Grouped Service Sections */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-2xl border border-[#E6E8EA] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#26394D] uppercase tracking-wider text-[10px]">
                          Accommodation
                        </span>
                        <StatusBadge status="Draft" />
                      </div>
                      <p className="font-serif text-lg text-[#24272B]">{selectedStay?.name}</p>
                      <p className="text-[#647A91]">
                        {stayRoomOption?.name} · {stayRoomsNeeded} room(s) × {nights} nights
                      </p>
                      <p className="text-[#24272B] font-semibold">
                        ₹{(pricing.stayBase + pricing.stayTaxes).toLocaleString('en-IN')} (incl. tax)
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl border border-[#E6E8EA] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#26394D] uppercase tracking-wider text-[10px]">
                          Transport
                        </span>
                        <StatusBadge status="Draft" />
                      </div>
                      <p className="font-serif text-lg text-[#24272B]">{selectedVehicle?.name}</p>
                      <p className="text-[#647A91]">
                        Capacity: {selectedVehicle?.seatingCapacity} seats · {selectedVehicle?.sampleRoute}
                      </p>
                      <p className="text-[#24272B] font-semibold">
                        ₹{(pricing.vehBase + pricing.vehTaxes).toLocaleString('en-IN')} (incl. tax)
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl border border-[#E6E8EA] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#26394D] uppercase tracking-wider text-[10px]">
                          Local Guides
                        </span>
                        <StatusBadge status="Draft" />
                      </div>
                      <p className="font-serif text-lg text-[#24272B]">{selectedGuide?.name}</p>
                      <p className="text-[#647A91]">{selectedGuide?.specialities.join(' · ')}</p>
                      <p className="text-[#24272B] font-semibold">
                        ₹{(pricing.guideBase + pricing.guideTaxes).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl border border-[#E6E8EA] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#26394D] uppercase tracking-wider text-[10px]">
                          Restaurants, Attractions & Activities
                        </span>
                        <StatusBadge status="Draft" />
                      </div>
                      <p className="text-[#24272B] font-medium">
                        {selectedRestaurantIds.length} dining · {selectedAttractionIds.length}{' '}
                        attractions · {selectedActivityIds.length} activities
                      </p>
                      <p className="text-[#24272B] font-semibold">
                        ₹{(pricing.restBase + pricing.actBase).toLocaleString('en-IN')} est.
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs text-[#647A91]">
                    Approving sends individual booking requests to partners. Each service retains
                    its own status (`Pending vendor` / `Awaiting payment` / `Confirmed`).
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => finalizeTrip(false)}
                      className="px-6 py-3 rounded-full border border-[#26394D] text-[#26394D] text-xs font-semibold cursor-pointer hover:bg-[#F6F7F8]"
                    >
                      Save Trip as Draft
                    </button>
                    <button
                      onClick={() => finalizeTrip(true)}
                      className="px-6 py-3 rounded-full bg-[#26394D] hover:bg-[#1c2b39] text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-2"
                    >
                      <span>Approve Plan & Dispatch Booking Requests</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Step Footer Navigation */}
            <div className="pt-6 mt-8 border-t border-[#E6E8EA] flex items-center justify-between">
              <button
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                className="px-5 py-2.5 rounded-full bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium disabled:opacity-40 inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </button>

              {step < STEPS.length - 1 && (
                <button
                  onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                  className="px-6 py-2.5 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center gap-2 cursor-pointer hover:bg-[#1c2b39]"
                >
                  <span>Continue: {STEPS[step + 1].title}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Persistent Trip Summary */}
        {step < 7 && (
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-24">
            <PersistentSummaryCard />
          </aside>
        )}
      </div>

      {/* Mobile Compact Expandable Summary Bar */}
      {step < 7 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-[#E6E8EA] px-4 py-3 shadow-2xl flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#B59A76] font-semibold">
              {dest.name} · {TRIP_TYPE_META[tripType].label} ({totalTravellers})
            </p>
            <p className="font-serif text-lg text-[#24272B]">
              ₹{pricing.total.toLocaleString('en-IN')} est.
            </p>
          </div>
          <button
            onClick={() => setMobileSummaryOpen(true)}
            className="px-4 py-2 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Summary</span>
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Mobile Summary Bottom Sheet */}
      {mobileSummaryOpen && (
        <div
          onClick={() => setMobileSummaryOpen(false)}
          className="lg:hidden fixed inset-0 z-[80] bg-[#24272B]/55 backdrop-blur-sm flex items-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#F6F7F8] rounded-t-3xl w-full p-5 max-h-[82vh] overflow-y-auto space-y-4"
          >
            <div className="flex justify-between items-center">
              <span className="font-serif text-xl text-[#24272B]">Your Trip Summary</span>
              <button onClick={() => setMobileSummaryOpen(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <PersistentSummaryCard />
          </div>
        </div>
      )}

      {/* Add Another Experience Modal */}
      {addExpModalOpen && (
        <div
          onClick={() => setAddExpModalOpen(false)}
          className="fixed inset-0 z-[80] bg-[#24272B]/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-6 space-y-4 max-h-[82vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#24272B]">Add Experience to Timeline</h3>
              <button onClick={() => setAddExpModalOpen(false)} className="p-1.5 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5">
              {attractions.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    setItems((prev) => [
                      ...prev,
                      {
                        id: `exp-${Date.now()}`,
                        day: 2,
                        time: '15:30',
                        durationMinutes: 120,
                        title: a.name,
                        location: a.location,
                        travelNote: `Duration: ${a.suggestedDuration}`,
                        category: 'attraction',
                        linkedServiceId: a.id,
                        linkedServiceName: a.name,
                        estimatedCost: 0,
                      },
                    ]);
                    setAddExpModalOpen(false);
                    showToast('Added to Day 2', a.name, 'success');
                  }}
                  className="w-full text-left p-3.5 rounded-xl bg-[#F6F7F8] hover:bg-[#F0F1F2] border border-[#E6E8EA] cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#24272B]">{a.name}</p>
                  <p className="text-[11px] text-[#647A91]">{a.location} · {a.suggestedDuration}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
