import React, { useEffect, useState } from 'react';
import {
  Search,
  Briefcase,
  User,
  Menu,
  X,
  Sparkles,
  Bell,
  ArrowUpRight,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { TravellerPage } from '../../types/onyx';

export const TravellerHeader: React.FC = () => {
  const {
    travellerPage,
    navigateTraveller,
    trips,
    notifications,
    setSignInModalOpen,
    destinations,
    stays,
    guides,
    restaurants,
  } = useOnyx();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHeroTransparent = travellerPage === 'home' && !scrolled;

  const navLinks: { label: string; page: TravellerPage }[] = [
    { label: 'Destinations', page: 'destinations' },
    { label: 'Stays', page: 'stays' },
    { label: 'Experiences', page: 'experiences' },
    { label: 'Dining', page: 'food' },
    { label: 'Transport', page: 'transport' },
    { label: 'Guides', page: 'guides' },
  ];

  const unreadTraveller = notifications.filter((n) => n.targetRole === 'traveller' && !n.read).length;

  const q = quickQuery.trim().toLowerCase();
  const matchedDestinations = q
    ? destinations.filter((d) => `${d.name} ${d.state}`.toLowerCase().includes(q))
    : destinations.slice(0, 3);
  const matchedStays = q
    ? stays.filter((s) => `${s.name} ${s.type} ${s.location}`.toLowerCase().includes(q))
    : stays.slice(0, 3);
  const matchedGuides = q
    ? guides.filter((g) => `${g.name} ${g.specialities.join(' ')}`.toLowerCase().includes(q))
    : [];
  const matchedFood = q
    ? restaurants.filter((r) => `${r.name} ${r.cuisine}`.toLowerCase().includes(q))
    : [];

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isHeroTransparent
            ? 'bg-[#26394D]/20 backdrop-blur-md text-white border-b border-white/15 -mb-[76px]'
            : 'bg-[#F6F7F8]/95 backdrop-blur-md text-[#24272B] border-b border-[#E6E8EA] shadow-[0_2px_18px_rgba(32,33,31,0.04)]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
          {/* Left: Wordmark */}
          <button
            onClick={() => navigateTraveller('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <div
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                isHeroTransparent
                  ? 'border-white/45 bg-white/10 text-white'
                  : 'border-[#26394D]/30 bg-[#26394D] text-[#F6F7F8]'
              }`}
            >
              <span className="font-serif text-sm tracking-wider">O</span>
            </div>
            <div>
              <span className="font-serif text-xl tracking-[0.22em] font-semibold block leading-none">
                ONYX
              </span>
              <span
                className={`text-[9px] tracking-[0.26em] uppercase block mt-1 ${
                  isHeroTransparent ? 'text-white/70' : 'text-[#647A91]'
                }`}
              >
                Plan · Book · Travel
              </span>
            </div>
          </button>

          {/* Center Navigation */}
          <nav className="hidden xl:flex items-center gap-6">
            {navLinks.map((link) => {
              const active =
                travellerPage === link.page ||
                (link.page === 'destinations' && travellerPage === 'destination-detail') ||
                (link.page === 'stays' && travellerPage === 'stay-detail') ||
                (link.page === 'guides' && travellerPage === 'guide-detail') ||
                (link.page === 'food' && travellerPage === 'food-detail');
              return (
                <button
                  key={link.page}
                  onClick={() => navigateTraveller(link.page)}
                  className={`text-[13px] tracking-wide transition-all cursor-pointer py-1 border-b-2 ${
                    active
                      ? isHeroTransparent
                        ? 'border-[#B59A76] text-white font-medium'
                        : 'border-[#26394D] text-[#24272B] font-medium'
                      : isHeroTransparent
                      ? 'border-transparent text-white/85 hover:text-white'
                      : 'border-transparent text-[#647A91] hover:text-[#24272B]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setSearchModalOpen(true)}
              aria-label="Global Search"
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isHeroTransparent
                  ? 'hover:bg-white/10 text-white'
                  : 'hover:bg-[#E6E8EA]/60 text-[#24272B]'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigateTraveller('profile')}
              aria-label="Notifications and Profile"
              className={`relative p-2 rounded-full transition-colors cursor-pointer hidden sm:flex ${
                isHeroTransparent
                  ? 'hover:bg-white/10 text-white'
                  : 'hover:bg-[#E6E8EA]/60 text-[#24272B]'
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadTraveller > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B59A76]" />
              )}
            </button>

            <button
              onClick={() => navigateTraveller('my-trips')}
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isHeroTransparent
                  ? 'bg-white/10 hover:bg-white/20 text-white border border-white/30'
                  : 'bg-white hover:bg-[#F0F1F2] text-[#24272B] border border-[#E6E8EA]'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>My Trips ({trips.length})</span>
            </button>

            <button
              onClick={() => setSignInModalOpen(true)}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                isHeroTransparent
                  ? 'text-white/80 hover:text-white'
                  : 'text-[#647A91] hover:text-[#24272B]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>

            <button
              onClick={() => navigateTraveller('ai-assistant')}
              aria-current={travellerPage === 'ai-assistant' ? 'page' : undefined}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                isHeroTransparent
                  ? 'border-[#E5D5BC]/45 bg-[#B59A76]/20 text-white hover:bg-[#B59A76]/30'
                  : travellerPage === 'ai-assistant'
                  ? 'border-[#26394D] bg-[#26394D] text-white'
                  : 'border-[#B59A76]/65 bg-[#26394D]/5 text-[#26394D] hover:bg-[#26394D]/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Plan with AI</span>
              <span aria-hidden="true">✦</span>
            </button>

            <button
              onClick={() => navigateTraveller('planner')}
              className={`px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer shadow-sm ${
                isHeroTransparent
                  ? 'bg-white text-[#26394D] hover:bg-[#F0F1F2]'
                  : 'bg-[#26394D] text-white hover:bg-[#1c2b39]'
              }`}
            >
              Plan a trip
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="xl:hidden p-2 rounded-lg cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="xl:hidden bg-[#F6F7F8] text-[#24272B] border-t border-[#E6E8EA] px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <button
                key={link.page}
                onClick={() => {
                  setMobileOpen(false);
                  navigateTraveller(link.page);
                }}
                className="block w-full text-left py-2 px-3 rounded-lg text-sm hover:bg-[#E6E8EA]/50 cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => {
                setMobileOpen(false);
                navigateTraveller('ai-assistant');
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#26394D] px-4 py-3 text-sm font-semibold text-white cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#E5D5BC]" />
              <span>Plan with AI ✦</span>
            </button>
            <div className="pt-2 border-t border-[#E6E8EA] grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  navigateTraveller('my-trips');
                }}
                className="py-2 px-3 rounded-lg bg-white border border-[#E6E8EA] text-xs font-medium text-left flex items-center gap-2 cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5 text-[#26394D]" /> My Trips ({trips.length})
              </button>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  navigateTraveller('profile');
                }}
                className="py-2 px-3 rounded-lg bg-white border border-[#E6E8EA] text-xs font-medium text-left flex items-center gap-2 cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[#647A91]" /> Profile & Help
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      {searchModalOpen && (
        <div className="onyx-modal-overlay fixed inset-0 z-[75] bg-[#24272B]/55 backdrop-blur-sm flex items-start justify-center pt-20 px-4">
          <div className="onyx-modal-panel bg-[#F6F7F8] border border-[#E6E8EA] rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden">
            <div className="p-4 bg-white border-b border-[#E6E8EA] flex items-center gap-3">
              <Search className="w-5 h-5 text-[#647A91]" />
              <input
                autoFocus
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search destinations (Rajgir, Varanasi), stays, guides, or dining..."
                className="flex-1 text-sm bg-transparent outline-none text-[#24272B] placeholder:text-[#647A91]"
              />
              <button
                onClick={() => setSearchModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-[#F6F7F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 max-h-[65vh] overflow-y-auto space-y-5">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#647A91] font-semibold mb-2">
                  Destinations
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {matchedDestinations.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => {
                        setSearchModalOpen(false);
                        navigateTraveller('destination-detail', { destinationId: d.id });
                      }}
                      className="p-3 rounded-xl bg-white border border-[#E6E8EA] hover:border-[#B59A76] text-left transition-colors cursor-pointer"
                    >
                      <p className="font-serif text-base text-[#24272B]">{d.name}</p>
                      <p className="text-[11px] text-[#647A91]">{d.state}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#647A91] font-semibold mb-2">
                  Stays & Sanctuaries
                </p>
                <div className="space-y-2">
                  {matchedStays.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setSearchModalOpen(false);
                        navigateTraveller('stay-detail', { stayId: s.id });
                      }}
                      className="w-full p-3 rounded-xl bg-white border border-[#E6E8EA] hover:border-[#26394D] flex items-center justify-between text-left cursor-pointer"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#24272B]">{s.name}</p>
                        <p className="text-xs text-[#647A91]">
                          {s.type} · {s.location}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#26394D]">
                        ₹{s.pricePerNight.toLocaleString('en-IN')}/night
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {matchedGuides.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#647A91] font-semibold mb-2">
                    Local Guides
                  </p>
                  <div className="space-y-2">
                    {matchedGuides.map((g) => (
                      <button
                        key={g.id}
                        onClick={() => {
                          setSearchModalOpen(false);
                          navigateTraveller('guide-detail', { guideId: g.id });
                        }}
                        className="w-full p-3 rounded-xl bg-white border border-[#E6E8EA] flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="text-sm font-medium">{g.name}</span>
                        <span className="text-xs text-[#647A91]">{g.specialities[0]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {matchedFood.length > 0 && (
                <div>
                  <p className="text-[11px] uppercase tracking-widest text-[#647A91] font-semibold mb-2">
                    Dining & Cafés
                  </p>
                  <div className="space-y-2">
                    {matchedFood.map((r) => (
                      <button
                        key={r.id}
                        onClick={() => {
                          setSearchModalOpen(false);
                          navigateTraveller('food-detail', { restaurantId: r.id });
                        }}
                        className="w-full p-3 rounded-xl bg-white border border-[#E6E8EA] flex items-center justify-between text-left cursor-pointer"
                      >
                        <span className="text-sm font-medium">{r.name}</span>
                        <span className="text-xs text-[#647A91]">{r.category}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-[#E6E8EA] flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setSearchModalOpen(false);
                    navigateTraveller('ai-assistant');
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#26394D] text-white text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Ask AI Assistant
                </button>
                <button
                  onClick={() => {
                    setSearchModalOpen(false);
                    navigateTraveller('food');
                  }}
                  className="px-3 py-1.5 rounded-full bg-white border border-[#E6E8EA] text-xs cursor-pointer"
                >
                  Browse Restaurants
                </button>
                <button
                  onClick={() => {
                    setSearchModalOpen(false);
                    navigateTraveller('planner');
                  }}
                  className="px-3 py-1.5 rounded-full bg-white border border-[#E6E8EA] text-xs cursor-pointer"
                >
                  Open Guided Trip Planner
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const TravellerFooter: React.FC = () => {
  const { navigateTraveller, setActivePortal } = useOnyx();

  return (
    <footer className="onyx-footer text-[#F6F7F8] pt-16 pb-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-4 space-y-4">
            <div>
              <p className="font-serif text-2xl tracking-[0.22em] font-semibold">ONYX</p>
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#B59A76] mt-1">
                Plan · Book · Travel
              </p>
            </div>
            <p className="text-sm text-white/70 leading-relaxed max-w-sm">
              One thoughtful plan for where you stay, how you get around, and what you discover.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#B59A76] font-semibold">
              Discover
            </p>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <button onClick={() => navigateTraveller('destinations')} className="hover:text-white cursor-pointer">
                  Destinations
                </button>
              </li>
              <li>
                <button onClick={() => navigateTraveller('stays')} className="hover:text-white cursor-pointer">
                  Stays & Villas
                </button>
              </li>
              <li>
                <button onClick={() => navigateTraveller('experiences')} className="hover:text-white cursor-pointer">
                  Attractions & Activities
                </button>
              </li>
              <li>
                <button onClick={() => navigateTraveller('food')} className="hover:text-white cursor-pointer">
                  Food & Restaurants
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#B59A76] font-semibold">
              Orchestrate
            </p>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <button onClick={() => navigateTraveller('planner')} className="hover:text-white cursor-pointer">
                  Guided 8-Step Trip Planner
                </button>
              </li>
              <li>
                <button onClick={() => navigateTraveller('ai-assistant')} className="hover:text-white cursor-pointer">
                  AI Travel Assistant
                </button>
              </li>
              <li>
                <button onClick={() => navigateTraveller('transport')} className="hover:text-white cursor-pointer">
                  Local Transport & Cabs
                </button>
              </li>
              <li>
                <button onClick={() => navigateTraveller('guides')} className="hover:text-white cursor-pointer">
                  Certified Local Guides
                </button>
              </li>
              <li>
                <button onClick={() => navigateTraveller('my-trips')} className="hover:text-white cursor-pointer">
                  My Trips & Vouchers
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-xs uppercase tracking-[0.18em] text-[#B59A76] font-semibold">
              Ecosystem Portals
            </p>
            <ul className="space-y-2 text-sm text-white/75">
              <li>
                <button
                  onClick={() => setActivePortal('vendor')}
                  className="hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Vendor Partner Portal</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#B59A76]" />
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActivePortal('admin')}
                  className="hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>ONYX Admin Operations</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#B59A76]" />
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTraveller('how-it-works')}
                  className="hover:text-white cursor-pointer"
                >
                  How ONYX Works
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTraveller('profile')}
                  className="hover:text-white cursor-pointer"
                >
                  Help & Support
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 text-xs text-white/50">
          <p>© 2026 ONYX</p>
        </div>
      </div>
    </footer>
  );
};
