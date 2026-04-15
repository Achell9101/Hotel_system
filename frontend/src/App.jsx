import { useEffect, useState } from 'react'
import api from './lib/api'
import {
  createDefaultBookingForm,
  createDefaultGuestForm,
  createDefaultPaymentForm,
  createDefaultRoomForm,
  emailPattern,
  getBookingMetrics,
  getErrorMessage,
  passwordPattern,
  toDateInputValue,
  todayInput,
} from './lib/format'
import { Banner, LoadingScreen } from './components/ui'
import AuthScreen from './components/AuthScreen'
import DashboardView from './components/DashboardView'
import RoomsView from './components/RoomsView'
import GuestsView from './components/GuestsView'
import BookingsView from './components/BookingsView'
import PaymentsView from './components/PaymentsView'
import ReportsView from './components/ReportsView'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'guests', label: 'Guests' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'payments', label: 'Payments' },
  { id: 'reports', label: 'Reports' },
]

function App() {
  const [activeView, setActiveView] = useState('dashboard')
  const [authMode, setAuthMode] = useState('login')
  const [user, setUser] = useState(null)
  const [appLoading, setAppLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [banner, setBanner] = useState(null)
  const [backendReady, setBackendReady] = useState(true)

  const [dashboard, setDashboard] = useState({
    totalRooms: 0,
    availableRooms: 0,
    occupiedRooms: 0,
    totalGuests: 0,
    totalBookings: 0,
    todaysIncome: 0,
  })
  const [rooms, setRooms] = useState([])
  const [guests, setGuests] = useState([])
  const [bookings, setBookings] = useState([])
  const [selectedBookingDetail, setSelectedBookingDetail] = useState(null)
  const [guestBill, setGuestBill] = useState(null)
  const [dailyReport, setDailyReport] = useState(null)

  const [authForm, setAuthForm] = useState({
    username: '',
    password: '',
    fullName: '',
    role: 'receptionist',
  })
  const [roomForm, setRoomForm] = useState(createDefaultRoomForm())
  const [guestForm, setGuestForm] = useState(createDefaultGuestForm())
  const [bookingForm, setBookingForm] = useState(createDefaultBookingForm())
  const [paymentForm, setPaymentForm] = useState(createDefaultPaymentForm())

  const [editingBookingId, setEditingBookingId] = useState('')
  const [editingPaymentId, setEditingPaymentId] = useState('')
  const [selectedBookingId, setSelectedBookingId] = useState('')
  const [reportBookingId, setReportBookingId] = useState('')
  const [reportDate, setReportDate] = useState(todayInput())

  const selectedRoom = rooms.find((room) => room._id === bookingForm.room)
  const bookingMetrics = getBookingMetrics(bookingForm.checkInDate, bookingForm.checkOutDate, selectedRoom)

  useEffect(() => {
    const checkSession = async () => {
      try {
        await api.get('/health')
        setBackendReady(true)
        const response = await api.get('/auth/me')
        setUser(response.data.data)
        await loadCoreData()
      } catch (error) {
        if (error.response?.status === 502 || error.response?.status === 503 || error.response?.status === 504 || error.code === 'ERR_NETWORK') {
          setBackendReady(false)
          setBanner({
            type: 'error',
            text: getErrorMessage(error),
          })
        }
        setUser(null)
      } finally {
        setAppLoading(false)
      }
    }

    checkSession()
  }, [])

  useEffect(() => {
    if (!banner) {
      return undefined
    }

    const timer = window.setTimeout(() => setBanner(null), 4000)
    return () => window.clearTimeout(timer)
  }, [banner])

  useEffect(() => {
    if (!selectedBookingId || !user) {
      setSelectedBookingDetail(null)
      return
    }
    const loadSelectedBooking = async () => {
      try {
        const response = await api.get(`/bookings/${selectedBookingId}`)
        setSelectedBookingDetail(response.data.data)
      } catch (error) {
        if (error.response?.status !== 404) {
          showBanner('error', getErrorMessage(error))
        }
      }
    }

    loadSelectedBooking()
  }, [selectedBookingId, user])

  const showBanner = (type, text) => setBanner({ type, text })

  const loadCoreData = async () => {
    const [dashboardResponse, roomsResponse, guestsResponse, bookingsResponse] = await Promise.all([
      api.get('/bookings/dashboard/summary'),
      api.get('/rooms'),
      api.get('/guests'),
      api.get('/bookings'),
    ])

    setDashboard(dashboardResponse.data.data)
    setRooms(roomsResponse.data.data)
    setGuests(guestsResponse.data.data)
    setBookings(bookingsResponse.data.data)
  }

  const runAction = async (task, successMessage, keepSelection = false) => {
    setBusy(true)
    try {
      await task()
      if (user) {
        await loadCoreData()
      }
      if (keepSelection && selectedBookingId) {
        const response = await api.get(`/bookings/${selectedBookingId}`)
        setSelectedBookingDetail(response.data.data)
      }
      if (successMessage) {
        showBanner('success', successMessage)
      }
    } catch (error) {
      showBanner('error', getErrorMessage(error))
      throw error
    } finally {
      setBusy(false)
    }
  }

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    if (!backendReady) {
      showBanner('error', 'Backend server is not reachable. Start the backend on port 5000 and make sure MongoDB is running on localhost:27017.')
      return
    }
    if (!authForm.username.trim() || !authForm.password.trim()) {
      showBanner('error', 'Username and password are required.')
      return
    }
    if (authMode === 'register' && (!authForm.fullName.trim() || !passwordPattern.test(authForm.password))) {
      showBanner('error', 'Registration needs full name and a strong password.')
      return
    }

    setBusy(true)
    try {
      if (authMode === 'login') {
        const response = await api.post('/auth/login', {
          username: authForm.username.trim(),
          password: authForm.password,
        })
        setUser(response.data.data)
        await loadCoreData()
        setActiveView('dashboard')
        showBanner('success', 'Login successful.')
      } else {
        await api.post('/auth/register', {
          username: authForm.username.trim(),
          password: authForm.password,
          fullName: authForm.fullName.trim(),
          role: authForm.role,
        })
        setAuthMode('login')
        setAuthForm((current) => ({ ...current, password: '' }))
        showBanner('success', 'Account created. You can now log in.')
      }
    } catch (error) {
      showBanner('error', getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  const handleLogout = () =>
    runAction(async () => {
      await api.post('/auth/logout')
      setUser(null)
      setSelectedBookingId('')
      setSelectedBookingDetail(null)
      setGuestBill(null)
      setDailyReport(null)
    }, 'Logged out successfully.')

  const handleRoomSubmit = async (event) => {
    event.preventDefault()
    if (!roomForm.roomNumber.trim() || !roomForm.pricePerNight) {
      showBanner('error', 'Room number and price per night are required.')
      return
    }
    await runAction(async () => {
      await api.post('/rooms', { ...roomForm, roomNumber: roomForm.roomNumber.trim(), pricePerNight: Number(roomForm.pricePerNight) })
      setRoomForm(createDefaultRoomForm())
    }, 'Room saved successfully.')
  }

  const handleGuestSubmit = async (event) => {
    event.preventDefault()
    if (!guestForm.fullName.trim() || !guestForm.phone.trim() || !emailPattern.test(guestForm.email.trim())) {
      showBanner('error', 'Enter valid guest name, phone, and email.')
      return
    }
    await runAction(async () => {
      await api.post('/guests', { ...guestForm, fullName: guestForm.fullName.trim(), phone: guestForm.phone.trim(), email: guestForm.email.trim().toLowerCase() })
      setGuestForm(createDefaultGuestForm())
    }, 'Guest saved successfully.')
  }

  const handleBookingSubmit = async (event) => {
    event.preventDefault()
    if (!bookingForm.guest || !bookingForm.room || bookingMetrics.numberOfNights < 1) {
      showBanner('error', 'Enter valid booking details with a check-out date after check-in.')
      return
    }
    const payload = { ...bookingForm, numberOfNights: bookingMetrics.numberOfNights, totalAmount: bookingMetrics.totalAmount }
    await runAction(async () => {
      if (editingBookingId) {
        await api.put(`/bookings/${editingBookingId}`, payload)
      } else {
        await api.post('/bookings', payload)
      }
      setBookingForm(createDefaultBookingForm())
      setEditingBookingId('')
    }, editingBookingId ? 'Booking updated successfully.' : 'Booking created successfully.')
  }

  const startBookingEdit = (booking) => {
    setEditingBookingId(booking._id)
    setBookingForm({
      guest: booking.guest?._id || '',
      room: booking.room?._id || '',
      checkInDate: toDateInputValue(booking.checkInDate),
      checkOutDate: toDateInputValue(booking.checkOutDate),
      bookingStatus: booking.bookingStatus,
    })
    setActiveView('bookings')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteBooking = async (bookingId) => {
    if (!window.confirm('Delete this booking and all its payments?')) {
      return
    }
    await runAction(async () => {
      await api.delete(`/bookings/${bookingId}`)
      if (selectedBookingId === bookingId) {
        setSelectedBookingId('')
      }
    }, 'Booking deleted successfully.')
  }

  const handlePaymentSubmit = async (event) => {
    event.preventDefault()
    if (!paymentForm.bookingId || !paymentForm.paymentDate || !paymentForm.amountPaid || !paymentForm.receivedBy.trim()) {
      showBanner('error', 'Complete all payment fields.')
      return
    }
    await runAction(async () => {
      if (editingPaymentId) {
        await api.put(`/bookings/payments/${editingPaymentId}`, {
          paymentDate: paymentForm.paymentDate,
          amountPaid: Number(paymentForm.amountPaid),
          receivedBy: paymentForm.receivedBy.trim(),
        })
      } else {
        await api.post('/bookings/payments', {
          bookingId: paymentForm.bookingId,
          paymentDate: paymentForm.paymentDate,
          amountPaid: Number(paymentForm.amountPaid),
          receivedBy: paymentForm.receivedBy.trim(),
        })
      }
      setSelectedBookingId(paymentForm.bookingId)
      setPaymentForm((current) => ({ ...createDefaultPaymentForm(), bookingId: current.bookingId }))
      setEditingPaymentId('')
    }, editingPaymentId ? 'Payment updated successfully.' : 'Payment recorded successfully.', true)
  }

  const startPaymentEdit = (payment) => {
    setEditingPaymentId(payment._id)
    setPaymentForm({
      bookingId: String(selectedBookingDetail?.booking?._id || ''),
      paymentDate: toDateInputValue(payment.paymentDate),
      amountPaid: String(payment.amountPaid),
      receivedBy: payment.receivedBy,
    })
    setActiveView('payments')
  }

  const deletePayment = async (paymentId) => {
    if (!window.confirm('Delete this payment record?')) {
      return
    }
    await runAction(async () => {
      await api.delete(`/bookings/payments/${paymentId}`)
    }, 'Payment deleted successfully.', true)
  }

  const loadGuestBill = async () => {
    if (!reportBookingId) {
      showBanner('error', 'Select a booking to generate the guest bill.')
      return
    }
    setBusy(true)
    try {
      const response = await api.get(`/reports/guest-bill/${reportBookingId}`)
      setGuestBill(response.data.data)
      showBanner('success', 'Guest bill generated.')
    } catch (error) {
      showBanner('error', getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  const loadDailyReport = async () => {
    setBusy(true)
    try {
      const response = await api.get('/reports/daily-bookings', { params: { date: reportDate } })
      setDailyReport(response.data.data)
      showBanner('success', 'Daily booking report loaded.')
    } catch (error) {
      showBanner('error', getErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  if (appLoading) {
    return <LoadingScreen label="Loading HotelPro Rwanda RBMS..." />
  }

  if (!user) {
    return <AuthScreen {...{ authMode, setAuthMode, authForm, setAuthForm, handleAuthSubmit, banner, busy, backendReady }} />
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.14),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(245,158,11,0.12),_transparent_30%),linear-gradient(180deg,_#f8fafc_0%,_#fffaf1_100%)] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-4 lg:flex-row lg:items-center lg:justify-between lg:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">HotelPro Rwanda Ltd</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl text-slate-950">Room Booking Management System</h1>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">Kigali City</span>
            </div>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <div className="flex items-center gap-3">
              <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm">
                <span className="font-semibold text-slate-800">{user.fullName}</span>
                <span className="mx-2 text-slate-300">|</span>
                <span className="uppercase tracking-[0.2em] text-slate-500">{user.role}</span>
              </div>
              <button type="button" onClick={handleLogout} disabled={busy} className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60">
                Logout
              </button>
            </div>
            <nav className="flex flex-wrap gap-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${activeView === item.id ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-200' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-950'}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 lg:px-6">
        {banner && <Banner banner={banner} />}
        {activeView === 'dashboard' && <DashboardView dashboard={dashboard} bookings={bookings} />}
        {activeView === 'rooms' && <RoomsView {...{ roomForm, setRoomForm, handleRoomSubmit, rooms, busy }} />}
        {activeView === 'guests' && <GuestsView {...{ guestForm, setGuestForm, handleGuestSubmit, guests, busy }} />}
        {activeView === 'bookings' && (
          <BookingsView
            {...{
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
            }}
            resetBookingEdit={() => {
              setEditingBookingId('')
              setBookingForm(createDefaultBookingForm())
            }}
          />
        )}
        {activeView === 'payments' && (
          <PaymentsView
            {...{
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
            }}
            cancelPaymentEdit={() => {
              setEditingPaymentId('')
              setPaymentForm((current) => ({ ...createDefaultPaymentForm(), bookingId: current.bookingId }))
            }}
          />
        )}
        {activeView === 'reports' && (
          <ReportsView
            {...{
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
            }}
          />
        )}
      </main>
    </div>
  )
}

export default App
