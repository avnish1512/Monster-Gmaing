'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Gamepad2,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Upload,
  FileCheck,
  AlertCircle,
  Plus,
  Minus,
  Navigation,
  Crown,
  Mail,
} from 'lucide-react';
import { Addon, Booking, Game, Plan, GpsLocation } from '../../lib/types';
import { AppStore, generateBookingCode, generateClientId } from '../../lib/store';
import {
  INITIAL_GAMES,
  INITIAL_ADDONS,
  KOLHAPUR_AREAS,
  DEFAULT_SETTINGS,
} from '../../lib/kolhapur-data';
import { calculatePrice } from '../../lib/pricing';
import { calculateDaySlots, calculateMonthOverview, DaySlot } from '../../lib/availability';
import {
  useBlockedDates,
  useCurrentUser,
  useHydrated,
  useNow,
  useStoreBookings,
  useStoreConsoles,
  useStoreGames,
  useStoreSettings,
} from '../../lib/use-store';
import MonthCalendar from '../../components/calendar/month-calendar';
import SlotPicker from '../../components/calendar/slot-picker';

function BookingWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const currentUser = useCurrentUser();
  const existingBookings = useStoreBookings();
  const consoles = useStoreConsoles();
  const blockedDates = useBlockedDates();
  const settings = useStoreSettings();
  const storeGames = useStoreGames();
  const nowMs = useNow(60_000);

  const hourlyRate = hydrated ? settings.price_per_hour_inr : DEFAULT_SETTINGS.price_per_hour_inr;
  const controllerFeePerUnit = hydrated
    ? settings.extra_controller_fee_inr
    : DEFAULT_SETTINGS.extra_controller_fee_inr;
  const depositAmount = hydrated ? settings.default_deposit_inr : DEFAULT_SETTINGS.default_deposit_inr;
  const bufferMinutes = hydrated ? settings.buffer_minutes : DEFAULT_SETTINGS.buffer_minutes;
  const startHour = hydrated ? settings.opening_hours_start : DEFAULT_SETTINGS.opening_hours_start;
  const endHour = hydrated ? settings.opening_hours_end : DEFAULT_SETTINGS.opening_hours_end;

  const [currentStep, setCurrentStep] = useState<number>(1);

  const [selectedHours, setSelectedHours] = useState<number>(() => {
    const hoursParam = searchParams.get('hours');
    if (hoursParam && !isNaN(Number(hoursParam))) {
      return Math.min(72, Math.max(3, Number(hoursParam)));
    }
    return 3;
  });

  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    const dayParam = searchParams.get('day');
    if (dayParam === 'today') {
      return d;
    }
    d.setDate(d.getDate() + 1);
    return d;
  });

  const [selectedSlotOverride, setSelectedSlotOverride] = useState<DaySlot | null>(null);

  const [selectedGameIds, setSelectedGameIds] = useState<string[]>(() => {
    const gameParam = searchParams.get('game');
    const defaults = ['game-ghost-tsushima', 'game-ea-fc'];
    if (gameParam && INITIAL_GAMES.some((g) => g.id === gameParam)) {
      return Array.from(new Set([...defaults, gameParam])).slice(0, 3);
    }
    return defaults;
  });

  const [controllerQty, setControllerQty] = useState<number>(() => {
    const ctrlParam = searchParams.get('controllers');
    if (ctrlParam && !isNaN(Number(ctrlParam))) {
      return Math.min(3, Math.max(0, Number(ctrlParam)));
    }
    return 0;
  });
  const [hdmiCable, setHdmiCable] = useState<boolean>(false);

  // Nullable user-edit overrides: automatically inherit authenticated user profile until edited
  const [nameOverride, setNameOverride] = useState<string | null>(null);
  const [emailOverride, setEmailOverride] = useState<string | null>(null);
  const [phoneOverride, setPhoneOverride] = useState<string | null>(null);
  const [areaOverride, setAreaOverride] = useState<string | null>(null);
  const [addressOverride, setAddressOverride] = useState<string | null>(null);
  const [pincodeOverride, setPincodeOverride] = useState<string | null>(null);

  const fullName = nameOverride ?? currentUser?.name ?? '';
  const email = emailOverride ?? currentUser?.email ?? '';
  const phone = phoneOverride ?? currentUser?.phone ?? '';
  const deliveryArea = areaOverride ?? currentUser?.preferred_area ?? 'Rajarampuri';
  const address = addressOverride ?? currentUser?.address ?? '';
  const areaObj = KOLHAPUR_AREAS.find((a) => a.name === deliveryArea);
  const pincode = pincodeOverride ?? areaObj?.pincode ?? '416008';

  const [idFilePreview, setIdFilePreview] = useState<string>('');
  const [gpsLocation, setGpsLocation] = useState<GpsLocation | null>(null);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string>('');
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const gamesCatalog = (hydrated ? storeGames : INITIAL_GAMES).filter((g) => g.is_available);

  const activePlan: Plan = useMemo(
    () => ({
      id: `hours-${selectedHours}`,
      tier: 'standard',
      hours: selectedHours,
      price_inr: selectedHours * hourlyRate,
      is_active: true,
      tagline: `${selectedHours} Hours Session`,
    }),
    [selectedHours, hourlyRate]
  );

  const monthOverview = useMemo(() => {
    return calculateMonthOverview(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      activePlan,
      existingBookings,
      consoles,
      blockedDates,
      [],
      new Date(nowMs),
      bufferMinutes,
      startHour,
      endHour,
      settings.max_advance_days
    );
  }, [
    selectedDate,
    activePlan,
    existingBookings,
    consoles,
    blockedDates,
    nowMs,
    bufferMinutes,
    startHour,
    endHour,
    settings.max_advance_days,
  ]);

  const daySlots = useMemo(() => {
    return calculateDaySlots(
      selectedDate,
      activePlan,
      existingBookings,
      consoles,
      bufferMinutes,
      startHour,
      endHour,
      new Date(nowMs),
      blockedDates
    );
  }, [
    selectedDate,
    activePlan,
    existingBookings,
    consoles,
    bufferMinutes,
    startHour,
    endHour,
    nowMs,
    blockedDates,
  ]);

  // Pre-select ?hour= query parameter if valid and no manual override yet
  const selectedSlot = useMemo(() => {
    if (selectedSlotOverride) return selectedSlotOverride;
    const hourParam = searchParams.get('hour');
    if (hourParam && !isNaN(Number(hourParam))) {
      const targetHour = Number(hourParam);
      const matched = daySlots.find((s) => s.hour24 === targetHour && s.isAvailable);
      if (matched) return matched;
    }
    return null;
  }, [selectedSlotOverride, searchParams, daySlots]);

  const activeAddons = useMemo(() => {
    const list: { addon: Addon; qty: number }[] = [];
    if (controllerQty > 0) {
      const addon = INITIAL_ADDONS.find((a) => a.id === 'addon-controller')!;
      list.push({ addon, qty: controllerQty });
    }
    if (hdmiCable) {
      const addon = INITIAL_ADDONS.find((a) => a.id === 'addon-hdmi-ext')!;
      list.push({ addon, qty: 1 });
    }
    return list;
  }, [controllerQty, hdmiCable]);

  const priceDetails = useMemo(() => {
    return calculatePrice({
      hours: selectedHours,
      hourlyRate,
      extraControllerFee: controllerFeePerUnit,
      selectedAddons: activeAddons,
      deliveryAreaName: deliveryArea,
      isPeakDate: false,
      depositMode: settings.deposit_mode,
      depositAmount,
    });
  }, [
    selectedHours,
    hourlyRate,
    controllerFeePerUnit,
    activeAddons,
    deliveryArea,
    settings.deposit_mode,
    depositAmount,
  ]);

  const handleDetectLocation = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser. Please enter your address manually.');
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = Math.round(position.coords.accuracy);
        const mapUrl = `https://maps.google.com/?q=${lat},${lng}`;

        setGpsLocation({
          latitude: lat,
          longitude: lng,
          accuracy_meters: accuracy,
          maps_url: mapUrl,
        });
        setGpsLoading(false);

        if (!address.trim()) {
          setAddressOverride(`GPS Pin (${lat.toFixed(5)}, ${lng.toFixed(5)}) - Landmark / Flat No: `);
        }
      },
      (err) => {
        setGpsLoading(false);
        setGpsError(`Could not detect location: ${err.message}. Please enter address manually.`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleIdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setIdFilePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleGame = (game: Game) => {
    setErrorMsg('');
    if (selectedGameIds.includes(game.id)) {
      setSelectedGameIds(selectedGameIds.filter((id) => id !== game.id));
    } else {
      if (selectedGameIds.length >= 3) {
        setErrorMsg('You can select a maximum of 3 games per rental session.');
        return;
      }
      setSelectedGameIds([...selectedGameIds, game.id]);
    }
  };

  const validateStep = (step: number): boolean => {
    setErrorMsg('');
    if (step === 1) {
      if (selectedHours < 3) {
        setErrorMsg('Minimum rental duration is 3 hours.');
        return false;
      }
      if (!currentUser) {
        setErrorMsg('Please sign in with your email before proceeding to reserve a PS5 slot.');
        router.push(
          `/login?redirect=${encodeURIComponent(
            `/book?hours=${selectedHours}&controllers=${controllerQty}`
          )}`
        );
        return false;
      }
      return true;
    }
    if (step === 2) {
      if (!selectedSlot || !selectedSlot.isAvailable) {
        setErrorMsg('Please choose an available delivery start time slot on the calendar.');
        return false;
      }
      return true;
    }
    if (step === 3) {
      if (selectedGameIds.length === 0) {
        setErrorMsg('Please choose at least 1 game for your session.');
        return false;
      }
      return true;
    }
    if (step === 5) {
      if (!fullName.trim()) {
        setErrorMsg('Please enter your full name.');
        return false;
      }
      if (!email.trim() || !email.includes('@') || !email.includes('.')) {
        setErrorMsg('Please enter a valid email address.');
        return false;
      }
      if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
        setErrorMsg('Please enter a valid 10-digit WhatsApp/mobile number.');
        return false;
      }
      if (!address.trim() || address.trim().length < 5) {
        setErrorMsg('Please enter your complete delivery street address in Kolhapur.');
        return false;
      }
      if (!idFilePreview) {
        setErrorMsg('Please upload a photo of your ID document (Aadhaar / Licence / College ID).');
        return false;
      }
      return true;
    }
    if (step === 6) {
      if (!acceptedTerms) {
        setErrorMsg('You must agree to the Terms and Conditions to place a booking.');
        return false;
      }
      return true;
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 6));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinalSubmit = () => {
    if (!validateStep(6)) return;
    setIsSubmitting(true);

    try {
      const bookingCode = generateBookingCode();
      const chosenGames = gamesCatalog.filter((g) => selectedGameIds.includes(g.id));

      const newBooking: Booking = {
        id: generateClientId('b'),
        code: bookingCode,
        customer_id: currentUser ? currentUser.id : generateClientId('cust'),
        customer_name: fullName.trim(),
        customer_email: email.trim() || currentUser?.email,
        customer_phone: phone.trim(),
        console_id: selectedSlot?.assignedConsoleId || 'console-1',
        plan_name: `${selectedHours} Hours Session`,
        plan_tier: 'standard',
        plan_hours: selectedHours,
        start_at: selectedSlot!.startDate.toISOString(),
        end_at: selectedSlot!.endDate.toISOString(),
        hold_start: new Date(
          selectedSlot!.startDate.getTime() - bufferMinutes * 60000
        ).toISOString(),
        hold_end: new Date(
          selectedSlot!.endDate.getTime() + bufferMinutes * 60000
        ).toISOString(),
        delivery_area: deliveryArea,
        address: address.trim(),
        pincode,
        gps_location: gpsLocation || undefined,
        status: 'pending_payment',
        base_price_inr: priceDetails.basePrice,
        peak_surcharge_inr: priceDetails.peakSurcharge,
        addons_price_inr: priceDetails.addonsTotal,
        delivery_fee_inr: 0,
        total_inr: priceDetails.rentalTotal,
        deposit_inr: priceDetails.depositAmount,
        advance_inr: priceDetails.tokenAdvance,
        balance_due_inr: priceDetails.dueAtHandover,
        terms_version_id: 'v1',
        terms_accepted_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        games: chosenGames,
        addons: activeAddons.map((item) => ({
          addon_id: item.addon.id,
          name: item.addon.name,
          qty: item.qty,
          price_inr:
            (item.addon.id.includes('controller') ? controllerFeePerUnit : item.addon.price_inr) *
            item.qty,
        })),
        id_document_path: idFilePreview,
      };

      AppStore.saveBooking(newBooking);
      router.push(`/book/pay/${bookingCode}`);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to initialize booking. Please try again.');
      setIsSubmitting(false);
    }
  };

  const stepsLabels = [
    'Select Hours',
    'Date & Time',
    'Games',
    'Controllers',
    'Delivery & GPS',
    'Summary',
  ];

  const loginRedirectHref = `/login?redirect=${encodeURIComponent(
    `/book?hours=${selectedHours}&controllers=${controllerQty}`
  )}`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 md:pb-12">
      {/* Stepper */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          {stepsLabels.map((label, idx) => {
            const stepNum = idx + 1;
            const isCompleted = currentStep > stepNum;
            const isCurrent = currentStep === stepNum;

            return (
              <button
                key={label}
                type="button"
                disabled={stepNum >= currentStep}
                onClick={() => {
                  if (stepNum < currentStep) setCurrentStep(stepNum);
                }}
                className="flex flex-col items-center flex-1 disabled:cursor-default"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${
                    isCompleted
                      ? 'bg-[#2EE59D] text-[#06070B]'
                      : isCurrent
                      ? 'bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#06070B] shadow-lg ring-2 ring-white font-black'
                      : 'bg-white/5 border border-white/10 text-gray-500'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : stepNum}
                </div>
                <span
                  className={`text-[10px] sm:text-xs mt-1 font-medium hidden sm:block ${
                    isCurrent ? 'text-white font-bold' : 'text-[#8E97AD]'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-[#FFB020] to-[#22E5FF] h-full transition-all duration-300"
            style={{ width: `${((currentStep - 1) / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Customer Account Banner */}
      {hydrated && !currentUser ? (
        <div className="glass-panel p-5 sm:p-6 mb-6 border-[#22E5FF]/40 bg-gradient-to-r from-[#2F6BFF]/15 via-[#22E5FF]/10 to-transparent flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#22E5FF]/20 text-[#22E5FF] flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-black uppercase tracking-wider text-[#22E5FF] px-2 py-0.5 rounded bg-[#22E5FF]/15 border border-[#22E5FF]/30">
                Email Login Required
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-white mt-1.5">
                Sign in with your email to reserve your PS5 console
              </h3>
              <p className="text-xs text-[#BAC3D6] mt-0.5">
                Existing customers sign in instantly; new customers take 15 seconds to register.
              </p>
            </div>
          </div>
          <Link
            href={loginRedirectHref}
            className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-black text-[#06070B] bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] shadow-lg hover:scale-[1.02] transition-transform text-center shrink-0 flex items-center justify-center gap-2"
          >
            Sign In with Email <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : hydrated && currentUser ? (
        <div className="glass-panel px-5 py-3 mb-6 border-[#2EE59D]/30 bg-[#2EE59D]/5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-white">
            <span className="w-2 h-2 rounded-full bg-[#2EE59D] animate-pulse" />
            <span>
              Signed in as <strong className="text-[#2EE59D]">{currentUser.name}</strong> (
              <span className="font-mono">{currentUser.email}</span>
              {currentUser.phone ? ` • +91 ${currentUser.phone}` : ''})
            </span>
          </div>
          <Link href="/account" className="text-[11px] text-[#22E5FF] hover:underline">
            My Bookings →
          </Link>
        </div>
      ) : null}

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-[#FF4D6A]/50 text-[#FF4D6A] text-xs font-semibold flex items-center gap-2 shadow-lg">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 1 */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
              Step 1: Choose Rental Hours
            </h1>
            <p className="text-xs sm:text-sm text-[#8E97AD] mt-1">
              Flat ₹{hourlyRate}/hour. Base rental is 3 hours (₹{hourlyRate * 3}). Includes free
              delivery and full PS Plus game catalogue.
            </p>
          </div>

          <div className="glass-panel p-6 sm:p-8 border-[#FFB020]/40 max-w-2xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {[3, 4, 6, 8, 12, 24].map((h) => {
                const isSelected = selectedHours === h;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => {
                      setSelectedHours(h);
                      setSelectedSlotOverride(null);
                    }}
                    className={`p-4 rounded-xl text-center border transition-all flex flex-col items-center justify-center ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#06070B] font-black border-transparent shadow-lg scale-[1.03]'
                        : 'bg-white/[0.04] hover:bg-white/10 text-white border-white/10'
                    }`}
                  >
                    <span className="text-base font-extrabold">{h} Hours</span>
                    <span className="font-mono text-xs opacity-90 mt-0.5">
                      ₹{(h * hourlyRate).toLocaleString('en-IN')}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#8E97AD] block">Customize Hours:</span>
                <span className="text-xl font-extrabold text-white">{selectedHours} Hours</span>
                <span className="font-mono text-xs text-[#22E5FF] block">
                  Total Rental: ₹{(selectedHours * hourlyRate).toLocaleString('en-IN')} (@ ₹
                  {hourlyRate}/hr)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease hours"
                  onClick={() => {
                    setSelectedHours((h) => Math.max(3, h - 1));
                    setSelectedSlotOverride(null);
                  }}
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="font-mono font-black text-white text-xl w-8 text-center">
                  {selectedHours}
                </span>
                <button
                  type="button"
                  aria-label="Increase hours"
                  onClick={() => {
                    setSelectedHours((h) => Math.min(72, h + 1));
                    setSelectedSlotOverride(null);
                  }}
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/10 space-y-2 text-xs text-[#BAC3D6]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" />
                <span>1 Wireless Controller included free</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" />
                <span>Choose any 3 pre-installed PS Plus Extra or disc games</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" />
                <span>100% FREE doorstep delivery &amp; setup across Kolhapur</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" />
                <span>
                  Refundable security deposit:{' '}
                  <strong>₹{depositAmount.toLocaleString('en-IN')} only</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
              Step 2: Choose Delivery Date &amp; Slot
            </h1>
            <p className="text-xs sm:text-sm text-[#8E97AD] mt-1">
              Select a date on the calendar, then pick an available delivery start time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <MonthCalendar
                selectedDate={selectedDate}
                onSelectDate={(date) => {
                  setSelectedDate(date);
                  setSelectedSlotOverride(null);
                }}
                monthOverview={monthOverview}
              />
            </div>

            <div className="lg:col-span-7">
              <SlotPicker
                slots={daySlots}
                selectedSlot={selectedSlot}
                onSelectSlot={(slot) => setSelectedSlotOverride(slot)}
                planHours={selectedHours}
                startHour={startHour}
                endHour={endHour}
                bufferMinutes={bufferMinutes}
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
              Step 3: Select Up to 3 Games
            </h1>
            <p className="text-xs sm:text-sm text-[#8E97AD] mt-1">
              Selected:{' '}
              <strong className="font-mono text-[#FFB020]">{selectedGameIds.length} of 3</strong> •
              Pre-installed &amp; ready to play!
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {gamesCatalog.map((game) => {
              const isSelected = selectedGameIds.includes(game.id);

              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => toggleGame(game)}
                  aria-pressed={isSelected}
                  className={`glass-card p-3 text-left cursor-pointer relative overflow-hidden flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'border-[#FFB020] ring-2 ring-[#FFB020]/50 bg-[#FFB020]/10 scale-[1.01]'
                      : 'hover:border-white/25'
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-black/40 mb-2">
                    <Image
                      src={game.cover_url}
                      alt={game.title}
                      fill
                      sizes="(max-width: 640px) 45vw, 22vw"
                      className="object-cover"
                    />
                    {game.is_ps_plus && (
                      <div className="absolute top-2 left-2">
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-[#FFB020] text-[#06070B] flex items-center gap-0.5">
                          <Crown className="w-2.5 h-2.5" /> PS Plus
                        </span>
                      </div>
                    )}
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#2EE59D] text-[#06070B] flex items-center justify-center font-black text-xs shadow-md">
                        ✓
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-white line-clamp-1">{game.title}</h4>
                    <p className="text-[10px] text-[#8E97AD] mt-0.5">{game.genres[0]}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 4 */}
      {currentStep === 4 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
              Step 4: Extra Controllers &amp; Cables
            </h1>
            <p className="text-xs sm:text-sm text-[#8E97AD] mt-1">
              1 controller is included free. Add extra controllers for ₹{controllerFeePerUnit} each
              for 2–4 player multiplayer.
            </p>
          </div>

          <div className="space-y-4 max-w-2xl mx-auto">
            <div className="glass-panel p-6 flex items-center justify-between gap-4 border-[#FFB020]/30">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#FFB020]/15 border border-[#FFB020]/30 flex items-center justify-center text-[#FFB020] shrink-0">
                  <Gamepad2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Extra Wireless Controller</h4>
                  <p className="text-xs text-[#8E97AD] max-w-md">
                    For EA Sports FC, Tekken 8, and Mortal Kombat squad battles.
                  </p>
                  <span className="font-mono text-xs font-bold text-[#FFB020] mt-1 inline-block">
                    ₹{controllerFeePerUnit} each per session (Max 3 extra)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-2 rounded-xl shrink-0">
                <button
                  type="button"
                  aria-label="Decrease controllers"
                  onClick={() => setControllerQty((q) => Math.max(0, q - 1))}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                >
                  -
                </button>
                <span className="font-mono font-black text-white text-base w-4 text-center">
                  {controllerQty}
                </span>
                <button
                  type="button"
                  aria-label="Increase controllers"
                  onClick={() => setControllerQty((q) => Math.min(3, q + 1))}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            <label className="glass-panel p-6 flex items-center justify-between gap-4 cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#2EE59D] shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Long 3m 4K Braided HDMI Cable</h4>
                  <p className="text-xs text-[#8E97AD] max-w-md">
                    Helpful if your sofa or bed is far from the TV or power outlet.
                  </p>
                  <span className="font-mono text-xs font-bold text-[#2EE59D] mt-1 inline-block">
                    FREE
                  </span>
                </div>
              </div>

              <input
                type="checkbox"
                checked={hdmiCable}
                onChange={(e) => setHdmiCable(e.target.checked)}
                className="w-6 h-6 rounded accent-[#FFB020] cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}

      {/* STEP 5 */}
      {currentStep === 5 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
              Step 5: Delivery Details &amp; GPS Location
            </h1>
            <p className="text-xs sm:text-sm text-[#8E97AD] mt-1">
              100% Free doorstep delivery in Kolhapur. Share your GPS pin for fast arrival.
            </p>
          </div>

          <div className="glass-panel p-6 sm:p-8 space-y-5 max-w-2xl mx-auto">
            <div className="p-4 rounded-xl bg-gradient-to-r from-[#FFB020]/15 to-[#22E5FF]/15 border border-[#FFB020]/30">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-[#FFB020]" />
                    Share Your Doorstep Location
                  </h4>
                  <p className="text-xs text-[#BAC3D6] mt-0.5">
                    Help our technician reach your flat or hostel without wrong turns.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={gpsLoading}
                  className="px-4 py-2.5 rounded-xl text-xs font-black text-[#06070B] bg-[#FFB020] hover:bg-[#ffbe42] shadow-md flex items-center justify-center gap-1.5 transition-transform hover:scale-105 shrink-0"
                >
                  <MapPin className="w-4 h-4" />
                  {gpsLoading ? 'Detecting GPS...' : 'Share Current Location'}
                </button>
              </div>

              {gpsLocation && (
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-[#2EE59D] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> GPS Attached ({gpsLocation.latitude.toFixed(4)},{' '}
                    {gpsLocation.longitude.toFixed(4)})
                  </span>
                  <a
                    href={gpsLocation.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#22E5FF] underline text-[11px]"
                  >
                    View Map Pin ↗
                  </a>
                </div>
              )}

              {gpsError && <p className="mt-2 text-xs text-red-400">{gpsError}</p>}
            </div>

            {currentUser && (
              <div className="p-3 rounded-xl bg-[#2EE59D]/10 border border-[#2EE59D]/30 flex items-center justify-between text-xs">
                <span className="text-[#2EE59D] font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Account: {currentUser.name} ({currentUser.email})
                </span>
                <span className="text-[10px] text-[#8E97AD]">Pre-filled</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Full Name (as per ID) *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={fullName}
                  onChange={(e) => setNameOverride(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#22E5FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  placeholder="gamer@gmail.com"
                  value={email}
                  onChange={(e) => setEmailOverride(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#22E5FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  WhatsApp / Mobile *
                </label>
                <input
                  type="tel"
                  placeholder="+91 9822114455"
                  value={phone}
                  onChange={(e) => setPhoneOverride(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#22E5FF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Kolhapur Neighborhood *
                </label>
                <select
                  value={deliveryArea}
                  onChange={(e) => {
                    setAreaOverride(e.target.value);
                    setPincodeOverride(null);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#22E5FF]"
                >
                  {KOLHAPUR_AREAS.map((area) => (
                    <option key={area.name} value={area.name} className="bg-[#06070B]">
                      {area.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">Area Pincode</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincodeOverride(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#22E5FF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">
                Complete Street Address / Hostel / Landmark *
              </label>
              <textarea
                rows={2}
                placeholder="Flat / Room No, Building Name, Near Landmark, Kolhapur"
                value={address}
                onChange={(e) => setAddressOverride(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#22E5FF]"
              />
            </div>

            <div className="pt-3 border-t border-white/10">
              <label className="block text-xs font-bold text-white mb-1">
                Photo ID Upload (Aadhaar / Licence / College ID) *
              </label>
              <p className="text-[11px] text-[#8E97AD] mb-3">
                Used strictly to verify identity upon console delivery. Confidential &amp; purged
                after return.
              </p>

              {idFilePreview ? (
                <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10">
                  <Image
                    src={idFilePreview}
                    alt="Uploaded ID"
                    width={64}
                    height={64}
                    unoptimized
                    className="w-16 h-16 object-cover rounded-lg border border-white/15"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-[#2EE59D] flex items-center gap-1">
                      <FileCheck className="w-4 h-4" /> ID Photo Uploaded
                    </p>
                    <p className="text-[11px] text-[#8E97AD] mt-0.5">Ready for verification</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIdFilePreview('')}
                    className="text-xs text-red-400 hover:text-red-300 px-2 py-1"
                  >
                    Replace
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-white/15 hover:border-[#FFB020]/50 bg-white/5 cursor-pointer transition-colors">
                  <Upload className="w-8 h-8 text-[#FFB020] mb-2" />
                  <span className="text-xs font-bold text-white">
                    Click to browse or upload ID photo
                  </span>
                  <span className="text-[10px] text-[#8E97AD] mt-1">PNG, JPG, or PDF</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleIdUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 6 */}
      {currentStep === 6 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white">
              Step 6: Review &amp; Confirm Booking
            </h1>
            <p className="text-xs sm:text-sm text-[#8E97AD] mt-1">
              Verify your session hours, games, and security deposit before UPI advance payment.
            </p>
          </div>

          <div className="glass-panel p-6 sm:p-8 space-y-6 max-w-2xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-white/5 border border-white/5 text-xs">
              <div>
                <span className="text-[#8E97AD] block">Duration:</span>
                <span className="font-bold text-white">{selectedHours} Hours</span>
              </div>
              <div>
                <span className="text-[#8E97AD] block">Start Time:</span>
                <span className="font-mono font-bold text-[#FFB020]">
                  {selectedSlot?.timeStr} (
                  {selectedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })})
                </span>
              </div>
              <div>
                <span className="text-[#8E97AD] block">Controllers:</span>
                <span className="font-bold text-white">{controllerQty + 1} Wireless</span>
              </div>
              <div>
                <span className="text-[#8E97AD] block">Delivery:</span>
                <span className="font-bold text-[#2EE59D]">FREE ({deliveryArea})</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8E97AD] mb-2">
                Pre-Installed Games ({selectedGameIds.length}/3):
              </h4>
              <div className="flex flex-wrap gap-2">
                {gamesCatalog
                  .filter((g) => selectedGameIds.includes(g.id))
                  .map((g) => (
                    <span
                      key={g.id}
                      className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-white flex items-center gap-1.5"
                    >
                      <Gamepad2 className="w-3.5 h-3.5 text-[#FFB020]" />
                      {g.title}
                    </span>
                  ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#8E97AD] mb-3">
                Itemized Pricing Breakdown
              </h4>
              <div className="space-y-2 text-xs">
                {priceDetails.itemizedBreakdown.map((item, i) => (
                  <div key={i} className="flex justify-between items-center text-gray-300">
                    <div>
                      <span>{item.label}</span>
                      {item.description && (
                        <span className="text-[10px] text-gray-500 block">{item.description}</span>
                      )}
                    </div>
                    <span className="font-mono font-semibold text-white">
                      {item.amount === 0 ? 'FREE' : `₹${item.amount.toLocaleString('en-IN')}`}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-5 p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                <div className="flex justify-between items-center text-xs text-[#8E97AD]">
                  <span>Total Rental &amp; Deposit Value:</span>
                  <span className="font-mono font-bold text-white">
                    ₹{priceDetails.grandTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2.5 border-t border-white/10">
                  <div>
                    <span className="text-sm font-black text-[#2EE59D] block">
                      Booking Advance Due Now:
                    </span>
                    <span className="text-[10px] text-[#8E97AD]">
                      Pay ₹100 via UPI now to lock &amp; hold your PS5 slot
                    </span>
                  </div>
                  <span className="font-mono text-3xl font-black text-[#2EE59D]">₹100</span>
                </div>
                <div className="flex justify-between items-center text-xs pt-2.5 border-t border-white/5 text-[#22E5FF]">
                  <span>Balance Due at Doorstep Delivery:</span>
                  <span className="font-mono font-bold">
                    ₹{priceDetails.dueAtHandover.toLocaleString('en-IN')} (Cash / UPI)
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="w-5 h-5 rounded accent-[#FFB020] mt-0.5"
                />
                <div className="text-xs text-[#BAC3D6] leading-relaxed">
                  I agree to the{' '}
                  <Link href="/terms" target="_blank" className="text-[#FFB020] underline">
                    Terms &amp; Conditions
                  </Link>{' '}
                  of <strong>OO7 Gaming</strong>, confirm that I am 18+ years old, will provide a
                  power point &amp; TV/monitor, and understand that the{' '}
                  <strong>₹{depositAmount.toLocaleString('en-IN')} security deposit</strong> is 100%
                  refunded upon inspection at pickup.
                </div>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="mt-8 flex items-center justify-between gap-4 max-w-2xl mx-auto">
        {currentStep > 1 ? (
          <button
            type="button"
            onClick={prevStep}
            className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-300 flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        ) : (
          <div />
        )}

        {currentStep < 6 ? (
          <button
            type="button"
            onClick={nextStep}
            className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#06070B] font-black text-xs shadow-lg hover:scale-[1.02] flex items-center gap-2 transition-transform"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinalSubmit}
            disabled={isSubmitting}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] text-[#06070B] font-black text-sm shadow-xl hover:scale-[1.03] transition-transform"
          >
            {isSubmitting ? 'Holding Reservation...' : 'Hold Slot & Pay ₹100 Advance'}
          </button>
        )}
      </div>

      {/* Sticky Mobile Price Summary Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-3 bg-[#06070B]/95 backdrop-blur-xl border-t border-white/15 z-40 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-[#8E97AD] block">Advance Due Now:</span>
          <span className="font-mono text-lg font-black text-[#2EE59D]">₹100</span>
        </div>
        {currentStep < 6 ? (
          <button
            type="button"
            onClick={nextStep}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#06070B] text-xs font-black shadow-md"
          >
            Next Step →
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinalSubmit}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] text-[#06070B] text-xs font-black shadow-md"
          >
            {isSubmitting ? 'Holding...' : 'Pay ₹100 via UPI'}
          </button>
        )}
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={<div className="p-12 text-center text-[#8E97AD]">Loading booking wizard...</div>}
    >
      <BookingWizardContent />
    </Suspense>
  );
}
