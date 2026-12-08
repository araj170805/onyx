import React from 'react';
import { OnyxProvider, useOnyx } from './context/OnyxContext';
import {
  GuidedDemoModal,
  PortalSwitcherBar,
  SignInModal,
  ToastBanner,
} from './components/common/OnyxUI';
import { TravellerFooter, TravellerHeader } from './components/traveller/TravellerChrome';
import { HomePage } from './components/traveller/HomePage';
import { DestinationDetailPage, DestinationsPage } from './components/traveller/DestinationsViews';
import { StayDetailPage, StaysPage } from './components/traveller/StaysViews';
import {
  GuideDetailPage,
  GuidesPage,
  TransportPage,
} from './components/traveller/TransportAndGuidesViews';
import {
  ExperiencesPage,
  FoodDetailPage,
  FoodPage,
} from './components/traveller/FoodAndExperiencesViews';
import { TripPlannerPage } from './components/traveller/TripPlannerPage';
import { AiAssistantPage } from './components/traveller/AiAssistantPage';
import {
  CheckoutPage,
  MyTripsPage,
  TripDetailPage,
} from './components/traveller/TripsAndCheckoutViews';
import {
  HowItWorksPage,
  ProfileAndSupportPage,
} from './components/traveller/OperationsAndProfileViews';
import { VendorPortal } from './components/vendor/VendorPortal';
import { AdminDashboard } from './components/admin/AdminDashboard';

const OnyxShell: React.FC = () => {
  const { activePortal, travellerPage } = useOnyx();

  const renderTravellerView = () => {
    switch (travellerPage) {
      case 'home':
        return <HomePage />;
      case 'destinations':
        return <DestinationsPage />;
      case 'destination-detail':
        return <DestinationDetailPage />;
      case 'stays':
        return <StaysPage />;
      case 'stay-detail':
        return <StayDetailPage />;
      case 'transport':
        return <TransportPage />;
      case 'guides':
        return <GuidesPage />;
      case 'guide-detail':
        return <GuideDetailPage />;
      case 'food':
        return <FoodPage />;
      case 'food-detail':
        return <FoodDetailPage />;
      case 'experiences':
        return <ExperiencesPage />;
      case 'planner':
        return <TripPlannerPage />;
      case 'ai-assistant':
        return <AiAssistantPage />;
      case 'my-trips':
        return <MyTripsPage />;
      case 'trip-detail':
        return <TripDetailPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'how-it-works':
        return <HowItWorksPage />;
      case 'profile':
        return <ProfileAndSupportPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="onyx-app-canvas min-h-screen flex flex-col text-[#24272B]">
      <PortalSwitcherBar />

      {activePortal === 'traveller' && (
        <>
          <TravellerHeader />
          <main className="flex-1">{renderTravellerView()}</main>
          <TravellerFooter />

        </>
      )}

      {activePortal === 'vendor' && (
        <main className="flex-1">
          <VendorPortal />
        </main>
      )}

      {activePortal === 'admin' && (
        <main className="flex-1">
          <AdminDashboard />
        </main>
      )}

      <GuidedDemoModal />
      <SignInModal />
      <ToastBanner />
    </div>
  );
};

export function App() {
  return (
    <OnyxProvider>
      <OnyxShell />
    </OnyxProvider>
  );
}

export default App;
