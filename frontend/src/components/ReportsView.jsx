import {
  Card,
  SectionHeader,
  SectionIntro,
  SelectField,
  TextField,
  PrimaryButton,
  MiniStat,
  DataTable,
  StatusBadge,
  EmptyState,
} from './ui'
import { formatDate, formatDateTime, formatMoney } from '../lib/format'

function ReportsView({
  bookings,
  reportBookingId,
  setReportBookingId,
  loadGuestBill,
  reportDate,
  setReportDate,
  loadDailyReport,
  guestBill,
  dailyReport,
  busy,
}) {
  return (
    <section className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionIntro
            eyebrow="Report One"
            title="Guest Bill"
            description="Generate a bill for one booking showing guest details, room details, payments made, and balance."
          />
          <div className="mt-6 flex flex-col gap-4 md:flex-row">
            <div className="flex-1">
              <SelectField
                label="Booking"
                value={reportBookingId}
                onChange={setReportBookingId}
                options={[
                  { value: '', label: 'Select booking' },
                  ...bookings.map((booking) => ({
                    value: booking._id,
                    label: `${booking.guest?.fullName} - ${booking.room?.roomNumber}`,
                  })),
                ]}
              />
            </div>
            <div className="md:self-end">
              <PrimaryButton type="button" onClick={loadGuestBill} disabled={busy}>
                Generate Bill
              </PrimaryButton>
            </div>
          </div>
        </Card>

        <Card>
          <SectionIntro
            eyebrow="Report Two"
            title="Daily Room Booking Report"
            description="Review bookings and income for the selected report date."
          />
          <div className="mt-6 flex flex-col gap-4 md:flex-row">
            <div className="flex-1">
              <TextField
                label="Report Date"
                type="date"
                value={reportDate}
                onChange={setReportDate}
              />
            </div>
            <div className="md:self-end">
              <PrimaryButton type="button" onClick={loadDailyReport} disabled={busy}>
                Load Report
              </PrimaryButton>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionHeader
            title="Guest Bill Output"
            description="This report is suitable for printing or screenshot export during assessment."
          />
          {!guestBill && <EmptyState message="Generate a guest bill to view the report." />}
          {guestBill && (
            <div className="space-y-5 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
              <div className="flex flex-col gap-4 border-b border-slate-200 pb-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-700">Guest Bill</p>
                  <h3 className="mt-2 text-2xl font-semibold text-slate-950">{guestBill.booking.guest?.fullName}</h3>
                  <p className="mt-1 text-sm text-slate-600">{guestBill.booking.guest?.phone} • {guestBill.booking.guest?.email}</p>
                </div>
                <div className="text-sm text-slate-600">
                  <p>Generated: {formatDateTime(guestBill.generatedAt)}</p>
                  <p>Room: {guestBill.booking.room?.roomNumber} / {guestBill.booking.room?.roomType}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <MiniStat label="Stay Period" value={`${formatDate(guestBill.booking.checkInDate)} to ${formatDate(guestBill.booking.checkOutDate)}`} />
                <MiniStat label="Nights" value={guestBill.booking.numberOfNights} />
                <MiniStat label="Total Amount" value={formatMoney(guestBill.booking.totalAmount)} />
                <MiniStat label="Balance" value={formatMoney(guestBill.balance)} />
              </div>

              <DataTable
                columns={['Payment Date', 'Amount Paid', 'Received By']}
                rows={guestBill.payments.map((payment) => [
                  formatDate(payment.paymentDate),
                  formatMoney(payment.amountPaid),
                  payment.receivedBy,
                ])}
                emptyMessage="No payments have been recorded for this guest yet."
              />
            </div>
          )}
        </Card>

        <Card>
          <SectionHeader
            title="Daily Booking Report Output"
            description="Use this report to review occupancy and income for the selected day."
          />
          {!dailyReport && <EmptyState message="Load a daily report to view booking rows and totals." />}
          {dailyReport && (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-3">
                <MiniStat label="Report Date" value={formatDate(dailyReport.reportDate)} />
                <MiniStat label="Total Bookings" value={dailyReport.totalBookings} />
                <MiniStat label="Total Income" value={formatMoney(dailyReport.totalIncome)} />
              </div>

              <DataTable
                columns={['Guest', 'Room', 'Stay', 'Total', 'Paid', 'Statuses']}
                rows={dailyReport.rows.map((row) => [
                  row.guestName,
                  `${row.roomNumber} / ${row.roomType}`,
                  `${formatDate(row.checkInDate)} to ${formatDate(row.checkOutDate)}`,
                  formatMoney(row.totalAmount),
                  formatMoney(row.amountPaid),
                  <div key={row.bookingId} className="flex flex-wrap gap-2">
                    <StatusBadge label={row.paymentStatus} type="payment" />
                    <StatusBadge label={row.bookingStatus} type="booking" />
                  </div>,
                ])}
                emptyMessage="No bookings matched the selected report date."
              />
            </div>
          )}
        </Card>
      </div>
    </section>
  )
}

export default ReportsView
