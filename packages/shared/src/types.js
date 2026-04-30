/**
 * Shared constants and type-like definitions.
 * (Plain JS — converts cleanly to TypeScript later if you want.)
 */

export const BOOKING_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const SERVICES = [
  { id: 'house', name: 'House & Siding', desc: 'Soft wash for siding, gutters, eaves', priceLabel: 'From $249' },
  { id: 'driveway', name: 'Driveway & Concrete', desc: 'Driveways, walkways, patios, pool decks', priceLabel: 'From $179' },
  { id: 'deck', name: 'Decks & Fences', desc: 'Wood decks, fences, pergolas', priceLabel: 'From $199' },
  { id: 'commercial', name: 'Commercial Property', desc: 'Storefronts, parking lots, exteriors', priceLabel: 'Custom quote' },
];

export const PROPERTY_TYPES = ['Residential', 'Multi-unit', 'Commercial'];

export const SQFT_RANGES = ['Under 1,500 sqft', '1,500-2,500', '2,500-4,000', 'Over 4,000'];

export const TIME_SLOTS = ['8:00 AM', '10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM'];

export const getServiceById = (id) => SERVICES.find(s => s.id === id);
