import React, { useState } from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Store,
  FileCheck2,
  MapPin,
  Layers,
  ClipboardCheck,
  CreditCard,
  RotateCcw,
  LifeBuoy,
  BarChart3,
  Settings,
  Eye,
  CheckCircle2,
  XCircle,
  X,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { VendorDocument } from '../../types/onyx';
import { DemoBadge, PhaseBadge, StatusBadge } from '../common/OnyxUI';

type AdminTab =
  | 'overview'
  | 'users'
  | 'vendors'
  | 'verification'
  | 'destinations'
  | 'services'
  | 'bookings'
  | 'payments'
  | 'refunds'
  | 'tickets'
  | 'reports'
  | 'settings';

export const AdminDashboard: React.FC = () => {
  const {
    demoUsers,
    vendors,
    destinations,
    stays,
    vehicles,
    guides,
    trips,
    refunds,
    tickets,
    workflowLogs,
    adminVerifyVendor,
    adminResolveRefund,
    adminUpdateTicket,
    adminAddDestination,
    vendorUpdateBookingStatus,
    resetDemo,
  } = useOnyx();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [viewingDoc, setViewingDoc] = useState<{ vendorName: string; doc: VendorDocument } | null>(
    null
  );
  const [ticketReply, setTicketReply] = useState<Record<string, string>>({});
  const [newDestName, setNewDestName] = useState('');
  const [newDestState, setNewDestState] = useState('');
  const [newDestDesc, setNewDestDesc] = useState('');

  const allBookings = trips.flatMap((t) =>
    t.bookings.map((b) => ({ ...b, tripTitle: t.title, paymentStatus: t.paymentStatus }))
  );
  const pendingBookings = allBookings.filter((b) => b.status === 'Pending vendor').length;
  const pendingVendors = vendors.filter((v) => v.verificationStatus === 'Pending').length;
  const sampleRevenue = allBookings
    .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const sidebarItems: { id: AdminTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'vendors', label: 'Vendors', icon: Store },
    { id: 'verification', label: 'Vendor Verification', icon: FileCheck2, badge: pendingVendors },
    { id: 'destinations', label: 'Destinations', icon: MapPin },
    { id: 'services', label: 'Services', icon: Layers },
    { id: 'bookings', label: 'Bookings', icon: ClipboardCheck, badge: pendingBookings },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'refunds', label: 'Refunds', icon: RotateCcw },
    { id: 'tickets', label: 'Support Tickets', icon: LifeBuoy },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="onyx-app-canvas min-h-[85vh] bg-[#F6F7F8]">
      {/* Header */}
      <div className="bg-white/85 backdrop-blur-sm border-b border-[#E6E8EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#24272B] text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#B59A76]" />
            </div>
            <div>
              <h1 className="font-serif text-xl text-[#24272B]">ONYX Admin & Operations</h1>
              <p className="text-xs text-[#647A91]">
                Central verification, dispatch oversight, refunds & support desk
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-1.5">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full px-4 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-[#26394D] text-white'
                  : 'bg-white border border-[#E6E8EA] text-[#24272B] hover:bg-[#F0F1F2]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-[#B59A76] text-[#24272B] text-[10px] font-semibold">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </aside>

        {/* Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {[
                  { label: 'Total Users', value: demoUsers.length },
                  { label: 'Total Vendors', value: vendors.length },
                  { label: 'Total Bookings', value: allBookings.length },
                  { label: 'Pending Requests', value: pendingBookings },
                  {
                    label: 'Revenue (Sample)',
                    value: `₹${sampleRevenue.toLocaleString('en-IN')}`,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white/90 border border-[#E6E8EA] rounded-2xl p-4 shadow-[0_8px_24px_rgba(32,33,31,0.035)]"
                  >
                    <p className="text-[11px] text-[#647A91]">{stat.label}</p>
                    <p className="font-serif text-2xl text-[#24272B] mt-1">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
                <h2 className="font-serif text-2xl text-[#24272B] mb-4">
                  Recent Platform Activity
                </h2>
                <div className="space-y-3">
                  {workflowLogs.slice(0, 6).map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#24272B]">{log.title}</p>
                        <p className="text-[#647A91] mt-0.5">{log.stepDescription}</p>
                      </div>
                      <span className="text-[#647A91] shrink-0">{log.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
              <h2 className="font-serif text-2xl text-[#24272B] mb-4">Traveller Accounts</h2>
              <div className="divide-y divide-[#E6E8EA] text-xs">
                {demoUsers.map((u) => (
                  <div key={u.id} className="py-3.5 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#24272B]">{u.name}</p>
                      <p className="text-[#647A91]">
                        {u.email} · {u.city} · Joined {u.joinedAt}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EEF4EE] text-[#2B593F] font-medium">
                        {u.status}
                      </span>
                      <p className="text-[#647A91] mt-1">{u.tripsCount} trips</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'vendors' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
              <h2 className="font-serif text-2xl text-[#24272B] mb-4">All Registered Vendors</h2>
              <div className="space-y-3 text-xs">
                {vendors.map((v) => (
                  <div
                    key={v.id}
                    className="p-4 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-serif text-lg text-[#24272B]">{v.businessName}</p>
                      <p className="text-[#647A91]">
                        {v.category} · Owner: {v.ownerName} · {v.email}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-medium ${
                          v.verificationStatus === 'Verified'
                            ? 'bg-[#EEF4EE] text-[#2B593F]'
                            : v.verificationStatus === 'Pending'
                            ? 'bg-[#FDF6E9] text-[#8E6520]'
                            : 'bg-[#FBEEEE] text-[#8A3030]'
                        }`}
                      >
                        {v.verificationStatus}
                      </span>
                      <p className="text-[#24272B] font-semibold mt-1">
                        ₹{v.earnings.toLocaleString('en-IN')} demo earnings
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'verification' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="font-serif text-2xl text-[#24272B]">
                  Vendor KYC Verification Queue
                </h2>
                <p className="text-xs text-[#647A91]">
                  Inspect submitted documents in the simulated viewer and approve or reject partners.
                </p>
              </div>
              <div className="space-y-4">
                {vendors.map((v) => (
                  <div
                    key={v.id}
                    className="p-5 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA] space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-serif text-xl text-[#24272B]">{v.businessName}</p>
                        <p className="text-xs text-[#647A91]">
                          {v.category} · {v.address}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          v.verificationStatus === 'Verified'
                            ? 'bg-[#EEF4EE] text-[#2B593F]'
                            : v.verificationStatus === 'Pending'
                            ? 'bg-[#FDF6E9] text-[#8E6520]'
                            : 'bg-[#FBEEEE] text-[#8A3030]'
                        }`}
                      >
                        {v.verificationStatus}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {v.documents.map((doc) => (
                        <button
                          key={doc.id}
                          onClick={() => setViewingDoc({ vendorName: v.businessName, doc })}
                          className="px-3 py-1.5 rounded-lg bg-white border border-[#E6E8EA] hover:border-[#26394D] text-xs inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#B59A76]" />
                          <span>View {doc.name}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-[#E6E8EA]">
                      <button
                        onClick={() => adminVerifyVendor(v.id, 'Verified')}
                        className="px-4 py-1.5 rounded-full bg-[#2B593F] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve KYC
                      </button>
                      <button
                        onClick={() => adminVerifyVendor(v.id, 'Rejected')}
                        className="px-4 py-1.5 rounded-full border border-[#EBCBCB] text-[#8A3030] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'destinations' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
                <h2 className="font-serif text-2xl text-[#24272B]">Managed Destinations</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {destinations.map((d) => (
                    <div
                      key={d.id}
                      className="p-4 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center justify-between"
                    >
                      <div>
                        <p className="font-serif text-lg text-[#24272B]">{d.name}</p>
                        <p className="text-[#647A91]">
                          {d.state} · {d.region}
                        </p>
                      </div>
                      <PhaseBadge phase={d.phase} compact />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-3">
                <h3 className="font-serif text-xl text-[#24272B]">Add New Destination</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    value={newDestName}
                    onChange={(e) => setNewDestName(e.target.value)}
                    placeholder="Destination Name (e.g., Bodhgaya)"
                    className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                  />
                  <input
                    type="text"
                    value={newDestState}
                    onChange={(e) => setNewDestState(e.target.value)}
                    placeholder="State (e.g., Bihar)"
                    className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                  />
                  <textarea
                    rows={2}
                    value={newDestDesc}
                    onChange={(e) => setNewDestDesc(e.target.value)}
                    placeholder="Short editorial overview..."
                    className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] sm:col-span-2"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!newDestName.trim()) return;
                    adminAddDestination({
                      name: newDestName.trim(),
                      state: newDestState.trim() || 'Bihar',
                      region: 'East',
                      categories: ['Heritage', 'Spiritual'],
                      tagline: 'Newly curated ONYX destination',
                      description:
                        newDestDesc.trim() ||
                        'Added dynamically via ONYX Admin Operations Dashboard.',
                      editorialIntro:
                        newDestDesc.trim() ||
                        'Added dynamically via ONYX Admin Operations Dashboard.',
                      bestTime: 'October to March',
                      climateNote: 'Pleasant winter travel season',
                      nearestHub: 'Regional Airport / Railhead',
                      heroImage: '/images/dest-rajgir.jpg',
                      gallery: ['/images/dest-rajgir.jpg'],
                      highlights: ['Sacred landmarks', 'Curated stays'],
                      thingsToDo: ['Heritage walk'],
                      coordinates: { lat: 24.69, lng: 84.99, mapX: 66, mapY: 49 },
                      phase: 'Phase 2',
                    });
                    setNewDestName('');
                    setNewDestState('');
                    setNewDestDesc('');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer"
                >
                  Publish Destination
                </button>
              </div>
            </div>
          )}

          {tab === 'services' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#24272B]">
                Service Inventory Overview
              </h2>
              <p className="text-xs text-[#647A91]">
                {stays.length} Stays · {vehicles.length} Transport Vehicles · {guides.length} Local
                Guides
              </p>
              <div className="space-y-2 text-xs">
                {stays.map((s) => (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center justify-between"
                  >
                    <span>
                      <strong>{s.name}</strong> ({s.type}) — {s.location}
                    </span>
                    <span className="font-semibold">
                      ₹{s.pricePerNight.toLocaleString('en-IN')}/night
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'bookings' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#24272B]">
                All Platform Bookings ({allBookings.length})
              </h2>
              <div className="space-y-3 text-xs">
                {allBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono font-semibold text-[#26394D]">{b.id}</span>
                        <StatusBadge status={b.status} />
                      </div>
                      <p className="font-semibold text-[#24272B]">{b.title}</p>
                      <p className="text-[#647A91]">
                        Trip: {b.tripId} · {b.dateRange}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => vendorUpdateBookingStatus(b.id, 'Confirmed')}
                        className="px-3 py-1.5 rounded-full bg-[#26394D] text-white text-[11px] cursor-pointer"
                      >
                        Ops Confirm
                      </button>
                      <button
                        onClick={() => vendorUpdateBookingStatus(b.id, 'Cancelled')}
                        className="px-3 py-1.5 rounded-full border border-[#E6E8EA] bg-white text-[11px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'payments' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#24272B]">
                Payment ledger
              </h2>
              <div className="space-y-3 text-xs">
                {trips.map((t) => {
                  const total = t.bookings.reduce((s, b) => s + b.totalAmount, 0);
                  return (
                    <div
                      key={t.id}
                      className="p-4 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center justify-between"
                    >
                      <div>
                        <p className="font-semibold text-[#24272B]">
                          {t.id} · {t.title}
                        </p>
                        <p className="text-[#647A91]">{t.bookings.length} line items</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#24272B]">
                          ₹{total.toLocaleString('en-IN')}
                        </p>
                        <span className="text-[11px] text-[#26394D]">{t.paymentStatus}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'refunds' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#24272B]">Refund Approvals</h2>
              {refunds.map((r) => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex flex-wrap items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-semibold">{r.id}</span>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="font-semibold text-[#24272B]">
                      {r.serviceTitle} (₹{r.amount.toLocaleString('en-IN')})
                    </p>
                    <p className="text-[#647A91]">
                      {r.travellerName} · Reason: {r.reason}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => adminResolveRefund(r.id, 'Refunded')}
                      className="px-4 py-1.5 rounded-full bg-[#26394D] text-white font-medium cursor-pointer"
                    >
                      Approve Refund
                    </button>
                    <button
                      onClick={() => adminResolveRefund(r.id, 'Rejected')}
                      className="px-4 py-1.5 rounded-full border border-[#EBCBCB] text-[#8A3030] font-medium cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'tickets' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#24272B]">
                Operations Support Desk ({tickets.length})
              </h2>
              {tickets.map((t) => (
                <div
                  key={t.id}
                  className="p-5 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA] space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-semibold text-[#26394D]">{t.id}</span> ·{' '}
                      <span className="text-[#647A91]">
                        {t.travellerName} · {t.category}
                      </span>
                      <p className="font-medium text-sm text-[#24272B] mt-0.5">{t.subject}</p>
                    </div>
                    <select
                      value={t.status}
                      onChange={(e) =>
                        adminUpdateTicket(t.id, {
                          status: e.target.value as 'Open' | 'In Review' | 'Resolved',
                        })
                      }
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#E6E8EA] text-xs font-medium"
                    >
                      <option value="Open">Open</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                  <div className="space-y-1 bg-white p-3 rounded-xl border border-[#E6E8EA]">
                    {t.messages.map((m, idx) => (
                      <p key={idx} className="text-[#647A91]">
                        <strong className="text-[#24272B]">{m.sender}:</strong> {m.text}
                      </p>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ticketReply[t.id] || ''}
                      onChange={(e) =>
                        setTicketReply((prev) => ({ ...prev, [t.id]: e.target.value }))
                      }
                      placeholder="Write Operations response..."
                      className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#E6E8EA]"
                    />
                    <button
                      onClick={() => {
                        const text = ticketReply[t.id]?.trim();
                        if (!text) return;
                        adminUpdateTicket(t.id, { replyText: text, status: 'In Review' });
                        setTicketReply((prev) => ({ ...prev, [t.id]: '' }));
                      }}
                      className="px-4 py-2 rounded-xl bg-[#26394D] text-white font-medium cursor-pointer"
                    >
                      Send Reply
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'reports' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#24272B]">
                  Operations & Category Reports (Sample Data)
                </h2>
                <PhaseBadge phase="Phase 1 + Phase 2 Expanded Reports" />
              </div>
              <div className="space-y-4 text-xs">
                {[
                  { label: 'Stays & Sanctuaries Share', pct: 64 },
                  { label: 'Local Transport & Transfers', pct: 21 },
                  { label: 'Accredited Local Guides', pct: 15 },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between mb-1">
                      <span className="font-medium text-[#24272B]">{bar.label}</span>
                      <span className="text-[#647A91]">{bar.pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#F6F7F8] overflow-hidden">
                      <div
                        className="h-full bg-[#26394D] rounded-full"
                        style={{ width: `${bar.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#24272B]">Platform Settings</h2>
              <p className="text-xs text-[#647A91]">
                Changes are saved in this browser. Resetting restores the original sample data.
              </p>
              <button
                onClick={resetDemo}
                className="px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer"
              >
                Restore sample data
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Simulated Document Viewer Modal */}
      {viewingDoc && (
        <div className="fixed inset-0 z-[80] bg-[#24272B]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#E6E8EA] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <DemoBadge label="Simulated KYC Document Viewer" />
                <h3 className="font-serif text-2xl text-[#24272B] mt-2">
                  {viewingDoc.doc.name}
                </h3>
                <p className="text-xs text-[#647A91]">
                  Submitted by {viewingDoc.vendorName} · {viewingDoc.doc.docType}
                </p>
              </div>
              <button
                onClick={() => setViewingDoc(null)}
                className="p-2 rounded-full hover:bg-[#F6F7F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs space-y-2">
              <p className="font-semibold text-[#24272B]">Extracted Verification Summary:</p>
              <p className="text-[#647A91]">{viewingDoc.doc.previewSummary}</p>
              <p className="text-[11px] text-[#647A91]">
                Uploaded on {viewingDoc.doc.uploadedAt}
              </p>
            </div>
            <button
              onClick={() => setViewingDoc(null)}
              className="w-full py-2.5 rounded-full bg-[#26394D] text-white text-xs font-medium cursor-pointer"
            >
              Close Viewer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
