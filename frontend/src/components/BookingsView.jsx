import {
  Card,
  SectionIntro,
  SectionHeader,
  SelectField,
  TextField,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from './ui'
import { BOOKING_STATUSES, formatDate, formatMoney } from '../lib/format'

function BookingsView({
  editingBookingId,
  bookingForm,
  setBookingForm,
  handleBookingSubmit,
  guests,
  rooms,
  bookingMetrics,
  selectedRoom,
  busy,
  bookings,
  startBookingEdit,
  deleteBooking,
  setSelectedBookingId,
  setPaymentForm,
  setActiveView,
  setReportBookingId,
  resetBookingEdit,
}) {
  return (
    <section className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <SectionIntro
            eyebrow="Booking Module"
            title={editingBookingId ? 'Update booking transaction' : 'Create booking transaction'}
            description="Bookings are the main transaction records. The system computes nights and total amount from selected room price and stay dates."
          />
          <form onSubmit={handleBookingSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
            <SelectField
              label="Guest"
              value={bookingForm.guest}
              onChange={(value) => setBookingForm((current) => ({ ...current, guest: value }))}
              options={[
                { value: '', label: 'Select guest' },
                ...guests.map((guest) => ({ value: guest._id, label: guest.fullName })),
              ]}
            />
            <SelectField
              label="Room"
              value={bookingForm.room}
              onChange={(value) => setBookingForm((current) => ({ ...current, room: value }))}
              options={[
                { value: '', label: 'Select room' },
                ...rooms.map((room) => ({
                  value: room._id,
                  label: `${room.roomNumber} - ${room.roomType} (${room.status})`,
                })),
              ]}
            />
            <TextField
              label="Check-In Date"
              type="date"
              value={bookingForm.checkInDate}
              onChange={(value) => setBookingForm((current) => ({ ...current, checkInDate: value }))}
              required
            />
            <TextField
              label="Check-Out Date"
              type="date"
              value={bookingForm.checkOutDate}
              onChange={(value) => setBookingForm((current) => ({ ...current, checkOutDate: value }))}
              required
            />
            <SelectField
              label="Booking Status"
              value={bookingForm.bookingStatus}
              onChange={(value) => setBookingForm((current) => ({ ...current, bookingStatus: value }))}
              options={BOOKING_STATUSES.map((status) => ({ value: status, label: status }))}
            />
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-700">Computed Summary</p>
              <div className="mt-3 grid gap-2 text-sm text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Nights</span>
                  <strong className="text-slate-900">{bookingMetrics.numberOfNights || 0}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Rate</span>
                  <strong className="text-slate-900">{formatMoney(selectedRoom?.pricePerNight || 0)}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Total Amount</span>
                  <strong className="text-slate-900">{formatMoney(bookingMetrics.totalAmount)}</strong>
                </div>
              </div>
            </div>
            <div className="md:col-span-2 flex flex-wrap gap-3">
              <PrimaryButton type="submit" disabled={busy}>
                {editingBookingId ? 'Update Booking' : 'Create Booking'}
              </PrimaryButton>
              {editingBookingId && (
                <SecondaryButton type="button" onClick={resetBookingEdit}>
                  Cancel Edit
                </SecondaryButton>
              )}
            </div>
          </form>
        </Card>

        <Card>
          <SectionHeader
            title="Booking Transactions"
            description="Update, delete, or open a booking for payment management and billing."
          />
          <div className="space-y-4">
            {bookings.length === 0 && (
              <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">
                No bookings available yet.
              </div>
            )}
            {bookings.map((booking) => (
              <div key={booking._id} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-slate-950">{booking.guest?.fullName}</h3>
                      <StatusBadge label={booking.paymentStatus} type="payment" />
                      <StatusBadge label={booking.bookingStatus} type="booking" />
                    </div>
                    <p className="text-sm text-slate-600">
                      Room {booking.room?.roomNumber} / {booking.room?.roomType}
                    </p>
                    <p className="text-sm text-slate-600">
                      {formatDate(booking.checkInDate)} to {formatDate(booking.checkOutDate)} • {booking.numberOfNights} night(s)
                    </p>
                    <p className="text-sm font-semibold text-slate-900">{formatMoney(booking.totalAmount)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <SecondaryButton type="button" onClick={() => startBookingEdit(booking)}>
                      Edit
                    </SecondaryButton>
                    <SecondaryButton
                      type="button"
                      onClick={() => {
                        setSelectedBookingId(booking._id)
                        setPaymentForm((current) => ({ ...current, bookingId: booking._id }))
                        setActiveView('payments')
                      }}
                    >
                      Payments
                    </SecondaryButton>
                    <SecondaryButton
                      type="button"
                      onClick={() => {
                        setReportBookingId(booking._id)
                        setActiveView('reports')
                      }}
                    >
                      Bill
                    </SecondaryButton>
                    <button
                      type="button"
                      onClick={() => deleteBooking(booking._id)}
                      className="rounded-2xl border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  )
}

export default BookingsView
