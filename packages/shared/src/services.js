import { storage } from './storage.js';
import { BOOKING_STATUSES, getServiceById } from './types.js';

/**
 * Create a new booking and create/update the client record.
 * Used by the booking app.
 */
export async function createBooking(bookingData) {
  const id = `bk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const record = {
    id,
    ...bookingData,
    serviceName: getServiceById(bookingData.service)?.name,
    status: BOOKING_STATUSES.PENDING,
    createdAt: new Date().toISOString(),
  };

  await storage.set(`bookings:${id}`, JSON.stringify(record), true);

  // Create or update client
  const clientKey = `clients:${bookingData.email.toLowerCase()}`;
  let client = null;
  try {
    const existing = await storage.get(clientKey, true);
    client = existing ? JSON.parse(existing.value) : null;
  } catch {
    client = null;
  }

  if (client) {
    client.bookingIds = [...(client.bookingIds || []), id];
    client.lastBooking = new Date().toISOString();
  } else {
    client = {
      email: bookingData.email.toLowerCase(),
      name: bookingData.name,
      phone: bookingData.phone,
      address: bookingData.address,
      bookingIds: [id],
      totalSpent: 0,
      createdAt: new Date().toISOString(),
      lastBooking: new Date().toISOString(),
    };
  }
  await storage.set(clientKey, JSON.stringify(client), true);

  return record;
}

/**
 * Load all bookings, sorted newest first.
 */
export async function loadBookings() {
  const result = await storage.list('bookings:', true);
  const items = await Promise.all(
    (result?.keys || []).map(async (k) => {
      try {
        const r = await storage.get(k, true);
        return r ? JSON.parse(r.value) : null;
      } catch { return null; }
    })
  );
  return items.filter(Boolean).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Load all clients, sorted by most recent booking first.
 */
export async function loadClients() {
  const result = await storage.list('clients:', true);
  const items = await Promise.all(
    (result?.keys || []).map(async (k) => {
      try {
        const r = await storage.get(k, true);
        return r ? JSON.parse(r.value) : null;
      } catch { return null; }
    })
  );
  return items.filter(Boolean).sort((a, b) => new Date(b.lastBooking || 0) - new Date(a.lastBooking || 0));
}

/**
 * Update a booking's status. If marking complete with a price, also updates client lifetime spend.
 */
export async function updateBookingStatus(bookingId, status, price = null) {
  const r = await storage.get(`bookings:${bookingId}`, true);
  if (!r) return null;
  const booking = JSON.parse(r.value);
  const updated = {
    ...booking,
    status,
    ...(price !== null && { price }),
    updatedAt: new Date().toISOString(),
  };
  await storage.set(`bookings:${bookingId}`, JSON.stringify(updated), true);

  if (status === BOOKING_STATUSES.COMPLETED && price) {
    const clientKey = `clients:${booking.email.toLowerCase()}`;
    try {
      const cr = await storage.get(clientKey, true);
      if (cr) {
        const client = JSON.parse(cr.value);
        client.totalSpent = (client.totalSpent || 0) + Number(price);
        await storage.set(clientKey, JSON.stringify(client), true);
      }
    } catch (err) {
      console.error('Failed to update client total:', err);
    }
  }
  return updated;
}
