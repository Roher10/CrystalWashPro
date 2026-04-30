import React, { useState, useEffect } from 'react';
import { Droplets, LayoutDashboard, Calendar, Users, DollarSign, Search, Phone, Mail, MapPin, Clock, CheckCircle2, XCircle, AlertCircle, ChevronRight, X, Filter, Lock } from 'lucide-react';
import { loadBookings, loadClients, updateBookingStatus, BOOKING_STATUSES } from '@crystal-wash/shared';

// Simple client-side password gate. Replace with real auth (Supabase/Auth0) before production.
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'change-me';
const AUTH_KEY = 'cwp_admin_auth';

function AuthGate({ onAuth }) {
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem(AUTH_KEY, '1');
      onAuth();
    } else {
      setError('Incorrect password');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-8">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-5 h-5 text-slate-600" />
        </div>
        <h1 className="text-xl font-semibold text-slate-900 text-center mb-1">Admin access</h1>
        <p className="text-sm text-slate-500 text-center mb-6">Enter the admin password to continue.</p>
        <input
          type="password"
          value={pw}
          onChange={e => { setPw(e.target.value); setError(''); }}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="Password"
          autoFocus
          className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100 mb-3"
        />
        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
        <button onClick={submit} className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-lg font-medium">
          Sign in
        </button>
      </div>
    </div>
  );
}

export default function ManagementPlatform() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(AUTH_KEY) === '1');
  const [view, setView] = useState('dashboard');
  const [bookings, setBookings] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadData = async () => {
    setLoading(true);
    try {
      const [b, c] = await Promise.all([loadBookings(), loadClients()]);
      setBookings(b);
      setClients(c);
    } catch (err) {
      console.error('Failed to load data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authed) return;
    loadData();
    const interval = setInterval(loadData, 8000);
    return () => clearInterval(interval);
  }, [authed]);

  if (!authed) return <AuthGate onAuth={() => setAuthed(true)} />;

  const handleStatusUpdate = async (id, status, price = null) => {
    await updateBookingStatus(id, status, price);
    await loadData();
    setSelectedBooking(null);
  };

  const pending = bookings.filter(b => b.status === BOOKING_STATUSES.PENDING).length;
  const confirmed = bookings.filter(b => b.status === BOOKING_STATUSES.CONFIRMED).length;
  const completed = bookings.filter(b => b.status === BOOKING_STATUSES.COMPLETED).length;
  const revenue = bookings.filter(b => b.status === BOOKING_STATUSES.COMPLETED).reduce((sum, b) => sum + (Number(b.price) || 0), 0);

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = !search || b.name?.toLowerCase().includes(search.toLowerCase()) || b.address?.toLowerCase().includes(search.toLowerCase()) || b.email?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredClients = clients.filter(c => !search || c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase()));

  const statusColor = (s) => ({
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    confirmed: 'bg-sky-50 text-sky-700 border-sky-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  }[s] || 'bg-slate-100 text-slate-600 border-slate-200');

  const StatusIcon = ({ status, className = 'w-4 h-4' }) => {
    if (status === 'pending') return <AlertCircle className={className} />;
    if (status === 'confirmed') return <Clock className={className} />;
    if (status === 'completed') return <CheckCircle2 className={className} />;
    return <XCircle className={className} />;
  };

  const upcomingByDate = bookings
    .filter(b => b.status !== 'cancelled' && b.status !== 'completed' && b.date)
    .reduce((acc, b) => {
      acc[b.date] = acc[b.date] || [];
      acc[b.date].push(b);
      return acc;
    }, {});
  const sortedDates = Object.keys(upcomingByDate).sort();

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-60 bg-white border-r border-slate-200 flex-shrink-0 hidden md:flex flex-col">
        <div className="p-5 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center">
              <Droplets className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-semibold text-slate-900 text-sm">Crystal Wash Pro</div>
              <div className="text-xs text-slate-500">Admin console</div>
            </div>
          </div>
        </div>
        <nav className="p-3 space-y-1 flex-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'bookings', label: 'Bookings', icon: Calendar, badge: pending },
            { id: 'clients', label: 'Clients', icon: Users },
          ].map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => setView(item.id)} className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition ${view === item.id ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                <span className="flex items-center gap-2.5"><Icon className="w-4 h-4" />{item.label}</span>
                {item.badge > 0 && <span className="bg-amber-500 text-white text-xs px-1.5 py-0.5 rounded-full font-medium">{item.badge}</span>}
              </button>
            );
          })}
        </nav>
        <div className="p-3 text-xs text-slate-400 border-t border-slate-200 space-y-2">
          <div>Live sync • {loading ? 'updating…' : 'up to date'}</div>
          <button onClick={() => { sessionStorage.removeItem(AUTH_KEY); setAuthed(false); }} className="text-slate-500 hover:text-slate-900">Sign out</button>
        </div>
      </aside>

      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 flex">
        {[
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'bookings', label: 'Bookings', icon: Calendar },
          { id: 'clients', label: 'Clients', icon: Users },
        ].map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} onClick={() => setView(item.id)} className={`flex-1 py-3 flex flex-col items-center gap-1 text-xs ${view === item.id ? 'text-sky-600' : 'text-slate-500'}`}>
              <Icon className="w-5 h-5" />{item.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-w-0 pb-20 md:pb-0">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-900 capitalize">{view}</h1>
          <button onClick={loadData} className="text-sm text-slate-500 hover:text-slate-900">↻ Refresh</button>
        </header>

        <div className="p-6 max-w-6xl">
          {view === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Pending', value: pending, icon: AlertCircle, color: 'amber' },
                  { label: 'Confirmed', value: confirmed, icon: Clock, color: 'sky' },
                  { label: 'Completed', value: completed, icon: CheckCircle2, color: 'emerald' },
                  { label: 'Revenue', value: `$${revenue.toLocaleString()}`, icon: DollarSign, color: 'slate' },
                ].map(stat => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="bg-white rounded-xl border border-slate-200 p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-slate-500">{stat.label}</span>
                        <Icon className={`w-4 h-4 text-${stat.color}-500`} />
                      </div>
                      <div className="text-2xl font-semibold text-slate-900">{stat.value}</div>
                    </div>
                  );
                })}
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900">Recent bookings</h3>
                    <button onClick={() => setView('bookings')} className="text-sm text-sky-600 hover:text-sky-700">View all →</button>
                  </div>
                  <div className="space-y-2">
                    {bookings.slice(0, 5).map(b => (
                      <button key={b.id} onClick={() => setSelectedBooking(b)} className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition text-left">
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-slate-900 text-sm truncate">{b.name}</div>
                          <div className="text-xs text-slate-500 truncate">{b.serviceName} • {b.date}</div>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full border ${statusColor(b.status)} ml-2 flex-shrink-0`}>{b.status}</span>
                      </button>
                    ))}
                    {bookings.length === 0 && !loading && (
                      <div className="text-center py-8 text-sm text-slate-400">No bookings yet. They'll appear here when customers submit through the booking app.</div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="font-semibold text-slate-900 mb-4">Upcoming schedule</h3>
                  <div className="space-y-3">
                    {sortedDates.slice(0, 5).map(date => (
                      <div key={date}>
                        <div className="text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">{new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                        <div className="space-y-1.5">
                          {upcomingByDate[date].map(b => (
                            <div key={b.id} className="flex items-center gap-2 text-sm p-2 bg-slate-50 rounded-lg">
                              <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                              <span className="text-slate-600 flex-shrink-0">{b.time}</span>
                              <span className="text-slate-900 truncate">{b.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    {sortedDates.length === 0 && (
                      <div className="text-center py-8 text-sm text-slate-400">No upcoming jobs scheduled.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {view === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search bookings…" className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg outline-none focus:border-sky-600 text-sm" />
                </div>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2.5 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:border-sky-600">
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {filteredBookings.length === 0 ? (
                  <div className="text-center py-16 text-sm text-slate-400">
                    {bookings.length === 0 ? 'No bookings yet.' : 'No bookings match your filters.'}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredBookings.map(b => (
                      <button key={b.id} onClick={() => setSelectedBooking(b)} className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 transition text-left">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${statusColor(b.status)}`}>
                          <StatusIcon status={b.status} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-900 truncate">{b.name}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColor(b.status)}`}>{b.status}</span>
                          </div>
                          <div className="text-sm text-slate-500 truncate">{b.serviceName} • {b.date} {b.time} • {b.address}</div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {view === 'clients' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search clients…" className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg outline-none focus:border-sky-600 text-sm" />
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                {filteredClients.length === 0 ? (
                  <div className="text-center py-16 text-sm text-slate-400">
                    {clients.length === 0 ? 'No clients yet.' : 'No clients match your search.'}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filteredClients.map(c => (
                      <button key={c.email} onClick={() => setSelectedClient(c)} className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 transition text-left">
                        <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-medium text-sm flex-shrink-0">
                          {c.name?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-slate-900 truncate">{c.name}</div>
                          <div className="text-sm text-slate-500 truncate">{c.email} • {c.bookingIds?.length || 0} {c.bookingIds?.length === 1 ? 'booking' : 'bookings'}</div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="font-medium text-slate-900 text-sm">${(c.totalSpent || 0).toLocaleString()}</div>
                          <div className="text-xs text-slate-500">lifetime</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setSelectedBooking(null)}>
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="font-semibold text-slate-900">Booking details</h3>
              <button onClick={() => setSelectedBooking(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-full border ${statusColor(selectedBooking.status)}`}>{selectedBooking.status}</span>
                <span className="text-xs text-slate-500 font-mono">{selectedBooking.id.slice(-8).toUpperCase()}</span>
              </div>
              <div>
                <div className="text-2xl font-semibold text-slate-900">{selectedBooking.name}</div>
                <div className="text-slate-500 text-sm">{selectedBooking.serviceName}</div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2"><Calendar className="w-4 h-4 text-slate-400 mt-0.5" /><span>{selectedBooking.date} at {selectedBooking.time}</span></div>
                <div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-slate-400 mt-0.5" /><span>{selectedBooking.address}</span></div>
                <div className="flex items-start gap-2"><Phone className="w-4 h-4 text-slate-400 mt-0.5" /><a href={`tel:${selectedBooking.phone}`} className="text-sky-600">{selectedBooking.phone}</a></div>
                <div className="flex items-start gap-2"><Mail className="w-4 h-4 text-slate-400 mt-0.5" /><a href={`mailto:${selectedBooking.email}`} className="text-sky-600 break-all">{selectedBooking.email}</a></div>
                <div className="flex items-start gap-2"><Filter className="w-4 h-4 text-slate-400 mt-0.5" /><span>{selectedBooking.propertyType} • {selectedBooking.sqft}</span></div>
              </div>
              {selectedBooking.notes && (
                <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-700">
                  <div className="text-xs font-medium text-slate-500 mb-1">Notes</div>
                  {selectedBooking.notes}
                </div>
              )}
              {selectedBooking.price && (
                <div className="bg-emerald-50 rounded-lg p-3 text-sm">
                  <div className="text-xs font-medium text-emerald-700 mb-1">Final price</div>
                  <div className="text-lg font-semibold text-emerald-900">${selectedBooking.price}</div>
                </div>
              )}

              {selectedBooking.status === 'pending' && (
                <div className="space-y-2 pt-2">
                  <button onClick={() => handleStatusUpdate(selectedBooking.id, 'confirmed')} className="w-full bg-sky-600 hover:bg-sky-700 text-white py-2.5 rounded-lg font-medium text-sm">Confirm booking</button>
                  <button onClick={() => handleStatusUpdate(selectedBooking.id, 'cancelled')} className="w-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 py-2.5 rounded-lg font-medium text-sm">Cancel</button>
                </div>
              )}
              {selectedBooking.status === 'confirmed' && (
                <CompleteForm onComplete={(price) => handleStatusUpdate(selectedBooking.id, 'completed', price)} />
              )}
            </div>
          </div>
        </div>
      )}

      {selectedClient && (
        <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setSelectedClient(null)}>
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-5 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="font-semibold text-slate-900">Client</h3>
              <button onClick={() => setSelectedClient(null)} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-semibold">
                  {selectedClient.name?.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-slate-900">{selectedClient.name}</div>
                  <div className="text-sm text-slate-500">Client since {new Date(selectedClient.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-xs text-slate-500 mb-0.5">Total bookings</div>
                  <div className="text-xl font-semibold text-slate-900">{selectedClient.bookingIds?.length || 0}</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="text-xs text-slate-500 mb-0.5">Lifetime spend</div>
                  <div className="text-xl font-semibold text-slate-900">${(selectedClient.totalSpent || 0).toLocaleString()}</div>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2"><Mail className="w-4 h-4 text-slate-400 mt-0.5" /><a href={`mailto:${selectedClient.email}`} className="text-sky-600 break-all">{selectedClient.email}</a></div>
                <div className="flex items-start gap-2"><Phone className="w-4 h-4 text-slate-400 mt-0.5" /><a href={`tel:${selectedClient.phone}`} className="text-sky-600">{selectedClient.phone}</a></div>
                <div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-slate-400 mt-0.5" /><span>{selectedClient.address}</span></div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Booking history</div>
                <div className="space-y-2">
                  {bookings.filter(b => selectedClient.bookingIds?.includes(b.id)).map(b => (
                    <div key={b.id} className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg text-sm">
                      <div>
                        <div className="font-medium text-slate-900">{b.serviceName}</div>
                        <div className="text-xs text-slate-500">{b.date}</div>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${statusColor(b.status)}`}>{b.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CompleteForm({ onComplete }) {
  const [price, setPrice] = useState('');
  return (
    <div className="space-y-2 pt-2 border-t border-slate-200">
      <label className="block text-xs font-medium text-slate-500">Final price ($)</label>
      <div className="flex gap-2">
        <input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00" className="flex-1 px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-sky-600 text-sm" />
        <button onClick={() => price && onComplete(Number(price))} disabled={!price} className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg font-medium text-sm">Mark complete</button>
      </div>
    </div>
  );
}
