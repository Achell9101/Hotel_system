export const ROOM_TYPES = ['Single', 'Double', 'Twin', 'Deluxe', 'Suite', 'Conference']
export const ROOM_STATUSES = ['Available', 'Reserved', 'Occupied', 'Maintenance']
export const BOOKING_STATUSES = ['Reserved', 'Checked-In', 'Checked-Out', 'Cancelled']

export const passwordPattern =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const todayInput = () => new Date().toISOString().slice(0, 10)

export const createDefaultRoomForm = () => ({
  roomNumber: '',
  roomType: 'Single',
  pricePerNight: '',
  status: 'Available',
})

export const createDefaultGuestForm = () => ({
  fullName: '',
  phone: '',
  email: '',
})

export const createDefaultBookingForm = () => ({
  guest: '',
  room: '',
  checkInDate: todayInput(),
  checkOutDate: '',
  bookingStatus: 'Reserved',
})

export const createDefaultPaymentForm = () => ({
  bookingId: '',
  paymentDate: todayInput(),
  amountPaid: '',
  receivedBy: '',
})

export function getBookingMetrics(checkInDate, checkOutDate, room) {
  if (!checkInDate || !checkOutDate) {
    return { numberOfNights: 0, totalAmount: 0 }
  }

  const start = new Date(checkInDate)
  const end = new Date(checkOutDate)
  const difference = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  const numberOfNights = Number.isFinite(difference) && difference > 0 ? difference : 0
  const totalAmount = numberOfNights * Number(room?.pricePerNight || 0)

  return { numberOfNights, totalAmount }
}

export function getErrorMessage(error) {
  const status = error.response?.status

  if (status === 502 || status === 503 || status === 504 || error.code === 'ERR_NETWORK') {
    return 'Backend server is not reachable. Start the backend on port 5000 and make sure MongoDB is running on localhost:27017.'
  }

  return error.response?.data?.message || error.message || 'Something went wrong.'
}

export function formatMoney(value) {
  return new Intl.NumberFormat('en-RW', {
    style: 'currency',
    currency: 'RWF',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))
}

export function formatDate(value) {
  if (!value) {
    return '-'
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatDateTime(value) {
  if (!value) {
    return '-'
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function toDateInputValue(value) {
  if (!value) {
    return ''
  }

  return new Date(value).toISOString().slice(0, 10)
}
