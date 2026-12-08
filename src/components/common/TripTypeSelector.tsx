import React, { useState } from 'react';
import { User, Users, Heart, Baby, Plus, Minus, X, Sparkles, SlidersHorizontal } from 'lucide-react';
import { TravellerParty, TripType } from '../../types/onyx';
import { useOnyx } from '../../context/OnyxContext';

export const TRIP_TYPE_META: Record<
  TripType,
  { label: string; shortDesc: string; icon: React.ElementType; badge: string }
> = {
  individual: {
    label: 'Individual',
    shortDesc: 'A personalised journey designed for solo exploration.',
    icon: User,
    badge: 'Solo',
  },
  couple: {
    label: 'Couple',
    shortDesc: 'Plan a comfortable getaway for two.',
    icon: Heart,
    badge: 'For Two',
  },
  family: {
    label: 'Family',
    shortDesc: 'A comfortable trip for adults and children.',
    icon: Baby,
    badge: 'Family',
  },
  group: {
    label: 'Group',
    shortDesc: 'Plan a shared journey with friends or larger groups.',
    icon: Users,
    badge: 'Group',
  },
};

export const formatPartySummary = (party: TravellerParty): string => {
  const total = party.adults + party.children;
  const travWord = total === 1 ? 'traveller' : 'travellers';
  const adultWord = party.adults === 1 ? 'adult' : 'adults';
  if (party.children > 0) {
    const childWord = party.children === 1 ? 'child' : 'children';
    return `${total} ${travWord} · ${party.adults} ${adultWord} · ${party.children} ${childWord}`;
  }
  return `${total} ${travWord} · ${party.adults} ${adultWord}`;
};

export const TripTypeAndMemberSelector: React.FC<{
  party: TravellerParty;
  onChangeTripType: (type: TripType) => void;
  onChangeParty: (party: TravellerParty) => void;
  compact?: boolean;
}> = ({ party, onChangeTripType, onChangeParty, compact = false }) => {
  const setAdults = (delta: number) => {
    const min = party.tripType === 'group' ? 2 : 1;
    const max = party.tripType === 'couple' ? 4 : party.tripType === 'group' ? 20 : 8;
    const nextAdults = Math.min(max, Math.max(min, party.adults + delta));
    onChangeParty({ ...party, adults: nextAdults });
  };

  const setChildrenCount = (newCount: number) => {
    const min = party.tripType === 'family' ? 1 : 0;
    const clamped = Math.min(8, Math.max(min, newCount));
    const nextAges = [...party.childAges];
    while (nextAges.length < clamped) nextAges.push(6);
    while (nextAges.length > clamped) nextAges.pop();
    onChangeParty({ ...party, children: clamped, childAges: nextAges });
  };

  const updateChildAge = (idx: number, age: number) => {
    const nextAges = [...party.childAges];
    nextAges[idx] = age;
    onChangeParty({ ...party, childAges: nextAges });
  };

  return (
    <div className="space-y-5">
      {/* 4 Trip Type Cards */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B59A76] mb-2">
          Who are you travelling with?
        </p>
        <div
          className={`grid gap-3 ${
            compact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          }`}
        >
          {(['individual', 'couple', 'family', 'group'] as TripType[]).map((type) => {
            const meta = TRIP_TYPE_META[type];
            const Icon = meta.icon;
            const active = party.tripType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => onChangeTripType(type)}
                className={`text-left rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                  compact ? 'p-3.5' : 'p-5'
                } ${
                  active
                    ? 'border-[#26394D] bg-[#F6F7F8] shadow-sm'
                    : 'border-[#E6E8EA] bg-white hover:border-[#B59A76]'
                }`}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                      active
                        ? 'bg-[#26394D] text-white'
                        : 'bg-[#F6F7F8] text-[#26394D] border border-[#E6E8EA]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      active
                        ? 'bg-[#26394D] text-white'
                        : 'bg-[#F6F7F8] text-[#647A91]'
                    }`}
                  >
                    {meta.badge}
                  </span>
                </div>
                <div>
                  <p className="font-serif text-lg text-[#24272B] leading-snug">{meta.label}</p>
                  <p className="text-xs text-[#647A91] mt-1 leading-relaxed">{meta.shortDesc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Member Selector */}
      <div className="bg-[#F6F7F8] border border-[#E6E8EA] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E8EA]">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#647A91] font-semibold">
              Traveller Breakdown
            </p>
            <p className="text-sm font-semibold text-[#24272B] mt-0.5">
              {formatPartySummary(party)}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-white border border-[#E6E8EA] text-xs font-medium text-[#26394D]">
            {TRIP_TYPE_META[party.tripType].label} Journey
          </span>
        </div>

        {party.tripType === 'individual' && (
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-medium text-[#24272B]">Adults: 1 (Solo Traveller)</p>
              <p className="text-[#647A91] mt-0.5">
                Recommendations are tailored for single-occupancy stays, autos/sedans & solo trails.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChangeTripType('couple')}
              className="text-xs font-medium text-[#26394D] hover:underline cursor-pointer"
            >
              Travelling with others? Switch type
            </button>
          </div>
        )}

        {party.tripType === 'couple' && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#24272B]">Adults</p>
              <p className="text-xs text-[#647A91]">Default 2 adults for couple retreats</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setAdults(-1)}
                disabled={party.adults <= 1}
                className="w-8 h-8 rounded-full bg-white border border-[#E6E8EA] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-sm font-semibold w-5 text-center">{party.adults}</span>
              <button
                type="button"
                onClick={() => setAdults(1)}
                disabled={party.adults >= 4}
                className="w-8 h-8 rounded-full bg-white border border-[#E6E8EA] flex items-center justify-center disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {(party.tripType === 'family' || party.tripType === 'group') && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Adults */}
              <div className="flex items-center justify-between bg-white border border-[#E6E8EA] rounded-xl p-3.5">
                <div>
                  <p className="text-xs font-semibold text-[#24272B]">Adults</p>
                  <p className="text-[11px] text-[#647A91]">Ages 18+</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAdults(-1)}
                    className="w-7 h-7 rounded-full border border-[#E6E8EA] flex items-center justify-center cursor-pointer hover:bg-[#F6F7F8]"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-semibold w-5 text-center">{party.adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults(1)}
                    className="w-7 h-7 rounded-full border border-[#E6E8EA] flex items-center justify-center cursor-pointer hover:bg-[#F6F7F8]"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Children */}
              <div className="flex items-center justify-between bg-white border border-[#E6E8EA] rounded-xl p-3.5">
                <div>
                  <p className="text-xs font-semibold text-[#24272B]">Children</p>
                  <p className="text-[11px] text-[#647A91]">
                    {party.tripType === 'family' ? 'Ages 0–17 (min 1)' : 'Optional for groups'}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setChildrenCount(party.children - 1)}
                    disabled={party.children <= (party.tripType === 'family' ? 1 : 0)}
                    className="w-7 h-7 rounded-full border border-[#E6E8EA] flex items-center justify-center disabled:opacity-40 cursor-pointer hover:bg-[#F6F7F8]"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-semibold w-5 text-center">{party.children}</span>
                  <button
                    type="button"
                    onClick={() => setChildrenCount(party.children + 1)}
                    className="w-7 h-7 rounded-full border border-[#E6E8EA] flex items-center justify-center cursor-pointer hover:bg-[#F6F7F8]"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Child Ages */}
            {party.children > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-[#24272B]">
                    Child Ages (used for bed & activity suitability)
                  </p>
                  <button
                    type="button"
                    onClick={() => setChildrenCount(party.children + 1)}
                    className="text-[11px] font-medium text-[#26394D] hover:underline cursor-pointer"
                  >
                    + Add Child
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {party.childAges.map((age, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-[#E6E8EA] rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-[11px] text-[#647A91]">Child {idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <select
                          value={age}
                          onChange={(e) => updateChildAge(idx, Number(e.target.value))}
                          className="text-xs font-semibold text-[#24272B] bg-transparent outline-none cursor-pointer"
                        >
                          {Array.from({ length: 18 }, (_, i) => (
                            <option key={i} value={i}>
                              {i} {i === 1 ? 'yr' : 'yrs'}
                            </option>
                          ))}
                        </select>
                        {party.children > (party.tripType === 'family' ? 1 : 0) && (
                          <button
                            type="button"
                            onClick={() => {
                              const nextAges = party.childAges.filter((_, i) => i !== idx);
                              onChangeParty({
                                ...party,
                                children: nextAges.length,
                                childAges: nextAges,
                              });
                            }}
                            className="text-[#647A91] hover:text-[#8A3030] cursor-pointer"
                            title="Remove child"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const PartyContextBar: React.FC<{ contextNote?: string }> = ({ contextNote }) => {
  const { travellerParty, setTripType, updateTravellerParty } = useOnyx();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="bg-white border border-[#E6E8EA] rounded-2xl px-4 py-3 mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#26394D]/10 text-[#26394D] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-[#B59A76]" />
          </div>
          <div className="text-xs">
            <p className="font-semibold text-[#24272B]">
              Tailored for {TRIP_TYPE_META[travellerParty.tripType].label}:{' '}
              {formatPartySummary(travellerParty)}
              {travellerParty.children > 0 &&
                ` (Ages: ${travellerParty.childAges.map((a) => `${a}y`).join(', ')})`}
            </p>
            {contextNote && <p className="text-[#647A91] mt-0.5">{contextNote}</p>}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-3.5 py-1.5 rounded-full bg-[#F6F7F8] hover:bg-[#F0F1F2] border border-[#E6E8EA] text-xs font-medium text-[#26394D] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" /> Change Trip Type / Travellers
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[80] bg-[#24272B]/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white border border-[#E6E8EA] rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#B59A76] font-semibold">
                  Context-Aware Preferences
                </p>
                <h3 className="font-serif text-2xl text-[#24272B]">
                  Update Trip Type & Travellers
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-full hover:bg-[#F6F7F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <TripTypeAndMemberSelector
              party={travellerParty}
              onChangeTripType={setTripType}
              onChangeParty={updateTravellerParty}
            />

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full py-3 rounded-full bg-[#26394D] text-white text-xs font-semibold cursor-pointer"
            >
              Apply to Recommendations
            </button>
          </div>
        </div>
      )}
    </>
  );
};
