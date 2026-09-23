'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Gamepad2,
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Upload,
  Shield,
  FileCheck,
  AlertCircle,
  Plus,
  Minus,
  Navigation,
  Crown,
  Phone,
  User,
} from 'lucide-react';
import { Addon, Booking, Game, Plan, PlanTier, GpsLocation, CustomerUser } from '../../lib/types';
import { AppStore, generateBookingCode } from '../../lib/store';
import {
  INITIAL_PLANS,
  INITIAL_GAMES,
  INITIAL_ADDONS,
  KOLHAPUR_AREAS,
  DEFAULT_SETTINGS,
} from '../../lib/kolhapur-data';
import { calculatePrice } from '../../lib/pricing';
import { calculateDaySlots, calculateMonthOverview, DaySlot } from '../../lib/availability';
import MonthCalendar from '../../components/calendar/month-calendar';
import SlotPicker from '../../components/calendar/slot-picker';

function BookingWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Wizard Step (1 to 6)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: Hours Selection (Base 3 hours, ₹200/hr)
  const [selectedHours, setSelectedHours] = useState<number>(3);

  // Step 2: Date & Slot
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1); // default tomorrow
    return d;
  });
  const [selectedSlot, setSelectedSlot] = useState<DaySlot | null>(null);

  // Step 3: Games (up to 3)
  const [selectedGameIds, setSelectedGameIds] = useState<string[]>([
    'game-ghost-tsushima',
    'game-ea-fc',
  ]);

  // Step 4: Add-ons (Controller ₹100, HDMI Free)
  const [controllerQty, setControllerQty] = useState<number>(0);
  const [hdmiCable, setHdmiCable] = useState<boolean>(false);

  // Customer Auth
  const [currentUser, setCurrentUser] = useState<CustomerUser | null>(null);

  // Step 5: Customer Details, Delivery & GPS
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [deliveryArea, setDeliveryArea] = useState<string>('Rajarampuri');
  const [address, setAddress] = useState<string>('');
  const [pincode, setPincode] = useState<string>('416008');
  const [idFilePreview, setIdFilePreview] = useState<string>('');
  const [gpsLocation, setGpsLocation] = useState<GpsLocation | null>(null);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string>('');

  // Step 6: Terms
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Load authenticated customer session
  useEffect(() => {
    const user = AppStore.getCurrentUser();
    setCurrentUser(user);
    if (user) {
      setFullName(user.name);
      if (user.email) setEmail(user.email);
      if (user.phone) setPhone(user.phone);
      if (user.preferred_area) setDeliveryArea(user.preferred_area);
      if (user.address) setAddress(user.address);
    }
  }, []);

  // Handle URL query parameters
  useEffect(() => {
    const hoursParam = searchParams.get('hours');
    if (hoursParam && !isNaN(Number(hoursParam))) {
      setSelectedHours(Math.max(3, Number(hoursParam)));
    }
    const gameParam = searchParams.get('game');
    if (gameParam && INITIAL_GAMES.some((g) => g.id === gameParam)) {
      setSelectedGameIds((prev) => Array.from(new Set([...prev, gameParam])).slice(0, 3));
    }
  }, [searchParams]);

  // Auto-sync pincode when area changes
  useEffect(() => {
    const area = KOLHAPUR_AREAS.find((a) => a.name === deliveryArea);
    if (area) {
      setPincode(area.pincode);
    }
  }, [deliveryArea]);

  // Active Plan representation for availability engine
  const activePlan: Plan = useMemo(
    () => ({
      id: `hours-${selectedHours}`,
      tier: 'standard',
      hours: selectedHours,
      price_inr: selectedHours * 200,
      is_active: true,
      tagline: `${selectedHours} Hours Session`,
    }),
    [selectedHours]
  );

  // Availability engine checks
  const existingBookings = useMemo(() => AppStore.getBookings(), []);
  const consoles = useMemo(() => AppStore.getConsoles(), []);
  const blockedDates = useMemo(() => AppStore.getBlockedDates(), []);

  const monthOverview = useMemo(() => {
    return calculateMonthOverview(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      activePlan,
      existingBookings,
      consoles,
      blockedDates
    );
  }, [selectedDate, activePlan, existingBookings, consoles, blockedDates]);

  const daySlots = useMemo(() => {
    return calculateDaySlots(
      selectedDate,
      activePlan,
      existingBookings,
      consoles,
      60,
      10,
      20
    );
  }, [selectedDate, activePlan, existingBookings, consoles]);

  // Selected add-ons format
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

  // Pricing calculation
  const priceDetails = useMemo(() => {
    return calculatePrice({
      hours: selectedHours,
      selectedAddons: activeAddons,
      deliveryAreaName: deliveryArea,
      isPeakDate: false,
      depositMode: DEFAULT_SETTINGS.deposit_mode,
      depositAmount: DEFAULT_SETTINGS.default_deposit_inr, // ₹1,000
    });
  }, [selectedHours, activeAddons, deliveryArea]);

  // GPS Location detector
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

        const locationData: GpsLocation = {
          latitude: lat,
          longitude: lng,
          accuracy_meters: accuracy,
          maps_url: mapUrl,
        };

        setGpsLocation(locationData);
        setGpsLoading(false);

        // Prepend coordinates to address field if empty or append note
        if (!address.trim()) {
          setAddress(`GPS Pin (${lat.toFixed(5)}, ${lng.toFixed(5)}) - Landmark / Flat No: `);
        }
      },
      (err) => {
        setGpsLoading(false);
        setGpsError(`Could not detect location: ${err.message}. Please enter address manually.`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Handle ID document file upload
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

  // Game selection toggle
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

  // Step validation
  const validateStep = (step: number): boolean => {
    setErrorMsg('');
    if (step === 1) {
      if (selectedHours < 3) {
        setErrorMsg('Minimum rental duration is 3 hours.');
        return false;
      }
      if (!currentUser) {
        setErrorMsg('Please connect your mobile number before proceeding to book a console.');
        router.push(`/login?redirect=/book?hours=${selectedHours}`);
        return false;
      }
      return true;
    }
    if (step === 2) {
      if (!selectedSlot) {
        setErrorMsg('Please choose an available start time slot on the calendar.');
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
      if (!phone.trim() || phone.trim().length < 10) {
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

  // Final submission: create pending booking & redirect to pay
  const handleFinalSubmit = () => {
    if (!validateStep(6)) return;
    setIsSubmitting(true);

    try {
      const bookingCode = generateBookingCode();
      const chosenGames = INITIAL_GAMES.filter((g) => selectedGameIds.includes(g.id));

      const newBooking: Booking = {
        id: `b-${Date.now()}`,
        code: bookingCode,
        customer_id: currentUser ? currentUser.id : `cust-${Date.now()}`,
        customer_name: fullName.trim(),
        customer_email: email.trim() || (currentUser ? currentUser.email : undefined),
        customer_phone: phone.trim(),
        console_id: selectedSlot?.assignedConsoleId || 'console-1',
        plan_name: `${selectedHours} Hours Session`,
        plan_tier: 'standard',
        plan_hours: selectedHours,
        start_at: selectedSlot!.startDate.toISOString(),
        end_at: selectedSlot!.endDate.toISOString(),
        hold_start: new Date(selectedSlot!.startDate.getTime() - 60 * 60000).toISOString(),
        hold_end: new Date(selectedSlot!.endDate.getTime() + 60 * 60000).toISOString(),
        delivery_area: deliveryArea,
        address: address.trim(),
        pincode: pincode,
        gps_location: gpsLocation || undefined,
        status: 'pending_payment',
        base_price_inr: priceDetails.basePrice,
        peak_surcharge_inr: priceDetails.peakSurcharge,
        addons_price_inr: priceDetails.addonsTotal,
        delivery_fee_inr: 0, // Free delivery
        total_inr: priceDetails.rentalTotal,
        deposit_inr: priceDetails.depositAmount, // ₹1,000
        advance_inr: priceDetails.tokenAdvance, // ₹100 advance token
        balance_due_inr: priceDetails.dueAtHandover, // remaining balance due at doorstep delivery
        terms_version_id: 'v1',
        terms_accepted_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        games: chosenGames,
        addons: activeAddons.map((item) => ({
          addon_id: item.addon.id,
          name: item.addon.name,
          qty: item.qty,
          price_inr: (item.addon.id.includes('controller') ? 100 : item.addon.price_inr) * item.qty,
        })),
        id_document_path: idFilePreview,
      };

      // Save to AppStore
      AppStore.saveBooking(newBooking);

      // Redirect to payment instructions page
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Stepper Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          {stepsLabels.map((label, idx) => {
            const stepNum = idx + 1;
            const isCompleted = currentStep > stepNum;
            const isCurrent = currentStep === stepNum;

            return (
              <div
                key={label}
                className="flex flex-col items-center flex-1 cursor-pointer"
                onClick={() => {
                  if (stepNum < currentStep) setCurrentStep(stepNum);
                }}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isCompleted
                      ? 'bg-[#2EE59D] text-[#07090F]'
                      : isCurrent
                      ? 'bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#07090F] shadow-lg shadow-[#FFB020]/30 ring-2 ring-white font-black'
                      : 'bg-white/5 border border-white/10 text-gray-500'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : stepNum}
                </div>
                <span
                  className={`text-[10px] sm:text-xs mt-1 font-medium hidden sm:block ${
                    isCurrent ? 'text-white font-bold' : 'text-gray-400'
                  }`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-gradient-to-r from-[#FFB020] to-[#22E5FF] h-full transition-all duration-300"
            style={{ width: `${((currentStep - 1) / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Customer Mobile Login Prompt Banner */}
      {!currentUser ? (
        <div className="glass-panel p-5 sm:p-6 mb-6 border-[#22E5FF]/40 bg-gradient-to-r from-[#2F6BFF]/15 via-[#22E5FF]/10 to-transparent flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#22E5FF]/20 text-[#22E5FF] flex items-center justify-center shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#22E5FF] px-2 py-0.5 rounded bg-[#22E5FF]/15 border border-[#22E5FF]/30">
                  Mobile Login Required
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-white">
                Connect your mobile number to reserve your PS5 console
              </h3>
              <p className="text-xs text-gray-300 mt-0.5">
                Existing customers log in with OTP; new customers get instant sign-up with free Kolhapur doorstep delivery.
              </p>
            </div>
          </div>
          <Link
            href={`/login?redirect=/book?hours=${selectedHours}`}
            className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-black text-[#07090F] bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] shadow-lg shadow-[#2EE59D]/25 hover:scale-[1.02] transition-transform text-center shrink-0 flex items-center justify-center gap-2"
          >
            Connect Mobile & Login <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="glass-panel px-5 py-3 mb-6 border-[#2EE59D]/30 bg-[#2EE59D]/5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-white">
            <span className="w-2 h-2 rounded-full bg-[#2EE59D] animate-pulse" />
            <span>Connected Mobile: <strong className="text-[#2EE59D]">{currentUser.name}</strong> (+91 {currentUser.phone})</span>
          </div>
          <Link href="/account" className="text-[11px] text-[#22E5FF] hover:underline">
            View My Profile →
          </Link>
        </div>
      )}

      {/* Error Alert Box */}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-[#FF4D6A]/50 text-[#FF4D6A] text-xs font-semibold flex items-center gap-2 shadow-lg">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ================= STEP 1: SELECT HOURS ================= */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Step 1: Choose Rental Hours
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Flat ₹200 per hour. Base rental is 3 hours (₹600). Includes free delivery and full PS Plus game catalogue.
            </p>
          </div>

          <div className="glass-panel p-6 sm:p-8 border-[#FFB020]/40 max-w-2xl mx-auto">
            {/* Hour presets */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {[3, 4, 6, 8, 12, 24].map((h) => {
                const isSelected = selectedHours === h;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setSelectedHours(h)}
                    className={`p-4 rounded-xl text-center border transition-all flex flex-col items-center justify-center ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#07090F] font-black border-transparent shadow-lg scale-105'
                        : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
                    }`}
                  >
                    <span className="text-base font-extrabold">{h} Hours</span>
                    <span className="text-xs opacity-90 mt-0.5">₹{h * 200}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Hours Stepper */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 block">Or Customize Hours:</span>
                <span className="text-xl font-black text-white">{selectedHours} Hours</span>
                <span className="text-xs text-[#22E5FF] block">
                  Total Rental: ₹{selectedHours * 200} (@ ₹200/hr)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedHours((h) => Math.max(3, h - 1))}
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-lg flex items-center justify-center"
                  title="Decrease hours"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <span className="font-black text-white text-xl w-8 text-center">
                  {selectedHours}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedHours((h) => Math.min(72, h + 1))}
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-lg flex items-center justify-center"
                  title="Increase hours"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Features summary */}
            <div className="mt-6 pt-6 border-t border-white/10 space-y-2 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" />
                <span>1 DualSense Wireless Controller included free</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" />
                <span>Choose any 3 games (including top PS Plus Extra/Deluxe blockbusters)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" />
                <span>100% FREE doorstep delivery across all of Kolhapur</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2EE59D]" />
                <span>Refundable security deposit: <strong>₹1,000 only</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= STEP 2: DATE & TIME ================= */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Step 2: Choose Delivery Date & Slot
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Select date on the calendar, then choose an available delivery start time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <MonthCalendar
                selectedDate={selectedDate}
                onSelectDate={(date) => {
                  setSelectedDate(date);
                  setSelectedSlot(null);
                }}
                monthOverview={monthOverview}
              />
            </div>

            <div className="lg:col-span-7">
              <SlotPicker
                slots={daySlots}
                selectedSlot={selectedSlot}
                onSelectSlot={setSelectedSlot}
                planHours={selectedHours}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= STEP 3: SELECT GAMES ================= */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Step 3: Select Up to 3 Games
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Currently Selected: <strong className="text-[#FFB020]">{selectedGameIds.length} of 3</strong> • Pre-installed & ready to play!
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {INITIAL_GAMES.map((game) => {
              const isSelected = selectedGameIds.includes(game.id);

              return (
                <div
                  key={game.id}
                  onClick={() => toggleGame(game)}
                  className={`glass-card p-3 cursor-pointer relative overflow-hidden flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'border-[#FFB020] ring-2 ring-[#FFB020]/50 bg-[#FFB020]/10 scale-[1.01]'
                      : 'hover:border-white/20'
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full rounded-lg overflow-hidden bg-black/40 mb-2">
                    <img
                      src={game.cover_url}
                      alt={game.title}
                      className="w-full h-full object-cover"
                    />
                    {game.is_ps_plus && (
                      <div className="absolute top-2 left-2">
                        <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-[#FFB020] text-[#07090F] flex items-center gap-0.5">
                          <Crown className="w-2.5 h-2.5" /> PS Plus
                        </span>
                      </div>
                    )}
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#2EE59D] text-[#07090F] flex items-center justify-center font-black text-xs shadow-md">
                        ✓
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-white line-clamp-1">
                      {game.title}
                    </h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">{game.genres[0]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= STEP 4: CONTROLLERS & ADDONS ================= */}
      {currentStep === 4 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Step 4: Extra DualSense Controllers
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              1 controller is included free. Add extra controllers for ₹100 each to play 2-4 player multiplayer.
            </p>
          </div>

          <div className="space-y-4 max-w-2xl mx-auto">
            {/* Extra Controllers Box */}
            <div className="glass-panel p-6 flex items-center justify-between border-[#FFB020]/30">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#FFB020]/15 border border-[#FFB020]/30 flex items-center justify-center text-[#FFB020]">
                  <Gamepad2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Extra DualSense Controller</h4>
                  <p className="text-xs text-gray-400 max-w-md">
                    Original Sony DualSense wireless controller for FIFA, Tekken, and Mortal Kombat squad battles.
                  </p>
                  <span className="text-xs font-bold text-[#FFB020] mt-1 inline-block">
                    ₹100 each per session (Max 3 extra)
                  </span>
                </div>
              </div>

              {/* Counter */}
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-2 rounded-xl">
                <button
                  type="button"
                  onClick={() => setControllerQty((q) => Math.max(0, q - 1))}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                >
                  -
                </button>
                <span className="font-black text-white text-base w-4 text-center">
                  {controllerQty}
                </span>
                <button
                  type="button"
                  onClick={() => setControllerQty((q) => Math.min(3, q + 1))}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            {/* Long HDMI Cable (Free) */}
            <div className="glass-panel p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#2EE59D]">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Long 3m 4K Braided HDMI Cable</h4>
                  <p className="text-xs text-gray-400 max-w-md">
                    Useful if your sofa or bed is far from the television or power socket.
                  </p>
                  <span className="text-xs font-bold text-[#2EE59D] mt-1 inline-block">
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
            </div>
          </div>
        </div>
      )}

      {/* ================= STEP 5: DELIVERY & GPS LOCATION ================= */}
      {currentStep === 5 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Step 5: Delivery Details & GPS Location
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              100% Free doorstep delivery in Kolhapur. Tap &quot;Share Current Location&quot; for instant GPS accuracy.
            </p>
          </div>

          <div className="glass-panel p-6 sm:p-8 space-y-5 max-w-2xl mx-auto">
            {/* GPS Share Location Button */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-[#FFB020]/15 to-[#22E5FF]/15 border border-[#FFB020]/30">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-[#FFB020]" />
                    Share Your Doorstep Location
                  </h4>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Help our technician arrive directly at your home/hostel without wrong turns.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={gpsLoading}
                  className="px-4 py-2.5 rounded-xl text-xs font-black text-[#07090F] bg-[#FFB020] hover:bg-[#ffbe42] shadow-md flex items-center justify-center gap-1.5 transition-transform hover:scale-105 shrink-0"
                >
                  <MapPin className="w-4 h-4" />
                  {gpsLoading ? 'Detecting GPS...' : '📍 Share Current Location'}
                </button>
              </div>

              {gpsLocation && (
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-[#2EE59D] font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> GPS Coordinates Attached ({gpsLocation.latitude.toFixed(4)}, {gpsLocation.longitude.toFixed(4)})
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

              {gpsError && (
                <p className="mt-2 text-xs text-red-400">{gpsError}</p>
              )}
            </div>

            {currentUser && (
              <div className="p-3 rounded-xl bg-[#2EE59D]/10 border border-[#2EE59D]/30 flex items-center justify-between text-xs">
                <span className="text-[#2EE59D] font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Connected Account: {currentUser.name} (✉️ {currentUser.email})
                </span>
                <span className="text-[10px] text-gray-400">Pre-filled</span>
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
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FFB020]"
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
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FFB020]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  WhatsApp / Mobile Number *
                </label>
                <input
                  type="tel"
                  placeholder="+91 9822114455"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FFB020]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Kolhapur Delivery Neighborhood *
                </label>
                <select
                  value={deliveryArea}
                  onChange={(e) => setDeliveryArea(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FFB020]"
                >
                  {KOLHAPUR_AREAS.map((area) => (
                    <option key={area.name} value={area.name} className="bg-[#07090F]">
                      {area.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1">
                  Area Pincode
                </label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FFB020]"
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
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FFB020]"
              />
            </div>

            {/* ID Document Upload Box */}
            <div className="pt-3 border-t border-white/10">
              <label className="block text-xs font-bold text-white mb-1">
                Photo ID Upload (Aadhaar / Licence / College ID) *
              </label>
              <p className="text-[11px] text-gray-400 mb-3">
                Used strictly to verify identity upon console delivery. Confidential &amp; purged after return.
              </p>

              {idFilePreview ? (
                <div className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10">
                  <img
                    src={idFilePreview}
                    alt="Uploaded ID"
                    className="w-16 h-16 object-cover rounded-lg border border-white/15"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-[#2EE59D] flex items-center gap-1">
                      <FileCheck className="w-4 h-4" /> ID Photo Uploaded
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">Ready for verification</p>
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
                  <span className="text-[10px] text-gray-400 mt-1">PNG, JPG, or PDF</span>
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

      {/* ================= STEP 6: SUMMARY & CONFIRMATION ================= */}
      {currentStep === 6 && (
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto mb-6">
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Step 6: Review & Confirm Booking
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Verify your session hours, games, and security deposit before payment.
            </p>
          </div>

          <div className="glass-panel p-6 sm:p-8 space-y-6 max-w-2xl mx-auto">
            {/* Session Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-white/5 border border-white/5 text-xs">
              <div>
                <span className="text-gray-400 block">Duration:</span>
                <span className="font-bold text-white">{selectedHours} Hours</span>
              </div>
              <div>
                <span className="text-gray-400 block">Start Time:</span>
                <span className="font-bold text-[#FFB020]">
                  {selectedSlot?.timeStr} ({selectedDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })})
                </span>
              </div>
              <div>
                <span className="text-gray-400 block">Controllers:</span>
                <span className="font-bold text-white">{controllerQty + 1} DualSense</span>
              </div>
              <div>
                <span className="text-gray-400 block">Delivery:</span>
                <span className="font-bold text-[#2EE59D]">FREE ({deliveryArea})</span>
              </div>
            </div>

            {/* Games chosen */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Pre-Installed Games ({selectedGameIds.length}/3):
              </h4>
              <div className="flex flex-wrap gap-2">
                {INITIAL_GAMES.filter((g) => selectedGameIds.includes(g.id)).map((g) => (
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

            {/* Price Breakdown */}
            <div className="pt-4 border-t border-white/10">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                Itemized Pricing Breakdown
              </h4>
              <div className="space-y-2 text-xs">
                {priceDetails.itemizedBreakdown.map((item, i) => (
                  <div key={i} className="flex justify-between items-center text-gray-300">
                    <div>
                      <span>{item.label}</span>
                      {item.description && (
                        <span className="text-[10px] text-gray-500 block">
                          {item.description}
                        </span>
                      )}
                    </div>
                    <span className="font-semibold text-white">
                      {item.amount === 0 ? 'FREE' : `₹${item.amount}`}
                    </span>
                  </div>
                ))}
              </div>

              {/* ₹100 Booking Token Advance Box */}
              <div className="mt-5 p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
                <div className="flex justify-between items-center text-xs text-gray-400">
                  <span>Total Rental & Deposit Value:</span>
                  <span className="font-mono font-bold text-white">₹{priceDetails.grandTotal}</span>
                </div>
                <div className="flex justify-between items-center pt-2.5 border-t border-white/10">
                  <div>
                    <span className="text-sm font-black text-[#2EE59D] block">Booking Advance Due Now:</span>
                    <span className="text-[10px] text-gray-400">Pay only ₹100 via UPI now to lock & hold your PS5 slot</span>
                  </div>
                  <span className="text-3xl font-black text-[#2EE59D]">
                    ₹100
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs pt-2.5 border-t border-white/5 text-[#22E5FF]">
                  <span>Balance Due at Doorstep Delivery:</span>
                  <span className="font-mono font-bold">₹{priceDetails.dueAtHandover} (Cash / UPI)</span>
                </div>
              </div>
            </div>

            {/* Terms checkbox */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="w-5 h-5 rounded accent-[#FFB020] mt-0.5"
                />
                <div className="text-xs text-gray-300 leading-relaxed">
                  I agree to the{' '}
                  <Link href="/terms" target="_blank" className="text-[#FFB020] underline">
                    Terms & Conditions
                  </Link>{' '}
                  of <strong>OO7 Gaming</strong>, confirm that I am 18+ years old, will provide a power point &amp; TV, and understand that the <strong>₹1,000 security deposit</strong> is 100% refunded immediately upon inspection at pickup.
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
            className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#07090F] font-black text-xs shadow-lg hover:scale-[1.02] flex items-center gap-2 transition-transform"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinalSubmit}
            disabled={isSubmitting}
            className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] text-[#07090F] font-black text-sm shadow-xl hover:scale-[1.03] transition-transform"
          >
            {isSubmitting ? 'Holding Reservation...' : 'Hold Slot & Pay ₹100 Advance'}
          </button>
        )}
      </div>

      {/* Sticky Mobile Price Summary Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 p-3 bg-[#07090F]/95 backdrop-blur-xl border-t border-white/15 z-40 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-gray-400 block">Advance Due Now:</span>
          <span className="text-lg font-black text-[#2EE59D]">
            ₹100
          </span>
        </div>
        {currentStep < 6 ? (
          <button
            type="button"
            onClick={nextStep}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FFB020] to-[#22E5FF] text-[#07090F] text-xs font-black shadow-md"
          >
            Next Step →
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinalSubmit}
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#2EE59D] to-[#22E5FF] text-[#07090F] text-xs font-black shadow-md"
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
    <Suspense fallback={<div className="p-12 text-center text-gray-400">Loading booking wizard...</div>}>
      <BookingWizardContent />
    </Suspense>
  );
}
