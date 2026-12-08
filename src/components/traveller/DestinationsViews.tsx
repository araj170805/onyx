import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Map as MapIcon,
  LayoutGrid,
  X,
  ArrowRight,
  Bookmark,
  Sun,
  Plane,
  Star,
  Clock,
  Plus,
  Car,
  Utensils,
  Compass,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { DestinationCategory } from '../../types/onyx';
import { OnyxImage } from '../common/OnyxUI';

export const DestinationsPage: React.FC = () => {
  const { destinations, navigateTraveller, profile, toggleSavedDestination } = useOnyx();

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [stateFilter, setStateFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<DestinationCategory | 'All'>('All');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid');
  const [hoveredDestId, setHoveredDestId] = useState<string>('rajgir');

  const states = ['All', ...Array.from(new Set(destinations.map((d) => d.state)))];
  const regions = ['All', 'East', 'North', 'West', 'Himalayas', 'Coast'];
  const categories: (DestinationCategory | 'All')[] = [
    'All',
    'Heritage',
    'Spiritual',
    'Nature',
    'Adventure',
    'Leisure',
  ];

  const filtered = destinations
    .filter((d) => {
      if (query.trim()) {
        const q = query.toLowerCase();
        if (
          !d.name.toLowerCase().includes(q) &&
          !d.state.toLowerCase().includes(q) &&
          !d.description.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (regionFilter !== 'All' && d.region !== regionFilter) return false;
      if (stateFilter !== 'All' && d.state !== stateFilter) return false;
      if (categoryFilter !== 'All' && !d.categories.includes(categoryFilter)) return false;
      if (onlyFeatured && !d.featured) return false;
      return true;
    })
    .sort((a, b) => b.popularScore - a.popularScore);

  const clearFilters = () => {
    setQuery('');
    setRegionFilter('All');
    setStateFilter('All');
    setCategoryFilter('All');
    setOnlyFeatured(false);
  };

  const activeMapDest = destinations.find((d) => d.id === hoveredDestId) || filtered[0] || destinations[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-2">
            Destination Discovery
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#24272B]">
            Discover Kendrapara
          </h1>
          <p className="text-sm sm:text-base text-[#647A91] mt-3 max-w-2xl">
            Explore seven curated destinations across Odisha’s Kendrapara district, from mangrove
            forests and turtle beaches to royal heritage and riverside communities.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-white border border-[#E6E8EA] p-1 self-start">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === 'grid' ? 'bg-[#26394D] text-white' : 'text-[#647A91]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> List & Grid
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              viewMode === 'map' ? 'bg-[#26394D] text-white' : 'text-[#647A91]'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" /> Interactive Map
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#647A91] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search destination or state (e.g. Rajgir, Bihar)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-sm outline-none focus:border-[#26394D]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-sm outline-none"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Regions' : `${r} India`}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-sm outline-none"
            >
              {states.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? 'All States' : s}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 flex items-center">
            <label className="flex items-center gap-2 text-xs font-medium text-[#24272B] cursor-pointer px-2">
              <input
                type="checkbox"
                checked={onlyFeatured}
                onChange={(e) => setOnlyFeatured(e.target.checked)}
                className="rounded border-[#E6E8EA] accent-[#26394D]"
              />
              Featured Only
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6E8EA]">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#26394D] text-white border-[#26394D]'
                    : 'bg-[#F6F7F8] text-[#647A91] border-[#E6E8EA] hover:text-[#24272B]'
                }`}
              >
                {cat === 'All' ? 'All Themes' : cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-[#647A91]">
            <span>
              Showing <strong className="text-[#24272B]">{filtered.length}</strong> destinations
            </span>
            {(query ||
              regionFilter !== 'All' ||
              stateFilter !== 'All' ||
              categoryFilter !== 'All' ||
              onlyFeatured) && (
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-[#26394D] font-medium hover:underline cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* MAP VIEW OR GRID VIEW */}
      {viewMode === 'map' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#F0F1F2] border border-[#E6E8EA] rounded-3xl p-6 relative min-h-[460px] flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between z-10">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#647A91] font-semibold">
                  Regional map
                </p>
                <p className="font-serif text-xl text-[#24272B]">Click a pin to preview</p>
              </div>
            </div>

            {/* Stylized Geographic Canvas */}
            <div className="relative flex-1 my-4 rounded-2xl bg-[#F6F7F8]/80 border border-[#E6E8EA] overflow-hidden">
              <svg
                viewBox="0 0 100 90"
                className="w-full h-full opacity-25 stroke-[#B59A76] fill-[#E6E8EA]"
              >
                <path
                  d="M35,10 L52,14 L60,28 L80,32 L85,46 L68,54 L58,76 L45,86 L34,76 L24,58 L20,42 L28,24 Z"
                  strokeWidth="0.6"
                />
              </svg>
              {filtered.map((d) => {
                const isSelected = activeMapDest?.id === d.id;
                return (
                  <button
                    key={d.id}
                    onClick={() => setHoveredDestId(d.id)}
                    style={{ left: `${d.coordinates.mapX}%`, top: `${d.coordinates.mapY}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full text-xs font-medium shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#26394D] text-white scale-110 z-20 ring-4 ring-[#B59A76]/40'
                        : 'bg-white text-[#24272B] border border-[#E6E8EA] hover:border-[#26394D]'
                    }`}
                  >
                    <MapPin className="w-3 h-3 text-[#B59A76]" />
                    <span>{d.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            {activeMapDest && (
              <div className="bg-white border border-[#E6E8EA] rounded-3xl overflow-hidden shadow-sm">
                <div className="h-60 relative">
                  <OnyxImage
                    src={activeMapDest.heroImage}
                    alt={activeMapDest.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3">
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-xs uppercase tracking-widest text-[#B59A76] font-semibold">
                    {activeMapDest.state} · {activeMapDest.region} India
                  </p>
                  <h3 className="font-serif text-3xl text-[#24272B] mt-1">{activeMapDest.name}</h3>
                  <p className="text-sm text-[#647A91] mt-3 leading-relaxed">
                    {activeMapDest.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {activeMapDest.categories.map((c) => (
                      <span
                        key={c}
                        className="px-2.5 py-0.5 rounded-full bg-[#F6F7F8] text-xs text-[#24272B] border border-[#E6E8EA]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() =>
                        navigateTraveller('destination-detail', {
                          destinationId: activeMapDest.id,
                        })
                      }
                      className="flex-1 py-3 rounded-full bg-[#26394D] text-white text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Explore {activeMapDest.name} <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E6E8EA] rounded-2xl p-12 text-center">
          <p className="font-serif text-2xl text-[#24272B]">No matching destinations</p>
          <p className="text-sm text-[#647A91] mt-2">
            Try clearing your region or theme filters to explore all ONYX destinations.
          </p>
          <button
            onClick={clearFilters}
            className="mt-5 px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((d) => {
            const isSaved = profile.savedDestinationIds.includes(d.id);
            return (
              <div
                key={d.id}
                className="group bg-white border border-[#E6E8EA] rounded-2xl overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all"
              >
                <div>
                  <div
                    onClick={() =>
                      navigateTraveller('destination-detail', { destinationId: d.id })
                    }
                    className="relative h-64 overflow-hidden cursor-pointer"
                  >
                    <OnyxImage
                      src={d.heroImage}
                      alt={d.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      {d.id === 'rajgir' && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#B59A76] text-[#24272B] text-[10px] font-semibold uppercase tracking-wider">
                          Featured
                        </span>
                      )}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSavedDestination(d.id);
                      }}
                      aria-label="Save destination"
                      className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[#26394D] text-white'
                          : 'bg-white/85 text-[#24272B] hover:bg-white'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#B59A76] font-semibold">
                      <span>
                        {d.state} · {d.region}
                      </span>
                      <span className="text-[#647A91]">Pop. {d.popularScore}</span>
                    </div>
                    <h3 className="font-serif text-2xl text-[#24272B] mt-1">{d.name}</h3>
                    <p className="text-xs text-[#647A91] mt-2 leading-relaxed">{d.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {d.categories.map((c) => (
                        <span
                          key={c}
                          className="px-2.5 py-0.5 rounded-full bg-[#F6F7F8] border border-[#E6E8EA] text-[11px] text-[#647A91]"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-[#E6E8EA] flex items-center justify-between">
                  <span className="text-[11px] text-[#647A91]">{d.bestTime.split('(')[0]}</span>
                  <button
                    onClick={() =>
                      navigateTraveller('destination-detail', { destinationId: d.id })
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#26394D] hover:text-[#24272B] cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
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

export const DestinationDetailPage: React.FC = () => {
  const {
    destinations,
    selectedDestinationId,
    stays,
    restaurants,
    vehicles,
    guides,
    attractions,
    activities,
    travellerParty,
    navigateTraveller,
    addAttractionToTrip,
    addItineraryAndBookingToTrip,
    profile,
    toggleSavedDestination,
  } = useOnyx();

  const totalTravellers = travellerParty.adults + travellerParty.children;

  const dest = destinations.find((d) => d.id === selectedDestinationId) || destinations[0];
  const [activeImage, setActiveImage] = useState(dest.gallery[0] || dest.heroImage);

  React.useEffect(() => {
    setActiveImage(dest.gallery[0] || dest.heroImage);
  }, [dest.id]);

  const destStays = stays.filter((s) => s.destinationId === dest.id);
  const destRestaurants = restaurants.filter((r) => r.destinationId === dest.id);
  const destVehicles = vehicles.filter((v) => v.destinationId === dest.id);
  const destGuides = guides.filter((g) => g.destinationId === dest.id);
  const destAttractions = attractions.filter((a) => a.destinationId === dest.id);
  const destActivities = activities.filter((a) => a.destinationId === dest.id);
  const isSaved = profile.savedDestinationIds.includes(dest.id);
  const [activeArticle, setActiveArticle] = useState<'Bio' | 'History' | 'Guide'>('Bio');

  return (
    <div className="pb-24">
      {/* Immersive Header & Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <button
              onClick={() => navigateTraveller('destinations')}
              className="text-xs text-[#647A91] hover:text-[#24272B] mb-2 inline-block cursor-pointer"
            >
              ← Back to Destinations
            </button>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-4xl sm:text-5xl text-[#24272B]">{dest.name}</h1>
            </div>
            <p className="text-sm text-[#647A91] mt-1">
              {dest.state} · {dest.tagline}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => toggleSavedDestination(dest.id)}
              className="px-4 py-2.5 rounded-full border border-[#E6E8EA] bg-white text-xs font-medium inline-flex items-center gap-2 cursor-pointer hover:border-[#26394D]"
            >
              <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              {isSaved ? 'Saved' : 'Save Destination'}
            </button>
            <button
              onClick={() => navigateTraveller('planner')}
              className="px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center gap-2 cursor-pointer hover:bg-[#1c2b39]"
            >
              <Compass className="w-3.5 h-3.5" /> Plan a Trip to {dest.name}
            </button>
          </div>
        </div>

        {/* Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-9 h-[380px] sm:h-[480px] rounded-3xl overflow-hidden border border-[#E6E8EA]">
            <OnyxImage src={activeImage} alt={dest.name} className="w-full h-full object-cover" />
          </div>
          <div className="lg:col-span-3 grid grid-cols-4 lg:grid-cols-1 gap-3">
            {dest.gallery.slice(0, 4).map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(img)}
                className={`h-20 lg:h-[111px] rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                  activeImage === img ? 'border-[#26394D]' : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <OnyxImage src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Intro & Practical Info */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-10">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#E6E8EA] pb-4">
            {(['Bio', 'History', 'Guide'] as const).map((article) => (
              <button
                key={article}
                onClick={() => setActiveArticle(article)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  activeArticle === article
                    ? 'bg-[#26394D] text-white'
                    : 'border border-[#E6E8EA] bg-white text-[#647A91]'
                }`}
              >
                {article}
              </button>
            ))}
          </div>
          {activeArticle === 'History' && (
            <div className="rounded-2xl border border-[#E6E8EA] bg-white p-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#B59A76] font-semibold mb-2">Destination History</p>
              <p className="font-serif text-2xl text-[#24272B] leading-relaxed">
                {dest.name} carries local history through landscape, community memory and traditions. ONYX presents these stories as curated editorial content and local historians verify important details before publication.
              </p>
            </div>
          )}
          {activeArticle === 'Guide' && (
            <div className="rounded-2xl border border-[#E6E8EA] bg-white p-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#B59A76] font-semibold mb-2">Destination Guide</p>
              <div className="grid sm:grid-cols-2 gap-4 text-sm text-[#647A91]">
                <p><strong className="text-[#24272B]">Best time:</strong> {dest.bestTime}</p>
                <p><strong className="text-[#24272B]">Arrival:</strong> {dest.nearestHub}</p>
                <p><strong className="text-[#24272B]">Local food:</strong> Ask an ONYX host for regional dishes and hygiene guidance.</p>
                <p><strong className="text-[#24272B]">Safety:</strong> Follow local access rules and destination-specific advice.</p>
              </div>
            </div>
          )}
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#B59A76] font-semibold mb-2">
              Editorial Introduction
            </p>
            <p className="font-serif text-2xl text-[#24272B] leading-relaxed">
              {dest.editorialIntro}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-white border border-[#E6E8EA] rounded-2xl p-6">
            <div>
              <h3 className="font-serif text-xl text-[#24272B] mb-3">Key Highlights</h3>
              <ul className="space-y-2">
                {dest.highlights.map((h) => (
                  <li key={h} className="text-xs text-[#647A91] flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B59A76] mt-1.5 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-serif text-xl text-[#24272B] mb-3">Curated Things To Do</h3>
              <ul className="space-y-2">
                {dest.thingsToDo.map((t) => (
                  <li key={t} className="text-xs text-[#647A91] flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#26394D] mt-1.5 shrink-0" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Popular Attractions */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-2xl text-[#24272B]">Popular Attractions</h3>
              <button
                onClick={() => navigateTraveller('experiences')}
                className="text-xs font-medium text-[#26394D] hover:underline cursor-pointer"
              >
                All Experiences →
              </button>
            </div>
            {destAttractions.length === 0 ? (
              <p className="text-xs text-[#647A91] bg-white p-5 rounded-xl border border-[#E6E8EA]">
                Detailed attraction catalog for {dest.name} is expandable in Admin → Destinations. Explore Rajgir for the full 5-landmark showcase.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {destAttractions.map((attr) => (
                  <div
                    key={attr.id}
                    className="bg-white border border-[#E6E8EA] rounded-2xl p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-36 rounded-xl overflow-hidden mb-3">
                        <OnyxImage src={attr.image} alt={attr.name} className="w-full h-full object-cover" />
                      </div>
                      <h4 className="font-serif text-lg text-[#24272B]">{attr.name}</h4>
                      <p className="text-[11px] text-[#647A91] mt-1">{attr.description}</p>
                    </div>
                    <div className="mt-3 pt-3 border-t border-[#E6E8EA] flex items-center justify-between">
                      <span className="text-[11px] text-[#647A91] flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {attr.suggestedDuration}
                      </span>
                      <button
                        onClick={() => addAttractionToTrip(attr)}
                        className="px-3 py-1 rounded-full bg-[#F6F7F8] hover:bg-[#26394D] hover:text-white text-[11px] font-medium transition-colors inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add to Trip
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommended Stays */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-2xl text-[#24272B]">Recommended Stays in {dest.name}</h3>
              <button
                onClick={() => navigateTraveller('stays')}
                className="text-xs font-medium text-[#26394D] hover:underline cursor-pointer"
              >
                Browse Stays →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(destStays.length ? destStays : stays.slice(0, 2)).slice(0, 4).map((s) => (
                <div
                  key={s.id}
                  onClick={() => navigateTraveller('stay-detail', { stayId: s.id })}
                  className="bg-white border border-[#E6E8EA] rounded-2xl p-4 hover:border-[#B59A76] cursor-pointer transition-colors"
                >
                  <div className="h-36 rounded-xl overflow-hidden mb-3">
                    <OnyxImage src={s.images[0]} alt={s.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#647A91]">
                    <span>{s.type}</span>
                    <span className="flex items-center gap-1 text-[#24272B]">
                      <Star className="w-3 h-3 fill-[#B59A76] text-[#B59A76]" /> {s.rating}
                    </span>
                  </div>
                  <h4 className="font-serif text-lg text-[#24272B] mt-0.5">{s.name}</h4>
                  <p className="text-xs font-semibold text-[#26394D] mt-2">
                    ₹{s.pricePerNight.toLocaleString('en-IN')} / night
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Activities, Restaurants, Guides, Transport Summary */}
          {destActivities.length > 0 && (
            <div>
              <h3 className="font-serif text-2xl text-[#24272B] mb-4">Curated Activities</h3>
              <div className="space-y-3">
                {destActivities.map((act) => (
                  <div
                    key={act.id}
                    className="bg-white border border-[#E6E8EA] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-[#24272B]">{act.name}</span>
                      </div>
                      <p className="text-xs text-[#647A91]">{act.description}</p>
                      <p className="text-[11px] text-[#B59A76] mt-1">
                        {act.duration} · Slots: {act.timeSlots.join(', ')}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        addItineraryAndBookingToTrip({
                          serviceType: 'activity',
                          serviceId: act.id,
                          vendorId: act.vendorId,
                          title: act.name,
                          subtitle: `${act.duration} · ${act.timeSlots[0]} · ${totalTravellers} Pax`,
                          dateRange: '2026-12-19',
                          quantityLabel: `${totalTravellers} Travellers`,
                          capacityInfo: `${totalTravellers} Activity Passes`,
                          basePrice: act.samplePrice * totalTravellers,
                          location: dest.name,
                        })
                      }
                      className="px-4 py-2 rounded-full bg-[#26394D] text-white text-xs font-medium shrink-0 cursor-pointer"
                    >
                      Add ₹{act.samplePrice.toLocaleString('en-IN')}/person
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5">
              <Utensils className="w-5 h-5 text-[#B59A76] mb-2" />
              <h4 className="font-serif text-lg">Local Dining</h4>
              <p className="text-xs text-[#647A91] mt-1 mb-3">
                {destRestaurants.length || restaurants.length} curated restaurants & cafés.
              </p>
              <button
                onClick={() => navigateTraveller('food')}
                className="text-xs font-semibold text-[#26394D] cursor-pointer"
              >
                Explore Food →
              </button>
            </div>
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5">
              <Car className="w-5 h-5 text-[#B59A76] mb-2" />
              <h4 className="font-serif text-lg">Local Transport</h4>
              <p className="text-xs text-[#647A91] mt-1 mb-3">
                {destVehicles.length || vehicles.length} verified Sedans, SUVs & E-Autos.
              </p>
              <button
                onClick={() => navigateTraveller('transport')}
                className="text-xs font-semibold text-[#26394D] cursor-pointer"
              >
                Check Fares →
              </button>
            </div>
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-5">
              <Compass className="w-5 h-5 text-[#B59A76] mb-2" />
              <h4 className="font-serif text-lg">Local Guides</h4>
              <p className="text-xs text-[#647A91] mt-1 mb-3">
                {destGuides.length || guides.length} accredited heritage & nature guides.
              </p>
              <button
                onClick={() => navigateTraveller('guides')}
                className="text-xs font-semibold text-[#26394D] cursor-pointer"
              >
                Meet Guides →
              </button>
            </div>
          </div>
        </div>

        {/* Sticky Sidebar: Practical Travel Info & Plan CTA */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 space-y-5">
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl text-[#24272B]">Destination Dossier</h3>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Sun className="w-4 h-4 text-[#B59A76] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#24272B]">Best Time to Visit</p>
                    <p className="text-[#647A91] mt-0.5">{dest.bestTime}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Plane className="w-4 h-4 text-[#B59A76] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#24272B]">Nearest Arrival Hubs</p>
                    <p className="text-[#647A91] mt-0.5">{dest.nearestHub}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#B59A76] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#24272B]">Coordinates & Terrain</p>
                    <p className="text-[#647A91] mt-0.5">
                      {dest.coordinates.lat}° N, {dest.coordinates.lng}° E · {dest.climateNote}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E6E8EA] space-y-2.5">
                <button
                  onClick={() => navigateTraveller('planner')}
                  className="w-full py-3 rounded-full bg-[#26394D] hover:bg-[#1c2b39] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Plan a Complete Trip to {dest.name}
                </button>
                <button
                  onClick={() =>
                    navigateTraveller('ai-assistant', {
                      destinationId: dest.id,
                      assistantPrompt: `Plan a trip to ${dest.name} for ${totalTravellers} travellers`,
                    })
                  }
                  className="w-full py-2.5 rounded-full border border-[#E6E8EA] hover:border-[#26394D] text-xs font-medium text-[#24272B] cursor-pointer transition-colors"
                >
                  Plan a trip here with AI
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
