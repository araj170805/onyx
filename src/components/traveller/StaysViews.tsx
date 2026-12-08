import React, { useEffect, useState } from 'react';
import {
  Star,
  Heart,
  MapPin,
  Check,
  ArrowRight,
  SlidersHorizontal,
  Shield,
  Clock,
  BedDouble,
  Users,
  LayoutGrid,
  List,
  Baby,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X,
  Bath,
  Sparkles,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { Stay, StayCategory } from '../../types/onyx';
import { OnyxImage } from '../common/OnyxUI';
import { PartyContextBar, TRIP_TYPE_META } from '../common/TripTypeSelector';

export const StaysPage: React.FC = () => {
  const {
    stays,
    destinations,
    searchFilters,
    setSearchFilters,
    travellerParty,
    stayCategoryPreset,
    setStayCategoryPreset,
    navigateTraveller,
    profile,
    toggleSavedStay,
  } = useOnyx();

  const [category, setCategory] = useState<StayCategory | 'All'>(stayCategoryPreset || 'All');
  const [destFilter, setDestFilter] = useState<string>(() => {
    const query = searchFilters.destinationQuery.trim().toLowerCase();
    return destinations.find((destination) => query.includes(destination.name.toLowerCase()))?.id || 'All';
  });
  const [maxPrice, setMaxPrice] = useState<number>(28000);
  const [minRating, setMinRating] = useState<number>(0);
  const [matchPartyCapacity, setMatchPartyCapacity] = useState<boolean>(true);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [familyFriendly, setFamilyFriendly] = useState(false);
  const [minBedrooms, setMinBedrooms] = useState(0);
  const [minBathrooms, setMinBathrooms] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [cardImageIndexes, setCardImageIndexes] = useState<Record<string, number>>({});
  const [sortBy, setSortBy] = useState<'recommended' | 'price-asc' | 'price-desc'>('recommended');
  const [layoutMode, setLayoutMode] = useState<'list' | 'grid'>('list');

  useEffect(() => {
    setCategory(stayCategoryPreset || 'All');
  }, [stayCategoryPreset]);

  const totalTravellers = travellerParty.adults + travellerParty.children;
  const tripType = travellerParty.tripType;
  const selectedDestination = destinations.find((destination) => destination.id === destFilter);

  const categories: (StayCategory | 'All')[] = [
    'All',
    'Cottage',
    'Villa',
    '1 BHK',
    '2 BHK Duplex',
  ];

  const amenityOptions = ['Wi-Fi', 'Breakfast Included', 'Spa', 'Pool', 'AC', 'Parking'];

  const toggleAmenity = (am: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(am) ? prev.filter((x) => x !== am) : [...prev, am]
    );
  };

  const matchesBudget = (price: number) => {
    if (searchFilters.budget === 'Under ₹5,000') return price < 5000;
    if (searchFilters.budget === '₹5,000 – ₹12,000') return price >= 5000 && price <= 12000;
    if (searchFilters.budget === '₹12,000+') return price > 12000;
    return true;
  };

  const suitabilityScore = (s: Stay) => {
    let score = s.popularity;
    if (s.suitableFor.includes(tripType)) score += 30;
    if (tripType === 'individual' && (s.type === 'Hostel' || s.type === 'Homestay')) score += 25;
    if (tripType === 'couple' && (s.type === 'Resort' || s.type === 'Hotel')) score += 20;
    if (tripType === 'family' && s.rooms.some((r) => r.interconnected || r.occupancy >= 4)) score += 25;
    if (tripType === 'group' && s.maxOccupancy >= 8) score += 35;
    return score;
  };

  const filtered = stays
    .filter((s) => {
      if (category !== 'All' && s.type !== category) return false;
      if (destFilter !== 'All' && s.destinationId !== destFilter) return false;
      if (s.pricePerNight > maxPrice) return false;
      if (s.rating < minRating) return false;
      if (matchPartyCapacity && s.maxOccupancy < totalTravellers) return false;
      if (!matchesBudget(s.pricePerNight)) return false;
      if (familyFriendly && !s.suitableFor.includes('family')) return false;
      if (minBedrooms > 0 && (s.bedrooms || 0) < minBedrooms) return false;
      if (minBathrooms > 0 && (s.bathrooms || 0) < minBathrooms) return false;
      if (selectedAmenities.length > 0) {
        const stayAm = s.amenities.join(' ').toLowerCase();
        for (const am of selectedAmenities) {
          if (!stayAm.includes(am.toLowerCase().split(' ')[0])) return false;
        }
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.pricePerNight - b.pricePerNight;
      if (sortBy === 'price-desc') return b.pricePerNight - a.pricePerNight;
      return suitabilityScore(b) - suitabilityScore(a);
    });

  const activeFilters: { label: string; clear: () => void }[] = [];
  if (category !== 'All') {
    activeFilters.push({
      label: `${category}s`,
      clear: () => {
        setCategory('All');
        setStayCategoryPreset('All');
      },
    });
  }
  if (destFilter !== 'All') {
    const destinationName = destinations.find((destination) => destination.id === destFilter)?.name;
    activeFilters.push({ label: destinationName || 'Destination', clear: () => setDestFilter('All') });
  }
  if (searchFilters.budget !== 'Any') {
    activeFilters.push({
      label: searchFilters.budget,
      clear: () => setSearchFilters((prev) => ({ ...prev, budget: 'Any' })),
    });
  }
  if (maxPrice < 28000) {
    activeFilters.push({
      label: `Up to ₹${maxPrice.toLocaleString('en-IN')}`,
      clear: () => setMaxPrice(28000),
    });
  }
  if (minRating > 0) {
    activeFilters.push({ label: `${minRating}+ stars`, clear: () => setMinRating(0) });
  }
  if (matchPartyCapacity) {
    activeFilters.push({
      label: `Fits ${totalTravellers} guests`,
      clear: () => setMatchPartyCapacity(false),
    });
  }
  if (familyFriendly) {
    activeFilters.push({ label: 'Family-friendly', clear: () => setFamilyFriendly(false) });
  }
  if (minBedrooms > 0) {
    activeFilters.push({ label: `${minBedrooms}+ bedrooms`, clear: () => setMinBedrooms(0) });
  }
  if (minBathrooms > 0) {
    activeFilters.push({ label: `${minBathrooms}+ bathrooms`, clear: () => setMinBathrooms(0) });
  }
  selectedAmenities.forEach((amenity) => {
    activeFilters.push({
      label: amenity,
      clear: () => setSelectedAmenities((previous) => previous.filter((item) => item !== amenity)),
    });
  });

  const clearAllFilters = () => {
    setCategory('All');
    setStayCategoryPreset('All');
    setDestFilter('All');
    setMaxPrice(28000);
    setMinRating(0);
    setSelectedAmenities([]);
    setMatchPartyCapacity(false);
    setFamilyFriendly(false);
    setMinBedrooms(0);
    setMinBathrooms(0);
    setSearchFilters((prev) => ({ ...prev, destinationQuery: '', budget: 'Any' }));
    setMobileFiltersOpen(false);
  };

  const getContextNote = () => {
    if (tripType === 'individual')
      return 'Prioritising single-occupancy pods, boutique hostels, and quiet solo rooms.';
    if (tripType === 'couple')
      return 'Prioritising double-bed courtyard suites and intimate resorts.';
    if (tripType === 'family')
      return 'Prioritising interconnected family suites, extra beds, and child-friendly policies.';
    return `Filtering for properties accommodating ${totalTravellers} guests across villas or multi-suite wings.`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-2">
            CHANTVISTAR · Hospitality Inside Every Destination
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#24272B]">
            Stay, Work & Celebrate
          </h1>
          <p className="text-sm text-[#647A91] mt-2">
            Illustrative properties suited for{' '}
            <strong className="text-[#24272B]">{TRIP_TYPE_META[tripType].label}</strong> (
            {totalTravellers} {totalTravellers === 1 ? 'guest' : 'guests'}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() =>
              navigateTraveller('ai-assistant', {
                ...(selectedDestination ? { destinationId: selectedDestination.id } : {}),
                assistantPrompt: `Find a stay for ${totalTravellers} travellers${
                  selectedDestination ? ` in ${selectedDestination.name}` : ''
                }`,
              })
            }
            className="inline-flex items-center gap-2 rounded-full border border-[#B59A76]/65 bg-white px-4 py-2.5 text-xs font-semibold text-[#26394D] hover:bg-[#F6F7F8] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#B59A76]" />
            Find the right stay for my group
          </button>
          <div className="inline-flex rounded-full bg-white border border-[#E6E8EA] p-1">
            <button
              onClick={() => setLayoutMode('list')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                layoutMode === 'list' ? 'bg-[#26394D] text-white' : 'text-[#647A91]'
              }`}
            >
              <List className="w-3.5 h-3.5" /> List
            </button>
            <button
              onClick={() => setLayoutMode('grid')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${
                layoutMode === 'grid' ? 'bg-[#26394D] text-white' : 'text-[#647A91]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Grid
            </button>
          </div>
        </div>
      </div>

      <PartyContextBar contextNote={getContextNote()} />

      {/* Top Search Strip */}
      <div className="bg-white/90 border border-[#E6E8EA] rounded-2xl p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shadow-[0_8px_24px_rgba(32,33,31,0.035)]">
        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
            Destination
          </label>
          <select
            value={destFilter}
            onChange={(e) => {
              const destinationId = e.target.value;
              const destination = destinations.find((item) => item.id === destinationId);
              setDestFilter(destinationId);
              setSearchFilters((previous) => ({
                ...previous,
                destinationQuery: destination ? `${destination.name}, ${destination.state}` : '',
              }));
            }}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium"
          >
            <option value="All">All Destinations</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}, {d.state}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
            Check-in
          </label>
          <input
            type="date"
            value={searchFilters.checkIn}
            max={searchFilters.checkOut || undefined}
            onChange={(e) => setSearchFilters((p) => ({ ...p, checkIn: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
          />
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
            Check-out
          </label>
          <input
            type="date"
            value={searchFilters.checkOut}
            min={searchFilters.checkIn || undefined}
            onChange={(e) => setSearchFilters((p) => ({ ...p, checkOut: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
          />
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
            Budget / night
          </label>
          <select
            value={searchFilters.budget}
            onChange={(e) =>
              setSearchFilters((prev) => ({
                ...prev,
                budget: e.target.value as typeof prev.budget,
              }))
            }
            className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium"
          >
            {['Any', 'Under ₹5,000', '₹5,000 – ₹12,000', '₹12,000+'].map((tier) => (
              <option key={tier} value={tier}>{tier}</option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <label className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center gap-2 text-xs font-medium text-[#24272B] cursor-pointer">
            <input
              type="checkbox"
              checked={matchPartyCapacity}
              onChange={(e) => setMatchPartyCapacity(e.target.checked)}
              className="accent-[#26394D]"
            />
            <span>Fit {totalTravellers} guests only</span>
          </label>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-wider text-[#647A91] font-semibold block mb-1">
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium"
          >
            <option value="recommended">Recommended for {TRIP_TYPE_META[tripType].label}</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setStayCategoryPreset(cat);
            }}
            className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              category === cat
                ? 'bg-[#26394D] text-white border-[#26394D]'
                : 'bg-white text-[#647A91] border-[#E6E8EA] hover:text-[#24272B]'
            }`}
          >
            {cat === 'All' ? 'All Property Types' : `${cat}s`}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setMobileFiltersOpen(true)}
        className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E6E8EA] bg-white px-4 py-2.5 text-xs font-medium text-[#24272B] shadow-sm lg:hidden"
      >
        <SlidersHorizontal className="h-4 w-4 text-[#B59A76]" />
        Filters
        {activeFilters.length > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#26394D] px-1 text-[10px] text-white">
            {activeFilters.length}
          </span>
        )}
      </button>

      {mobileFiltersOpen && (
        <button
          type="button"
          aria-label="Close filters"
          onClick={() => setMobileFiltersOpen(false)}
          className="fixed inset-0 z-[70] bg-[#24272B]/45 lg:hidden"
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-6 ${
            mobileFiltersOpen
              ? 'fixed inset-x-0 bottom-0 z-[75] max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-[#F6F7F8] px-4 pb-8 pt-5 shadow-2xl lg:static lg:z-auto lg:max-h-none lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none'
              : 'hidden lg:block'
          }`}
          role={mobileFiltersOpen ? 'dialog' : undefined}
          aria-modal={mobileFiltersOpen || undefined}
          aria-label={mobileFiltersOpen ? 'Stay filters' : undefined}
        >
          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5 space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#24272B] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#B59A76]" /> Filters
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-full p-1 text-[#647A91] hover:bg-[#F6F7F8] lg:hidden"
              >
                <X className="h-4 w-4" />
              </button>
              <button
                onClick={clearAllFilters}
                className="text-[11px] text-[#26394D] hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#647A91]">Max nightly tariff</span>
                <span className="font-semibold text-[#24272B]">
                  ₹{maxPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min={1500}
                max={28000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#26394D]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#24272B] cursor-pointer">
              <input
                type="checkbox"
                checked={matchPartyCapacity}
                onChange={(event) => setMatchPartyCapacity(event.target.checked)}
                className="rounded accent-[#26394D]"
              />
              Fits my {totalTravellers}-guest party
            </label>

            <label className="flex items-center gap-2 text-xs text-[#24272B] cursor-pointer">
              <input
                type="checkbox"
                checked={familyFriendly}
                onChange={(event) => setFamilyFriendly(event.target.checked)}
                className="rounded accent-[#26394D]"
              />
              Family-friendly stays
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-[#647A91]">
                Bedrooms
                <select
                  value={minBedrooms}
                  onChange={(event) => setMinBedrooms(Number(event.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#E6E8EA] bg-[#F6F7F8] px-3 py-2 text-xs text-[#24272B]"
                >
                  {[0, 1, 2, 3].map((count) => (
                    <option key={count} value={count}>{count === 0 ? 'Any' : `${count}+`}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs text-[#647A91]">
                Bathrooms
                <select
                  value={minBathrooms}
                  onChange={(event) => setMinBathrooms(Number(event.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#E6E8EA] bg-[#F6F7F8] px-3 py-2 text-xs text-[#24272B]"
                >
                  {[0, 1, 2, 3].map((count) => (
                    <option key={count} value={count}>{count === 0 ? 'Any' : `${count}+`}</option>
                  ))}
                </select>
              </label>
            </div>

            <div>
              <p className="text-xs font-medium text-[#24272B] mb-2">Minimum Rating</p>
              <div className="flex flex-wrap gap-2">
                {[0, 4.5, 4.7, 4.8].map((r) => (
                  <button
                    key={r}
                    onClick={() => setMinRating(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer ${
                      minRating === r
                        ? 'bg-[#26394D] text-white border-[#26394D]'
                        : 'bg-[#F6F7F8] text-[#647A91] border-[#E6E8EA]'
                    }`}
                  >
                    {r === 0 ? 'Any' : `${r}+`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-[#24272B] mb-2">Amenities</p>
              <div className="space-y-2">
                {amenityOptions.map((am) => (
                  <label key={am} className="flex items-center gap-2 text-xs text-[#647A91] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedAmenities.includes(am)}
                      onChange={() => toggleAmenity(am)}
                      className="rounded accent-[#26394D]"
                    />
                    <span>{am}</span>
                  </label>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full rounded-full bg-[#26394D] py-3 text-xs font-semibold text-white lg:hidden"
            >
              Show {filtered.length} stays
            </button>
          </div>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9 space-y-5">
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeFilters.map((filter) => (
                <button
                  key={filter.label}
                  type="button"
                  onClick={filter.clear}
                  className="inline-flex items-center gap-2 rounded-full border border-[#E6E8EA] bg-white px-3 py-1.5 text-[11px] text-[#26394D] hover:border-[#B59A76]"
                >
                  {filter.label} <X className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-2 py-1 text-[11px] font-medium text-[#647A91] underline underline-offset-2"
              >
                Clear all
              </button>
            </div>
          )}
          <p className="text-xs text-[#647A91]">
            Showing <strong className="text-[#24272B]">{filtered.length}</strong> suitable stays
            for {totalTravellers} {totalTravellers === 1 ? 'traveller' : 'travellers'}
          </p>

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-10 text-center space-y-3">
              <p className="font-serif text-2xl text-[#24272B]">
                No stays in this category accommodate {totalTravellers} guests in one property
              </p>
              <p className="text-xs text-[#647A91]">
                Try switching to All Property Types (such as Heritage Wing Resorts or Villas) or
                widening your tariff cap.
              </p>
              <button
                onClick={() => {
                  setCategory('All');
                  setStayCategoryPreset('All');
                  setMaxPrice(28000);
                }}
                className="px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs font-medium cursor-pointer"
              >
                Show All Suitable Stays
              </button>
            </div>
          ) : (
            <div
              className={
                layoutMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
                  : 'space-y-5'
              }
            >
              {filtered.map((s) => {
                const saved = profile.savedStayIds.includes(s.id);
                const contextFit = s.suitableFor.includes(tripType) && s.maxOccupancy >= totalTravellers;
                const capacityInsufficient = s.maxOccupancy < totalTravellers;
                const imageIndex = cardImageIndexes[s.id] || 0;
                const showCardImage = (delta: number) => {
                  setCardImageIndexes((previous) => ({
                    ...previous,
                    [s.id]: (imageIndex + delta + s.images.length) % s.images.length,
                  }));
                };

                return (
                  <div
                    key={s.id}
                    className={`bg-white border border-[#E6E8EA] rounded-2xl overflow-hidden hover:shadow-md transition-all ${
                      layoutMode === 'list'
                        ? 'grid grid-cols-1 md:grid-cols-12'
                        : 'flex flex-col justify-between h-full'
                    }`}
                  >
                    <div
                      onClick={() => navigateTraveller('stay-detail', { stayId: s.id })}
                      className={`relative cursor-pointer ${
                        layoutMode === 'list' ? 'md:col-span-5 min-h-[240px]' : 'h-56'
                      }`}
                    >
                      <OnyxImage
                        src={s.images[imageIndex]}
                        alt={s.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        <span className="px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-medium text-[#24272B]">
                          {s.type}
                        </span>
                        {contextFit && (
                          <span className="px-2.5 py-1 rounded-full bg-[#26394D] text-white text-[10px] font-semibold">
                            Best for {TRIP_TYPE_META[tripType].label}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label={saved ? `Remove ${s.name} from saved stays` : `Save ${s.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSavedStay(s.id);
                        }}
                        className={`absolute top-3 right-3 p-2.5 rounded-full shadow-sm cursor-pointer transition-transform hover:scale-105 ${
                          saved ? 'bg-[#26394D] text-white' : 'bg-white/85 text-[#24272B]'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                      {s.images.length > 1 && (
                        <>
                          <button
                            type="button"
                            aria-label={`Previous photo of ${s.name}`}
                            onClick={(event) => {
                              event.stopPropagation();
                              showCardImage(-1);
                            }}
                            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#24272B] shadow-sm hover:bg-white"
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Next photo of ${s.name}`}
                            onClick={(event) => {
                              event.stopPropagation();
                              showCardImage(1);
                            }}
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#24272B] shadow-sm hover:bg-white"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>

                    <div
                      className={`p-6 flex flex-col justify-between ${
                        layoutMode === 'list' ? 'md:col-span-7' : 'flex-1'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] text-[#647A91] flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#B59A76]" /> {s.location}
                            </p>
                            <h3
                              onClick={() => navigateTraveller('stay-detail', { stayId: s.id })}
                              className="font-serif text-2xl text-[#24272B] mt-1 cursor-pointer hover:text-[#26394D]"
                            >
                              {s.name}
                            </h3>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F6F7F8] text-xs font-semibold">
                              <Star className="w-3.5 h-3.5 fill-[#B59A76] text-[#B59A76]" />
                              {s.rating}
                            </span>
                            <p className="text-[10px] text-[#647A91] mt-0.5">
                              {s.reviewCount} reviews
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-[#647A91] mt-3 leading-relaxed">
                          {s.shortDescription}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#647A91]">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-[#B59A76]" />
                            Up to {s.maxOccupancy} guests
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="h-3.5 w-3.5 text-[#B59A76]" />
                            {s.bedrooms} bedrooms · {s.rooms.length} room types
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Bath className="h-3.5 w-3.5 text-[#B59A76]" />
                            {s.bathrooms} bathrooms
                          </span>
                        </div>

                        {(tripType === 'family' || travellerParty.children > 0) && (
                          <div className="mt-3 p-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-[11px] text-[#24272B] flex items-start gap-2">
                            <Baby className="w-3.5 h-3.5 text-[#B59A76] shrink-0 mt-0.5" />
                            <span>{s.childPolicy}</span>
                          </div>
                        )}

                        {capacityInsufficient && (
                          <div className="mt-3 p-2.5 rounded-xl bg-[#FBEEEE] border border-[#EBCBCB] text-[11px] text-[#8A3030] flex items-center gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              Capacity ({s.maxOccupancy} guests) is below your party of{' '}
                              {totalTravellers}.
                            </span>
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {s.amenities.slice(0, 4).map((am) => (
                            <span
                              key={am}
                              className="px-2.5 py-0.5 rounded-full bg-[#F6F7F8] border border-[#E6E8EA] text-[11px] text-[#24272B]"
                            >
                              {am}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#E6E8EA] flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="inline-block text-[10px] uppercase tracking-wider font-semibold text-[#2B593F] bg-[#EEF4EE] px-2 py-0.5 rounded mb-1">
                            {s.availabilityLabel}
                          </span>
                          <div className="flex items-baseline gap-1">
                            <span className="text-xl font-semibold text-[#24272B]">
                              ₹{s.pricePerNight.toLocaleString('en-IN')}
                            </span>
                            <span className="text-xs text-[#647A91]">/ night</span>
                          </div>
                        </div>

                        <button
                          onClick={() => navigateTraveller('stay-detail', { stayId: s.id })}
                          className="px-5 py-2.5 rounded-full bg-[#26394D] hover:bg-[#1c2b39] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const StayDetailPage: React.FC = () => {
  const {
    stays,
    selectedStayId,
    navigateTraveller,
    searchFilters,
    setSearchFilters,
    profile,
    travellerParty,
    addItineraryAndBookingToTrip,
    toggleSavedStay,
  } = useOnyx();

  const stay = stays.find((s) => s.id === selectedStayId) || stays[0];
  const totalTravellers = travellerParty.adults + travellerParty.children;

  // Pick best room for active party size
  const bestDefaultRoom =
    stay.rooms.find((r) => r.occupancy >= totalTravellers) ||
    stay.rooms[stay.rooms.length - 1] ||
    stay.rooms[0];

  const [selectedRoomId, setSelectedRoomId] = useState(bestDefaultRoom?.id || '');
  const [roomCount, setRoomCount] = useState(() =>
    bestDefaultRoom ? Math.max(1, Math.ceil(totalTravellers / bestDefaultRoom.occupancy)) : 1
  );
  const [nights, setNights] = useState(() => {
    const start = new Date(`${searchFilters.checkIn}T00:00:00`);
    const end = new Date(`${searchFilters.checkOut}T00:00:00`);
    const difference = Math.round((end.getTime() - start.getTime()) / 86400000);
    return Number.isFinite(difference) && difference > 0 ? difference : 1;
  });
  const [activeImg, setActiveImg] = useState(stay.images[0]);
  const saved = profile.savedStayIds.includes(stay.id);

  useEffect(() => {
    const chosen =
      stay.rooms.find((r) => r.occupancy >= totalTravellers) ||
      stay.rooms[stay.rooms.length - 1] ||
      stay.rooms[0];
    setSelectedRoomId(chosen?.id || '');
    setRoomCount(chosen ? Math.max(1, Math.ceil(totalTravellers / chosen.occupancy)) : 1);
    setActiveImg(stay.images[0]);
  }, [stay.id, totalTravellers]);

  useEffect(() => {
    const start = new Date(`${searchFilters.checkIn}T00:00:00`);
    const end = new Date(`${searchFilters.checkOut}T00:00:00`);
    const difference = Math.round((end.getTime() - start.getTime()) / 86400000);
    if (Number.isFinite(difference) && difference > 0) setNights(difference);
  }, [searchFilters.checkIn, searchFilters.checkOut]);

  const updateStayNights = (count: number) => {
    setNights(count);
    const start = new Date(`${searchFilters.checkIn}T00:00:00`);
    if (!Number.isFinite(start.getTime())) return;
    start.setDate(start.getDate() + count);
    const checkOut = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
    setSearchFilters((previous) => ({ ...previous, checkOut }));
  };

  const activeRoom = stay.rooms.find((r) => r.id === selectedRoomId) || stay.rooms[0];
  const totalCapacitySelected = (activeRoom?.occupancy || 2) * roomCount;
  const capacityShort = totalCapacitySelected < totalTravellers;

  const baseTotal = (activeRoom?.pricePerNight || stay.pricePerNight) * roomCount * nights;
  const taxes = Math.round(baseTotal * 0.12);
  const grandTotal = baseTotal + taxes;

  const handleAddStay = () => {
    addItineraryAndBookingToTrip({
      serviceType: 'stay',
      serviceId: stay.id,
      vendorId: stay.vendorId,
      title: `${stay.name} — ${activeRoom.name}`,
      subtitle: `${nights} Nights · ${roomCount} ${roomCount === 1 ? 'Room' : 'Rooms'} · ${totalTravellers} Guests`,
      dateRange: `${searchFilters.checkIn} to ${searchFilters.checkOut}`,
      quantityLabel: `${roomCount} Room × ${nights} Nights`,
      capacityInfo: `Occupancy: ${totalCapacitySelected} Guests (${activeRoom.bedType})`,
      occupancyLimit: totalCapacitySelected,
      basePrice: baseTotal,
      taxRate: 0.12,
      day: 1,
      time: '14:00',
      durationMinutes: 60,
      location: stay.location,
      workflowType: 'vendor-assisted',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-28 lg:py-10">
      <button
        onClick={() => navigateTraveller('stays')}
        className="text-xs text-[#647A91] hover:text-[#24272B] mb-4 inline-block cursor-pointer"
      >
        ← Back to Stays
      </button>

      <PartyContextBar contextNote={`Showing occupancy fit for ${totalTravellers} guests.`} />

      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-[#26394D]/10 text-[#26394D] text-[11px] font-semibold">
              {stay.type} · Max {stay.maxOccupancy} Guests
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#24272B]">{stay.name}</h1>
          <p className="text-sm text-[#647A91] mt-1 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#B59A76]" /> {stay.location} · ★ {stay.rating} (
            {stay.reviewCount} reviews)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              navigateTraveller('ai-assistant', {
                destinationId: stay.destinationId,
                stayId: stay.id,
                assistantPrompt: `Find a stay like ${stay.name} for ${totalTravellers} travellers`,
              })
            }
            className="inline-flex items-center gap-2 rounded-full border border-[#B59A76]/65 bg-white px-4 py-2.5 text-xs font-semibold text-[#26394D] hover:bg-[#F6F7F8] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#B59A76]" />
            Find the right stay for my group
          </button>
          <button
            type="button"
            aria-label={saved ? `Remove ${stay.name} from saved stays` : `Save ${stay.name}`}
            onClick={() => toggleSavedStay(stay.id)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition-colors ${
              saved
                ? 'border-[#26394D] bg-[#26394D] text-white'
                : 'border-[#E6E8EA] bg-white text-[#24272B] hover:border-[#B59A76]'
            }`}
          >
            <Heart className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved' : 'Save stay'}
          </button>
        </div>
      </div>

      {/* Photo Gallery */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-10">
        <div className="lg:col-span-8 h-[340px] sm:h-[440px] rounded-3xl overflow-hidden border border-[#E6E8EA]">
          <OnyxImage src={activeImg} alt={stay.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex gap-3 overflow-x-auto pb-1 lg:col-span-4 lg:grid lg:grid-cols-1 lg:overflow-visible lg:pb-0">
          {stay.images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveImg(img)}
              className={`h-24 w-36 shrink-0 rounded-2xl overflow-hidden border-2 cursor-pointer lg:h-[138px] lg:w-full ${
                activeImg === img ? 'border-[#26394D]' : 'border-transparent opacity-80'
              }`}
            >
              <OnyxImage src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
            <h2 className="font-serif text-2xl text-[#24272B] mb-3">Overview & Child Policy</h2>
            <p className="text-sm text-[#647A91] leading-relaxed">{stay.overview}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-[#647A91]">
              <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-[#B59A76]" /> Up to {stay.maxOccupancy} guests</span>
              <span className="inline-flex items-center gap-1.5"><BedDouble className="h-4 w-4 text-[#B59A76]" /> {stay.bedrooms} bedrooms</span>
              <span className="inline-flex items-center gap-1.5"><Bath className="h-4 w-4 text-[#B59A76]" /> {stay.bathrooms} bathrooms</span>
            </div>
            <div className="mt-4 p-3.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs text-[#24272B] flex items-start gap-2">
              <Baby className="w-4 h-4 text-[#B59A76] shrink-0 mt-0.5" />
              <span>
                <strong>Occupancy & Child Policy:</strong> {stay.childPolicy}
              </span>
            </div>

            <h3 className="font-serif text-lg text-[#24272B] mt-6 mb-3">Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {stay.amenities.map((am) => (
                <div key={am} className="flex items-center gap-2 text-xs text-[#24272B]">
                  <Check className="w-3.5 h-3.5 text-[#B59A76]" />
                  <span>{am}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Room Selection */}
          <div>
            <h2 className="font-serif text-2xl text-[#24272B] mb-4">Select Room Type</h2>
            <div className="space-y-4">
              {stay.rooms.map((room) => {
                const selected = room.id === activeRoom?.id;
                return (
                  <div
                    key={room.id}
                    onClick={() => {
                      setSelectedRoomId(room.id);
                      setRoomCount(Math.max(1, Math.ceil(totalTravellers / room.occupancy)));
                    }}
                    className={`bg-white rounded-2xl p-5 border-2 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      selected ? 'border-[#26394D] shadow-sm' : 'border-[#E6E8EA] hover:border-[#B59A76]'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-xl text-[#24272B]">{room.name}</h3>
                        {selected && (
                          <span className="px-2 py-0.5 rounded-full bg-[#26394D] text-white text-[10px] font-medium">
                            Selected
                          </span>
                        )}
                        {room.interconnected && (
                          <span className="px-2 py-0.5 rounded-full bg-[#B59A76]/20 text-[#7A623F] text-[10px] font-semibold">
                            Interconnected / Family Fit
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#647A91] mt-1 flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <BedDouble className="w-3.5 h-3.5" /> {room.bedType}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#24272B]">
                          <Users className="w-3.5 h-3.5" /> Up to {room.occupancy} guests/room
                        </span>
                        <span>{room.sizeSqFt} sq.ft</span>
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {room.perks.map((p) => (
                          <span
                            key={p}
                            className="px-2.5 py-0.5 rounded-full bg-[#F6F7F8] text-[11px] text-[#24272B]"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-xl font-semibold text-[#24272B]">
                        ₹{room.pricePerNight.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-[#647A91]">
                        per night · {room.availableRooms} left
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#24272B] mb-2">
                <Clock className="w-4 h-4 text-[#B59A76]" /> Check-in & Check-out
              </div>
              <p className="text-xs text-[#647A91]">
                Check-in: {stay.checkInTime} · Check-out: {stay.checkOutTime}
              </p>
            </div>
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#24272B] mb-2">
                <Shield className="w-4 h-4 text-[#B59A76]" /> Cancellation Policy
              </div>
              <p className="text-xs text-[#647A91]">{stay.cancellationPolicy}</p>
            </div>
          </div>

          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-xl text-[#24272B]">Guest Reviews</h3>
            </div>
            {stay.reviews.length === 0 ? (
              <p className="text-xs text-[#647A91]">
                Guest reviews will appear here after completed stays.
              </p>
            ) : (
              <div className="space-y-4">
                {stay.reviews.map((rev) => (
                  <div key={rev.id} className="pb-4 border-b border-[#E6E8EA] last:border-0 last:pb-0">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-[#24272B]">{rev.author}</span>
                      <span className="text-[#647A91]">
                        ★ {rev.rating} · {rev.date}
                      </span>
                    </div>
                    <p className="text-xs text-[#647A91] leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Price Breakdown Card */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24 bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-5 shadow-sm">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#B59A76] font-semibold">
                Selected Room Summary
              </p>
              <h3 className="font-serif text-xl text-[#24272B] mt-1">{activeRoom?.name}</h3>
              <p className="text-xs text-[#647A91] mt-1">
                Selected capacity: {totalCapacitySelected} guests (Your party: {totalTravellers})
              </p>
            </div>

            {capacityShort && (
              <div className="p-3 rounded-xl bg-[#FDF6E9] border border-[#EEDBB5] text-xs text-[#8E6520] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Increase number of rooms or select a larger suite so all {totalTravellers} guests
                  are accommodated.
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-[#647A91] block mb-1">Check-in</label>
                <input
                  type="date"
                  value={searchFilters.checkIn}
                  max={searchFilters.checkOut || undefined}
                  onChange={(event) =>
                    setSearchFilters((previous) => ({ ...previous, checkIn: event.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#647A91] block mb-1">Check-out</label>
                <input
                  type="date"
                  value={searchFilters.checkOut}
                  min={searchFilters.checkIn || undefined}
                  onChange={(event) =>
                    setSearchFilters((previous) => ({ ...previous, checkOut: event.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-[#647A91] block mb-1">Number of Rooms</label>
                <select
                  value={roomCount}
                  onChange={(e) => setRoomCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Room' : 'Rooms'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] text-[#647A91] block mb-1">Nights</label>
                <select
                  value={nights}
                  onChange={(e) => updateStayNights(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium"
                >
                  {[...new Set([1, 2, 3, 4, 5, 7, nights])].sort((a, b) => a - b).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Night' : 'Nights'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-3 border-t border-[#E6E8EA]">
              <div className="flex justify-between text-[#647A91]">
                <span>
                  ₹{(activeRoom?.pricePerNight || 0).toLocaleString('en-IN')} × {roomCount} × {nights}{' '}
                  nights
                </span>
                <span>₹{baseTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#647A91]">
                <span>Taxes & fees (12%)</span>
                <span>₹{taxes.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#24272B] pt-2 border-t border-[#E6E8EA]">
                <span>Estimated Total</span>
                <span>₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={handleAddStay}
                disabled={capacityShort}
                className="w-full py-3.5 rounded-full bg-[#26394D] hover:bg-[#1c2b39] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Add Selected Room to Trip (Draft)
              </button>
              <button
                onClick={() => navigateTraveller('my-trips')}
                className="w-full py-2.5 rounded-full border border-[#E6E8EA] hover:border-[#26394D] text-xs font-medium text-[#24272B] cursor-pointer"
              >
                Review in My Trips
              </button>
              <p className="text-[11px] text-[#647A91] text-center">
                Never auto-confirmed — requires your final approval in Trip Summary.
              </p>
            </div>
          </div>

        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6E8EA] bg-white/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(32,33,31,0.08)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] text-[#647A91]">Estimated total · {nights} {nights === 1 ? 'night' : 'nights'}</p>
            <p className="truncate text-base font-semibold text-[#24272B]">₹{grandTotal.toLocaleString('en-IN')}</p>
          </div>
          <button
            type="button"
            onClick={handleAddStay}
            disabled={capacityShort}
            className="shrink-0 rounded-full bg-[#26394D] px-5 py-3 text-xs font-semibold text-white disabled:opacity-45"
          >
            Add to trip
          </button>
        </div>
      </div>
    </div>
  );
};
