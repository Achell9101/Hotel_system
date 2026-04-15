import { Card, SectionHeader, SectionIntro, StatCard, DataTable, StatusBadge } from './ui'
import { formatDate, formatMoney } from '../lib/format'

function DashboardView({ dashboard, bookings }) {
  return (
    <section className="space-y-8">
      <SectionIntro
        eyebrow="Operations Overview"
        title="Front office performance at a glance"
        description="Use the summary below to monitor rooms, guests, occupancy, bookings, and today's income before processing new transactions."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total Rooms" value={dashboard.totalRooms} accent="amber" />
        <StatCard label="Available Rooms" value={dashboard.availableRooms} accent="cyan" />
        <StatCard label="Occupied Rooms" value={dashboard.occupiedRooms} accent="rose" />
        <StatCard label="Registered Guests" value={dashboard.totalGuests} accent="emerald" />
        <StatCard label="Total Bookings" value={dashboard.totalBookings} accent="violet" />
        <StatCard label="Today's Income" value={formatMoney(dashboard.todaysIncome)} accent="slate" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <SectionHeader
            title="Recent Booking Transactions"
            description="These records can be updated, deleted, and used for payment collection or report generation."
          />
          <DataTable
            columns={['Guest', 'Room', 'Stay', 'Total', 'Payment', 'Booking']}
            rows={bookings.slice(0, 6).map((booking) => [
              booking.guest?.fullName || '-',
              `${booking.room?.roomNumber || '-'} / ${booking.room?.roomType || '-'}`,
              `${formatDate(booking.checkInDate)} to ${formatDate(booking.checkOutDate)}`,
              formatMoney(booking.totalAmount),
              <StatusBadge key={`payment-${booking._id}`} label={booking.paymentStatus} type="payment" />,
              <StatusBadge key={`booking-${booking._id}`} label={booking.bookingStatus} type="booking" />,
            ])}
            emptyMessage="No bookings have been captured yet."
          />
        </Card>

        <Card className="bg-slate-950 text-white">
          <SectionHeader
            title="Quick Start"
            description="A smooth exam flow is to register rooms first, add guests, capture bookings, then manage payments and reports."
            inverse
          />
          <div className="grid gap-3">
            {[
              '1. Create room records with type, price, and status.',
              '2. Capture guest contact details before making reservations.',
              '3. Create bookings and let the system compute nights and amount.',
              '4. Record payments against a selected booking and review balance.',
              '5. Generate guest bill and daily booking report from the reports page.',
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                {item}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  )
}

export default DashboardView
