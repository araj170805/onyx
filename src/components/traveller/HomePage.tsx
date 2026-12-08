import React, { useState } from 'react';
import {
  MapPin,
  Calendar,
  Users,
  Wallet,
  Search,
  ArrowRight,
  Sparkles,
  Car,
  Compass,
  CheckCircle2,
  Utensils,
  ChevronDown,
  BedDouble,
  Home,
  Building2,
  Landmark,
  X,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { OnyxImage, SectionHeader } from '../common/OnyxUI';
import {
  TRIP_TYPE_META,
  TripTypeAndMemberSelector,
  formatPartySummary,
} from '../common/TripTypeSelector';
import { IMG } from '../../data/mockData';
import { StayCategory } from '../../types/onyx';

export const HomePage: React.FC = () => {
  const {
    destinations,
    stays,
    vehicles,
    guides,
    restaurants,
    attractions,
    searchFilters,
    setSearchFilters,
    travellerParty,
    setTripType,
    updateTravellerParty,
    navigateTraveller,
  } = useOnyx();

  const [openField, setOpenField] = useState<'dest' | 'dates' | 'travellers' | 'budget' | null>(null);

  const totalTravellers = travellerParty.adults + travellerParty.children;
  const featuredDestinations = destinations.filter((d) => d.featured).slice(0, 3);
  const aiDestinationName = featuredDestinations[0]?.name || 'Bhitarkanika';

  // Context-aware home stay preview
  const contextStays = stays.filter(
    (s) => s.maxOccupancy >= totalTravellers
  );
  const filteredHomeStays = (contextStays.length > 0 ? contextStays : stays).slice(0, 3);
  const featuredStay = filteredHomeStays[0];

  // Context-aware home vehicle preview
  const contextVehicles = vehicles
    .filter((v) => v.seatingCapacity >= totalTravellers)
    .slice(0, 3);
  const displayVehicles = contextVehicles.length > 0 ? contextVehicles : vehicles.slice(0, 3);

  const handleHeroSearch = () => {
    setOpenField(null);
    const matched = destinations.find((d) =>
      searchFilters.destinationQuery.toLowerCase().includes(d.name.toLowerCase())
    );
    if (matched) {
      navigateTraveller('stays', { destinationId: matched.id, stayCategory: 'All' });
    } else {
      navigateTraveller('destinations');
    }
  };

  const stayCategories: {
    label: string;
    type: StayCategory;
    icon: typeof Building2;
    photo: string;
    fallback: string;
  }[] = [
    {
      label: 'Cottages',
      type: 'Cottage',
      icon: Home,
      photo: IMG.stayHotel,
      fallback: IMG.stayHotel,
    },
    {
      label: 'Villas',
      type: 'Villa',
      icon: Building2,
      photo: IMG.destGoa,
      fallback: IMG.stayResort,
    },
    {
      label: '1 BHK',
      type: '1 BHK',
      icon: BedDouble,
      photo: IMG.expHeritage,
      fallback: IMG.stayHotel,
    },
    {
      label: '2 BHK Duplex',
      type: '2 BHK Duplex',
      icon: Home,
      photo: IMG.destJaipur,
      fallback: IMG.stayResort,
    },
  ];

  return (
    <div className="onyx-home overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative min-h-[92vh] flex flex-col justify-between bg-[#26394D] pt-28 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 overflow-hidden">
          <OnyxImage
            src={IMG.heroRajgir}
            alt="The hills and landscape surrounding Rajgir"
            className="onyx-hero-image w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(19,31,42,0.78)_0%,rgba(19,31,42,0.64)_38%,rgba(19,31,42,0.18)_76%,rgba(19,31,42,0.12)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(19,31,42,0.24)_0%,transparent_28%,transparent_65%,rgba(19,31,42,0.44)_100%)]" />
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 max-w-7xl mx-auto w-full pt-6 md:pt-12">
          <div className="max-w-[680px]">
            <p className="mb-5 text-[10px] sm:text-xs uppercase tracking-[0.22em] text-white/80 font-semibold">
              ONYX discovers · CHANTVISTAR hosts
            </p>

            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-[76px] text-white leading-[0.99] tracking-[-0.035em] font-normal">
              Discover places
              <br />
              <span className="italic font-normal text-[#E5D5BC]">beyond the ordinary.</span>
            </h1>

            <p className="mt-6 text-sm sm:text-base text-white/85 max-w-lg leading-relaxed">
              Explore hidden destinations, discover their stories and experience local hospitality with ONYX.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                onClick={() => navigateTraveller('destinations')}
                className="px-6 py-3.5 rounded-full bg-white text-[#26394D] text-sm font-semibold hover:bg-[#F0F1F2] transition-all inline-flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <span>Discover destinations</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigateTraveller('stays', { stayCategory: 'All' })}
                className="px-6 py-3.5 rounded-full border border-white/45 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-all inline-flex items-center gap-2 backdrop-blur-md cursor-pointer"
              >
                Discover CHANTVISTAR
              </button>
            </div>
          </div>
        </div>

        {/* Integrated Floating Travel Search Panel */}
        <div className="relative z-20 max-w-7xl mx-auto w-full mt-12">
          <div className="rounded-2xl border border-white/80 bg-[#F6F7F8]/95 p-3 shadow-[0_18px_48px_rgba(32,33,31,0.16)] backdrop-blur-md sm:p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-stretch">
              {/* Destination */}
              <div className="lg:col-span-3 relative">
                <button
                  type="button"
                  onClick={() => setOpenField(openField === 'dest' ? null : 'dest')}
                  className="w-full h-full text-left px-3.5 py-2.5 rounded-xl bg-white/85 hover:bg-white border border-[#E6E8EA] transition-colors cursor-pointer"
                >
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#647A91] font-semibold flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#B59A76]" /> Destination
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm font-medium text-[#24272B] truncate">
                      {searchFilters.destinationQuery || 'Anywhere'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#647A91] shrink-0" />
                  </div>
                </button>

                {openField === 'dest' && (
                  <div className="absolute left-0 right-0 bottom-full mb-2 bg-white border border-[#E6E8EA] rounded-xl shadow-xl p-2 z-30">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchFilters((prev) => ({ ...prev, destinationQuery: '' }));
                        setOpenField(null);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F6F7F8] text-xs font-medium text-[#26394D] cursor-pointer"
                    >
                      Anywhere
                    </button>
                    {destinations.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setSearchFilters((prev) => ({
                            ...prev,
                            destinationQuery: `${d.name}, ${d.state}`,
                          }));
                          setOpenField(null);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F6F7F8] flex items-center justify-between text-xs cursor-pointer"
                      >
                        <span className="font-medium text-[#24272B]">
                          {d.name}, {d.state}
                        </span>
                        {d.id === 'bhitarkanika' && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#B59A76]/20 text-[#7A623F]">
                            Primary
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Dates */}
              <div className="lg:col-span-2 relative">
                <button
                  type="button"
                  onClick={() => setOpenField(openField === 'dates' ? null : 'dates')}
                  className="w-full h-full text-left px-3.5 py-2.5 rounded-xl bg-white/85 hover:bg-white border border-[#E6E8EA] transition-colors cursor-pointer"
                >
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#647A91] font-semibold flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#B59A76]" /> Dates
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-medium text-[#24272B] truncate">
                      {searchFilters.checkIn.slice(5)} → {searchFilters.checkOut.slice(5)}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#647A91] shrink-0" />
                  </div>
                </button>

                {openField === 'dates' && (
                  <div className="absolute left-0 right-0 sm:w-64 bottom-full mb-2 bg-white border border-[#E6E8EA] rounded-xl shadow-xl p-3 z-30 space-y-2.5">
                    <div>
                      <label className="text-[11px] text-[#647A91] block mb-1">Check-in</label>
                      <input
                        type="date"
                        value={searchFilters.checkIn}
                        max={searchFilters.checkOut || undefined}
                        onChange={(e) =>
                          setSearchFilters((prev) => ({ ...prev, checkIn: e.target.value }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E6E8EA] text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-[#647A91] block mb-1">Check-out</label>
                      <input
                        type="date"
                        value={searchFilters.checkOut}
                        min={searchFilters.checkIn || undefined}
                        onChange={(e) =>
                          setSearchFilters((prev) => ({ ...prev, checkOut: e.target.value }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#E6E8EA] text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenField(null)}
                      className="w-full py-1.5 rounded-lg bg-[#26394D] text-white text-xs font-medium cursor-pointer"
                    >
                      Apply Dates
                    </button>
                  </div>
                )}
              </div>

              {/* Who */}
              <div className="lg:col-span-3 relative">
                <button
                  type="button"
                  onClick={() => setOpenField(openField === 'travellers' ? null : 'travellers')}
                  className="w-full h-full text-left px-3.5 py-2.5 rounded-xl bg-white/85 hover:bg-white border border-[#E6E8EA] transition-colors cursor-pointer"
                >
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#647A91] font-semibold flex items-center gap-1">
                    <Users className="w-3 h-3 text-[#B59A76]" /> Travellers
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-medium text-[#24272B] truncate">
                      {formatPartySummary(travellerParty)}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#647A91] shrink-0" />
                  </div>
                </button>
              </div>

              {/* Budget */}
              <div className="lg:col-span-2 relative">
                <button
                  type="button"
                  onClick={() => setOpenField(openField === 'budget' ? null : 'budget')}
                  className="w-full h-full text-left px-3 py-2.5 rounded-xl bg-white/85 hover:bg-white border border-[#E6E8EA] transition-colors cursor-pointer"
                >
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#647A91] font-semibold flex items-center gap-1">
                    <Wallet className="w-3 h-3 text-[#B59A76]" /> Budget
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-medium text-[#24272B] truncate">
                      {searchFilters.budget === 'Any' ? 'Any budget' : searchFilters.budget}
                    </span>
                  </div>
                </button>

                {openField === 'budget' && (
                  <div className="absolute right-0 w-48 bottom-full mb-2 bg-white border border-[#E6E8EA] rounded-xl shadow-xl p-2 z-30">
                    {(
                      ['Any', 'Under ₹5,000', '₹5,000 – ₹12,000', '₹12,000+'] as const
                    ).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => {
                          setSearchFilters((p) => ({ ...p, budget: tier }));
                          setOpenField(null);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#F6F7F8] text-xs font-medium text-[#24272B] cursor-pointer"
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Search CTA */}
              <div className="sm:col-span-2 lg:col-span-2">
                <button
                  type="button"
                  onClick={handleHeroSearch}
                  className="w-full h-full min-h-[54px] rounded-xl bg-[#26394D] hover:bg-[#1c2b39] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md"
                >
                  <Search className="w-4 h-4" />
                  <span>Search stays</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Travellers & Trip Type Popover / Mobile Bottom Sheet */}
      {openField === 'travellers' && (
        <div
          onClick={() => setOpenField(null)}
          className="fixed inset-0 z-[80] bg-[#24272B]/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E6E8EA] rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-5 sm:p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#B59A76] font-semibold">
                  Personalise Your Search
                </p>
                <h3 className="font-serif text-2xl text-[#24272B]">
                  Trip Type & Traveller Details
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpenField(null)}
                className="p-2 rounded-full hover:bg-[#F6F7F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <TripTypeAndMemberSelector
              party={travellerParty}
              onChangeTripType={setTripType}
              onChangeParty={updateTravellerParty}
              compact
            />

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setOpenField(null)}
                className="flex-1 py-3 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer"
              >
                Save Selection ({formatPartySummary(travellerParty)})
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpenField(null);
                  navigateTraveller('planner');
                }}
                className="px-5 py-3 rounded-full border border-[#E6E8EA] text-xs font-medium text-[#24272B] cursor-pointer hover:bg-[#F6F7F8]"
              >
                Open Trip Planner →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. EXPLORE STAYS */}
      <section className="bg-[#F6F7F8] border-y border-[#E6E8EA] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="A GOOD PLACE TO BEGIN"
            title="Explore Stays"
            subtitle="Find a place that feels like part of the journey, from intimate homestays to considered resorts and private villas."
            actionLabel="View All Stays"
            onAction={() => navigateTraveller('stays', { stayCategory: 'All' })}
          />

          {featuredStay && (
            <button
              type="button"
              onClick={() => navigateTraveller('stay-detail', { stayId: featuredStay.id })}
              aria-label={`Explore ${featuredStay.name}`}
              className="group mb-10 grid w-full overflow-hidden rounded-2xl border border-[#E6E8EA] bg-[#F0F1F2] text-left shadow-[0_12px_36px_rgba(32,33,31,0.07)] transition-shadow hover:shadow-[0_18px_44px_rgba(32,33,31,0.12)] lg:grid-cols-2"
            >
              <span className="relative block min-h-[260px] overflow-hidden sm:min-h-[340px] lg:min-h-[410px]">
                <OnyxImage
                  src={featuredStay.images[1] || featuredStay.images[0]}
                  alt={`Interior at ${featuredStay.name}`}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                />
              </span>
              <span className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8A7659]">
                  {featuredStay.type} · {featuredStay.location}
                </span>
                <span className="mt-3 font-serif text-3xl leading-tight text-[#24272B] sm:text-4xl">
                  {featuredStay.name}
                </span>
                <span className="mt-4 h-px w-12 bg-[#B59A76]" />
                <span className="mt-4 max-w-lg text-sm leading-relaxed text-[#656660]">
                  {featuredStay.shortDescription}
                </span>
                <span className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#656660]">
                  <span>Up to {featuredStay.maxOccupancy} guests</span>
                  <span>{featuredStay.bedrooms} bedrooms</span>
                  <span>{featuredStay.rooms.length} room options</span>
                </span>
                <span className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#D8D0C3] pt-5">
                  <span>
                    <span className="font-serif text-xl text-[#24272B]">
                      ₹{featuredStay.pricePerNight.toLocaleString('en-IN')}
                    </span>
                    <span className="ml-1 text-xs text-[#647A91]">/ night</span>
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#26394D]">
                    Explore this stay <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </span>
              </span>
            </button>
          )}

          <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
            {stayCategories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.type}
                  type="button"
                  onClick={() =>
                    navigateTraveller('stays', { stayCategory: category.type })
                  }
                  className="group relative isolate h-52 w-40 sm:h-60 sm:w-48 shrink-0 overflow-hidden rounded-2xl text-left snap-start cursor-pointer"
                >
                  <OnyxImage
                    src={category.photo}
                    fallbackSrc={category.fallback}
                    alt={`${category.label} accommodation`}
                    className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#24272B]/85 via-[#24272B]/15 to-transparent" />
                  <span className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-white/15 text-[#F3E9D8] backdrop-blur-md">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 text-white">
                    <span>
                      <span className="block font-serif text-xl leading-tight">{category.label}</span>
                      <span className="mt-1 block text-[10px] tracking-wide text-white/75">
                        {stays.filter((stay) => stay.type === category.type).length} curated options
                      </span>
                    </span>
                    <ArrowRight className="mb-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E8EA] pt-6">
            <div>
              <p className="font-serif text-xl text-[#24272B]">More stays for your group</p>
              <p className="mt-1 text-xs text-[#647A91]">
                Stay ideas suited to {formatPartySummary(travellerParty)}.
              </p>
            </div>
            <button
              onClick={() => navigateTraveller('stays', { stayCategory: 'All' })}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#26394D] hover:text-[#24272B] cursor-pointer"
            >
              Browse the collection <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredHomeStays.slice(1).map((stay) => (
              <button
                type="button"
                key={stay.id}
                onClick={() => navigateTraveller('stay-detail', { stayId: stay.id })}
                className="group flex items-center gap-4 rounded-xl border border-[#E6E8EA] bg-[#F6F7F8] p-3 text-left transition-colors hover:border-[#B59A76] cursor-pointer"
              >
                <OnyxImage
                  src={stay.images[0]}
                  alt={stay.name}
                  className="h-20 w-24 shrink-0 rounded-lg object-cover"
                />
                <span className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-wider text-[#647A91]">
                    {stay.type} · {stay.location}
                  </span>
                  <span className="mt-1 block truncate font-serif text-lg text-[#24272B]">
                    {stay.name}
                  </span>
                  <span className="mt-1 block text-xs font-medium text-[#26394D]">
                    From ₹{stay.pricePerNight.toLocaleString('en-IN')} / night
                  </span>
                </span>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-[#B59A76] transition-transform group-hover:translate-x-1" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FEATURED DESTINATIONS */}
      <section className="bg-[#F0F1F2]/65 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="PLACES WORTH THE JOURNEY"
            title="Featured Destinations"
            subtitle="Begin in Rajgir—our flagship heritage valley in Bihar—or venture across timeless riverfronts, desert courtyards, and Himalayan ridges."
            actionLabel="View All Destinations"
            onAction={() => navigateTraveller('destinations')}
          />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {featuredDestinations[0] && (
            <div
              onClick={() =>
                navigateTraveller('destination-detail', {
                  destinationId: featuredDestinations[0].id,
                })
              }
              className="lg:col-span-7 group relative rounded-2xl overflow-hidden min-h-[420px] cursor-pointer border border-[#E6E8EA]"
            >
              <OnyxImage
                src={featuredDestinations[0].heroImage}
                alt={featuredDestinations[0].name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#24272B]/85 via-[#24272B]/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-9 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs text-white/80">
                    {featuredDestinations[0].state} · {featuredDestinations[0].bestTime.split('(')[0]}
                  </span>
                </div>
                <h3 className="font-serif text-3xl sm:text-4xl mb-2">
                  {featuredDestinations[0].name}
                </h3>
                <p className="text-sm text-white/85 max-w-xl leading-relaxed mb-4">
                  {featuredDestinations[0].description}
                </p>
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-[#E5CFA9]">
                  Explore Rajgir <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          )}

          <div className="lg:col-span-5 grid grid-cols-1 gap-6">
            {featuredDestinations.slice(1, 3).map((dest) => (
              <div
                key={dest.id}
                onClick={() =>
                  navigateTraveller('destination-detail', { destinationId: dest.id })
                }
                className="group relative rounded-2xl overflow-hidden min-h-[198px] cursor-pointer border border-[#E6E8EA]"
              >
                <OnyxImage
                  src={dest.heroImage}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#24272B]/80 via-[#24272B]/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-widest text-[#E5CFA9] mb-1">
                      {dest.state}
                    </p>
                    <h3 className="font-serif text-2xl">{dest.name}</h3>
                    <p className="text-xs text-white/80 mt-1 line-clamp-1">{dest.tagline}</p>
                  </div>
                  <span className="p-2.5 rounded-full bg-white/15 backdrop-blur-md group-hover:bg-white group-hover:text-[#24272B] transition-colors shrink-0">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* AI TRIP PLANNING */}
      <section className="bg-white border-y border-[#E6E8EA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#647A91] font-semibold mb-3">
                Plan with AI
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#24272B] leading-[1.12]">
                Your next journey starts with a conversation.
              </h2>
              <p className="mt-4 max-w-lg text-sm sm:text-base text-[#647A91] leading-relaxed">
                Tell ONYX where you want to go, and let your personal travel assistant help bring
                your entire journey together.
              </p>
              <button
                onClick={() =>
                  navigateTraveller('ai-assistant', {
                    assistantPrompt: `Plan a family trip to ${aiDestinationName}`,
                  })
                }
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#26394D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1c2b39] cursor-pointer"
              >
                <span>Plan My Trip with AI</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-[#E6E8EA] bg-[#F6F7F8] p-4 sm:p-6">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#E6E8EA]">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#26394D] text-white">
                      <Sparkles className="h-4 w-4 text-[#E5D5BC]" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#24272B]">ONYX Travel Assistant</p>
                      <p className="text-xs text-[#647A91]">Stays, experiences and local expertise</p>
                    </div>
                  </div>
                  <span className="hidden sm:inline-flex items-center rounded-full border border-[#E6E8EA] bg-white px-3 py-1 text-[11px] text-[#647A91]">
                    A connected trip plan
                  </span>
                </div>

                <div className="space-y-4 py-5">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[#26394D] px-4 py-3 text-sm text-white">
                    Plan a family trip to {aiDestinationName}
                  </div>
                  <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-[#E6E8EA] bg-white px-4 py-3 text-sm leading-relaxed text-[#24272B]">
                    I’ll bring the stay, local transport and day-by-day discoveries together around
                    your group.
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[#E6E8EA] bg-white p-4">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#647A91]">Stay</p>
                    <p className="mt-1 font-serif text-lg text-[#24272B]">
                      {featuredStay?.name || 'A stay that fits your group'}
                    </p>
                    <p className="mt-1 text-xs text-[#647A91]">
                      {featuredStay
                        ? `${featuredStay.type} · Up to ${featuredStay.maxOccupancy} guests`
                        : 'Compare hotels, villas and homestays'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E6E8EA] bg-white p-4">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#647A91]">Day plan</p>
                    <p className="mt-1 font-serif text-lg text-[#24272B]">
                      Local stories, at your pace
                    </p>
                    <p className="mt-1 text-xs text-[#647A91]">
                      Add guides, restaurants and things to do.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() =>
                    navigateTraveller('ai-assistant', {
                      assistantPrompt: `Plan a family trip to ${aiDestinationName}`,
                    })
                  }
                  className="mt-4 flex w-full items-center justify-between rounded-xl border border-[#D7DDE2] bg-white px-4 py-3 text-left text-sm text-[#647A91] hover:border-[#26394D]/40 cursor-pointer"
                >
                  <span>Describe your trip…</span>
                  <Sparkles className="h-4 w-4 text-[#B59A76]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LOCAL EXPERIENCES */}
      <section className="bg-[#F0F1F2] border-y border-[#E6E8EA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="LOCAL EXPERIENCES"
          title="Discover Local Experiences"
          subtitle="From UNESCO-listed Nalanda ruins to sunrise walks up Griddhakuta Peak, explore monuments and curated timed activities."
          actionLabel="View All Experiences"
          onAction={() => navigateTraveller('experiences', { experiencesTab: 'attractions' })}
        />

        <div className="-mt-5 mb-8 flex flex-wrap gap-2">
          {['Attractions', 'Activities'].map(
            (category) => (
              <button
                key={category}
                onClick={() =>
                  navigateTraveller('experiences', {
                    experiencesTab: category === 'Attractions' ? 'attractions' : 'activities',
                  })
                }
                className="rounded-full border border-[#E6E8EA] bg-white px-4 py-2 text-xs text-[#26394D] transition-colors hover:border-[#B59A76] cursor-pointer"
              >
                {category}
              </button>
            )
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {attractions.slice(0, 1).map((attr) => (
            <div
              key={attr.id}
              onClick={() => navigateTraveller('experiences', { experiencesTab: 'attractions' })}
              className="md:col-span-6 relative rounded-2xl overflow-hidden min-h-[360px] cursor-pointer group border border-[#E6E8EA]"
            >
              <OnyxImage
                src={attr.image}
                alt={attr.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#24272B]/85 via-[#24272B]/20 to-transparent" />
              <div className="absolute bottom-0 p-7 text-white">
                <span className="text-[11px] uppercase tracking-widest text-[#E5CFA9]">
                  {attr.category} · {attr.suggestedDuration}
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl mt-1">{attr.name}</h3>
                <p className="text-xs sm:text-sm text-white/80 mt-2">{attr.description}</p>
              </div>
            </div>
          ))}

          <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {attractions.slice(1, 5).map((attr) => (
              <div
                key={attr.id}
                onClick={() => navigateTraveller('experiences', { experiencesTab: 'attractions' })}
                className="bg-white border border-[#E6E8EA] rounded-2xl p-5 flex flex-col justify-between h-full hover:border-[#B59A76] transition-colors cursor-pointer"
              >
                <div>
                  <div className="h-32 rounded-xl overflow-hidden mb-4">
                    <OnyxImage
                      src={attr.image}
                      alt={attr.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-[#B59A76] font-semibold">
                    {attr.category}
                  </span>
                  <h4 className="font-serif text-lg text-[#24272B] mt-1">{attr.name}</h4>
                  <p className="text-xs text-[#647A91] mt-1.5 line-clamp-2">{attr.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E6E8EA] flex items-center justify-between text-[11px] text-[#647A91]">
                  <span>{attr.openingHours}</span>
                  <span className="text-[#26394D] font-medium">Explore →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>
      </section>

      {/* LOCAL TRANSPORT */}
      <section className="bg-white border-y border-[#E6E8EA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="GETTING AROUND"
            title="Local Transport"
            subtitle="Compare vehicles by group size, seating and sample-route pricing."
            actionLabel="View All Transport"
            onAction={() => navigateTraveller('transport')}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayVehicles.map((v) => (
              <div
                key={v.id}
                onClick={() => navigateTraveller('transport')}
                className="bg-[#F6F7F8] border border-[#E6E8EA] rounded-2xl p-6 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between h-full"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-[#26394D]/8 text-[#26394D] text-[11px] font-semibold">
                      {v.category} · {v.seatingCapacity} Seats
                    </span>
                  </div>
                  <div className="h-44 rounded-xl overflow-hidden mb-4">
                    <OnyxImage
                      src={v.image}
                      alt={v.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-serif text-xl text-[#24272B]">{v.name}</h3>
                  <p className="text-xs text-[#647A91] mt-1">
                    {v.seatingCapacity} Seats · {v.luggageCapacity} · {v.ac ? 'AC' : 'Open-Air'}
                  </p>
                  <p className="text-xs text-[#26394D] mt-3 bg-[#F6F7F8] px-3 py-2 rounded-lg">
                    Sample: {v.sampleRoute}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#E6E8EA] flex items-center justify-between">
                  <div>
                    <span className="text-base font-semibold text-[#24272B]">
                      ₹{v.sampleEstimateFare.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-[#647A91] block">Sample route est.</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#26394D] text-white text-xs font-medium">
                    <Car className="w-3.5 h-3.5" /> Request
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LOCAL GUIDES */}
      <section className="bg-[#F0F1F2]/55 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="LOCAL KNOWLEDGE"
          title="Discover Local Guides"
          subtitle="Accredited historians, naturalists, and mindfulness practitioners who reveal stories maps never show."
          actionLabel="View All Guides"
          onAction={() => navigateTraveller('guides')}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {guides.slice(0, 3).map((g) => (
            <div
              key={g.id}
              onClick={() => navigateTraveller('guide-detail', { guideId: g.id })}
              className="bg-white border border-[#E6E8EA] rounded-2xl p-6 hover:border-[#B59A76] transition-all cursor-pointer flex flex-col justify-between h-full"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <OnyxImage
                    src={g.avatar}
                    alt={g.name}
                    className="w-16 h-16 rounded-full object-cover border border-[#E6E8EA]"
                  />
                  <div>
                    <h3 className="font-serif text-xl text-[#24272B]">{g.name}</h3>
                    <p className="text-xs text-[#647A91]">
                      {g.experienceYears} yrs experience · ★ {g.rating}
                    </p>
                    <p className="text-[11px] text-[#B59A76] mt-0.5">{g.languages.join(', ')}</p>
                  </div>
                </div>
                <p className="text-xs text-[#647A91] leading-relaxed line-clamp-3">{g.about}</p>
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
              </div>
              <div className="mt-5 pt-4 border-t border-[#E6E8EA] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#24272B]">
                  ₹{g.dailyRate.toLocaleString('en-IN')} / day
                </span>
                <span className="text-[#26394D] font-medium">View Profile & Slots →</span>
              </div>
            </div>
          ))}
        </div>
        </div>
      </section>

      {/* 7. FOOD AND RESTAURANTS */}
      <section className="bg-[#F6F7F8] border-y border-[#E6E8EA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="LOCAL FLAVOURS"
            title="Food & Restaurants"
            subtitle="Explore fine dining rooms, bamboo-shaded tea rooms, GI-tagged Silao sweets, and vetted street food trails."
            actionLabel="View All Restaurants"
            onAction={() => navigateTraveller('food')}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {restaurants.slice(0, 3).map((r) => (
              <div
                key={r.id}
                onClick={() => navigateTraveller('food-detail', { restaurantId: r.id })}
                className="group bg-white border border-[#E6E8EA] rounded-2xl overflow-hidden cursor-pointer hover:shadow-md transition-all flex flex-col justify-between h-full"
              >
                <div>
                  <div className="h-52 relative overflow-hidden">
                    <OnyxImage
                      src={r.images[0]}
                      alt={r.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3">
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between text-[11px] text-[#647A91] mb-1">
                      <span className="uppercase tracking-wider">{r.category}</span>
                      <span>{r.priceCategory} · ★ {r.rating}</span>
                    </div>
                    <h3 className="font-serif text-xl text-[#24272B]">{r.name}</h3>
                    <p className="text-xs text-[#647A91] mt-1">{r.cuisine}</p>
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-[#E6E8EA] flex items-center justify-between text-xs">
                  <span className="text-[#647A91] flex items-center gap-1">
                    <Utensils className="w-3.5 h-3.5 text-[#B59A76]" />
                    {r.supportsReservation ? 'Reserve / Add to Trip' : 'Walk-in Discovery'}
                  </span>
                  <span className="text-[#26394D] font-medium">Menu →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PLAN YOUR COMPLETE JOURNEY */}
      <section className="onyx-journey-surface py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="YOUR TRIP, TOGETHER"
          title="Plan Your Complete Journey"
          subtitle="Bring stays, transport, local guides, restaurants and experiences together in one day-by-day plan."
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-[#26394D] text-white rounded-3xl p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#E5CFA9] font-semibold mb-3">
                Thoughtfully matched to your party
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl leading-tight mb-4">
                A smoother journey, from the first stay to the last stop.
              </h3>
              <p className="text-sm text-white/80 leading-relaxed mb-6">
                ONYX keeps your choices connected. Match a stay to your group, add the right ride,
                then shape each day with local expertise, meals and memorable things to do.
              </p>

              <div className="space-y-3 bg-white/8 border border-white/15 rounded-2xl p-5 mb-8">
                <div className="flex items-center justify-between text-xs text-white/75">
                  <span>Travelling as {TRIP_TYPE_META[travellerParty.tripType].label}</span>
                  <span className="text-[#E5CFA9]">{formatPartySummary(travellerParty)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-white/75">
                  <span>Day 1 · A stay matched to your group + local transfer</span>
                  <span className="text-[#E5CFA9]">Connected</span>
                </div>
                <div className="flex items-center justify-between text-xs text-white/75">
                  <span>Day 2 · Guide, regional dining + curated experiences</span>
                  <span className="text-[#E5CFA9]">In one plan</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigateTraveller('planner')}
              className="self-start px-6 py-3.5 rounded-full bg-[#F6F7F8] text-[#24272B] text-sm font-medium hover:bg-white transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Start Planning</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E6E8EA] rounded-3xl p-8 sm:p-10">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-3">
              All the details, working together
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#24272B] leading-tight mb-6">
              One itinerary. Your whole trip.
            </h3>
            <div className="space-y-4">
              {[
                ['Stays', 'A welcoming base for every night'],
                ['Transport', 'The right ride for each journey'],
                ['Guides & experiences', 'Local stories and discovery'],
                ['Restaurants', 'Regional flavours along the way'],
              ].map(([label, detail], index) => (
                <div key={label} className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F6F7F8] font-serif text-sm text-[#B59A76]">
                    0{index + 1}
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-[#24272B]">{label}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-[#647A91]">{detail}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* HOW ONYX WORKS */}
      <section className="bg-[#F6F7F8] border-y border-[#E6E8EA] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="FROM FIRST IDEA TO FINAL STOP"
            title="How ONYX Works"
            subtitle="A clear path from inspiration to a well-organised trip: Discover → Plan → Book → Travel."
            actionLabel="Explore How It Works"
            onAction={() => navigateTraveller('how-it-works')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                tag: 'Discover',
                desc: 'Find destinations, stays and local experiences that speak to you.',
                icon: Compass,
              },
              {
                tag: 'Plan',
                desc: 'Bring the pieces together in one itinerary shaped around your party.',
                icon: Calendar,
              },
              {
                tag: 'Book',
                desc: 'Review your choices and approve each service with clear status updates.',
                icon: CheckCircle2,
              },
              {
                tag: 'Travel',
                desc: 'Keep your trip details and service confirmations together as you go.',
                icon: Compass,
              },
            ].map((item) => (
              <div
                key={item.tag}
                onClick={() => navigateTraveller('how-it-works')}
                className="relative p-6 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA] hover:border-[#26394D] transition-colors cursor-pointer"
              >
                <item.icon className="w-5 h-5 text-[#B59A76] mb-5" />
                <h3 className="font-serif text-2xl text-[#24272B] mb-2">{item.tag}</h3>
                <p className="text-xs text-[#647A91] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
};
