import React, { useEffect, useState } from 'react';
import {
  Clock,
  MapPin,
  Star,
  Plus,
  ArrowRight,
  Calendar,
  Ticket,
  Baby,
  Heart,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { RestaurantCategory } from '../../types/onyx';
import { OnyxImage } from '../common/OnyxUI';
import { PartyContextBar, TRIP_TYPE_META } from '../common/TripTypeSelector';

export const FoodPage: React.FC = () => {
  const {
    restaurants,
    profile,
    toggleSavedRestaurant,
    travellerParty,
    navigateTraveller,
    addItineraryAndBookingToTrip,
  } = useOnyx();

  const [category, setCategory] = useState<RestaurantCategory | 'All'>('All');
  const [diningContext, setDiningContext] = useState<
    'All' | 'Family-friendly' | 'Couple dining' | 'Group dining' | 'Local cuisine'
  >('All');
  const [budgetTier, setBudgetTier] = useState<'All' | '₹' | '₹₹' | '₹₹₹'>('All');

  const categories: (RestaurantCategory | 'All')[] = [
    'All',
    'Local cuisine',
    'Fine dining',
    'Cafes',
    'Family restaurants',
    'Street food experiences',
  ];

  const totalTravellers = travellerParty.adults + travellerParty.children;

  const filtered = restaurants.filter((r) => {
    if (category !== 'All' && r.category !== category) return false;
    if (budgetTier !== 'All' && r.priceCategory !== budgetTier) return false;
    if (diningContext === 'Family-friendly' && !r.diningTags?.includes('Family-friendly') && r.category !== 'Family restaurants') {
      return false;
    }
    if (diningContext === 'Couple dining' && !r.diningTags?.includes('Couple dining') && r.category !== 'Fine dining') {
      return false;
    }
    if (diningContext === 'Group dining' && !r.diningTags?.includes('Group dining') && r.category !== 'Family restaurants') {
      return false;
    }
    if (diningContext === 'Local cuisine' && r.category !== 'Local cuisine' && r.category !== 'Street food experiences') {
      return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-2">
            Culinary & Dining Discovery
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#24272B]">
            Restaurants, Cafés & Local Flavours
          </h1>
          <p className="text-sm text-[#647A91] mt-2 max-w-2xl">
            Filter by family-friendly seating, couple dining, group tables, regional kitchens, and
            budget preference.
          </p>
        </div>
      </div>

      <PartyContextBar
        contextNote={`Highlighting dining options suited for ${TRIP_TYPE_META[travellerParty.tripType].label} (${totalTravellers} guests).`}
      />

      {/* Filters */}
      <div className="bg-white border border-[#E6E8EA] rounded-2xl p-4 mb-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Family-friendly', 'Couple dining', 'Group dining', 'Local cuisine'] as const).map(
              (ctx) => (
                <button
                  key={ctx}
                  onClick={() => setDiningContext(ctx)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                    diningContext === ctx
                      ? 'bg-[#26394D] text-white border-[#26394D]'
                      : 'bg-[#F6F7F8] text-[#647A91] border-[#E6E8EA]'
                  }`}
                >
                  {ctx === 'All' ? 'All Dining Styles' : ctx}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-[#647A91] mr-1">Budget:</span>
            {(['All', '₹', '₹₹', '₹₹₹'] as const).map((tier) => (
              <button
                key={tier}
                onClick={() => setBudgetTier(tier)}
                className={`px-3 py-1 rounded-full text-xs font-medium border cursor-pointer ${
                  budgetTier === tier
                    ? 'bg-[#26394D] text-white border-[#26394D]'
                    : 'bg-[#F6F7F8] text-[#24272B] border-[#E6E8EA]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-3 border-t border-[#E6E8EA]">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                category === cat
                  ? 'bg-[#B59A76] text-[#24272B] border-[#B59A76]'
                  : 'bg-white text-[#647A91] border-[#E6E8EA] hover:text-[#24272B]'
              }`}
            >
              {cat === 'All' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((r) => (
          <div
            key={r.id}
            className="bg-white border border-[#E6E8EA] rounded-2xl overflow-hidden flex flex-col justify-between h-full hover:shadow-md transition-all"
          >
            <div>
              <div
                onClick={() => navigateTraveller('food-detail', { restaurantId: r.id })}
                className="h-52 relative cursor-pointer"
              >
                <OnyxImage src={r.images[0]} alt={r.name} className="w-full h-full object-cover" />
                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-[#24272B]/75 text-white text-[11px] flex items-center gap-1">
                  <Star className="w-3 h-3 fill-[#B59A76] text-[#B59A76]" /> {r.rating}
                </span>
                <button
                  type="button"
                  aria-label={profile.savedRestaurantIds.includes(r.id) ? `Remove ${r.name} from saved items` : `Save ${r.name}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleSavedRestaurant(r.id);
                  }}
                  className={`absolute top-3 right-3 rounded-full p-2.5 shadow-sm ${
                    profile.savedRestaurantIds.includes(r.id)
                      ? 'bg-[#26394D] text-white'
                      : 'bg-white/90 text-[#24272B]'
                  }`}
                >
                  <Heart className="h-4 w-4" fill={profile.savedRestaurantIds.includes(r.id) ? 'currentColor' : 'none'} />
                </button>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between text-[11px] text-[#647A91] mb-1">
                  <span className="uppercase tracking-wider">{r.category}</span>
                  <span>
                    {r.priceCategory} · ~₹{r.avgCostForTwo} for two
                  </span>
                </div>
                <h3
                  onClick={() => navigateTraveller('food-detail', { restaurantId: r.id })}
                  className="font-serif text-2xl text-[#24272B] cursor-pointer hover:text-[#26394D]"
                >
                  {r.name}
                </h3>
                <p className="text-xs text-[#B59A76] mt-0.5">{r.cuisine}</p>
                <p className="text-xs text-[#647A91] mt-2 leading-relaxed">{r.description}</p>
                <p className="text-[11px] text-[#647A91] mt-3 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {r.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {r.openingHours}
                  </span>
                </p>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-[#E6E8EA] flex items-center justify-between gap-2">
              <button
                onClick={() => navigateTraveller('food-detail', { restaurantId: r.id })}
                className="text-xs font-medium text-[#26394D] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                Menu & Details <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {r.supportsReservation ? (
                <button
                  onClick={() =>
                    addItineraryAndBookingToTrip({
                      serviceType: 'restaurant',
                      serviceId: r.id,
                      vendorId: r.vendorId,
                      title: `Table Reservation: ${r.name}`,
                      subtitle: `${r.cuisine} · Table for ${totalTravellers}`,
                      dateRange: `2026-12-18 · ${r.timeSlots[0]}`,
                      quantityLabel: `Table for ${totalTravellers}`,
                      capacityInfo: `Reserved seating for ${totalTravellers} guests`,
                      basePrice: Math.round((r.avgCostForTwo / 2) * totalTravellers),
                      taxRate: 0.05,
                      day: 1,
                      time: r.timeSlots[0] || '19:30',
                      durationMinutes: 90,
                      location: r.location,
                    })
                  }
                  className="px-3.5 py-2 rounded-full bg-[#26394D] text-white text-[11px] font-medium cursor-pointer"
                >
                  Reserve / Add
                </button>
              ) : (
                <button
                  onClick={() =>
                    addItineraryAndBookingToTrip({
                      serviceType: 'restaurant',
                      serviceId: r.id,
                      vendorId: r.vendorId,
                      title: `Culinary Stop: ${r.name} (Walk-in)`,
                      subtitle: r.cuisine,
                      dateRange: '2026-12-19',
                      quantityLabel: 'Walk-in Discovery',
                      basePrice: Math.round((r.avgCostForTwo / 2) * totalTravellers),
                      taxRate: 0,
                      day: 2,
                      time: '17:30',
                      durationMinutes: 60,
                      location: r.location,
                    })
                  }
                  className="px-3.5 py-2 rounded-full bg-[#F6F7F8] border border-[#E6E8EA] text-[#24272B] text-[11px] font-medium cursor-pointer"
                >
                  + Add Walk-in Stop
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FoodDetailPage: React.FC = () => {
  const {
    restaurants,
    selectedRestaurantId,
    travellerParty,
    navigateTraveller,
    addItineraryAndBookingToTrip,
  } = useOnyx();
  const rest = restaurants.find((r) => r.id === selectedRestaurantId) || restaurants[0];
  const totalTravellers = travellerParty.adults + travellerParty.children;
  const [slot, setSlot] = useState(rest.timeSlots[0] || '19:00');
  const [guests, setGuests] = useState(totalTravellers);

  useEffect(() => {
    setSlot(rest.timeSlots[0] || '19:00');
    setGuests(totalTravellers);
  }, [rest.id, totalTravellers]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => navigateTraveller('food')}
        className="text-xs text-[#647A91] hover:text-[#24272B] mb-5 inline-block cursor-pointer"
      >
        ← Back to Food & Restaurants
      </button>

      <div className="h-[340px] rounded-3xl overflow-hidden border border-[#E6E8EA] mb-8">
        <OnyxImage src={rest.images[0]} alt={rest.name} className="w-full h-full object-cover" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div>
            <h1 className="font-serif text-4xl text-[#24272B]">{rest.name}</h1>
            <p className="text-sm text-[#647A91] mt-1">
              {rest.category} · {rest.cuisine} · {rest.location}
            </p>
            <p className="text-sm text-[#24272B] mt-4 leading-relaxed">{rest.description}</p>
          </div>

          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
            <h2 className="font-serif text-2xl text-[#24272B] mb-4">Sample Menu Preview</h2>
            <div className="divide-y divide-[#E6E8EA]">
              {rest.menuPreview.map((m) => (
                <div key={m.item} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-[#24272B]">{m.item}</p>
                    <p className="text-[11px] text-[#B59A76]">{m.note}</p>
                  </div>
                  <span className="text-sm font-semibold text-[#24272B]">₹{m.price}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4 lg:sticky lg:top-24">
            <h3 className="font-serif text-xl text-[#24272B]">
              {rest.supportsReservation ? 'Request a table' : 'Walk-in Discovery Stop'}
            </h3>
            <p className="text-xs text-[#647A91]">Opening Hours: {rest.openingHours}</p>

            {rest.supportsReservation ? (
              <>
                <div>
                  <label className="text-[11px] text-[#647A91] block mb-1.5">Preferred Slot</label>
                  <div className="flex flex-wrap gap-2">
                    {rest.timeSlots.map((t) => (
                      <button
                        key={t}
                        onClick={() => setSlot(t)}
                        className={`px-3 py-1.5 rounded-full text-xs border cursor-pointer ${
                          slot === t
                            ? 'bg-[#26394D] text-white border-[#26394D]'
                            : 'bg-[#F6F7F8] border-[#E6E8EA]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-[#647A91] block mb-1">Party Size</label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
                  >
                    {[1, 2, 3, 4, 6, 8, 10].map((g) => (
                      <option key={g} value={g}>
                        {g} {g === 1 ? 'Guest' : 'Guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <div className="p-3 rounded-xl bg-[#F6F7F8] text-xs text-[#647A91]">
                Online reservations are not required or supported for this local spot. You can still
                add it as a curated stop on your itinerary.
              </div>
            )}

            <button
              onClick={() =>
                addItineraryAndBookingToTrip({
                  serviceType: 'restaurant',
                  serviceId: rest.id,
                  vendorId: rest.vendorId,
                  title: rest.supportsReservation
                    ? `Table at ${rest.name}`
                    : `Walk-in Visit: ${rest.name}`,
                  subtitle: `${rest.cuisine} · ${guests} Guests`,
                  dateRange: `2026-12-18 · ${slot}`,
                  quantityLabel: `Est. spend for ${guests}`,
                  capacityInfo: `Party of ${guests} guests`,
                  basePrice: Math.round((rest.avgCostForTwo / 2) * guests),
                  taxRate: 0.05,
                  day: 1,
                  time: rest.supportsReservation ? slot : '17:00',
                  durationMinutes: 90,
                  location: rest.location,
                })
              }
              className="w-full py-3 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer"
            >
              {rest.supportsReservation ? 'Request Table & Add to Trip' : 'Add to Itinerary'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ExperiencesPage: React.FC = () => {
  const {
    attractions,
    activities,
    travellerParty,
    experiencesTabPreset,
    setExperiencesTabPreset,
    addAttractionToTrip,
    addItineraryAndBookingToTrip,
    profile,
    toggleSavedAttraction,
    toggleSavedActivity,
  } = useOnyx();

  const [tab, setTab] = useState<'attractions' | 'activities'>(experiencesTabPreset || 'attractions');
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});

  useEffect(() => {
    setTab(experiencesTabPreset || 'attractions');
  }, [experiencesTabPreset]);

  const totalTravellers = travellerParty.adults + travellerParty.children;
  const tripType = travellerParty.tripType;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-2">
            Attractions & Curated Activities
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#24272B]">
            Experiences in Rajgir & Beyond
          </h1>
          <p className="text-sm text-[#647A91] mt-2">
            Tailored recommendations with child age guidance where applicable.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-white border border-[#E6E8EA] p-1">
          <button
            onClick={() => {
              setTab('attractions');
              setExperiencesTabPreset('attractions');
            }}
            className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${
              tab === 'attractions' ? 'bg-[#26394D] text-white' : 'text-[#647A91]'
            }`}
          >
            Attractions ({attractions.length})
          </button>
          <button
            onClick={() => {
              setTab('activities');
              setExperiencesTabPreset('activities');
            }}
            className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${
              tab === 'activities' ? 'bg-[#26394D] text-white' : 'text-[#647A91]'
            }`}
          >
            Activities & Ticketing ({activities.length})
          </button>
        </div>
      </div>

      <PartyContextBar
        contextNote={`Highlighting ${TRIP_TYPE_META[tripType].label}-suitable attractions and activities${
          travellerParty.children > 0
            ? ` (showing child age guidance for ages ${travellerParty.childAges.join(', ')})`
            : ''
        }.`}
      />

      {tab === 'attractions' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {attractions.map((attr) => (
            <div
              key={attr.id}
              className="bg-white border border-[#E6E8EA] rounded-2xl overflow-hidden flex flex-col justify-between h-full"
            >
              <div>
                <div className="h-52 relative">
                  <OnyxImage src={attr.image} alt={attr.name} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-3 py-1 rounded-full bg-white/95 text-[11px] font-medium text-[#24272B]">
                      {attr.category}
                    </span>
                    {attr.suitableFor?.includes(tripType) && (
                      <span className="px-2.5 py-1 rounded-full bg-[#26394D] text-white text-[10px] font-semibold">
                        Great for {TRIP_TYPE_META[tripType].label}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={profile.savedAttractionIds.includes(attr.id) ? `Remove ${attr.name} from saved items` : `Save ${attr.name}`}
                    onClick={() => toggleSavedAttraction(attr.id)}
                    className={`absolute right-3 top-3 rounded-full p-2.5 shadow-sm ${
                      profile.savedAttractionIds.includes(attr.id)
                        ? 'bg-[#26394D] text-white'
                        : 'bg-white/90 text-[#24272B]'
                    }`}
                  >
                    <Heart className="h-4 w-4" fill={profile.savedAttractionIds.includes(attr.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <div className="p-5">
                  <p className="text-[11px] text-[#B59A76] font-semibold">{attr.location}</p>
                  <h3 className="font-serif text-2xl text-[#24272B] mt-1">{attr.name}</h3>
                  <p className="text-xs text-[#647A91] mt-2 leading-relaxed">{attr.description}</p>
                  <div className="mt-4 space-y-1 text-[11px] text-[#647A91] bg-[#F6F7F8] p-3 rounded-xl">
                    <p>
                      <strong className="text-[#24272B]">Hours:</strong> {attr.openingHours}
                    </p>
                    <p>
                      <strong className="text-[#24272B]">Entry:</strong> {attr.entryFee}
                    </p>
                    <p>
                      <strong className="text-[#24272B]">Suggested Visit:</strong>{' '}
                      {attr.suggestedDuration} · Best at {attr.bestTime}
                    </p>
                    {attr.childAgeNote && (
                      <p className="text-[#26394D] flex items-start gap-1 pt-1">
                        <Baby className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B59A76]" />
                        <span>{attr.childAgeNote}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="px-5 py-4 border-t border-[#E6E8EA] flex justify-end">
                <button
                  onClick={() => addAttractionToTrip(attr)}
                  className="px-4 py-2 rounded-full bg-[#26394D] hover:bg-[#1c2b39] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add to Itinerary
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {activities.map((act) => {
            const activeSlot = selectedSlots[act.id] || act.timeSlots[0];
            const isSuitable = !act.suitableFor || act.suitableFor.includes(tripType);
            return (
              <div
                key={act.id}
                className="bg-white border border-[#E6E8EA] rounded-2xl overflow-hidden flex flex-col justify-between h-full"
              >
                <div>
                  <div className="h-52 relative">
                    <OnyxImage src={act.image} alt={act.name} className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {isSuitable && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#26394D] text-white text-[10px] font-semibold">
                          {TRIP_TYPE_META[tripType].label} Fit
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={profile.savedActivityIds.includes(act.id) ? `Remove ${act.name} from saved items` : `Save ${act.name}`}
                      onClick={() => toggleSavedActivity(act.id)}
                      className={`absolute right-3 top-3 rounded-full p-2.5 shadow-sm ${
                        profile.savedActivityIds.includes(act.id)
                          ? 'bg-[#26394D] text-white'
                          : 'bg-white/90 text-[#24272B]'
                      }`}
                    >
                      <Heart className="h-4 w-4" fill={profile.savedActivityIds.includes(act.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="p-5">
                    <h3 className="font-serif text-2xl text-[#24272B]">{act.name}</h3>
                    <p className="text-xs text-[#647A91] mt-2 leading-relaxed">{act.description}</p>
                    <div className="mt-4 flex items-center gap-4 text-[11px] text-[#647A91]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#B59A76]" /> {act.dateLabel}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#B59A76]" /> {act.duration}
                      </span>
                    </div>

                    {act.childAgeNote && (
                      <div className="mt-3 p-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-[11px] text-[#26394D] flex items-start gap-1.5">
                        <Baby className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B59A76]" />
                        <span>{act.childAgeNote}</span>
                      </div>
                    )}

                    <div className="mt-4">
                      <p className="text-[11px] font-medium text-[#24272B] mb-1.5">
                        Select Time Slot:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {act.timeSlots.map((slot) => (
                          <button
                            key={slot}
                            onClick={() =>
                              setSelectedSlots((prev) => ({ ...prev, [act.id]: slot }))
                            }
                            className={`px-3 py-1 rounded-full text-[11px] border cursor-pointer ${
                              activeSlot === slot
                                ? 'bg-[#26394D] text-white border-[#26394D]'
                                : 'bg-[#F6F7F8] border-[#E6E8EA]'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#E6E8EA] flex items-center justify-between">
                  <div>
                    <span className="text-base font-semibold text-[#24272B]">
                      ₹{act.samplePrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-[#647A91]"> / person</span>
                  </div>
                  <button
                    onClick={() =>
                      addItineraryAndBookingToTrip({
                        serviceType: 'activity',
                        serviceId: act.id,
                        vendorId: act.vendorId,
                        title: act.name,
                        subtitle: `${act.duration} · Slot ${activeSlot} · ${totalTravellers} Pax`,
                        dateRange: `2026-12-19 · ${activeSlot}`,
                        quantityLabel: `${totalTravellers} Travellers`,
                        capacityInfo: `${totalTravellers} Activity Passes`,
                        basePrice: act.samplePrice * totalTravellers,
                        taxRate: 0.05,
                        day: 2,
                        time: '10:00',
                        durationMinutes: 150,
                        location: 'Rajgir',
                      })
                    }
                    className="px-4 py-2 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Ticket className="w-3.5 h-3.5" /> Request Slot
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
