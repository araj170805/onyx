import React, { useState } from 'react';
import {
  Compass,
  RotateCcw,
  Store,
  ShieldCheck,
  X,
  ArrowRight,
  CheckCircle2,
  User,
  Bell,
} from 'lucide-react';
import { BookingStatus, PhaseTag } from '../../types/onyx';
import { useOnyx } from '../../context/OnyxContext';

export const OnyxImage: React.FC<
  React.ImgHTMLAttributes<HTMLImageElement> & { fallbackSrc?: string }
> = ({ src, fallbackSrc = '/images/dest-rajgir.jpg', alt, className = '', ...rest }) => {
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

  React.useEffect(() => {
    setImgSrc(src || fallbackSrc);
  }, [src, fallbackSrc]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallbackSrc) setImgSrc(fallbackSrc);
      }}
      className={className}
      {...rest}
    />
  );
};

export const StatusBadge: React.FC<{ status: BookingStatus | string }> = ({ status }) => {
  const styles: Record<string, string> = {
    Draft: 'bg-[#F0F1F2] text-[#5C5D58] border-[#E6E8EA]',
    'Pending vendor': 'bg-[#FDF6E9] text-[#8E6520] border-[#EEDBB5]',
    'Awaiting payment': 'bg-[#EEF3F7] text-[#26394D] border-[#C9D6E2]',
    Confirmed: 'bg-[#EEF4EE] text-[#2B593F] border-[#C8DEC8]',
    'In progress': 'bg-[#EEF3F7] text-[#26394D] border-[#C9D6E2]',
    Completed: 'bg-[#F2F1ED] text-[#24272B] border-[#DAD6CD]',
    Rejected: 'bg-[#FBEEEE] text-[#8A3030] border-[#EBCBCB]',
    Expired: 'bg-[#F0F1F2] text-[#647A91] border-[#E6E8EA]',
    Cancelled: 'bg-[#F0F1F2] text-[#647A91] border-[#E6E8EA]',
    'Refund pending': 'bg-[#FDF6E9] text-[#8E6520] border-[#EEDBB5]',
    Refunded: 'bg-[#EEF3F7] text-[#26394D] border-[#C9D6E2]',
    Disputed: 'bg-[#FBEEEE] text-[#8A3030] border-[#EBCBCB]',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border tracking-wide ${
        styles[status] || 'bg-[#F0F1F2] text-[#24272B] border-[#E6E8EA]'
      }`}
    >
      {status}
    </span>
  );
};

export const PhaseBadge: React.FC<{ phase: PhaseTag | string; compact?: boolean }> = ({
  phase,
  compact = false,
}) => {
  const isP1 = phase.includes('1');
  const isP2 = phase.includes('2');
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium tracking-wide ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${
        isP1
          ? 'bg-[#26394D]/8 text-[#26394D] border-[#26394D]/20'
          : isP2
          ? 'bg-[#B59A76]/15 text-[#7A623F] border-[#B59A76]/35'
          : 'bg-[#F0F1F2] text-[#5C5D58] border-[#E6E8EA]'
      }`}
    >
      {phase}
    </span>
  );
};

export const DemoBadge: React.FC<{ label?: string }> = ({ label = 'Demo Data' }) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase tracking-widest font-medium bg-[#F0F1F2] text-[#647A91] border border-[#E6E8EA]">
    {label}
  </span>
);

export const SectionHeader: React.FC<{
  eyebrow: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ eyebrow, title, subtitle, actionLabel, onAction }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
    <div className="max-w-2xl">
      <p className="text-[11px] uppercase tracking-[0.16em] text-[#647A91] font-semibold mb-2">
        {eyebrow}
      </p>
      <h2 className="font-serif text-3xl md:text-4xl text-[#24272B] tracking-tight leading-[1.15]">
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-[#647A91] text-sm md:text-base leading-relaxed">{subtitle}</p>}
    </div>
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="group inline-flex items-center gap-2 text-sm font-medium text-[#26394D] hover:text-[#24272B] border-b border-[#26394D]/30 hover:border-[#24272B] pb-1 transition-colors self-start md:self-auto cursor-pointer"
      >
        <span>{actionLabel}</span>
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </button>
    )}
  </div>
);

export const PortalSwitcherBar: React.FC = () => {
  const {
    activePortal,
    setActivePortal,
    setDemoDrawerOpen,
    resetDemo,
    notifications,
  } = useOnyx();

  const unreadForAdmin = notifications.filter((n) => n.targetRole === 'admin' && !n.read).length;
  const unreadForVendor = notifications.filter((n) => n.targetRole === 'vendor' && !n.read).length;

  return (
    <div className="bg-[#26394D] text-[#F6F7F8] text-xs border-b border-white/10 z-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 sm:gap-3">
          <span className="inline-flex items-center gap-2 text-white/65 text-[10px] tracking-wide">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B59A76]" />
            Preview environment
          </span>
          <div className="inline-flex max-w-full rounded-full bg-white/10 p-0.5">
            <button
              onClick={() => setActivePortal('traveller')}
              className={`px-3 py-1 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                activePortal === 'traveller'
                  ? 'bg-[#F6F7F8] text-[#24272B] font-medium'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Traveller</span>
            </button>
            <button
              onClick={() => setActivePortal('vendor')}
              className={`px-3 py-1 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                activePortal === 'vendor'
                  ? 'bg-[#F6F7F8] text-[#24272B] font-medium'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Vendor</span>
              {unreadForVendor > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#B59A76]" />
              )}
            </button>
            <button
              onClick={() => setActivePortal('admin')}
              className={`px-3 py-1 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                activePortal === 'admin'
                  ? 'bg-[#F6F7F8] text-[#24272B] font-medium'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
              {unreadForAdmin > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#B59A76]" />
              )}
            </button>
          </div>
        </div>

        <div className="flex max-w-full flex-wrap items-center justify-end gap-2 sm:gap-3">
          <button
            onClick={() => setDemoDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Product tour</span>
          </button>
          <button
            onClick={resetDemo}
            title="Reset preview data"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/15 text-white/65 hover:text-white hover:border-white/35 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const GuidedDemoModal: React.FC = () => {
  const { demoDrawerOpen, setDemoDrawerOpen, navigateTraveller, setActivePortal } = useOnyx();

  if (!demoDrawerOpen) return null;

  const journeys = [
    {
      badge: 'Journey A · Traveller',
      title: 'End-to-End Rajgir Discovery to Confirmed Trip',
      steps: [
        'Explore Rajgir destination & attractions',
        'Build 10-step personalized itinerary',
        'Select Magadha Sanctuary stay, Innova SUV & Dr. Arvind guide',
        'Review, explicitly approve plan & simulate checkout payment',
        'Inspect unified My Trips vouchers & status',
      ],
      actions: [
        {
          label: '1. Rajgir Detail',
          onClick: () => {
            setDemoDrawerOpen(false);
            navigateTraveller('destination-detail', { destinationId: 'bhitarkanika' });
          },
        },
        {
          label: '2. 10-Step Planner',
          onClick: () => {
            setDemoDrawerOpen(false);
            navigateTraveller('planner');
          },
        },
        {
          label: '3. My Trips & Checkout',
          onClick: () => {
            setDemoDrawerOpen(false);
            navigateTraveller('trip-detail', { tripId: 'ONYX-TRIP-2026-841' });
          },
        },
      ],
    },
    {
      badge: 'Journey B · Vendor Partner',
      title: 'Receive Traveller Request, Accept & Update Shared State',
      steps: [
        'Open Vendor Portal as Magadha Heritage or Fleet Collective',
        'Inspect incoming booking requests (e.g., BK-9042)',
        'Accept or reject request — automatically notifies Traveller & Admin',
        'Adjust room tariffs, availability, or publish new listing',
      ],
      actions: [
        {
          label: 'Open Vendor Portal',
          onClick: () => {
            setDemoDrawerOpen(false);
            setActivePortal('vendor');
          },
        },
      ],
    },
    {
      badge: 'Journey C · ONYX Operations',
      title: 'Verify KYC, Manage Bookings, Refunds & Support',
      steps: [
        'Inspect Pending Vendor KYC documents in simulated viewer',
        'Approve/reject vendor onboarding (e.g., The Magadha Table)',
        'Review Bookings, Refunds, Support Tickets & Phase Workflows',
        'Test Manual vs Vendor-Assisted vs Simulated API Flows',
      ],
      actions: [
        {
          label: 'Open Admin Dashboard',
          onClick: () => {
            setDemoDrawerOpen(false);
            setActivePortal('admin');
          },
        },
        {
          label: 'How ONYX Works Lab',
          onClick: () => {
            setDemoDrawerOpen(false);
            navigateTraveller('how-it-works');
          },
        },
      ],
    },
  ];

  return (
    <div className="onyx-modal-overlay fixed inset-0 z-[80] flex items-center justify-center bg-[#24272B]/60 backdrop-blur-sm p-4">
      <div className="onyx-modal-panel bg-[#F6F7F8] border border-[#E6E8EA] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-[#F6F7F8]/95 backdrop-blur px-6 py-5 border-b border-[#E6E8EA] flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#B59A76] font-semibold">
              Product tour
            </p>
            <h3 className="font-serif text-2xl text-[#24272B]">
              Explore ONYX
            </h3>
          </div>
          <button
            onClick={() => setDemoDrawerOpen(false)}
            className="p-2 rounded-full hover:bg-[#E6E8EA]/60 text-[#24272B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[#647A91]">
            Follow a traveller journey, then see how partner and operations teams handle each
            booking. Changes appear across all three workspaces in this preview.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {journeys.map((j) => (
              <div
                key={j.badge}
                className="bg-white border border-[#E6E8EA] rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#26394D] bg-[#26394D]/8 px-2.5 py-1 rounded-full mb-3">
                    {j.badge}
                  </span>
                  <h4 className="font-serif text-lg text-[#24272B] mb-3">{j.title}</h4>
                  <ul className="space-y-2 mb-5">
                    {j.steps.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-[#647A91]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#B59A76] shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2 pt-3 border-t border-[#E6E8EA]">
                  {j.actions.map((act) => (
                    <button
                      key={act.label}
                      onClick={act.onClick}
                      className="w-full py-2 px-3 rounded-lg bg-[#26394D] hover:bg-[#1e2d3b] text-white text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>{act.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const SignInModal: React.FC = () => {
  const { signInModalOpen, setSignInModalOpen, profile, setActivePortal, navigateTraveller } =
    useOnyx();

  if (!signInModalOpen) return null;

  return (
    <div className="onyx-modal-overlay fixed inset-0 z-[80] flex items-center justify-center bg-[#24272B]/55 backdrop-blur-sm p-4">
      <div className="onyx-modal-panel bg-white border border-[#E6E8EA] rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#B59A76] font-semibold">
              Your account
            </p>
            <h3 className="font-serif text-2xl text-[#24272B]">ONYX Account</h3>
          </div>
          <button
            onClick={() => setSignInModalOpen(false)}
            className="p-2 rounded-full hover:bg-[#F6F7F8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#F6F7F8] border border-[#E6E8EA] rounded-xl p-4 mb-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#26394D] text-white flex items-center justify-center font-serif text-lg">
            {profile.name.charAt(0)}
          </div>
          <div>
            <p className="font-medium text-sm text-[#24272B]">{profile.name}</p>
            <p className="text-xs text-[#647A91]">{profile.email}</p>
            <p className="text-[11px] text-[#B59A76] mt-0.5">{profile.homeCity}</p>
          </div>
        </div>

        <p className="text-xs text-[#647A91] mb-4">
          Choose a workspace to continue:
        </p>

        <div className="space-y-2.5">
          <button
            onClick={() => {
              setSignInModalOpen(false);
              navigateTraveller('profile');
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-[#26394D] text-white text-sm font-medium flex items-center justify-between cursor-pointer hover:bg-[#1e2d3b]"
          >
            <span className="flex items-center gap-2">
              <User className="w-4 h-4" /> Traveller Profile & Preferences
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setSignInModalOpen(false);
              setActivePortal('vendor');
            }}
            className="w-full py-2.5 px-4 rounded-lg border border-[#E6E8EA] text-[#24272B] text-sm font-medium flex items-center justify-between cursor-pointer hover:bg-[#F6F7F8]"
          >
            <span className="flex items-center gap-2">
              <Store className="w-4 h-4 text-[#B59A76]" /> Switch to Vendor Partner Portal
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              setSignInModalOpen(false);
              setActivePortal('admin');
            }}
            className="w-full py-2.5 px-4 rounded-lg border border-[#E6E8EA] text-[#24272B] text-sm font-medium flex items-center justify-between cursor-pointer hover:bg-[#F6F7F8]"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#26394D]" /> Switch to ONYX Admin Operations
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const ToastBanner: React.FC = () => {
  const { toast } = useOnyx();
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[90] max-w-sm bg-[#24272B] text-[#F6F7F8] border border-[#B59A76]/40 rounded-xl px-4 py-3 shadow-2xl flex items-start gap-3 animate-fade-in">
      <Bell className="w-4 h-4 text-[#B59A76] shrink-0 mt-0.5" />
      <div>
        <p className="text-xs font-semibold tracking-wide">{toast.title}</p>
        {toast.detail && <p className="text-[11px] text-white/75 mt-0.5 leading-relaxed">{toast.detail}</p>}
      </div>
    </div>
  );
};
