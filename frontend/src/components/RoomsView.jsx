import { Card, SectionHeader, SectionIntro, TextField, SelectField, PrimaryButton, DataTable, StatusBadge } from './ui'
import { ROOM_TYPES, ROOM_STATUSES, formatMoney } from '../lib/format'

function RoomsView({ roomForm, setRoomForm, handleRoomSubmit, rooms, busy }) {
  return (
    <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <SectionIntro
          eyebrow="Room Module"
          title="Register rooms and monitor status"
          description="Rooms support insert operations and help reception avoid conflicts during booking."
        />
        <form onSubmit={handleRoomSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
          <TextField
            label="Room Number"
            value={roomForm.roomNumber}
            onChange={(value) => setRoomForm((current) => ({ ...current, roomNumber: value }))}
            placeholder="RM-101"
            required
          />
          <SelectField
            label="Room Type"
            value={roomForm.roomType}
            onChange={(value) => setRoomForm((current) => ({ ...current, roomType: value }))}
            options={ROOM_TYPES.map((type) => ({ value: type, label: type }))}
          />
          <TextField
            label="Price Per Night"
            type="number"
            min="0"
            value={roomForm.pricePerNight}
            onChange={(value) => setRoomForm((current) => ({ ...current, pricePerNight: value }))}
            placeholder="50000"
            required
          />
          <SelectField
            label="Status"
            value={roomForm.status}
            onChange={(value) => setRoomForm((current) => ({ ...current, status: value }))}
            options={ROOM_STATUSES.map((status) => ({ value: status, label: status }))}
          />
          <div className="md:col-span-2">
            <PrimaryButton type="submit" disabled={busy}>
              Save Room
            </PrimaryButton>
          </div>
        </form>
      </Card>

      <Card>
        <SectionHeader
          title="Room Register"
          description="Statuses reflect the backend room state. Maintenance rooms cannot be booked."
        />
        <DataTable
          columns={['Room Number', 'Type', 'Price', 'Status']}
          rows={rooms.map((room) => [
            room.roomNumber,
            room.roomType,
            formatMoney(room.pricePerNight),
            <StatusBadge key={room._id} label={room.status} type="room" />,
          ])}
          emptyMessage="No rooms have been created yet."
        />
      </Card>
    </section>
  )
}

export default RoomsView
