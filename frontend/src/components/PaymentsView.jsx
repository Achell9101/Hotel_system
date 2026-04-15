import {
  Card,
  SectionHeader,
  SectionIntro,
  SelectField,
  TextField,
  PrimaryButton,
  SecondaryButton,
  MiniStat,
  StatusBadge,
  DataTable,
  EmptyState,
} from './ui'
import { formatMoney, formatDate } from '../lib/format'

function PaymentsView({
  editingPaymentId,
  paymentForm,
  setPaymentForm,
  handlePaymentSubmit,
  busy,
  bookings,
  setSelectedBookingId,
  selectedBookingDetail,
  startPaymentEdit,
  deletePayment,
  cancelPaymentEdit,
}) {
  return (
    <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
      <Card>
        <SectionIntro
          eyebrow="Payment Module"
          title={editingPaymentId ? 'Update payment transaction' : 'Record booking payment'}
          description="Payments can be inserted, updated, and deleted for each booking transaction."
        />
        <form onSubmit={handlePaymentSubmit} className="mt-6 grid gap-4">
          <SelectField
            label="Booking"
            value={paymentForm.bookingId}
            onChange={(value) => {
              setPaymentForm((current) => ({ ...current, bookingId: value }))
              setSelectedBookingId(value)
            }}
            options={[
              { value: '', label: 'Select booking' },
              ...bookings.map((booking) => ({
                value: booking._id,
                label: `${booking.guest?.fullName} - ${booking.room?.roomNumber} - ${formatMoney(booking.totalAmount)}`,
              })),
            ]}
          />
          <TextField
            label="Payment Date"
            type="date"
            value={paymentForm.paymentDate}
            onChange={(value) => setPaymentForm((current) => ({ ...current, paymentDate: value }))}
            required
          />
          <TextField
            label="Amount Paid"
            type="number"
            min="0"
            value={paymentForm.amountPaid}
            onChange={(value) => setPaymentForm((current) => ({ ...current, amountPaid: value }))}
            placeholder="25000"
            required
          />
          <TextField
            label="Received By"
            value={paymentForm.receivedBy}
            onChange={(value) => setPaymentForm((current) => ({ ...current, receivedBy: value }))}
            placeholder="Cashier Name"
            required
          />
          <div className="flex flex-wrap gap-3">
            <PrimaryButton type="submit" disabled={busy}>
              {editingPaymentId ? 'Update Payment' : 'Save Payment'}
            </PrimaryButton>
            {editingPaymentId && (
              <SecondaryButton type="button" onClick={cancelPaymentEdit}>
                Cancel Edit
              </SecondaryButton>
            )}
          </div>
        </form>
      </Card>

      <Card>
        <SectionHeader
          title="Booking Payment Ledger"
          description="Select a booking to review guest, room, amount paid, balance, and the full payment history."
        />
        {!selectedBookingDetail && <EmptyState message="Select a booking to load its transaction summary." />}
        {selectedBookingDetail && (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <MiniStat label="Guest" value={selectedBookingDetail.booking.guest?.fullName || '-'} />
              <MiniStat label="Room" value={selectedBookingDetail.booking.room?.roomNumber || '-'} />
              <MiniStat label="Amount Paid" value={formatMoney(selectedBookingDetail.amountPaid)} />
              <MiniStat label="Balance" value={formatMoney(selectedBookingDetail.balance)} />
            </div>

            <div className="flex flex-wrap gap-2">
              <StatusBadge label={selectedBookingDetail.paymentStatus} type="payment" />
              <StatusBadge label={selectedBookingDetail.booking.bookingStatus} type="booking" />
            </div>

            <DataTable
              columns={['Payment Date', 'Amount Paid', 'Received By', 'Action']}
              rows={selectedBookingDetail.payments.map((payment) => [
                formatDate(payment.paymentDate),
                formatMoney(payment.amountPaid),
                payment.receivedBy,
                <div key={payment._id} className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startPaymentEdit(payment)}
                    className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePayment(payment._id)}
                    className="rounded-xl border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700"
                  >
                    Delete
                  </button>
                </div>,
              ])}
              emptyMessage="No payments have been recorded for this booking."
            />
          </div>
        )}
      </Card>
    </section>
  )
}

export default PaymentsView
