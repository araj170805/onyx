import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Car,
  Compass,
  MapPin,
  Plus,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useOnyx } from '../../context/OnyxContext';

interface AiAction {
  label: string;
  handler: () => void;
  primary?: boolean;
}

interface AiCard {
  kind: 'itinerary' | 'stay' | 'transport' | 'guide' | 'experience' | 'budget' | 'food';
  title: string;
  subtitle: string;
  priceLabel?: string;
  bullets: string[];
  actions: AiAction[];
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  card?: AiCard;
  sourcePrompt?: string;
}

const QUICK_PROMPTS = [
  'Plan a family trip to Rajgir.',
  'Find a beautiful villa for two.',
  'Plan a 3-day trip under ₹15,000.',
  'Suggest places to visit in Jaipur.',
  'Find transport for 6 travellers.',
];

const cleanSampleCopy = (text: string) =>
  text.replace(/\s*\((?:demo|mock)[^)]*\)/gi, '').replace(/\s{2,}/g, ' ').trim();

const getExplicitPartySize = (query: string) => {
  const numberWords: Record<string, number> = {
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
  };
  const match = query.match(
    /\b(?:for|with)\s+(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten)(?:\s+(?:travell?ers?|people|guests|passengers))?\b/i
  );
  if (!match) return undefined;
  return Math.max(1, Number(match[1]) || numberWords[match[1].toLowerCase()] || 1);
};

const getRequestedPartySize = (
  query: string,
  fallback: number,
  currentTripType: string
) => {
  const explicitSize = getExplicitPartySize(query);
  if (explicitSize !== undefined) return explicitSize;
  if (/\bsolo|individual\b/i.test(query)) return 1;
  if (/\bcouple\b/i.test(query)) return 2;
  if (/\bfamily\b/i.test(query)) return currentTripType === 'family' ? fallback : Math.max(fallback, 4);
  if (/\bgroup\b/i.test(query)) return currentTripType === 'group' ? fallback : Math.max(fallback, 8);
  return fallback;
};

export const AiAssistantPage: React.FC = () => {
  const {
    destinations,
    stays,
    vehicles,
    guides,
    restaurants,
    attractions,
    travellerParty,
    setTripType,
    updateTravellerParty,
    selectedDestinationId,
    selectedStayId,
    searchFilters,
    aiAssistantRequest,
    navigateTraveller,
    setSearchFilters,
    addItineraryAndBookingToTrip,
    addAttractionToTrip,
  } = useOnyx();

  const totalTravellers = travellerParty.adults + travellerParty.children;
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const regenerationCount = useRef(0);
  const messageSequence = useRef(0);
  const handledAssistantRequestId = useRef<number | null>(null);
  const sendMessageRef = useRef<(text: string) => void>(() => undefined);
  const conversationEndRef = useRef<HTMLDivElement | null>(null);
  const createMessageId = (prefix: 'u' | 'a') =>
    `${prefix}-${Date.now()}-${++messageSequence.current}`;

  const findDestination = (query: string) =>
    destinations.find((destination) => query.toLowerCase().includes(destination.name.toLowerCase())) ||
    destinations.find((destination) => destination.id === selectedDestinationId) ||
    destinations[0];

  const openPlanner = (destinationId?: string) =>
    navigateTraveller('planner', destinationId ? { destinationId } : undefined);

  const openStays = (destinationName: string, stateName: string, destinationId?: string) => {
    setSearchFilters((previous) => ({
      ...previous,
      destinationQuery: `${destinationName}, ${stateName}`,
    }));
    navigateTraveller('stays', destinationId ? { destinationId } : undefined);
  };

  const buildResponse = (query: string, variation = 0): Omit<ChatMessage, 'id' | 'sender'> => {
    const q = query.toLowerCase();
    const destination = findDestination(query);
    const destinationStays = stays.filter((stay) => stay.destinationId === destination?.id);
    const destinationAttractions = attractions.filter(
      (attraction) => attraction.destinationId === destination?.id
    );
    const destinationGuides = guides.filter((guide) => guide.destinationId === destination?.id);
    const destinationRestaurants = restaurants.filter(
      (restaurant) => restaurant.destinationId === destination?.id
    );
    const destinationVehicles = vehicles.filter((vehicle) => vehicle.destinationId === destination?.id);
    const guestCount = getRequestedPartySize(query, totalTravellers, travellerParty.tripType);
    const nights = Math.max(
      1,
      Math.round(
        (new Date(searchFilters.checkOut).getTime() - new Date(searchFilters.checkIn).getTime()) /
          86_400_000
      ) || 2
    );

    const exploreStaysAction: AiAction = {
      label: 'Explore stays',
      handler: () =>
        openStays(
          destination?.name || 'Rajgir',
          destination?.state || 'Bihar',
          destination?.id
        ),
    };
    const preferencesAction: AiAction = {
      label: 'Change preferences',
      handler: () => openPlanner(destination?.id),
    };

    if (/\b(stay|hotel|hostel|villa|accommodation|room)\b/.test(q)) {
      const requestedType = q.includes('villa')
        ? 'Villa'
        : q.includes('hostel')
          ? 'Hostel'
          : undefined;
      const typeMatches = requestedType
        ? destinationStays.filter((stay) => stay.type === requestedType)
        : destinationStays;
      const fittingStays = (typeMatches.length ? typeMatches : stays).filter(
        (stay) => stay.maxOccupancy >= guestCount
      );
      const stayPool = fittingStays.length ? fittingStays : typeMatches.length ? typeMatches : stays;
      const selectedStay =
        (variation === 0 ? stayPool.find((stay) => stay.id === selectedStayId) : undefined) ||
        stayPool[variation % Math.max(1, stayPool.length)];

      if (!selectedStay) {
        return {
          text: 'I could not find a matching stay in the current listings. You can still browse all available accommodation.',
        };
      }

      return {
        text: `For ${guestCount} ${guestCount === 1 ? 'traveller' : 'travellers'} in ${destination?.name || 'your destination'}, this option matches your group size${selectedStay.maxOccupancy >= guestCount ? ' and has enough capacity' : '; check the listing for a suitable room configuration'}.`,
        card: {
          kind: 'stay',
          title: selectedStay.name,
          subtitle: `${selectedStay.type} · ${selectedStay.location} · Up to ${selectedStay.maxOccupancy} guests`,
          priceLabel: `₹${selectedStay.pricePerNight.toLocaleString('en-IN')}/night`,
          bullets: [
            selectedStay.rooms[0]?.name || 'Room options listed with the property',
            cleanSampleCopy(selectedStay.childPolicy),
            cleanSampleCopy(selectedStay.cancellationPolicy),
          ],
          actions: [
            {
              label: 'Add to trip',
              primary: true,
              handler: () =>
                addItineraryAndBookingToTrip({
                  serviceType: 'stay',
                  serviceId: selectedStay.id,
                  vendorId: selectedStay.vendorId,
                  title: selectedStay.name,
                  subtitle: `${nights} ${nights === 1 ? 'night' : 'nights'} · ${selectedStay.type}`,
                  dateRange: `${searchFilters.checkIn} to ${searchFilters.checkOut}`,
                  quantityLabel: `${guestCount} ${guestCount === 1 ? 'guest' : 'guests'} · ${nights} nights`,
                  occupancyLimit: selectedStay.maxOccupancy,
                  basePrice: selectedStay.pricePerNight * nights,
                  location: selectedStay.location,
                }),
            },
            exploreStaysAction,
            preferencesAction,
          ],
        },
      };
    }

    if (/\b(transport|vehicle|ride|car|cab|suv|passenger)\b/.test(q)) {
      const requestedRoute = query.match(/\bfrom\s+(.+?)\s+to\s+(.+?)(?:[.!?]?$)/i);
      const routeLabel = requestedRoute
        ? `${requestedRoute[1].trim()} → ${requestedRoute[2].replace(/[.!?]$/, '').trim()}`
        : undefined;
      const fittingVehicles = (destinationVehicles.length ? destinationVehicles : vehicles).filter(
        (vehicle) => vehicle.seatingCapacity >= guestCount
      );
      const vehiclePool = fittingVehicles.length ? fittingVehicles : vehicles;
      const vehicle = vehiclePool[variation % Math.max(1, vehiclePool.length)];

      if (!vehicle) {
        return { text: 'I could not find a suitable vehicle in the current listings.' };
      }

      return {
        text: `For ${guestCount} ${guestCount === 1 ? 'traveller' : 'travellers'}, ${vehicle.name} ${vehicle.seatingCapacity >= guestCount ? 'has enough seats' : 'is the closest available option; please review capacity'} for the route.`,
        card: {
          kind: 'transport',
          title: vehicle.name,
          subtitle: `${vehicle.seatingCapacity} seats · ${vehicle.luggageCapacity} luggage capacity`,
          priceLabel: `₹${vehicle.sampleEstimateFare.toLocaleString('en-IN')} estimate`,
          bullets: [
            routeLabel ? `Requested route: ${routeLabel}` : `Example route: ${vehicle.sampleRoute}`,
            `Operator: ${vehicle.operatorName}`,
            'Final fare depends on the route and confirmed booking details.',
          ],
          actions: [
            {
              label: 'Add to trip',
              primary: true,
              handler: () =>
                addItineraryAndBookingToTrip({
                  serviceType: 'transport',
                  serviceId: vehicle.id,
                  vendorId: vehicle.vendorId,
                  title: vehicle.name,
                  subtitle: vehicle.sampleRoute,
                  dateRange: searchFilters.checkIn,
                  quantityLabel: `1 vehicle · ${guestCount} travellers`,
                  capacityInfo: `${vehicle.seatingCapacity} seats`,
                  basePrice: vehicle.sampleEstimateFare,
                  taxRate: 0.05,
                  location: routeLabel || vehicle.sampleRoute,
                  workflowType: 'api-simulated',
                }),
            },
            {
              label: 'Explore transport',
              handler: () => navigateTraveller('transport'),
            },
            preferencesAction,
          ],
        },
      };
    }

    if (/\b(guide|local expert|scholar)\b/.test(q)) {
      const guide = destinationGuides[variation % Math.max(1, destinationGuides.length)] || guides[0];
      if (!guide) return { text: 'I could not find a local guide in the current listings.' };

      return {
        text: `Here is a local guide option for exploring ${destination?.name || 'the area'} at your pace.`,
        card: {
          kind: 'guide',
          title: guide.name,
          subtitle: `${guide.languages.join(', ')} · ${guide.rating} rating`,
          priceLabel: `₹${guide.dailyRate.toLocaleString('en-IN')}/day`,
          bullets: guide.expertiseAreas.slice(0, 3),
          actions: [
            {
              label: 'Add to trip',
              primary: true,
              handler: () =>
                addItineraryAndBookingToTrip({
                  serviceType: 'guide',
                  serviceId: guide.id,
                  vendorId: guide.vendorId,
                  title: `${guide.name} · Local guide`,
                  subtitle: 'Full day',
                  dateRange: searchFilters.checkIn,
                  quantityLabel: '1 full day',
                  basePrice: guide.dailyRate,
                  day: 1,
                  location: destination?.name || guide.destinationId,
                }),
            },
            {
              label: 'View guide',
              handler: () => navigateTraveller('guide-detail', { guideId: guide.id }),
            },
          ],
        },
      };
    }

    if (/\b(food|restaurant|eat|dining)\b/.test(q)) {
      const restaurant =
        destinationRestaurants[variation % Math.max(1, destinationRestaurants.length)] || restaurants[0];
      if (!restaurant) return { text: 'I could not find a restaurant in the current listings.' };

      return {
        text: `A local dining option to consider in ${destination?.name || 'your destination'}:`,
        card: {
          kind: 'food',
          title: restaurant.name,
          subtitle: `${restaurant.category} · ${restaurant.cuisine}`,
          priceLabel: `₹${restaurant.avgCostForTwo.toLocaleString('en-IN')} for two`,
          bullets: restaurant.menuPreview.slice(0, 3).map((item) => `${item.item} · ₹${item.price}`),
          actions: [
            {
              label: 'Add to trip',
              primary: true,
              handler: () =>
                addItineraryAndBookingToTrip({
                  serviceType: 'restaurant',
                  serviceId: restaurant.id,
                  vendorId: restaurant.vendorId,
                  title: restaurant.name,
                  subtitle: `${restaurant.category} · ${restaurant.cuisine}`,
                  dateRange: searchFilters.checkIn,
                  quantityLabel: `${Math.max(1, Math.ceil(guestCount / 2))} table(s) · ${guestCount} guests`,
                  basePrice: restaurant.avgCostForTwo * Math.max(1, Math.ceil(guestCount / 2)),
                  day: 1,
                  time: '19:00',
                  location: restaurant.location,
                }),
            },
            {
              label: 'View restaurant',
              handler: () =>
                navigateTraveller('food-detail', { restaurantId: restaurant.id }),
            },
          ],
        },
      };
    }

    if (/\b(place|visit|experience|attraction|things to do)\b/.test(q)) {
      const highlights = destinationAttractions.length
        ? Array.from(
            { length: Math.min(4, destinationAttractions.length) },
            (_, index) => destinationAttractions[(variation + index) % destinationAttractions.length]
          )
        : [];
      const suggestedPlaces =
        highlights.length > 0
          ? highlights.map((attraction) => attraction.name)
          : destination?.id === 'jaipur'
            ? ['Amber Fort', 'City Palace and Jantar Mantar', 'Hawa Mahal', 'Johari Bazaar']
            : ['Browse local tours and activities in the experiences section.'];
      return {
        text: `A few places to start with in ${destination?.name || 'your destination'}:`,
        card: {
          kind: 'experience',
          title: `${destination?.name || 'Local'} highlights`,
          subtitle: 'Choose a few stops to shape your day',
          bullets: suggestedPlaces,
          actions: [
            ...(highlights[0]
              ? [{
                  label: 'Add first stop to trip',
                  primary: true,
                  handler: () => addAttractionToTrip(highlights[0]),
                }]
              : []),
            {
              label: highlights.length ? 'Browse experiences' : `Explore ${destination?.name || 'destination'}`,
              handler: () =>
                highlights.length
                  ? navigateTraveller('experiences', {
                      ...(destination ? { destinationId: destination.id } : {}),
                      experiencesTab: 'attractions',
                    })
                  : navigateTraveller('destination-detail', {
                      ...(destination ? { destinationId: destination.id } : {}),
                    }),
            },
          ],
        },
      };
    }

    if (/\b(budget|cost|estimate|price|under ₹)\b/.test(q) && !/\b(plan|trip|itinerary)\b/.test(q)) {
      const stay = destinationStays[0] || stays[0];
      const vehicle = destinationVehicles[0] || vehicles[0];
      const guide = destinationGuides[0] || guides[0];
      const restaurant = destinationRestaurants[0] || restaurants[0];
      const estimatedTotal =
        (stay?.pricePerNight || 0) * nights +
        (vehicle?.sampleEstimateFare || 0) +
        (guide?.dailyRate || 0) +
        (restaurant?.avgCostForTwo || 0) * Math.max(1, Math.ceil(guestCount / 2));
      const breakdown = [
        stay && `Stay · ${nights} nights at ${stay.name}: ₹${(stay.pricePerNight * nights).toLocaleString('en-IN')}`,
        vehicle && `Transport · ${vehicle.name}: ₹${vehicle.sampleEstimateFare.toLocaleString('en-IN')}`,
        guide && `Local guide · one day: ₹${guide.dailyRate.toLocaleString('en-IN')}`,
        restaurant && `Dining · ${restaurant.name}: about ₹${(restaurant.avgCostForTwo * Math.max(1, Math.ceil(guestCount / 2))).toLocaleString('en-IN')}`,
      ].filter((line): line is string => Boolean(line));

      return {
        text: `Here is an indicative estimate for ${guestCount} ${guestCount === 1 ? 'traveller' : 'travellers'} in ${destination?.name || 'your destination'}. Confirm dates, availability and taxes before booking.`,
        card: {
          kind: 'budget',
          title: `${nights}-night trip estimate`,
          subtitle: `${guestCount} travellers · stay, transport, guide and dining`,
          priceLabel: `~₹${estimatedTotal.toLocaleString('en-IN')}`,
          bullets: breakdown,
          actions: [
            {
              label: 'View itinerary',
              primary: true,
              handler: () => openPlanner(destination?.id),
            },
            exploreStaysAction,
            preferencesAction,
          ],
        },
      };
    }

    if (/\b(plan|trip|itinerary|journey)\b/.test(q)) {
      const fittingStays = destinationStays.filter((stay) => stay.maxOccupancy >= guestCount);
      const stayOptions = fittingStays.length ? fittingStays : destinationStays.length ? destinationStays : stays;
      const fittingVehicles = destinationVehicles.filter(
        (vehicle) => vehicle.seatingCapacity >= guestCount
      );
      const vehicleOptions = fittingVehicles.length
        ? fittingVehicles
        : destinationVehicles.length
          ? destinationVehicles
          : vehicles;
      const firstStay = stayOptions[variation % Math.max(1, stayOptions.length)] || stays[0];
      const firstVehicle = vehicleOptions[variation % Math.max(1, vehicleOptions.length)] || vehicles[0];
      const firstGuide =
        destinationGuides[variation % Math.max(1, destinationGuides.length)] || guides[0];
      const firstRestaurant =
        destinationRestaurants[variation % Math.max(1, destinationRestaurants.length)] || restaurants[0];
      const highlights = destinationAttractions.length
        ? Array.from(
            { length: Math.min(3, destinationAttractions.length) },
            (_, index) => destinationAttractions[(variation + index) % destinationAttractions.length]
          )
        : [];
      const requestedBudget = query.match(/₹\s?([\d,]+)/)?.[1];
      const requestedDays = /\b3[- ]day\b/i.test(query) ? 3 : 2;
      const estimateNights = requestedDays - 1;
      const sampleEstimate =
        (firstStay?.pricePerNight || 0) * estimateNights +
        (firstVehicle?.sampleEstimateFare || 0) +
        (firstGuide?.dailyRate || 0) +
        (firstRestaurant?.avgCostForTwo || 0) * Math.max(1, Math.ceil(guestCount / 2));
      const budgetTarget = requestedBudget
        ? Number(requestedBudget.replace(/,/g, ''))
        : undefined;
      const budgetLabel = budgetTarget !== undefined
        ? `Budget target ₹${budgetTarget.toLocaleString('en-IN')}`
        : `${requestedDays} days · ${guestCount} travellers`;
      const budgetNote =
        budgetTarget === undefined
          ? ''
          : sampleEstimate <= budgetTarget
            ? ` This sample estimate is within your ₹${budgetTarget.toLocaleString('en-IN')} target, before taxes and tickets.`
            : ` Current sample listings add up to about ₹${sampleEstimate.toLocaleString('en-IN')} before taxes and tickets, above your ₹${budgetTarget.toLocaleString('en-IN')} target. Adjust the stay or services in the planner to bring the cost down.`;

      return {
        text: `Here is a ${requestedDays}-day starting plan for ${guestCount} ${guestCount === 1 ? 'traveller' : 'travellers'} in ${destination?.name || 'your chosen destination'}.${budgetNote}`,
        card: {
          kind: 'itinerary',
          title: `${destination?.name || 'Your destination'} · ${requestedDays}-day trip`,
          subtitle: budgetLabel,
          priceLabel: `~₹${sampleEstimate.toLocaleString('en-IN')} estimate`,
          bullets: [
            `Day 1 · Arrive, check in${firstStay ? ` at ${firstStay.name}` : ''}, and explore nearby`,
            `Day 2 · Visit ${highlights[0]?.name || 'a local highlight'}${highlights[1] ? ` and ${highlights[1].name}` : ''}`,
            ...(requestedDays === 3 && highlights[2] ? [`Day 3 · Discover ${highlights[2].name} at a relaxed pace`] : []),
            firstVehicle ? `Transport · ${firstVehicle.name} (${firstVehicle.seatingCapacity} seats)` : 'Transport · Choose a ride for your group',
            firstGuide ? `Local guide · ${firstGuide.name}` : 'Local guide · Browse available guides',
            firstRestaurant ? `Dining · Try ${firstRestaurant.name}` : 'Dining · Explore local restaurants',
          ],
          actions: [
            {
              label: 'View itinerary',
              primary: true,
              handler: () => openPlanner(destination?.id),
            },
            ...(highlights[0]
              ? [{
                  label: 'Add a stop to trip',
                  handler: () => addAttractionToTrip(highlights[0]),
                }]
              : []),
            exploreStaysAction,
            preferencesAction,
          ],
        },
      };
    }

    return {
      text: `I can help shape a trip to ${destination?.name || 'a destination'} around stays, local transport, guides, dining and things to do. Choose a starting point below or describe what matters most.`,
      card: {
        kind: 'itinerary',
        title: 'Build your trip around what matters',
        subtitle: 'Choose a service or ask for a day-by-day plan',
        bullets: [
          'Plan a trip with a destination and budget in mind',
          'Find a stay that fits your group',
          'Compare transport, local guides and places to visit',
        ],
        actions: [
          { label: 'View itinerary', primary: true, handler: () => openPlanner(destination?.id) },
          exploreStaysAction,
          preferencesAction,
        ],
      },
    };
  };

  const sendMessageText = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const explicitPartySize = getExplicitPartySize(trimmed);
    if (explicitPartySize !== undefined && explicitPartySize !== totalTravellers) {
      const promptType = /\bfamily\b/i.test(trimmed)
        ? 'family'
        : explicitPartySize === 1
          ? 'individual'
          : explicitPartySize === 2
            ? 'couple'
            : 'group';
      updateTravellerParty({
        tripType: promptType,
        adults: explicitPartySize,
        children: 0,
        childAges: [],
      });
    } else if (/\bfamily\b/i.test(trimmed) && travellerParty.tripType !== 'family') {
      setTripType('family');
    } else if (/\bsolo|individual\b/i.test(trimmed) && travellerParty.tripType !== 'individual') {
      setTripType('individual');
    } else if (/\bcouple\b/i.test(trimmed) && travellerParty.tripType !== 'couple') {
      setTripType('couple');
    } else if (/\bgroup\b/i.test(trimmed) && travellerParty.tripType !== 'group') {
      setTripType('group');
    }

    setMessages((previous) => [
      ...previous,
      { id: createMessageId('u'), sender: 'user', text: trimmed },
    ]);
    setInput('');
    setIsTyping(true);
    window.setTimeout(() => {
      const reply = buildResponse(trimmed, regenerationCount.current);
      setMessages((previous) => [
        ...previous,
        {
          id: createMessageId('a'),
          sender: 'assistant',
          ...reply,
          sourcePrompt: trimmed,
        },
      ]);
      setIsTyping(false);
    }, 450);
  };
  sendMessageRef.current = sendMessageText;

  useEffect(() => {
    if (!aiAssistantRequest || handledAssistantRequestId.current === aiAssistantRequest.id) return;
    handledAssistantRequestId.current = aiAssistantRequest.id;
    setMessages([]);
    setInput('');
    sendMessageRef.current(aiAssistantRequest.prompt);
  }, [aiAssistantRequest?.id]);

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const regenerate = (message: ChatMessage) => {
    if (!message.sourcePrompt || isTyping) return;
    regenerationCount.current += 1;
    setIsTyping(true);
    window.setTimeout(() => {
      const reply = buildResponse(message.sourcePrompt!, regenerationCount.current);
      setMessages((previous) =>
        previous.map((item) =>
          item.id === message.id
            ? { ...item, ...reply, id: createMessageId('a'), sourcePrompt: message.sourcePrompt }
            : item
        )
      );
      setIsTyping(false);
    }, 350);
  };

  const lastUserPrompt = [...messages].reverse().find((message) => message.sender === 'user')?.text;
  const conversationDestination = findDestination(lastUserPrompt || '');

  const CardIcon = ({ kind }: { kind: AiCard['kind'] }) => {
    if (kind === 'stay') return <BedDouble className="w-4 h-4 text-[#B59A76]" />;
    if (kind === 'transport') return <Car className="w-4 h-4 text-[#B59A76]" />;
    if (kind === 'guide' || kind === 'experience') return <Compass className="w-4 h-4 text-[#B59A76]" />;
    if (kind === 'food') return <Utensils className="w-4 h-4 text-[#B59A76]" />;
    if (kind === 'budget') return <Wallet className="w-4 h-4 text-[#B59A76]" />;
    return <Calendar className="w-4 h-4 text-[#B59A76]" />;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#647A91] font-semibold mb-1">
            ONYX trip planning
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#24272B]">AI Travel Assistant</h1>
        </div>
        <p className="max-w-sm text-xs text-[#647A91]">
          Sample recommendations use ONYX listings. Confirm availability, prices and details before booking.
        </p>
      </div>

      <div className="bg-white border border-[#E6E8EA] rounded-3xl overflow-hidden shadow-sm flex flex-col min-h-[620px] h-[min(74vh,760px)]">
        <div className="px-5 sm:px-7 py-4 border-b border-[#E6E8EA] flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#26394D]">
            <Sparkles className="h-4 w-4 text-[#E5D5BC]" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#24272B]">Your ONYX assistant</p>
            <p className="text-xs text-[#647A91]">Plan stays, transport and local experiences together</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5">
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-4 sm:py-8">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#F0F1F2]">
                <MapPin className="h-5 w-5 text-[#26394D]" />
              </div>
              <h2 className="text-center font-serif text-3xl sm:text-4xl text-[#24272B]">
                Where would you like to go?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-[#647A91]">
                Tell us about your travel plans. We’ll help you organise stays, transport, experiences and more.
              </p>
              <p className="mt-7 mb-3 text-xs font-semibold text-[#24272B]">A few ways to get started</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessageText(prompt)}
                    className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[#E6E8EA] bg-[#F6F7F8] px-4 py-3 text-left text-xs sm:text-sm text-[#24272B] transition-colors hover:border-[#26394D]/40 hover:bg-white cursor-pointer"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#647A91]" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-2xl rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                    message.sender === 'user'
                      ? 'bg-[#26394D] text-white'
                      : 'bg-[#F6F7F8] border border-[#E6E8EA] text-[#24272B]'
                  }`}
                >
                  <p>{message.text}</p>

                  {message.card && (
                    <div className="mt-3 rounded-xl border border-[#E6E8EA] bg-white p-4 text-[#24272B] space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          <span className="mt-0.5 rounded-lg bg-[#F6F7F8] p-1.5">
                            <CardIcon kind={message.card.kind} />
                          </span>
                          <div>
                            <p className="font-serif text-lg leading-tight">{message.card.title}</p>
                            <p className="text-[11px] text-[#647A91]">{message.card.subtitle}</p>
                          </div>
                        </div>
                        {message.card.priceLabel && (
                          <span className="rounded-full bg-[#F6F7F8] px-2.5 py-1 text-xs font-semibold text-[#26394D]">
                            {message.card.priceLabel}
                          </span>
                        )}
                      </div>

                      <ul className="space-y-1.5 text-xs text-[#647A91]">
                        {message.card.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B59A76]" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap gap-2 border-t border-[#E6E8EA] pt-3">
                        {message.card.actions.map((action) => (
                          <button
                            key={action.label}
                            onClick={action.handler}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                              action.primary
                                ? 'bg-[#26394D] text-white hover:bg-[#1c2b39]'
                                : 'border border-[#E6E8EA] text-[#24272B] hover:bg-[#F6F7F8]'
                            }`}
                          >
                            {action.primary && <Plus className="h-3 w-3" />}
                            {action.label}
                            {!action.primary && <ArrowRight className="h-3 w-3" />}
                          </button>
                        ))}
                        {message.sourcePrompt && (
                          <button
                            onClick={() => regenerate(message)}
                            disabled={isTyping}
                            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs text-[#647A91] hover:bg-[#F6F7F8] disabled:opacity-50 cursor-pointer"
                          >
                            <RefreshCw className="h-3 w-3" /> Regenerate suggestion
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {isTyping && (
            <div className="flex justify-start">
              <div className="flex items-center gap-1.5 rounded-2xl border border-[#E6E8EA] bg-[#F6F7F8] px-4 py-3">
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#B59A76]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#B59A76] [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-[#B59A76] [animation-delay:300ms]" />
                <span className="ml-2 text-xs text-[#647A91]">Putting your suggestions together…</span>
              </div>
            </div>
          )}
          <div ref={conversationEndRef} />
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            sendMessageText(input);
          }}
          className="border-t border-[#E6E8EA] bg-[#F6F7F8] p-3 sm:p-4"
        >
          <div className="flex items-center gap-2 rounded-full border border-[#D7DDE2] bg-white p-1.5 pl-4 focus-within:border-[#26394D]/60">
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Describe your dream trip..."
              aria-label="Describe your dream trip"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-[#24272B] outline-none placeholder:text-[#647A91]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#26394D] text-white transition-colors hover:bg-[#1c2b39] disabled:opacity-45 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => openPlanner(conversationDestination?.id)}
              className="mt-2 inline-flex items-center gap-1.5 px-2 text-[11px] text-[#647A91] hover:text-[#26394D] cursor-pointer"
            >
              <SlidersHorizontal className="h-3 w-3" />
              Adjust trip preferences in the planner
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
