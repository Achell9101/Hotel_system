import { Card, SectionHeader, SectionIntro, TextField, PrimaryButton, DataTable } from './ui'

function GuestsView({ guestForm, setGuestForm, handleGuestSubmit, guests, busy }) {
  return (
    <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <SectionIntro
          eyebrow="Guest Module"
          title="Capture guest contact details"
          description="Guest records support insert operations and are reused by the booking form."
        />
        <form onSubmit={handleGuestSubmit} className="mt-6 grid gap-4">
          <TextField
            label="Full Name"
            value={guestForm.fullName}
            onChange={(value) => setGuestForm((current) => ({ ...current, fullName: value }))}
            placeholder="Aline Uwase"
            required
          />
          <TextField
            label="Phone"
            value={guestForm.phone}
            onChange={(value) => setGuestForm((current) => ({ ...current, phone: value }))}
            placeholder="+2507..."
            required
          />
          <TextField
            label="Email"
            type="email"
            value={guestForm.email}
            onChange={(value) => setGuestForm((current) => ({ ...current, email: value }))}
            placeholder="guest@example.com"
            required
          />
          <PrimaryButton type="submit" disabled={busy}>
            Save Guest
          </PrimaryButton>
        </form>
      </Card>

      <Card>
        <SectionHeader
          title="Guest Register"
          description="These records feed the booking and reporting workflow."
        />
        <DataTable
          columns={['Full Name', 'Phone', 'Email']}
          rows={guests.map((guest) => [guest.fullName, guest.phone, guest.email])}
          emptyMessage="No guests have been created yet."
        />
      </Card>
    </section>
  )
}

export default GuestsView
