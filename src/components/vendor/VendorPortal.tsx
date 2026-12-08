import React, { useState } from 'react';
import {
  Store,
  LayoutDashboard,
  ClipboardList,
  Building2,
  Wallet,
  FilePlus2,
  CheckCircle2,
  XCircle,
  Upload,
  Plus,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { StayCategory, VendorCategory } from '../../types/onyx';
import { DemoBadge, StatusBadge } from '../common/OnyxUI';

type VendorTab = 'overview' | 'requests' | 'listings' | 'earnings' | 'register';

export const VendorPortal: React.FC = () => {
  const {
    vendors,
    activeVendorId,
    setActiveVendorId,
    trips,
    stays,
    destinations,
    vendorUpdateBookingStatus,
    vendorUpdateStayPrice,
    vendorToggleStayAvailability,
    vendorAddServiceListing,
    registerNewVendor,
  } = useOnyx();

  const [tab, setTab] = useState<VendorTab>('requests');

  // New listing form
  const [newStayName, setNewStayName] = useState('');
  const [newStayType, setNewStayType] = useState<StayCategory>('Hotel');
  const [newStayDest, setNewStayDest] = useState('rajgir');
  const [newStayLocation, setNewStayLocation] = useState('Ratnagiri Road, Rajgir');
  const [newStayPrice, setNewStayPrice] = useState(4800);
  const [newStayDesc, setNewStayDesc] = useState('');

  // Registration form
  const [regBiz, setRegBiz] = useState('');
  const [regCat, setRegCat] = useState<VendorCategory>('Hotels & Resorts');
  const [regOwner, setRegOwner] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddr, setRegAddr] = useState('');
  const [regServices, setRegServices] = useState('');
  const [regDoc, setRegDoc] = useState('Tourism_License_2026.pdf');

  const activeVendor = vendors.find((v) => v.id === activeVendorId) || vendors[0];

  // Strictly scoped to activeVendorId — never expose other vendors' private bookings/records
  const vendorBookings = trips.flatMap((t) =>
    t.bookings
      .filter((b) => b.vendorId === activeVendor.id)
      .map((b) => ({ ...b, tripTitle: t.title }))
  );
  const pendingCount = vendorBookings.filter((b) => b.status === 'Pending vendor').length;
  const completedCount = vendorBookings.filter((b) => b.status === 'Completed').length;
  const vendorStays = stays.filter((s) => s.vendorId === activeVendor.id);

  return (
    <div className="onyx-app-canvas min-h-[85vh] bg-[#F6F7F8]">
      {/* Vendor Top Bar */}
      <div className="bg-white/85 backdrop-blur-sm border-b border-[#E6E8EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#26394D] text-white flex items-center justify-center">
              <Store className="w-5 h-5 text-[#E5CFA9]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-xl text-[#24272B]">ONYX Vendor Portal</h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    activeVendor.verificationStatus === 'Verified'
                      ? 'bg-[#EEF4EE] text-[#2B593F]'
                      : activeVendor.verificationStatus === 'Pending'
                      ? 'bg-[#FDF6E9] text-[#8E6520]'
                      : 'bg-[#FBEEEE] text-[#8A3030]'
                  }`}
                >
                  KYC: {activeVendor.verificationStatus}
                </span>
              </div>
              <p className="text-xs text-[#647A91]">
                {activeVendor.businessName} · {activeVendor.category} (Private Partner View)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-[11px] text-[#647A91]">Partner account</label>
            <select
              value={activeVendor.id}
              onChange={(e) => setActiveVendorId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium text-[#24272B]"
            >
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.businessName} ({v.category})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Sidebar */}
        <aside className="lg:col-span-3 space-y-2">
          {(
            [
              { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
              { id: 'requests', label: `Booking Requests (${vendorBookings.length})`, icon: ClipboardList },
              { id: 'listings', label: 'Listings & Pricing', icon: Building2 },
              { id: 'earnings', label: 'Earnings & Payouts', icon: Wallet },
              { id: 'register', label: 'New Vendor Registration', icon: FilePlus2 },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full px-4 py-3 rounded-xl text-xs font-medium flex items-center gap-2.5 cursor-pointer transition-colors ${
                tab === item.id
                  ? 'bg-[#26394D] text-white'
                  : 'bg-white border border-[#E6E8EA] text-[#24272B] hover:bg-[#F0F1F2]'
              }`}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          ))}

          <div className="mt-4 p-4 rounded-xl bg-white border border-[#E6E8EA] text-[11px] text-[#647A91]">
            <p className="font-semibold text-[#24272B] mb-1">Data Isolation Notice</p>
            This view only displays bookings, listings, and earnings belonging to{' '}
            <strong>{activeVendor.businessName}</strong>.
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Total Bookings', value: vendorBookings.length },
                  { label: 'Pending Requests', value: pendingCount },
                  { label: 'Completed Bookings', value: completedCount },
                  {
                    label: 'Earnings',
                    value: `₹${activeVendor.earnings.toLocaleString('en-IN')}`,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white/90 border border-[#E6E8EA] rounded-2xl p-5 shadow-[0_8px_24px_rgba(32,33,31,0.035)]"
                  >
                    <p className="text-[11px] text-[#647A91]">{stat.label}</p>
                    <p className="font-serif text-3xl text-[#24272B] mt-1">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6">
                <h2 className="font-serif text-2xl text-[#24272B] mb-4">Recent Partner Activity</h2>
                {vendorBookings.length === 0 ? (
                  <p className="text-xs text-[#647A91]">
                    No bookings routed to this partner account yet. Switch to another partner or
                    create a booking as Traveller.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {vendorBookings.map((b) => (
                      <div
                        key={b.id}
                        className="p-4 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#24272B]">{b.title}</p>
                          <p className="text-[#647A91]">
                            {b.id} · {b.dateRange}
                          </p>
                        </div>
                        <StatusBadge status={b.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'requests' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-2xl text-[#24272B]">
                    Incoming & Active Booking Requests
                  </h2>
                  <p className="text-xs text-[#647A91]">
                    Accepting or rejecting updates the shared Traveller My Trips & Admin Operations
                    dashboards immediately.
                  </p>
                </div>
              </div>

              {vendorBookings.length === 0 ? (
                <p className="text-xs text-[#647A91] py-6">
                  No bookings assigned to {activeVendor.businessName}. Try selecting “Magadh
                  Chauffeur & Fleet Collective” or “Magadha Heritage Hospitality Group” above.
                </p>
              ) : (
                <div className="space-y-4">
                  {vendorBookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-5 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA] space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs font-semibold text-[#26394D]">
                              {b.id}
                            </span>
                            <StatusBadge status={b.status} />
                          </div>
                          <p className="font-serif text-xl text-[#24272B]">{b.title}</p>
                          <p className="text-xs text-[#647A91]">
                            Trip: {b.tripTitle} ({b.tripId}) · {b.dateRange} · {b.quantityLabel}
                          </p>
                        </div>
                        <p className="text-lg font-semibold text-[#24272B]">
                          ₹{b.totalAmount.toLocaleString('en-IN')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E6E8EA]">
                        <button
                          onClick={() => vendorUpdateBookingStatus(b.id, 'Awaiting payment')}
                          className="px-3.5 py-2 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Accept (Awaiting Payment)
                        </button>
                        <button
                          onClick={() => vendorUpdateBookingStatus(b.id, 'Confirmed')}
                          className="px-3.5 py-2 rounded-full bg-[#2B593F] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Confirm & Issue Voucher
                        </button>
                        <button
                          onClick={() => vendorUpdateBookingStatus(b.id, 'In progress')}
                          className="px-3.5 py-2 rounded-full bg-white border border-[#E6E8EA] text-xs font-medium cursor-pointer"
                        >
                          Mark In Progress
                        </button>
                        <button
                          onClick={() => vendorUpdateBookingStatus(b.id, 'Completed')}
                          className="px-3.5 py-2 rounded-full bg-white border border-[#E6E8EA] text-xs font-medium cursor-pointer"
                        >
                          Mark Completed
                        </button>
                        <button
                          onClick={() => vendorUpdateBookingStatus(b.id, 'Rejected')}
                          className="px-3.5 py-2 rounded-full border border-[#EBCBCB] text-[#8A3030] text-xs font-medium inline-flex items-center gap-1 cursor-pointer hover:bg-[#FBEEEE]"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'listings' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
                <h2 className="font-serif text-2xl text-[#24272B]">
                  Manage Listings, Tariffs & Availability
                </h2>
                {vendorStays.length === 0 ? (
                  <p className="text-xs text-[#647A91]">
                    {activeVendor.servicesSummary}. Add a new property listing below to test
                    publishing directly into Traveller Stays.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {vendorStays.map((s) => (
                      <div
                        key={s.id}
                        className="p-4 rounded-2xl bg-[#F6F7F8] border border-[#E6E8EA] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-serif text-xl text-[#24272B]">{s.name}</p>
                            <p className="text-xs text-[#647A91]">
                              {s.type} · {s.location}
                            </p>
                          </div>
                          <select
                            value={s.availabilityLabel}
                            onChange={(e) => vendorToggleStayAvailability(s.id, e.target.value)}
                            className="px-3 py-1.5 rounded-xl bg-white border border-[#E6E8EA] text-xs"
                          >
                            <option value="Available">Available</option>
                            <option value="2 Rooms Left">2 rooms left</option>
                            <option value="Limited Peak Dates">
                              Limited peak dates
                            </option>
                            <option value="Sold Out">Sold out</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          {s.rooms.map((r) => (
                            <div
                              key={r.id}
                              className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-[#E6E8EA] text-xs"
                            >
                              <span className="font-medium text-[#24272B]">{r.name}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[#647A91]">Tariff ₹</span>
                                <input
                                  type="number"
                                  defaultValue={r.pricePerNight}
                                  onBlur={(e) =>
                                    vendorUpdateStayPrice(s.id, r.id, Number(e.target.value) || r.pricePerNight)
                                  }
                                  className="w-24 px-2 py-1 rounded border border-[#E6E8EA] text-xs"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add New Service Listing */}
              <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
                <h3 className="font-serif text-xl text-[#24272B] flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#B59A76]" /> Publish New Stay Listing
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    value={newStayName}
                    onChange={(e) => setNewStayName(e.target.value)}
                    placeholder="Property Name (e.g., Son Bhandar Boutique Inn)"
                    className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                  />
                  <select
                    value={newStayType}
                    onChange={(e) => setNewStayType(e.target.value as StayCategory)}
                    className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                  >
                    {(['Hotel', 'Resort', 'Homestay', 'Villa', 'Hostel', 'Guest House'] as const).map(
                      (t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      )
                    )}
                  </select>
                  <select
                    value={newStayDest}
                    onChange={(e) => setNewStayDest(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}, {d.state}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={newStayPrice}
                    onChange={(e) => setNewStayPrice(Number(e.target.value))}
                    placeholder="Nightly Tariff (₹)"
                    className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                  />
                  <input
                    type="text"
                    value={newStayLocation}
                    onChange={(e) => setNewStayLocation(e.target.value)}
                    placeholder="Street / Area"
                    className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] sm:col-span-2"
                  />
                  <textarea
                    rows={2}
                    value={newStayDesc}
                    onChange={(e) => setNewStayDesc(e.target.value)}
                    placeholder="Short editorial description..."
                    className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] sm:col-span-2"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!newStayName.trim()) return;
                    vendorAddServiceListing({
                      name: newStayName.trim(),
                      type: newStayType,
                      destinationId: newStayDest,
                      location: newStayLocation,
                      pricePerNight: newStayPrice,
                      shortDescription:
                        newStayDesc.trim() || 'Refined partner stay published via ONYX Vendor Portal.',
                    });
                    setNewStayName('');
                    setNewStayDesc('');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer"
                >
                  Publish to Traveller Marketplace
                </button>
              </div>
            </div>
          )}

          {tab === 'earnings' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#24272B]">Partner Earnings Ledger</h2>
                <DemoBadge label="Simulated Ledger" />
              </div>
              <p className="font-serif text-4xl text-[#26394D]">
                ₹{activeVendor.earnings.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-[#647A91]">
                Cumulative illustrative demo payouts for {activeVendor.businessName}. Confirming new
                bookings increments this ledger in real time.
              </p>
            </div>
          )}

          {tab === 'register' && (
            <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#24272B]">
                Vendor Onboarding & KYC Registration
              </h2>
              <p className="text-xs text-[#647A91]">
                Supports Hotels & Resorts, Hostels & Homestays, Villa Operators, Transport Providers,
                Drivers, Local Guides, Restaurants, and Activity Operators.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <input
                  type="text"
                  value={regBiz}
                  onChange={(e) => setRegBiz(e.target.value)}
                  placeholder="Business Name *"
                  className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                />
                <select
                  value={regCat}
                  onChange={(e) => setRegCat(e.target.value as VendorCategory)}
                  className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                >
                  {(
                    [
                      'Hotels & Resorts',
                      'Hostels & Homestays',
                      'Villa Operators',
                      'Transport Providers',
                      'Drivers',
                      'Local Guides',
                      'Restaurants',
                      'Activity Operators',
                    ] as const
                  ).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={regOwner}
                  onChange={(e) => setRegOwner(e.target.value)}
                  placeholder="Owner / Authorized Contact Name"
                  className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                />
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Business Email"
                  className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                />
                <input
                  type="text"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                />
                <input
                  type="text"
                  value={regAddr}
                  onChange={(e) => setRegAddr(e.target.value)}
                  placeholder="Business Address"
                  className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                />
                <input
                  type="text"
                  value={regServices}
                  onChange={(e) => setRegServices(e.target.value)}
                  placeholder="Services Offered (e.g., 8 heritage rooms, airport cabs)"
                  className="px-3 py-2.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] sm:col-span-2"
                />
                <div className="sm:col-span-2 p-4 rounded-xl border border-dashed border-[#B59A76] bg-[#F6F7F8] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-[#24272B]">
                    <Upload className="w-4 h-4 text-[#B59A76]" />
                    <span>Document Upload Simulation:</span>
                    <input
                      type="text"
                      value={regDoc}
                      onChange={(e) => setRegDoc(e.target.value)}
                      className="px-2 py-1 rounded bg-white border border-[#E6E8EA] text-xs"
                    />
                  </div>
                  <span className="text-[11px] text-[#2B593F] font-medium">Ready to attach</span>
                </div>
              </div>
              <button
                onClick={() => {
                  if (!regBiz.trim()) return;
                  registerNewVendor({
                    businessName: regBiz.trim(),
                    category: regCat,
                    ownerName: regOwner.trim() || 'Partner Representative',
                    email: regEmail.trim() || 'partner@onyx-demo.in',
                    phone: regPhone.trim() || '+91 98000 00000',
                    address: regAddr.trim() || 'Rajgir, Bihar',
                    destinationId: 'rajgir',
                    servicesSummary: regServices.trim() || regCat,
                    docName: regDoc,
                  });
                  setRegBiz('');
                  setTab('overview');
                }}
                className="px-6 py-3 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer"
              >
                Submit Vendor Application (Status: Pending)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
