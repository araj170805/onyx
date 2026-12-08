import React, { useState } from 'react';
import {
  Play,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  Cpu,
  UserCheck,
  Bell,
  LifeBuoy,
  Bookmark,
  Send,
  Mail,
  MessageSquare,
  Smartphone,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { PhaseBadge, StatusBadge } from '../common/OnyxUI';

export const HowItWorksPage: React.FC = () => {
  const { workflowLogs, addWorkflowLog, setActivePortal } = useOnyx();
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const runSimulation = (
    mode: 'manual' | 'vendor-assisted' | 'api-simulated' | 'exception',
    title: string,
    stepDescription: string,
    status: 'success' | 'pending' | 'warning' | 'error' = 'success'
  ) => {
    setActiveStepIndex((i) => (i + 1) % 5);
    addWorkflowLog({ mode, title, stepDescription, status });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#647A91] font-semibold mb-2">
            How it works
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#24272B]">A trip, connected</h1>
          <p className="text-sm text-[#647A91] mt-2 max-w-3xl">
            See how traveller requests move between local partners and ONYX operations. Choose a
            workflow to follow each hand-off.
          </p>
        </div>
      </div>

      {/* Three Workflow Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Manual-assisted */}
        <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#26394D]">
                <UserCheck className="w-4 h-4 text-[#B59A76]" /> Manual-Assisted
              </span>
            </div>
            <p className="text-xs text-[#647A91] mb-4">
              Used for boutique homestays, local priests, or heritage kitchens without digital
              dashboards.
            </p>
            <ol className="space-y-2 text-xs text-[#24272B] mb-6">
              <li>1. Traveller submits request</li>
              <li>2. ONYX Operations receives alert</li>
              <li>3. Staff calls/messages local provider</li>
              <li>4. Provider confirms slot & rate</li>
              <li>5. Staff records result → Traveller updated</li>
            </ol>
          </div>
          <button
            onClick={() =>
              runSimulation(
                'manual',
                'Manual-Assisted Confirmation Recorded',
                'Staff phoned Nalanda Courtyard Homestay → Host confirmed Orchard Room → Ops recorded confirmation & triggered Traveller SMS preview.',
                'success'
              )
            }
            className="w-full py-2.5 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Simulate Manual Workflow
          </button>
        </div>

        {/* Vendor-assisted */}
        <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#26394D]">
                <Layers className="w-4 h-4 text-[#B59A76]" /> Vendor-Assisted
              </span>
            </div>
            <p className="text-xs text-[#647A91] mb-4">
              Used for verified hotels, resorts, and accredited guides operating inside the ONYX
              Vendor Portal.
            </p>
            <ol className="space-y-2 text-xs text-[#24272B] mb-6">
              <li>1. Traveller submits approved request</li>
              <li>2. System routes request to Vendor Portal</li>
              <li>3. Vendor clicks Accept or Reject</li>
              <li>4. Booking state updates across portals</li>
              <li>5. Traveller receives status notification</li>
            </ol>
          </div>
          <div className="space-y-2">
            <button
              onClick={() =>
                runSimulation(
                  'vendor-assisted',
                  'Vendor-Assisted Routing Completed',
                  'System dispatched request to Magadha Heritage Hospitality → Vendor accepted in Portal → Status moved to Awaiting payment.',
                  'success'
                )
              }
              className="w-full py-2.5 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> Simulate Vendor Workflow
            </button>
            <button
              onClick={() => setActivePortal('vendor')}
              className="w-full py-2 rounded-full border border-[#E6E8EA] text-xs font-medium text-[#24272B] cursor-pointer"
            >
              Open Vendor Portal →
            </button>
          </div>
        </div>

        {/* API-based */}
        <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#26394D]">
                <Cpu className="w-4 h-4 text-[#B59A76]" /> API-Based preview
              </span>
            </div>
            <p className="text-xs text-[#647A91] mb-4">
              Conceptual integration using simulated provider inventory data (future live Rail/Air/OTA
              APIs in Phase 3).
            </p>
            <ol className="space-y-2 text-xs text-[#24272B] mb-6">
              <li>1. Traveller approves plan</li>
              <li>2. Configured demo inventory checked</li>
              <li>3. Provisional booking created</li>
              <li>4. Simulated payment verified</li>
              <li>5. Instant confirmation & voucher recorded</li>
            </ol>
          </div>
          <button
            onClick={() =>
              runSimulation(
                'api-simulated',
                'Simulated API Inventory & Checkout Complete',
                'Simulated API checked fleet slot #3 → Held Innova Crysta → Verified demo payment → Recorded Confirmed voucher.',
                'success'
              )
            }
            className="w-full py-2.5 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Run Simulated API Flow
          </button>
        </div>
      </div>

      {/* Exception Handling Simulator + Visual Activity Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#24272B]">
            <AlertTriangle className="w-4 h-4 text-[#B59A76]" /> Exception Handling Scenarios
          </div>
          <p className="text-xs text-[#647A91]">
            Trigger realistic travel operations edge cases to see how ONYX prevents traveller
            stranding:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              {
                label: 'Vendor Not Responding',
                desc: 'SLA 30-min timer elapsed → Escalated to Manual Ops desk for phone follow-up.',
                status: 'warning' as const,
              },
              {
                label: 'Booking Expiry',
                desc: 'Unpaid hold expired after 24h → Slot released & traveller notified to re-quote.',
                status: 'warning' as const,
              },
              {
                label: 'Rejected Request',
                desc: 'Vendor declined due to maintenance → Ops auto-suggested alternate boutique stay.',
                status: 'error' as const,
              },
              {
                label: 'Payment Failure',
                desc: 'Simulated payment declined → Hold kept alive for 15 mins with Retry Payment link.',
                status: 'error' as const,
              },
              {
                label: 'Provider Unavailable',
                desc: 'Driver reassigned from Magadh Chauffeur Collective backup pool.',
                status: 'warning' as const,
              },
              {
                label: 'Manual Ops Intervention',
                desc: 'Senior Ops specialist overrode room allotment & issued Confirmed voucher.',
                status: 'success' as const,
              },
            ].map((sc) => (
              <button
                key={sc.label}
                onClick={() => runSimulation('exception', sc.label, sc.desc, sc.status)}
                className="text-left px-3.5 py-2.5 rounded-xl bg-[#F6F7F8] hover:bg-[#F0F1F2] border border-[#E6E8EA] text-xs font-medium text-[#24272B] cursor-pointer transition-colors"
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E6E8EA] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl text-[#24272B]">Live Operations Activity Log</h2>
            <span className="text-[11px] text-[#647A91]">Step pulse #{activeStepIndex + 1}</span>
          </div>
          <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
            {workflowLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-start justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-white border border-[#E6E8EA] text-[#26394D]">
                      {log.mode}
                    </span>
                    <span className="text-xs font-semibold text-[#24272B]">{log.title}</span>
                  </div>
                  <p className="text-xs text-[#647A91] leading-relaxed">{log.stepDescription}</p>
                </div>
                <span className="text-[11px] text-[#647A91] shrink-0">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Phase 1 / 2 / 3 Delivery Roadmap */}
      <div className="bg-white border border-[#E6E8EA] rounded-3xl p-7">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-2">
          Product Delivery Roadmap
        </p>
        <h2 className="font-serif text-3xl text-[#24272B] mb-6">
          Phase-Based Feature Scope (Honest Representation)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="p-5 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA]">
            <PhaseBadge phase="Phase 1 · MVP" />
            <h3 className="font-serif text-xl text-[#24272B] mt-3 mb-2">Core Ecosystem</h3>
            <ul className="space-y-1.5 text-[#647A91]">
              <li>• Accounts, profiles & saved destinations</li>
              <li>• Destination discovery, search & filters</li>
              <li>• 10-step itinerary builder & guided planner</li>
              <li>• Hotels, homestays, local taxi/auto & guides</li>
              <li>• Restaurant & attraction discovery</li>
              <li>• Unified trip dashboard, payments & refunds</li>
              <li>• Email/SMS simulation, support tickets, Vendor & Admin portals</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA]">
            <PhaseBadge phase="Phase 2" />
            <h3 className="font-serif text-xl text-[#24272B] mt-3 mb-2">Intelligence & Dining</h3>
            <ul className="space-y-1.5 text-[#647A91]">
              <li>• AI natural-language trip assistant (demoed here)</li>
              <li>• Restaurant table reservations</li>
              <li>• Timed activity ticketing</li>
              <li>• Verified ratings & guest reviews</li>
              <li>• WhatsApp & push notification channels</li>
              <li>• Live chat support, expanded reports & new destinations</li>
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA]">
            <PhaseBadge phase="Phase 3" />
            <h3 className="font-serif text-xl text-[#24272B] mt-3 mb-2">Live Integrations (Future)</h3>
            <ul className="space-y-1.5 text-[#647A91]">
              <li>• Train & intercity bus booking APIs</li>
              <li>• Live domestic/international flight integrations</li>
              <li>• Live GDS / hotel channel manager sync</li>
              <li>• Real-time taxi dispatch API integrations</li>
              <li>• Additional service verticals</li>
              <li className="italic text-[#26394D] pt-1">
                Not yet live — represented conceptually in Workflow Lab.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProfileAndSupportPage: React.FC = () => {
  const {
    profile,
    updateTravellerProfile,
    destinations,
    stays,
    restaurants,
    guides,
    attractions,
    activities,
    setExperiencesTabPreset,
    trips,
    notifications,
    markNotificationRead,
    tickets,
    createSupportTicket,
    navigateTraveller,
  } = useOnyx();

  const [tab, setTab] = useState<'profile' | 'notifications' | 'support'>('profile');
  const [nameInput, setNameInput] = useState(profile.name);
  const [cityInput, setCityInput] = useState(profile.homeCity);
  const [dietInput, setDietInput] = useState(profile.dietaryPreference);
  const [paceInput, setPaceInput] = useState(profile.preferredPace);

  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMsg, setTicketMsg] = useState('');
  const [ticketCategory, setTicketCategory] = useState<
    'Booking' | 'Payment & Refund' | 'Vendor Coordination' | 'Itinerary Help'
  >('Booking');

  const travellerNotifs = notifications.filter((n) => n.targetRole === 'traveller');
  const savedCards = [
    ...destinations
      .filter((destination) => profile.savedDestinationIds.includes(destination.id))
      .map((destination) => ({
        key: `destination-${destination.id}`,
        title: destination.name,
        subtitle: `${destination.state} · Destination`,
        open: () => navigateTraveller('destination-detail', { destinationId: destination.id }),
      })),
    ...stays
      .filter((stay) => profile.savedStayIds.includes(stay.id))
      .map((stay) => ({
        key: `stay-${stay.id}`,
        title: stay.name,
        subtitle: `${stay.type} · ₹${stay.pricePerNight.toLocaleString('en-IN')} / night`,
        open: () => navigateTraveller('stay-detail', { stayId: stay.id }),
      })),
    ...restaurants
      .filter((restaurant) => (profile.savedRestaurantIds || []).includes(restaurant.id))
      .map((restaurant) => ({
        key: `restaurant-${restaurant.id}`,
        title: restaurant.name,
        subtitle: `${restaurant.cuisine} · Restaurant`,
        open: () => navigateTraveller('food-detail', { restaurantId: restaurant.id }),
      })),
    ...guides
      .filter((guide) => (profile.savedGuideIds || []).includes(guide.id))
      .map((guide) => ({
        key: `guide-${guide.id}`,
        title: guide.name,
        subtitle: `${guide.specialities.slice(0, 2).join(', ')} · Local guide`,
        open: () => navigateTraveller('guide-detail', { guideId: guide.id }),
      })),
    ...attractions
      .filter((attraction) => (profile.savedAttractionIds || []).includes(attraction.id))
      .map((attraction) => ({
        key: `attraction-${attraction.id}`,
        title: attraction.name,
        subtitle: `${attraction.location} · Attraction`,
        open: () => {
          setExperiencesTabPreset('attractions');
          navigateTraveller('experiences');
        },
      })),
    ...activities
      .filter((activity) => (profile.savedActivityIds || []).includes(activity.id))
      .map((activity) => ({
        key: `activity-${activity.id}`,
        title: activity.name,
        subtitle: 'Activity · Local experience',
        open: () => {
          setExperiencesTabPreset('activities');
          navigateTraveller('experiences');
        },
      })),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-2">
            Traveller Account & Care
          </p>
          <h1 className="font-serif text-4xl text-[#24272B]">
            Profile, Notifications & Help Centre
          </h1>
        </div>
        <div className="inline-flex rounded-full bg-white border border-[#E6E8EA] p-1">
          {(
            [
              { id: 'profile', label: 'Profile & Saved' },
              { id: 'notifications', label: `Notifications (${travellerNotifs.length})` },
              { id: 'support', label: `Support & Help (${tickets.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer ${
                tab === t.id ? 'bg-[#26394D] text-white' : 'text-[#647A91]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#24272B]">Travel Preferences</h2>
            </div>
            <div>
              <label className="text-[11px] text-[#647A91] block mb-1">Full Name</label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#647A91] block mb-1">Home City</label>
              <input
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#647A91] block mb-1">Travel Pace</label>
              <select
                value={paceInput}
                onChange={(e) => setPaceInput(e.target.value as typeof paceInput)}
                className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
              >
                <option value="Relaxed">Relaxed</option>
                <option value="Balanced">Balanced</option>
                <option value="Active">Active</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] text-[#647A91] block mb-1">Dietary Preference</label>
              <input
                type="text"
                value={dietInput}
                onChange={(e) => setDietInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
              />
            </div>
            <button
              onClick={() =>
                updateTravellerProfile({
                  name: nameInput,
                  homeCity: cityInput,
                  preferredPace: paceInput,
                  dietaryPreference: dietInput,
                })
              }
              className="w-full py-2.5 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer"
            >
              Save Preferences
            </button>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
              <h3 className="font-serif text-xl text-[#24272B] mb-3 flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#B59A76]" /> Saved Items
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedCards.map((item) => (
                  <button
                    key={item.key}
                    onClick={item.open}
                    className="p-3 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-left cursor-pointer hover:border-[#26394D]"
                  >
                    <p className="text-xs font-semibold text-[#24272B]">{item.title}</p>
                    <p className="text-[11px] text-[#647A91]">{item.subtitle}</p>
                  </button>
                ))}
                {savedCards.length === 0 && (
                  <p className="text-xs text-[#647A91] sm:col-span-2">
                    Save stays, destinations and local services to see them here.
                  </p>
                )}
              </div>
            </div>

            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
              <h3 className="font-serif text-xl text-[#24272B] mb-3">Booking History</h3>
              <div className="space-y-2.5">
                {trips.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => navigateTraveller('trip-detail', { tripId: t.id })}
                    className="p-3 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center justify-between text-xs cursor-pointer hover:border-[#26394D]"
                  >
                    <div>
                      <p className="font-semibold text-[#24272B]">{t.title}</p>
                      <p className="text-[11px] text-[#647A91]">
                        {t.id} · {t.startDate}
                      </p>
                    </div>
                    <StatusBadge status={t.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-2xl text-[#24272B]">Notifications</h2>
              <p className="text-xs text-[#647A91]">
                Preview email, SMS and push alerts. No live messages are sent.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {travellerNotifs.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`p-4 rounded-2xl border cursor-pointer flex items-start justify-between gap-3 ${
                  n.read ? 'bg-[#F6F7F8]/60 border-[#E6E8EA]' : 'bg-[#EEF3F7]/50 border-[#26394D]/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-white border border-[#E6E8EA] mt-0.5">
                    {n.channel.includes('Email') ? (
                      <Mail className="w-4 h-4 text-[#26394D]" />
                    ) : n.channel.includes('WhatsApp') ? (
                      <MessageSquare className="w-4 h-4 text-[#2B593F]" />
                    ) : (
                      <Smartphone className="w-4 h-4 text-[#B59A76]" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-wider font-semibold text-[#B59A76]">
                        {n.channel}
                      </span>
                      <span className="text-[11px] text-[#647A91]">· {n.timestamp}</span>
                    </div>
                    <p className="text-sm font-medium text-[#24272B] mt-0.5">{n.title}</p>
                    <p className="text-xs text-[#647A91] mt-0.5">{n.message}</p>
                  </div>
                </div>
                {!n.read && (
                  <span className="w-2 h-2 rounded-full bg-[#26394D] shrink-0 mt-2" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
            <h2 className="font-serif text-2xl text-[#24272B] flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-[#B59A76]" /> Create Support Ticket
            </h2>
            <div>
              <label className="text-[11px] text-[#647A91] block mb-1">Category</label>
              <select
                value={ticketCategory}
                onChange={(e) => setTicketCategory(e.target.value as typeof ticketCategory)}
                className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
              >
                <option value="Booking">Booking Coordination</option>
                <option value="Payment & Refund">Payment & Refund</option>
                <option value="Vendor Coordination">Vendor Coordination</option>
                <option value="Itinerary Help">Itinerary Help</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] text-[#647A91] block mb-1">Subject</label>
              <input
                type="text"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="e.g., Need child seat in Innova Crysta..."
                className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] text-[#647A91] block mb-1">Details</label>
              <textarea
                rows={3}
                value={ticketMsg}
                onChange={(e) => setTicketMsg(e.target.value)}
                placeholder="Describe how ONYX Operations can help..."
                className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs"
              />
            </div>
            <button
              onClick={() => {
                if (!ticketSubject.trim()) return;
                createSupportTicket({
                  tripId: trips[0]?.id,
                  subject: ticketSubject.trim(),
                  category: ticketCategory,
                  priority: 'Medium',
                  message: ticketMsg.trim() || ticketSubject.trim(),
                });
                setTicketSubject('');
                setTicketMsg('');
              }}
              className="w-full py-2.5 rounded-full bg-[#26394D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Submit to ONYX Ops
            </button>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-serif text-2xl text-[#24272B]">Ticket Tracking & Help Centre</h3>
            {tickets.map((t) => (
              <div key={t.id} className="bg-white border border-[#E6E8EA] rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-[#647A91]">
                    {t.id} · {t.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F6F7F8] border border-[#E6E8EA] text-[11px] font-medium">
                    {t.status}
                  </span>
                </div>
                <p className="font-medium text-sm text-[#24272B]">{t.subject}</p>
                <div className="space-y-1.5 pt-2">
                  {t.messages.map((m, idx) => (
                    <p key={idx} className="text-xs text-[#647A91]">
                      <strong className="text-[#24272B]">{m.sender}:</strong> {m.text}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
