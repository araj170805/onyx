import React, { useState } from 'react';
import {
  Calendar,
  Users,
  MapPin,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Ticket,
  CreditCard,
  Phone,
  ArrowRight,
  Trash2,
  LifeBuoy,
  Edit3,
  Plus,
  X,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';
import { Trip, TripBookingItem } from '../../types/onyx';
import { StatusBadge } from '../common/OnyxUI';
import {
  TRIP_TYPE_META,
  TripTypeAndMemberSelector,
  formatPartySummary,
} from '../common/TripTypeSelector';

export const computeOverallTripLabel = (trip: Trip) => {
  if (trip.bookings.length === 0) return 'Draft Itinerary';
  const statuses = trip.bookings.map((b) => b.status);
  if (
    statuses.some((s) => s === 'Rejected' || s === 'Disputed' || s === 'Expired') ||
    trip.paymentStatus === 'Failed'
  ) {
    return 'Needs Attention';
  }
  if (statuses.every((s) => s === 'Completed')) return 'Completed';
  if (statuses.every((s) => s === 'Confirmed' || s === 'Completed')) return 'Confirmed';
  if (statuses.some((s) => s === 'Confirmed') && statuses.some((s) => s !== 'Confirmed')) {
    return 'Partially Confirmed';
  }
  if (statuses.every((s) => s === 'Draft')) return 'Draft';
  return 'In Coordination';
};

const SERVICE_GROUPS: { key: TripBookingItem['serviceType']; label: string }[] = [
  { key: 'stay', label: 'Accommodation' },
  { key: 'transport', label: 'Transport' },
  { key: 'guide', label: 'Guides' },
  { key: 'restaurant', label: 'Restaurants' },
  { key: 'attraction', label: 'Attractions' },
  { key: 'activity', label: 'Activities' },
];

export const MyTripsPage: React.FC = () => {
  const { trips, activeTripId, setActiveTripId, navigateTraveller } = useOnyx();
  const [filter, setFilter] = useState<'All' | 'Upcoming' | 'Current' | 'Past' | 'Draft'>('All');

  const filtered = trips.filter((t) => filter === 'All' || t.status === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-2">
            Unified Trip Dashboard
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#24272B]">My Trips & Vouchers</h1>
          <p className="text-sm text-[#647A91] mt-2">
            Track individual booking states across stays, transport, guides, and dining in one place.
          </p>
        </div>

        <button
          onClick={() => navigateTraveller('planner')}
          className="px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs font-medium cursor-pointer"
        >
          + Plan New Trip
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {(['All', 'Upcoming', 'Current', 'Past', 'Draft'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 rounded-full text-xs font-medium border cursor-pointer ${
              filter === tab
                ? 'bg-[#26394D] text-white border-[#26394D]'
                : 'bg-white text-[#647A91] border-[#E6E8EA]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-5">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-10 text-center">
            <p className="font-serif text-2xl text-[#24272B]">No trips in {filter}</p>
            <button
              onClick={() => navigateTraveller('planner')}
              className="mt-4 px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs cursor-pointer"
            >
              Start Planning
            </button>
          </div>
        ) : (
          filtered.map((trip) => {
            const overall = computeOverallTripLabel(trip);
            const totalValue = trip.bookings.reduce((s, b) => s + b.totalAmount, 0);
            const isActive = activeTripId === trip.id;

            return (
              <div
                key={trip.id}
                className="bg-white border border-[#E6E8EA] rounded-2xl p-6 hover:border-[#B59A76] transition-all"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E6E8EA]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-[11px] font-mono text-[#647A91] bg-[#F6F7F8] px-2.5 py-0.5 rounded">
                        {trip.id}
                      </span>
                      {trip.party && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#26394D]/10 text-[#26394D] text-[10px] font-semibold">
                          {TRIP_TYPE_META[trip.party.tripType].label}
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                          overall === 'Confirmed'
                            ? 'bg-[#EEF4EE] text-[#2B593F] border-[#C8DEC8]'
                            : overall === 'Needs Attention'
                            ? 'bg-[#FBEEEE] text-[#8A3030] border-[#EBCBCB]'
                            : 'bg-[#FDF6E9] text-[#8E6520] border-[#EEDBB5]'
                        }`}
                      >
                        {overall}
                      </span>
                      {isActive && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#B59A76]/20 text-[#7A623F] text-[10px] font-semibold">
                          Active Planning Trip
                        </span>
                      )}
                    </div>
                    <h2 className="font-serif text-2xl text-[#24272B]">{trip.title}</h2>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#647A91] mt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#B59A76]" /> {trip.destinationName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#B59A76]" /> {trip.startDate} →{' '}
                        {trip.endDate}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#B59A76]" />{' '}
                        {trip.party ? formatPartySummary(trip.party) : `${trip.travellersCount} Travellers`}
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#647A91]">Booking total</p>
                    <p className="font-serif text-2xl text-[#24272B]">
                      ₹{totalValue.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[11px] text-[#647A91]">Payment: {trip.paymentStatus}</p>
                  </div>
                </div>

                {/* Per-service mini statuses */}
                <div className="py-4 flex flex-wrap gap-2">
                  {trip.bookings.map((b) => (
                    <div
                      key={b.id}
                      className="px-3 py-1.5 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-center gap-2 text-xs"
                    >
                      <span className="uppercase text-[10px] font-semibold text-[#647A91]">
                        {b.serviceType}:
                      </span>
                      <span className="text-[#24272B] font-medium truncate max-w-[180px]">
                        {b.title}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                  ))}
                </div>

                <div className="pt-3 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => setActiveTripId(trip.id)}
                    className="text-xs text-[#647A91] hover:text-[#24272B] cursor-pointer"
                  >
                    {isActive ? '✓ Currently Active for Adding Items' : 'Set as Active Planning Trip'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigateTraveller('checkout', { tripId: trip.id })}
                      className="px-4 py-2 rounded-full border border-[#26394D] text-[#26394D] text-xs font-medium cursor-pointer hover:bg-[#F6F7F8]"
                    >
                      Simulated Checkout
                    </button>
                    <button
                      onClick={() => navigateTraveller('trip-detail', { tripId: trip.id })}
                      className="px-5 py-2 rounded-full bg-[#26394D] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      Open Trip Details <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const TripDetailPage: React.FC = () => {
  const {
    trips,
    selectedTripId,
    navigateTraveller,
    approveTripPlan,
    updateTripItems,
    updateTripMeta,
    requestRefundForBooking,
    createSupportTicket,
    showToast,
  } = useOnyx();

  const trip = trips.find((t) => t.id === selectedTripId) || trips[0];
  const [refundReason, setRefundReason] = useState('');
  const [refundTargetId, setRefundTargetId] = useState<string | null>(null);
  const [editingPartyOpen, setEditingPartyOpen] = useState(false);

  if (!trip) return null;

  const overall = computeOverallTripLabel(trip);
  const party = trip.party || {
    tripType: trip.travellersCount === 1 ? ('individual' as const) : ('couple' as const),
    adults: trip.travellersCount,
    children: 0,
    childAges: [],
  };
  const totalTravellers = party.adults + party.children;

  const hasDraftBookings = trip.bookings.some((b) => b.status === 'Draft');
  const payableBookings = trip.bookings.filter(
    (b) => b.status === 'Awaiting payment' || b.status === 'Draft'
  );
  const payableTotal = payableBookings.reduce((s, b) => s + b.totalAmount, 0);
  const confirmedTotal = trip.bookings
    .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
    .reduce((s, b) => s + b.totalAmount, 0);
  const totalTripEst = trip.bookings.reduce((s, b) => s + b.totalAmount, 0);

  // Flag any existing services whose occupancyLimit < updated totalTravellers
  const mismatchedBookings = trip.bookings.filter(
    (b) => b.occupancyLimit !== undefined && b.occupancyLimit < totalTravellers
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => navigateTraveller('my-trips')}
        className="text-xs text-[#647A91] hover:text-[#24272B] mb-4 inline-block cursor-pointer"
      >
        ← Back to My Trips
      </button>

      {/* Top Trip Header with Destination, Trip Type, Travellers, Dates & Budget */}
      <div className="bg-white border border-[#E6E8EA] rounded-3xl p-6 sm:p-8 mb-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-mono text-xs bg-[#F6F7F8] px-2.5 py-1 rounded border border-[#E6E8EA]">
                {trip.id}
              </span>
              <span className="px-3 py-0.5 rounded-full bg-[#26394D]/10 text-[#26394D] text-xs font-semibold">
                {TRIP_TYPE_META[party.tripType].label}
              </span>
              <span className="px-3 py-0.5 rounded-full bg-[#F6F7F8] border border-[#E6E8EA] text-xs font-medium text-[#24272B]">
                {overall}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#24272B]">{trip.title}</h1>
            <p className="text-sm text-[#647A91] mt-1">
              {trip.destinationName} · {trip.startDate} to {trip.endDate} ·{' '}
              {formatPartySummary(party)}
              {party.children > 0 && ` (Ages: ${party.childAges.map((a) => `${a}y`).join(', ')})`}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => setEditingPartyOpen(true)}
              className="px-4 py-2.5 rounded-full border border-[#E6E8EA] bg-[#F6F7F8] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer hover:border-[#26394D]"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Dates / Travellers
            </button>
            {hasDraftBookings && (
              <button
                onClick={() => approveTripPlan(trip.id)}
                className="px-5 py-2.5 rounded-full bg-[#B59A76] text-[#24272B] text-xs font-semibold cursor-pointer hover:bg-[#c8ae86]"
              >
                Approve Drafts & Send Requests
              </button>
            )}
            <button
              onClick={() => navigateTraveller('checkout', { tripId: trip.id })}
              className="px-5 py-2.5 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer hover:bg-[#1c2b39]"
            >
              Proceed to Checkout (₹{payableTotal.toLocaleString('en-IN')})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E6E8EA] text-xs">
          <div>
            <p className="text-[#647A91]">Destination</p>
            <p className="font-semibold text-[#24272B] mt-0.5">{trip.destinationName}</p>
          </div>
          <div>
            <p className="text-[#647A91]">Party & Trip Type</p>
            <p className="font-semibold text-[#24272B] mt-0.5">
              {TRIP_TYPE_META[party.tripType].label} · {totalTravellers} pax
            </p>
          </div>
          <div>
            <p className="text-[#647A91]">Travel Dates</p>
            <p className="font-semibold text-[#24272B] mt-0.5">
              {trip.startDate} → {trip.endDate}
            </p>
          </div>
          <div>
            <p className="text-[#647A91]">Estimated Total</p>
            <p className="font-semibold text-[#26394D] mt-0.5">
              ₹{totalTripEst.toLocaleString('en-IN')} ({trip.budgetTier})
            </p>
          </div>
        </div>
      </div>

      {/* Capacity Warning Banner if user edited travellers */}
      {mismatchedBookings.length > 0 && (
        <div className="mb-6 p-4 rounded-2xl bg-[#FDF6E9] border border-[#EEDBB5] text-xs text-[#8E6520] space-y-1.5">
          <p className="font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" /> Some existing selections may no longer fit{' '}
            {totalTravellers} travellers
          </p>
          {mismatchedBookings.map((b) => (
            <p key={b.id}>
              • <strong>{b.title}</strong> ({b.capacityInfo || `Max ${b.occupancyLimit}`}) — select
              an upgraded room or vehicle in Stays / Transport without losing your rest of trip.
            </p>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Grouped Bookings */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#24272B]">
              Grouped Services & Vouchers ({trip.bookings.length})
            </h2>
            <span className="text-xs text-[#647A91]">
              Vouchers unlock only when Confirmed
            </span>
          </div>

          {SERVICE_GROUPS.map((group) => {
            const groupBookings = trip.bookings.filter((b) => b.serviceType === group.key);
            if (groupBookings.length === 0) return null;

            return (
              <div key={group.key} className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#B59A76] font-semibold">
                  {group.label} ({groupBookings.length})
                </p>
                {groupBookings.map((b) => {
                  const isConfirmed = b.status === 'Confirmed' || b.status === 'Completed';
                  const capacityMismatch =
                    b.occupancyLimit !== undefined && b.occupancyLimit < totalTravellers;

                  return (
                    <div
                      key={b.id}
                      className={`bg-white border rounded-2xl p-5 space-y-4 ${
                        capacityMismatch ? 'border-[#E0A94F]' : 'border-[#E6E8EA]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] uppercase tracking-widest font-semibold text-[#647A91]">
                              {b.id}
                            </span>
                            <StatusBadge status={b.status} />
                          </div>
                          <h3 className="font-serif text-xl text-[#24272B]">{b.title}</h3>
                          <p className="text-xs text-[#647A91] mt-0.5">
                            {b.subtitle} · {b.dateRange}
                          </p>
                          {b.capacityInfo && (
                            <p className="text-[11px] text-[#26394D] mt-1 font-medium">
                              {b.capacityInfo}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-[#24272B]">
                            ₹{b.totalAmount.toLocaleString('en-IN')}
                          </p>
                          <p className="text-[10px] text-[#647A91]">
                            Base ₹{b.basePrice.toLocaleString('en-IN')} + Tax ₹
                            {b.taxes.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>

                      {isConfirmed && b.voucherCode ? (
                        <div className="p-3.5 rounded-xl bg-[#EEF4EE] border border-[#C8DEC8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#2B593F]">
                          <span className="flex items-center gap-2 font-semibold">
                            <Ticket className="w-4 h-4" /> Confirmed Voucher: {b.voucherCode}
                          </span>
                          {b.contactPerson && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" /> {b.contactPerson} {b.contactPhone || ''}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] text-xs text-[#647A91]">
                          {b.status === 'Draft'
                            ? 'Draft item — approve plan to notify vendor.'
                            : b.status === 'Pending vendor'
                            ? 'Waiting for vendor acceptance in Vendor Portal.'
                            : b.status === 'Awaiting payment'
                            ? 'Vendor ready — complete simulated checkout to unlock voucher.'
                            : `Current booking state: ${b.status}`}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6E8EA] text-xs">
                        <span className="text-[11px] text-[#647A91]">
                          Workflow: {b.workflowType}
                        </span>
                        <div className="flex items-center gap-3">
                          {isConfirmed && (
                            <button
                              onClick={() => setRefundTargetId(b.id)}
                              className="text-[#8A3030] hover:underline cursor-pointer"
                            >
                              Request Refund
                            </button>
                          )}
                          <button
                            onClick={() =>
                              createSupportTicket({
                                tripId: trip.id,
                                subject: `Assistance needed for ${b.id} (${b.title})`,
                                category: 'Booking',
                                priority: 'Medium',
                                message: `Traveller requested coordination check for ${b.title}.`,
                              })
                            }
                            className="text-[#26394D] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <LifeBuoy className="w-3.5 h-3.5" /> Support
                          </button>
                        </div>
                      </div>

                      {refundTargetId === b.id && (
                        <div className="p-3 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] space-y-2">
                          <input
                            type="text"
                            value={refundReason}
                            onChange={(e) => setRefundReason(e.target.value)}
                            placeholder="Reason for refund request..."
                            className="w-full px-3 py-2 rounded-lg bg-white border border-[#E6E8EA] text-xs"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                requestRefundForBooking(
                                  trip.id,
                                  b.id,
                                  refundReason || 'Change of travel schedule'
                                );
                                setRefundTargetId(null);
                                setRefundReason('');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#26394D] text-white text-xs cursor-pointer"
                            >
                              Submit Refund Request
                            </button>
                            <button
                              onClick={() => setRefundTargetId(null)}
                              className="px-3 py-1.5 rounded-lg border border-[#E6E8EA] text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Right: Payment Summary & Day-Wise Itinerary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-3">
            <h3 className="font-serif text-xl text-[#24272B]">Payment summary</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[#647A91]">
                <span>Confirmed & Settled Value</span>
                <span className="text-[#2B593F] font-semibold">
                  ₹{confirmedTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-[#647A91]">
                <span>Pending / Awaiting Checkout</span>
                <span className="text-[#24272B] font-semibold">
                  ₹{payableTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-[#E6E8EA]">
                <span>Payment State</span>
                <span className="font-semibold text-[#26394D]">{trip.paymentStatus}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-[#24272B]">Day-Wise Itinerary</h3>
              <button
                onClick={() => navigateTraveller('experiences')}
                className="text-xs font-medium text-[#26394D] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            </div>
            <div className="space-y-3">
              {trip.items.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA] flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="text-[10px] uppercase tracking-wider font-semibold text-[#B59A76]">
                      Day {item.day} · {item.time} ({item.durationMinutes}m)
                    </p>
                    <p className="text-xs font-semibold text-[#24272B] mt-0.5">{item.title}</p>
                    <p className="text-[11px] text-[#647A91]">{item.location}</p>
                  </div>
                  <button
                    onClick={() =>
                      updateTripItems(
                        trip.id,
                        trip.items.filter((x) => x.id !== item.id)
                      )
                    }
                    className="p-1 text-[#647A91] hover:text-[#8A3030] cursor-pointer"
                    title="Remove from itinerary"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Dates & Travellers Modal (Preserves selections & flags capacity) */}
      {editingPartyOpen && (
        <div
          onClick={() => setEditingPartyOpen(false)}
          className="fixed inset-0 z-[80] bg-[#24272B]/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full p-6 max-h-[88vh] overflow-y-auto space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-[#24272B]">
                Edit Trip Dates & Travellers
              </h3>
              <button onClick={() => setEditingPartyOpen(false)} className="p-1.5 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-[#647A91] block mb-1">Start Date</label>
                <input
                  type="date"
                  value={trip.startDate}
                  onChange={(e) => updateTripMeta(trip.id, { startDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                />
              </div>
              <div>
                <label className="text-[#647A91] block mb-1">End Date</label>
                <input
                  type="date"
                  value={trip.endDate}
                  onChange={(e) => updateTripMeta(trip.id, { endDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#F6F7F8] border border-[#E6E8EA]"
                />
              </div>
            </div>

            <TripTypeAndMemberSelector
              party={party}
              compact
              onChangeTripType={(tType) => {
                const nextParty =
                  tType === 'individual'
                    ? { tripType: tType, adults: 1, children: 0, childAges: [] }
                    : tType === 'couple'
                    ? { tripType: tType, adults: 2, children: 0, childAges: [] }
                    : tType === 'family'
                    ? { tripType: tType, adults: 2, children: 2, childAges: [5, 9] }
                    : { tripType: tType, adults: 8, children: 0, childAges: [] };
                updateTripMeta(trip.id, {
                  party: nextParty,
                  travellersCount: nextParty.adults + nextParty.children,
                });
              }}
              onChangeParty={(nextParty) =>
                updateTripMeta(trip.id, {
                  party: nextParty,
                  travellersCount: nextParty.adults + nextParty.children,
                })
              }
            />

            <button
              onClick={() => {
                setEditingPartyOpen(false);
                showToast(
                  'Trip Details Updated',
                  'Existing bookings were preserved and checked against updated capacity.',
                  'info'
                );
              }}
              className="w-full py-3 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const {
    trips,
    selectedTripId,
    approveTripPlan,
    simulateCheckoutPayment,
    navigateTraveller,
  } = useOnyx();

  const trip = trips.find((t) => t.id === selectedTripId) || trips[0];
  const [method, setMethod] = useState('UPI');
  const [approvedCheck, setApprovedCheck] = useState(trip?.approvedByTraveller ?? false);

  if (!trip) return null;

  const party = trip.party || {
    tripType: 'couple' as const,
    adults: trip.travellersCount,
    children: 0,
    childAges: [],
  };

  const checkoutItems = trip.bookings.filter(
    (b) => b.status === 'Awaiting payment' || b.status === 'Draft' || b.status === 'Pending vendor'
  );
  const baseSum = checkoutItems.reduce((s, b) => s + b.basePrice, 0);
  const taxSum = checkoutItems.reduce((s, b) => s + b.taxes, 0);
  const totalSum = baseSum + taxSum;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => navigateTraveller('trip-detail', { tripId: trip.id })}
        className="text-xs text-[#647A91] hover:text-[#24272B] mb-4 inline-block cursor-pointer"
      >
        ← Back to Trip Summary
      </button>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B59A76] font-semibold mb-1">
            Checkout
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#24272B]">
            Review, Approve & Simulate Payment
          </h1>
          <p className="text-xs text-[#647A91] mt-1">
            {trip.destinationName} · {TRIP_TYPE_META[party.tripType].label} (
            {formatPartySummary(party)})
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Grouped Checkout Summary */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-5">
            <h2 className="font-serif text-2xl text-[#24272B]">
              Grouped Services Summary ({checkoutItems.length})
            </h2>
            {checkoutItems.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#EEF4EE] text-xs text-[#2B593F] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>All services on this trip are already Confirmed or Completed!</span>
              </div>
            ) : (
              SERVICE_GROUPS.map((group) => {
                const itemsInGroup = checkoutItems.filter((b) => b.serviceType === group.key);
                if (itemsInGroup.length === 0) return null;
                return (
                  <div key={group.key} className="space-y-2">
                    <p className="text-[10px] uppercase tracking-widest font-semibold text-[#B59A76]">
                      {group.label}
                    </p>
                    <div className="divide-y divide-[#E6E8EA] border border-[#E6E8EA] rounded-xl px-4">
                      {itemsInGroup.map((b) => (
                        <div key={b.id} className="py-3 flex items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold text-[#24272B]">
                                {b.title}
                              </span>
                              <StatusBadge status={b.status} />
                            </div>
                            <p className="text-[11px] text-[#647A91] mt-0.5">
                              {b.dateRange} · {b.quantityLabel}
                            </p>
                            {b.capacityInfo && (
                              <p className="text-[11px] text-[#26394D]">{b.capacityInfo}</p>
                            )}
                            <p className="text-[11px] text-[#647A91]">
                              Base ₹{b.basePrice.toLocaleString('en-IN')} + Taxes ₹
                              {b.taxes.toLocaleString('en-IN')}
                            </p>
                          </div>
                          <span className="text-sm font-semibold text-[#24272B] shrink-0">
                            ₹{b.totalAmount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Explicit Traveller Approval */}
          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-3">
            <h3 className="font-serif text-xl text-[#24272B]">Traveller Approval Step</h3>
            <label className="flex items-start gap-3 text-xs text-[#24272B] cursor-pointer">
              <input
                type="checkbox"
                checked={approvedCheck}
                onChange={(e) => {
                  setApprovedCheck(e.target.checked);
                  if (e.target.checked && !trip.approvedByTraveller) {
                    approveTripPlan(trip.id);
                  }
                }}
                className="mt-0.5 accent-[#26394D]"
              />
              <span>
                I have reviewed the traveller details, room occupancy, vehicle capacities,
                cancellation policies, and price breakdown, and approve dispatching
                booking requests. Approving does not confirm vendor-pending items until accepted by
                the partner.
              </span>
            </label>
          </div>
        </div>

        {/* Simulated Payment Box */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#E6E8EA] rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
            <h3 className="font-serif text-xl text-[#24272B]">Payment method</h3>
            <p className="text-[11px] text-[#647A91] bg-[#F6F7F8] p-3 rounded-xl border border-[#E6E8EA]">
              No real payment is processed. Choose a simulated outcome below; no payment details
              are collected.
            </p>

            <div className="space-y-2">
              {[
                'UPI',
                'Credit or debit card',
                'NetBanking',
              ].map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer ${
                    method === m
                      ? 'border-[#26394D] bg-[#F6F7F8] text-[#24272B]'
                      : 'border-[#E6E8EA] text-[#647A91]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#B59A76]" /> {m}
                  </span>
                  {method === m && <CheckCircle2 className="w-4 h-4 text-[#26394D]" />}
                </button>
              ))}
            </div>

            <div className="space-y-1.5 text-xs pt-3 border-t border-[#E6E8EA]">
              <div className="flex justify-between text-[#647A91]">
                <span>Subtotal</span>
                <span>₹{baseSum.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-[#647A91]">
                <span>Taxes & service fee</span>
                <span>₹{taxSum.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#24272B] pt-2 border-t border-[#E6E8EA]">
                <span>Total payable</span>
                <span>₹{totalSum.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {trip.paymentStatus === 'Failed' && (
              <div className="p-3 rounded-xl bg-[#FBEEEE] border border-[#EBCBCB] text-xs text-[#8A3030] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Previous simulated payment failed. Click Retry Payment below.</span>
              </div>
            )}

            <div className="space-y-2.5">
              <button
                disabled={!approvedCheck}
                onClick={() => simulateCheckoutPayment(trip.id, 'success', method)}
                className="w-full py-3 rounded-full bg-[#26394D] hover:bg-[#1c2b39] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
              >
                {trip.paymentStatus === 'Failed'
                  ? 'Retry & Simulate Successful Payment'
                  : 'Simulate Successful Payment'}
              </button>
              <button
                disabled={!approvedCheck}
                onClick={() => simulateCheckoutPayment(trip.id, 'fail', method)}
                className="w-full py-2.5 rounded-full border border-[#EBCBCB] text-[#8A3030] hover:bg-[#FBEEEE] disabled:opacity-45 text-xs font-medium cursor-pointer"
              >
                Simulate Failed Payment
              </button>
              <button
                onClick={() => navigateTraveller('trip-detail', { tripId: trip.id })}
                className="w-full py-2.5 rounded-full border border-[#E6E8EA] text-xs font-medium text-[#24272B] cursor-pointer"
              >
                Return to Trip Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
