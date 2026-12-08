import React, { useEffect, useState } from 'react';
import {
  Car,
  Users,
  Briefcase,
  Wind,
  Phone,
  Star,
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  X,
  CheckCircle2,
  Languages,
  Award,
  Navigation,
  Heart,
  Sparkles,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { Vehicle, VehicleCategory } from '../../types/onyx';
import { OnyxImage } from '../common/OnyxUI';
import { PartyContextBar } from '../common/TripTypeSelector';

export const TransportPage: React.FC = () => {
  const {
    vehicles,
    selectedDestinationId,
    travellerParty,
    searchFilters,
    addItineraryAndBookingToTrip,
    navigateTraveller,
  } = useOnyx();

  const totalTravellers = travellerParty.adults + travellerParty.children;

  const [pickup, setPickup] = useState('Patna Airport (PAT)');
  const [drop, setDrop] = useState('The Magadha Sanctuary, Rajgir');
  const [travelDate, setTravelDate] = useState(searchFilters.checkIn || '2026-12-18');
  const [pickupTime, setPickupTime] = useState('11:30');
  const [passengers, setPassengers] = useState(totalTravellers);
  const [category, setCategory] = useState<VehicleCategory | 'All'>('All');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  useEffect(() => {
    setPassengers(totalTravellers);
  }, [totalTravellers]);

  const routePresets = [
    { label: 'Patna Airport → Rajgir (105 km)', km: 105, from: 'Patna Airport (PAT)', to: 'The Magadha Sanctuary, Rajgir' },
    { label: 'Rajgir → Nalanda → Rajgir Loop (36 km)', km: 36, from: 'Rajgir Town', to: 'Nalanda Mahavihara & Return' },
    { label: 'Gaya Airport → Rajgir (72 km)', km: 72, from: 'Gaya Airport (GAY)', to: 'Rajgir Hotel Zone' },
    { label: 'Rajgir Local Sightseeing Full Day (55 km)', km: 55, from: 'Hotel Pickup, Rajgir', to: 'Stupa, Venu Vana & Skywalk' },
  ];

  const matchedPreset = routePresets.find((r) => r.from === pickup && r.to === drop);
  const estimatedKm = matchedPreset ? matchedPreset.km : 45;

  const categories: (VehicleCategory | 'All')[] = [
    'All',
    'Auto',
    'Sedan',
    'SUV',
    'Tempo Traveller',
    'Local cab',
    'Outstation taxi',
  ];

  const getRecommendationLabel = (v: Vehicle): string | null => {
    if (v.seatingCapacity < passengers) return null;
    if (passengers <= 2 && (v.category === 'Auto' || v.category === 'Sedan' || v.category === 'Local cab')) {
      return 'Best fit for 1–2 travellers';
    }
    if (passengers >= 3 && passengers <= 4 && (v.category === 'Sedan' || v.category === 'SUV')) {
      return 'Best fit for 3–4 travellers';
    }
    if (passengers >= 5 && passengers <= 7 && (v.category === 'SUV' || v.category === 'Tempo Traveller')) {
      return 'Best fit for 5–7 travellers';
    }
    if (passengers >= 8 && v.category === 'Tempo Traveller') {
      return 'Best fit for groups';
    }
    return null;
  };

  const getTransportRuleSummary = () => {
    if (passengers <= 2) return 'Showing rides suited to 1–2 travellers.';
    if (passengers <= 4) return 'Showing rides suited to 3–4 travellers.';
    if (passengers <= 7) return 'Showing rides suited to 5–7 travellers.';
    return `Showing rides with capacity for ${passengers} travellers.`;
  };

  const filtered = vehicles
    .filter((v) => {
      if (category !== 'All' && v.category !== category) return false;
      if (v.seatingCapacity < passengers) return false;
      return true;
    })
    .sort((a, b) => {
      const aRec = getRecommendationLabel(a) ? 1 : 0;
      const bRec = getRecommendationLabel(b) ? 1 : 0;
      return bRec - aRec;
    });

  const computeEstimate = (v: Vehicle) => v.baseFare + estimatedKm * v.perKmRate;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-2">
            Local Transport & Chauffeur Fleet
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#24272B]">
            Find Your Perfect Ride
          </h1>
          <p className="text-sm text-[#647A91] mt-2">
            Route-first booking with passenger capacity matching and indicative route fares.
          </p>
        </div>
        <button
          onClick={() =>
            navigateTraveller('ai-assistant', {
              destinationId: selectedDestinationId,
              assistantPrompt: `Suggest transport for ${passengers} travellers from ${pickup} to ${drop}`,
            })
          }
          className="inline-flex items-center gap-2 rounded-full border border-[#B59A76]/65 bg-white px-4 py-2.5 text-xs font-semibold text-[#26394D] hover:bg-[#F6F7F8] cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#B59A76]" />
          Suggest the right vehicle
        </button>
      </div>

      <PartyContextBar contextNote={getTransportRuleSummary()} />

      {/* Route Priority Card */}
      <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5 mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EA]">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#26394D]">
            <Navigation className="w-4 h-4 text-[#B59A76]" />
            <span>
              Active Route: {pickup} → {drop} (~{estimatedKm} km est.) · {travelDate} at {pickupTime}
            </span>
          </div>
          <span className="text-xs text-[#647A91]">Min capacity required: {passengers} seats</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="text-[11px] text-[#647A91] self-center mr-1">Suggested routes:</span>
          {routePresets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setPickup(preset.from);
                setDrop(preset.to);
              }}
              className="px-3 py-1 rounded-full bg-[#F6F7F8] hover:bg-[#E6E8EA] text-[11px] text-[#24272B] cursor-pointer transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
              Pickup Location
            </label>
            <input
              type="text"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
              Drop Location
            </label>
            <input
              type="text"
              value={drop}
              onChange={(e) => setDrop(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
              Travel Date
            </label>
            <input
              type="date"
              value={travelDate}
              onChange={(e) => setTravelDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
              Pickup Time
            </label>
            <input
              type="time"
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
              Passengers (Min Seats)
            </label>
            <select
              value={passengers}
              onChange={(e) => setPassengers(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium"
            >
              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((p) => (
                <option key={p} value={p}>
                  {p} {p === 1 ? 'Passenger' : 'Passengers'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
              category === cat
                ? 'bg-[#26394D] text-white border-[#26394D]'
                : 'bg-white text-[#647A91] border-[#E6E8EA] hover:text-[#24272B]'
            }`}
          >
            {cat === 'All' ? 'All Vehicles' : cat}
          </button>
        ))}
      </div>

      {/* Vehicle Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E6E8EA] rounded-2xl p-10 text-center">
          <p className="font-serif text-2xl">
            No {category !== 'All' ? category : ''} vehicles seat {passengers} passengers
          </p>
          <p className="text-xs text-[#647A91] mt-2">
            Switch to All Vehicles to view SUVs or 12-seater Tempo Travellers matching your group.
          </p>
          <button
            onClick={() => setCategory('All')}
            className="mt-4 px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs cursor-pointer"
          >
            Show Suitable Vehicles ({passengers}+ seats)
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((v) => {
            const est = computeEstimate(v);
            const recBadge = getRecommendationLabel(v);
            return (
              <div
                key={v.id}
                className="bg-white border border-[#E6E8EA] rounded-2xl overflow-hidden flex flex-col justify-between h-full hover:shadow-md transition-all"
              >
                <div>
                  <div className="h-48 relative">
                    <OnyxImage src={v.image} alt={v.name} className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="px-3 py-1 rounded-full bg-white/95 text-[11px] font-semibold text-[#26394D]">
                        {v.category}
                      </span>
                      {recBadge && (
                        <span className="px-2.5 py-1 rounded-full bg-[#26394D] text-white text-[10px] font-semibold">
                          {recBadge}
                        </span>
                      )}
                    </div>
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#24272B]/75 text-white text-[11px] flex items-center gap-1">
                      <Star className="w-3 h-3 fill-[#B59A76] text-[#B59A76]" /> {v.rating}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="mb-3 p-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-[11px] text-[#24272B]">
                      <p className="font-semibold truncate">
                        {pickup} → {drop}
                      </p>
                      <p className="text-[#647A91]">
                        {travelDate} · {pickupTime} · ~{estimatedKm} km
                      </p>
                    </div>

                    <h3 className="font-serif text-xl text-[#24272B]">{v.name}</h3>
                    <p className="text-[11px] text-[#647A91] mt-0.5">
                      Operator: {v.operatorName} · Driver: {v.driverName}
                    </p>

                    <div className="grid grid-cols-3 gap-2 my-4 text-[11px] text-[#24272B] bg-[#F6F7F8] rounded-xl p-3">
                      <span className="flex items-center gap-1 font-semibold text-[#26394D]">
                        <Users className="w-3.5 h-3.5 text-[#B59A76]" /> {v.seatingCapacity} Seats
                      </span>
                      <span className="flex items-center gap-1">
                        <Wind className="w-3.5 h-3.5 text-[#B59A76]" /> {v.ac ? 'AC' : 'Open'}
                      </span>
                      <span className="flex items-center gap-1 truncate" title={v.luggageCapacity}>
                        <Briefcase className="w-3.5 h-3.5 text-[#B59A76] shrink-0" /> Luggage
                      </span>
                    </div>

                    <p className="text-[11px] text-[#647A91]">{v.luggageCapacity}</p>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#E6E8EA] flex items-center justify-between">
                  <div>
                    <p className="text-lg font-semibold text-[#24272B]">
                      ₹{est.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-[#647A91]">
                      Estimate · ~{estimatedKm} km · ₹{v.perKmRate}/km
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedVehicle(v)}
                    className="px-4 py-2 rounded-full bg-[#26394D] hover:bg-[#1c2b39] text-white text-xs font-medium cursor-pointer"
                  >
                    Request Vehicle
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Vehicle Detail & Booking Drawer (Bottom sheet on mobile) */}
      {selectedVehicle && (
        <div
          onClick={() => setSelectedVehicle(null)}
          className="fixed inset-0 z-[75] bg-[#24272B]/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E6E8EA] rounded-t-3xl sm:rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-serif text-2xl text-[#24272B] mt-2">
                  {selectedVehicle.name}
                </h3>
                <p className="text-xs text-[#647A91]">
                  {selectedVehicle.operatorName} · Capacity: {selectedVehicle.seatingCapacity} Seats
                </p>
              </div>
              <button
                onClick={() => setSelectedVehicle(null)}
                className="p-2 rounded-full hover:bg-[#F6F7F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#F6F7F8] border border-[#E6E8EA] rounded-2xl p-4 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#24272B]">
                <MapPin className="w-3.5 h-3.5 text-[#B59A76]" />
                <span>
                  <strong>Route:</strong> {pickup} → {drop}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-[#647A91]">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {travelDate}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {pickupTime}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> {passengers} / {selectedVehicle.seatingCapacity}{' '}
                  Seats
                </span>
              </div>
              <div className="flex items-center gap-2 text-[#647A91]">
                <Phone className="w-3.5 h-3.5" />
                <span>Driver Contact: {selectedVehicle.driverPhone}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs border-t border-[#E6E8EA] pt-4">
              <div className="flex justify-between text-[#647A91]">
                <span>Base Vehicle Dispatch Fee</span>
                <span>₹{selectedVehicle.baseFare.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#647A91]">
                <span>
                  Distance Charge (~{estimatedKm} km × ₹{selectedVehicle.perKmRate}/km)
                </span>
                <span>₹{(estimatedKm * selectedVehicle.perKmRate).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#647A91]">
                <span>Taxes & permits</span>
                <span>
                  ₹{Math.round(computeEstimate(selectedVehicle) * 0.05).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#24272B] pt-2 border-t border-[#E6E8EA]">
                <span>Total estimate</span>
                <span>
                  ₹{Math.round(computeEstimate(selectedVehicle) * 1.05).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  addItineraryAndBookingToTrip({
                    serviceType: 'transport',
                    serviceId: selectedVehicle.id,
                    vendorId: selectedVehicle.vendorId,
                    title: `${selectedVehicle.name} (${selectedVehicle.category})`,
                    subtitle: `${pickup} → ${drop}`,
                    dateRange: `${travelDate} · ${pickupTime}`,
                    quantityLabel: `1 Vehicle · ~${estimatedKm} km`,
                    capacityInfo: `Up to ${selectedVehicle.seatingCapacity} Passengers · ${selectedVehicle.luggageCapacity}`,
                    occupancyLimit: selectedVehicle.seatingCapacity,
                    basePrice: computeEstimate(selectedVehicle),
                    taxRate: 0.05,
                    day: 1,
                    time: pickupTime,
                    durationMinutes: 120,
                    location: `${pickup} → ${drop}`,
                    workflowType: 'api-simulated',
                    contactPerson: `${selectedVehicle.driverName} (${selectedVehicle.operatorName})`,
                    contactPhone: selectedVehicle.driverPhone,
                  });
                  setSelectedVehicle(null);
                }}
                className="flex-1 py-3 rounded-full bg-[#26394D] hover:bg-[#1c2b39] text-white text-xs font-semibold cursor-pointer"
              >
                Add Vehicle to Trip (Draft)
              </button>
              <button
                onClick={() => setSelectedVehicle(null)}
                className="px-5 py-3 rounded-full border border-[#E6E8EA] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const GuidesPage: React.FC = () => {
  const { guides, travellerParty, navigateTraveller, profile, toggleSavedGuide } = useOnyx();

  const totalTravellers = travellerParty.adults + travellerParty.children;
  const [languageFilter, setLanguageFilter] = useState('All');
  const [specialityFilter, setSpecialityFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('2026-12-19');
  const [timeWindow, setTimeWindow] = useState('All');
  const [maxDailyRate, setMaxDailyRate] = useState(4000);

  const allLanguages = ['All', ...Array.from(new Set(guides.flatMap((g) => g.languages)))];
  const allSpecs = ['All', ...Array.from(new Set(guides.flatMap((g) => g.specialities)))];

  const filtered = guides.filter((g) => {
    if (languageFilter !== 'All' && !g.languages.includes(languageFilter)) return false;
    if (specialityFilter !== 'All' && !g.specialities.includes(specialityFilter)) return false;
    if (g.dailyRate > maxDailyRate) return false;
    if (g.maxGroupSize && g.maxGroupSize < totalTravellers) return false;
    if (timeWindow === 'Morning' && !g.availableSlots.some((s) => s.startsWith('0'))) return false;
    if (timeWindow === 'Afternoon' && !g.availableSlots.some((s) => s.includes('14') || s.includes('15') || s.includes('16'))) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-6">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-2">
          Local Guides & Storytellers
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#24272B]">
          Meet Accredited Local Guides
        </h1>
        <p className="text-sm text-[#647A91] mt-2">
          Matched by group size ({totalTravellers} guests), spoken language, speciality, and time
          slot availability.
        </p>
      </div>

      <PartyContextBar
        contextNote={`Showing guides accommodating up to ${totalTravellers}+ guests in one private session.`}
      />

      {/* Filters */}
      <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
            Language
          </label>
          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
          >
            {allLanguages.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
            Speciality
          </label>
          <select
            value={specialityFilter}
            onChange={(e) => setSpecialityFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
          >
            {allSpecs.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
            Preferred Date
          </label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
          />
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
            Preferred Time
          </label>
          <select
            value={timeWindow}
            onChange={(e) => setTimeWindow(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
          >
            <option value="All">Any Time</option>
            <option value="Morning">Morning Slots</option>
            <option value="Afternoon">Afternoon / Sunset</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between text-[10px] uppercase tracking-wider text-[#647A91] font-semibold mb-1">
            <span>Max Daily Rate</span>
            <span className="text-[#24272B]">₹{maxDailyRate.toLocaleString('en-IN')}</span>
          </div>
          <input
            type="range"
            min={2000}
            max={4500}
            step={200}
            value={maxDailyRate}
            onChange={(e) => setMaxDailyRate(Number(e.target.value))}
            className="w-full accent-[#26394D] mt-2"
          />
        </div>
      </div>

      {/* Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((g) => (
          <div
            key={g.id}
            className="relative bg-white border border-[#E6E8EA] rounded-2xl p-6 flex flex-col justify-between h-full hover:border-[#B59A76] transition-colors"
          >
            <button
              type="button"
              aria-label={profile.savedGuideIds.includes(g.id) ? `Remove ${g.name} from saved items` : `Save ${g.name}`}
              onClick={() => toggleSavedGuide(g.id)}
              className={`absolute right-4 top-4 rounded-full p-2.5 shadow-sm ${
                profile.savedGuideIds.includes(g.id)
                  ? 'bg-[#26394D] text-white'
                  : 'bg-[#F6F7F8] text-[#24272B]'
              }`}
            >
              <Heart className="h-4 w-4" fill={profile.savedGuideIds.includes(g.id) ? 'currentColor' : 'none'} />
            </button>
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <OnyxImage
                    src={g.avatar}
                    alt={g.name}
                    className="w-16 h-16 rounded-full object-cover border border-[#E6E8EA]"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-2xl text-[#24272B]">{g.name}</h3>
                      {g.verified && <CheckCircle2 className="w-4 h-4 text-[#26394D]" />}
                    </div>
                    <p className="text-xs text-[#647A91]">
                      {g.experienceYears} years exp · ★ {g.rating} demo · Max group{' '}
                      {g.maxGroupSize || 12}
                    </p>
                    <p className="text-xs text-[#B59A76] mt-0.5 flex items-center gap-1">
                      <Languages className="w-3.5 h-3.5" /> {g.languages.join(', ')}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#647A91] mt-4 leading-relaxed">{g.about}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {g.specialities.map((sp) => (
                  <span
                    key={sp}
                    className="px-2.5 py-0.5 rounded-full bg-[#F6F7F8] border border-[#E6E8EA] text-[11px] text-[#24272B]"
                  >
                    {sp}
                  </span>
                ))}
              </div>

              <div className="mt-4 text-[11px] text-[#647A91]">
                <strong className="text-[#24272B]">Available slots ({dateFilter}):</strong>{' '}
                {g.availableSlots.join(' · ')}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E6E8EA] flex items-center justify-between">
              <div>
                <p className="text-base font-semibold text-[#24272B]">
                  ₹{g.dailyRate.toLocaleString('en-IN')} / day
                </p>
                <p className="text-[11px] text-[#647A91]">
                  or ₹{g.hourlyRate.toLocaleString('en-IN')} / hour
                </p>
              </div>
              <button
                onClick={() => navigateTraveller('guide-detail', { guideId: g.id })}
                className="px-5 py-2.5 rounded-full bg-[#26394D] hover:bg-[#1c2b39] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>View Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const GuideDetailPage: React.FC = () => {
  const {
    guides,
    selectedGuideId,
    travellerParty,
    navigateTraveller,
    addItineraryAndBookingToTrip,
  } = useOnyx();
  const guide = guides.find((g) => g.id === selectedGuideId) || guides[0];

  const totalTravellers = travellerParty.adults + travellerParty.children;
  const [selectedDate, setSelectedDate] = useState('2026-12-19');
  const [selectedSlot, setSelectedSlot] = useState(guide.availableSlots[0] || '');
  const [rateType, setRateType] = useState<'daily' | 'hourly'>('daily');
  const [hours, setHours] = useState(4);

  useEffect(() => {
    setSelectedSlot(guide.availableSlots[0] || '');
  }, [guide.id]);

  const basePrice = rateType === 'daily' ? guide.dailyRate : guide.hourlyRate * hours;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => navigateTraveller('guides')}
        className="text-xs text-[#647A91] hover:text-[#24272B] mb-5 inline-block cursor-pointer"
      >
        ← Back to Local Guides
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-[#E6E8EA] rounded-3xl p-7 flex flex-col sm:flex-row gap-6 items-start">
            <OnyxImage
              src={guide.avatar}
              alt={guide.name}
              className="w-28 h-28 rounded-2xl object-cover border border-[#E6E8EA] shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4EE] text-[#2B593F] text-[11px] font-medium">
                  Verified ONYX Partner
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#24272B]">{guide.name}</h1>
              <p className="text-xs text-[#647A91] mt-1">
                {guide.experienceYears} years experience · ★ {guide.rating} ({guide.reviewCount} reviews) · Group capacity up to {guide.maxGroupSize || 12}
              </p>
              <p className="text-xs text-[#B59A76] font-medium mt-2">
                Languages: {guide.languages.join(' · ')}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-2xl text-[#24272B]">About & Areas of Expertise</h2>
            <p className="text-sm text-[#647A91] leading-relaxed">{guide.about}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {guide.expertiseAreas.map((area) => (
                <div
                  key={area}
                  className="p-3.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center gap-2.5 text-xs text-[#24272B]"
                >
                  <Award className="w-4 h-4 text-[#B59A76] shrink-0" />
                  <span>{area}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl text-[#24272B]">Traveller Reviews</h3>
            </div>
            {guide.reviews.length === 0 ? (
              <p className="text-xs text-[#647A91]">Illustrative reviews populate after completed journeys.</p>
            ) : (
              guide.reviews.map((rev) => (
                <div key={rev.id} className="text-xs space-y-1">
                  <p className="font-semibold text-[#24272B]">
                    {rev.author} · ★ {rev.rating}
                  </p>
                  <p className="text-[#647A91]">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sticky Request Card */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24 bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-5 shadow-sm">
            <h3 className="font-serif text-xl text-[#24272B]">Availability & Booking Request</h3>

            <div>
              <label className="text-[11px] text-[#647A91] block mb-1">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] text-[#647A91] block mb-1.5">Available Time Slots</label>
              <div className="space-y-2">
                {guide.availableSlots.map((slot) => (
                  <button
                    key={slot}
                    onClick={() => setSelectedSlot(slot)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                      selectedSlot === slot
                        ? 'bg-[#26394D] text-white border-[#26394D]'
                        : 'bg-[#F6F7F8] text-[#24272B] border-[#E6E8EA]'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setRateType('daily')}
                className={`py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                  rateType === 'daily'
                    ? 'bg-[#26394D]/10 border-[#26394D] text-[#26394D]'
                    : 'border-[#E6E8EA] text-[#647A91]'
                }`}
              >
                Full Day (₹{guide.dailyRate})
              </button>
              <button
                onClick={() => setRateType('hourly')}
                className={`py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                  rateType === 'hourly'
                    ? 'bg-[#26394D]/10 border-[#26394D] text-[#26394D]'
                    : 'border-[#E6E8EA] text-[#647A91]'
                }`}
              >
                Hourly (₹{guide.hourlyRate}/hr)
              </button>
            </div>

            {rateType === 'hourly' && (
              <div>
                <label className="text-[11px] text-[#647A91] block mb-1">Hours</label>
                <select
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
                >
                  {[2, 3, 4, 5, 6].map((h) => (
                    <option key={h} value={h}>
                      {h} Hours
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="pt-3 border-t border-[#E6E8EA] flex items-center justify-between text-sm font-semibold">
              <span>Guide Fee</span>
              <span>₹{basePrice.toLocaleString('en-IN')}</span>
            </div>

            <button
              onClick={() =>
                addItineraryAndBookingToTrip({
                  serviceType: 'guide',
                  serviceId: guide.id,
                  vendorId: guide.vendorId,
                  title: `${guide.name} — ${guide.specialities[0]}`,
                  subtitle: `${rateType === 'daily' ? 'Full Day' : `${hours} Hours`} · ${selectedSlot} · ${totalTravellers} Pax`,
                  dateRange: `${selectedDate} · ${selectedSlot}`,
                  quantityLabel: rateType === 'daily' ? '1 Full Day' : `${hours} Hours`,
                  capacityInfo: `Private session (up to ${guide.maxGroupSize || 12} guests)`,
                  occupancyLimit: guide.maxGroupSize || 12,
                  basePrice,
                  taxRate: 0.05,
                  day: 2,
                  time: '08:00',
                  durationMinutes: rateType === 'daily' ? 420 : hours * 60,
                  location: 'Rajgir Heritage Circuit',
                  workflowType: 'vendor-assisted',
                  contactPerson: guide.name,
                })
              }
              className="w-full py-3.5 rounded-full bg-[#26394D] hover:bg-[#1c2b39] text-white text-xs font-semibold cursor-pointer"
            >
              Request Guide & Add to Trip
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
