import { apiRequest } from './api';

// Fallback Mock Rooms catalog matching backend schema structure
export const MOCK_ROOMS = [
  {
    id: 1,
    roomType: 'Deluxe Ocean Suite',
    name: 'Deluxe Ocean View Suite',
    pricePerNight: 350,
    capacity: 2,
    bedType: '1 King Bed',
    sizeSqFt: 520,
    image: '/images/deluxe-ocean-suite.jpg',
    description: 'Panoramic turquoise sea views with floor-to-ceiling windows, private balcony, marble bathroom, and rain shower.',
    amenities: ['Ocean View', 'Private Balcony', 'King Bed', 'Free High-Speed Wi-Fi', 'Nespresso Bar', '24/7 Room Service', 'Marble Bath'],
    status: 'Available',
  },
  {
    id: 2,
    roomType: 'Executive King Room',
    name: 'Executive Skyline King',
    pricePerNight: 240,
    capacity: 2,
    bedType: '1 King Bed',
    sizeSqFt: 410,
    image: '/images/executive-king.jpg',
    description: 'Sleek luxury design featuring city skyline views, bespoke brass finishes, ergonomic workspace, and luxury plush headboard.',
    amenities: ['Skyline View', 'Workplace Desk', 'Plush King Bed', 'Smart TV 65"', 'Cocktail Cabinet', 'Rain Shower'],
    status: 'Available',
  },
  {
    id: 3,
    roomType: 'Royal Garden Villa',
    name: 'Royal Villa with Private Pool',
    pricePerNight: 680,
    capacity: 4,
    bedType: '2 King Beds',
    sizeSqFt: 1100,
    image: '/images/royal-villa.jpg',
    description: 'Secluded paradise with a private infinity plunge pool, lush tropical garden patio, sun deck, and personal butler service.',
    amenities: ['Private Infinity Pool', 'Garden Patio', 'Butler Service', '2 Bedrooms', 'Outdoor Dining', 'Spa Bath'],
    status: 'Available',
  },
  {
    id: 4,
    roomType: 'Superior Twin Room',
    name: 'Superior Double Twin',
    pricePerNight: 195,
    capacity: 3,
    bedType: '2 Queen Beds',
    sizeSqFt: 380,
    image: '/images/executive-king.jpg',
    description: 'Spacious guest room with dual plush queen beds, warm timber accents, and modern luxury amenities for families or friends.',
    amenities: ['2 Queen Beds', 'Garden View', 'Free Wi-Fi', 'Mini Refrigerator', 'En-suite Shower'],
    status: 'Available',
  },
];

/**
 * Normalizes backend room entity into consistent frontend object
 */
export function normalizeRoom(r) {
  if (!r) return null;
  const id = r.id ?? r.Id ?? 1;
  const roomType = r.roomType ?? r.RoomType ?? r.name ?? r.Name ?? 'Luxury Suite';
  const name = r.name ?? r.Name ?? roomType;
  const price = r.pricePerNight ?? r.PricePerNight ?? r.basePrice ?? r.BasePrice ?? r.price ?? 350;
  const capacity = r.capacity ?? r.Capacity ?? r.maxOccupancy ?? r.MaxOccupancy ?? 2;
  const bedType = r.bedType ?? r.BedType ?? (capacity >= 4 ? '2 King Beds' : '1 King Bed');
  const sizeSqFt = r.sizeSqFt ?? r.SizeSqFt ?? 500;
  const image = r.image ?? r.Image ?? r.imageUrl ?? r.ImageUrl ?? '/images/deluxe-ocean-suite.jpg';
  const description = r.description ?? r.Description ?? 'Comfortable luxury accommodation with premium amenities.';
  const amenities = Array.isArray(r.amenities ?? r.Amenities)
    ? (r.amenities ?? r.Amenities)
    : ['Free Wi-Fi', 'En-suite Bathroom', 'Air Conditioning', 'Room Service'];
  const status = r.status ?? r.Status ?? 'Available';

  return {
    id,
    roomType,
    name,
    pricePerNight: Number(price) || 350,
    capacity: Number(capacity) || 2,
    bedType,
    sizeSqFt: Number(sizeSqFt) || 500,
    image,
    description,
    amenities,
    status,
  };
}

/**
 * GET /api/rooms/available
 * Query parameters matching OpenAPI spec: CheckIn (date-time), CheckOut (date-time), Guests (int32)
 */
export async function getAvailableRooms(params = {}) {
  const { checkInDate, checkOutDate, guests } = params;
  const queryParams = new URLSearchParams();

  if (checkInDate) {
    const cIn = new Date(checkInDate);
    queryParams.append('CheckIn', isNaN(cIn.getTime()) ? checkInDate : cIn.toISOString());
  }

  if (checkOutDate) {
    const cOut = new Date(checkOutDate);
    queryParams.append('CheckOut', isNaN(cOut.getTime()) ? checkOutDate : cOut.toISOString());
  }

  if (guests) {
    queryParams.append('Guests', parseInt(guests, 10));
  }

  const queryString = queryParams.toString();
  const endpoint = `/api/rooms/available${queryString ? `?${queryString}` : ''}`;

  try {
    const data = await apiRequest(endpoint);
    const rawList = Array.isArray(data) ? data : (data?.data || data?.result || data?.value || data?.rooms || []);
    if (Array.isArray(rawList) && rawList.length > 0) {
      return rawList.map(normalizeRoom);
    }
    return MOCK_ROOMS;
  } catch (err) {
    console.warn('Backend API endpoint GET /api/rooms/available unreachable, using mock room catalog:', err.message);
    if (guests) {
      const guestNum = parseInt(guests, 10);
      return MOCK_ROOMS.filter(r => r.capacity >= guestNum);
    }
    return MOCK_ROOMS;
  }
}

/**
 * GET /api/rooms/{id}
 */
export async function getRoomById(id) {
  const endpoint = `/api/rooms/${parseInt(id, 10)}`;
  try {
    const data = await apiRequest(endpoint);
    const room = (data && (data.data || data.result || data.value || data.room)) || data;
    return normalizeRoom(room) || MOCK_ROOMS[0];
  } catch (err) {
    console.warn(`GET /api/rooms/${id} unreachable, using fallback:`, err.message);
    return MOCK_ROOMS.find(r => r.id === parseInt(id, 10)) || MOCK_ROOMS[0];
  }
}
