import React, { useState, useEffect } from 'react';
import { Droplets, Home, Wrench, Building2, ChevronRight, ChevronLeft, Check, Calendar, Clock, Smartphone } from 'lucide-react';
import { createBooking, SERVICES, PROPERTY_TYPES, SQFT_RANGES, TIME_SLOTS, getServiceById } from '@crystal-wash/shared';

const SERVICE_ICONS = {
  house: Home,
  driveway: Wrench,
  deck: Home,
  commercial: Building2,
};

export default function BookingApp() {
  const [step, setStep] = useState(0);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingId, setBookingId] = useState(null);

  const [booking, setBooking] = useState({
    service: null,
    propertyType: '',
    sqft: '',
    date: '',
    time: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: '',
  });

  // PWA install detection — fires when the browser determines the site is installable
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
      setShowInstallBanner(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setShowInstallBanner(false);
    setInstallPrompt(null);
  };

  const update = (field, val) => setBooking(prev => ({ ...prev, [field]: val }));

  const canProceed = () => {
    if (step === 0) return booking.service !== null;
    if (step === 1) return booking.propertyType && booking.sqft;
    if (step === 2) return booking.date && booking.time;
    if (step === 3) return booking.name && booking.phone && booking.email && booking.address;
    return false;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const record = await createBooking(booking);
      setBookingId(record.id);
      setSubmitted(true);
    } catch (err) {
      alert('Booking failed to save. Please try again.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setStep(0);
    setSubmitted(false);
    setBookingId(null);
    setBooking({
      service: null, propertyType: '', sqft: '', date: '', time: '',
      name: '', phone: '', email: '', address: '', notes: '',
    });
  };

  const today = new Date().toISOString().split('T')[0];

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-emerald-600" strokeWidth={3} />
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 mb-2">Booking confirmed</h1>
          <p className="text-slate-600 mb-6">We'll reach out within 2 hours to confirm details and pricing.</p>
          <div className="bg-slate-50 rounded-lg p-4 text-left text-sm space-y-2 mb-6">
            <div className="flex justify-between"><span className="text-slate-500">Confirmation</span><span className="font-mono text-slate-900">{bookingId.slice(-8).toUpperCase()}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Service</span><span className="text-slate-900">{getServiceById(booking.service)?.name}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Date</span><span className="text-slate-900">{booking.date} • {booking.time}</span></div>
          </div>
          <button onClick={reset} className="w-full bg-sky-600 hover:bg-sky-700 text-white py-3 rounded-lg font-medium transition">
            Book another service
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {showInstallBanner && (
        <div className="bg-sky-600 text-white px-4 py-3 flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4" />
            <span>Install this app to your home screen</span>
          </div>
          <div className="flex gap-2">
            <button onClick={handleInstall} className="bg-white text-sky-700 px-3 py-1 rounded font-medium">Install</button>
            <button onClick={() => setShowInstallBanner(false)} className="text-white/80 px-2">Dismiss</button>
          </div>
        </div>
      )}

      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-semibold text-slate-900 leading-tight">Crystal Wash Pro</div>
              <div className="text-xs text-slate-500">Professional power washing</div>
            </div>
          </div>
          <a href="tel:5551234567" className="text-sm text-sky-600 font-medium hidden sm:block">(555) 123-4567</a>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 pt-6">
        <div className="flex items-center gap-2 mb-6">
          {['Service', 'Property', 'Schedule', 'Contact'].map((label, i) => (
            <React.Fragment key={i}>
              <div className={`flex items-center gap-2 ${i <= step ? 'text-sky-600' : 'text-slate-400'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${i < step ? 'bg-sky-600 text-white' : i === step ? 'bg-sky-100 text-sky-700 border-2 border-sky-600' : 'bg-slate-100 text-slate-400'}`}>
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className="text-xs font-medium hidden sm:block">{label}</span>
              </div>
              {i < 3 && <div className={`flex-1 h-px ${i < step ? 'bg-sky-600' : 'bg-slate-200'}`} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 pb-32">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
          {step === 0 && (
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 mb-1">What needs cleaning?</h2>
              <p className="text-slate-500 mb-6">Select the service you're booking.</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {SERVICES.map(s => {
                  const Icon = SERVICE_ICONS[s.id] || Home;
                  const selected = booking.service === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => update('service', s.id)}
                      className={`text-left p-4 rounded-xl border-2 transition ${selected ? 'border-sky-600 bg-sky-50' : 'border-slate-200 hover:border-slate-300'}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${selected ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900">{s.name}</div>
                          <div className="text-sm text-slate-500 mt-0.5">{s.desc}</div>
                          <div className="text-sm font-medium text-sky-600 mt-1">{s.priceLabel}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 mb-1">Tell us about the property</h2>
              <p className="text-slate-500 mb-6">This helps us give you an accurate quote.</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Property type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {PROPERTY_TYPES.map(t => (
                      <button
                        key={t}
                        onClick={() => update('propertyType', t)}
                        className={`py-2.5 px-3 rounded-lg border-2 text-sm font-medium transition ${booking.propertyType === t ? 'border-sky-600 bg-sky-50 text-sky-700' : 'border-slate-200 text-slate-700 hover:border-slate-300'}`}
                      >{t}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Approximate size</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SQFT_RANGES.map(t => (
                      <button
                        key={t}
                        onClick={() => update('sqft', t)}
                        className={`py-2.5 px-3 rounded-lg border-2 text-xs sm:text-sm font-medium transition ${booking.sqft === t ? 'border-sky-600 bg-sky-50 text-sky-700' : 'border-slate-200 text-slate-700 hover:border-slate-300'}`}
                      >{t}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 mb-1">When works for you?</h2>
              <p className="text-slate-500 mb-6">We'll confirm availability within 2 hours.</p>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" /> Preferred date
                  </label>
                  <input
                    type="date"
                    value={booking.date}
                    min={today}
                    onChange={e => update('date', e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> Preferred time window
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {TIME_SLOTS.map(t => (
                      <button
                        key={t}
                        onClick={() => update('time', t)}
                        className={`py-2.5 px-2 rounded-lg border-2 text-sm font-medium transition ${booking.time === t ? 'border-sky-600 bg-sky-50 text-sky-700' : 'border-slate-200 text-slate-700 hover:border-slate-300'}`}
                      >{t}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 mb-1">Your details</h2>
              <p className="text-slate-500 mb-6">So we know where to show up and how to reach you.</p>
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Full name</label>
                    <input type="text" value={booking.name} onChange={e => update('name', e.target.value)} placeholder="Jane Smith" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
                    <input type="tel" value={booking.phone} onChange={e => update('phone', e.target.value)} placeholder="(555) 123-4567" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input type="email" value={booking.email} onChange={e => update('email', e.target.value)} placeholder="jane@example.com" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Service address</label>
                  <input type="text" value={booking.address} onChange={e => update('address', e.target.value)} placeholder="123 Oak Street, Dallas, TX 75201" className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Notes (optional)</label>
                  <textarea value={booking.notes} onChange={e => update('notes', e.target.value)} placeholder="Gate code, pets, areas of focus, etc." rows={3} className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:border-sky-600 focus:ring-2 focus:ring-sky-100 outline-none resize-none" />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="px-4 py-2.5 text-slate-600 font-medium disabled:opacity-30 flex items-center gap-1">
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          {step < 3 ? (
            <button onClick={() => setStep(s => s + 1)} disabled={!canProceed()} className="bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-1 transition">
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={!canProceed() || submitting} className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white px-6 py-2.5 rounded-lg font-medium flex items-center gap-1 transition">
              {submitting ? 'Submitting...' : 'Confirm booking'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
