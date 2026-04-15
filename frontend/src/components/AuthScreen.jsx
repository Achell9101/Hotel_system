import { FeatureCard, Banner, TextField, SelectField } from './ui'

function AuthScreen({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  handleAuthSubmit,
  banner,
  busy,
  backendReady,
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.15),_transparent_32%),linear-gradient(135deg,_#fff8eb_0%,_#fffdf9_52%,_#eef7ff_100%)] px-4 py-8 text-slate-900">
      <div className="mx-auto grid min-h-[92vh] max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="flex flex-col justify-between rounded-[2rem] border border-white/80 bg-white/70 p-8 shadow-[0_25px_80px_rgba(15,23,42,0.08)] backdrop-blur xl:p-10">
          <div className="space-y-6">
            <span className="inline-flex w-fit rounded-full bg-amber-100 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-amber-700">
              HotelPro Rwanda Ltd
            </span>
            <div className="space-y-4">
              <h1 className="max-w-2xl font-display text-4xl leading-tight text-slate-900 md:text-5xl">
                Room Booking Management System for reception, reporting, and daily operations.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-600 md:text-lg">
                Manage guest details, room availability, bookings, payments, guest bills, and daily booking reports from one responsive interface built for Kigali hospitality workflows.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <FeatureCard title="Session Login" value="Secure" description="Session-based authentication with hashed passwords and user roles." />
            <FeatureCard title="Booking Control" value="Live" description="Track room status, prevent conflicts, and monitor current occupancy." />
            <FeatureCard title="Exam Reports" value="2" description="Generate guest bill output and daily booking report instantly." />
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-slate-950 p-8 text-white shadow-[0_25px_80px_rgba(15,23,42,0.24)]">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                {authMode === 'login' ? 'User Access' : 'Create Account'}
              </p>
              <h2 className="mt-3 font-display text-3xl">
                {authMode === 'login' ? 'Login to HotelPro' : 'Register a system user'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setAuthMode((current) => (current === 'login' ? 'register' : 'login'))}
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-cyan-300 hover:text-cyan-200"
            >
              {authMode === 'login' ? 'Need account?' : 'Back to login'}
            </button>
          </div>

          {banner && <Banner banner={banner} />}

          <form onSubmit={handleAuthSubmit} className="space-y-5">
            {authMode === 'register' && (
              <TextField
                label="Full Name"
                value={authForm.fullName}
                onChange={(value) => setAuthForm((current) => ({ ...current, fullName: value }))}
                placeholder="Reception Manager"
                dark
                required
              />
            )}

            <TextField
              label="Username"
              value={authForm.username}
              onChange={(value) => setAuthForm((current) => ({ ...current, username: value }))}
              placeholder="admin"
              dark
              required
            />

            <TextField
              label="Password"
              type="password"
              value={authForm.password}
              onChange={(value) => setAuthForm((current) => ({ ...current, password: value }))}
              placeholder="Enter your password"
              hint={authMode === 'register' ? 'Use uppercase, lowercase, number, special character, and 8+ characters.' : 'Default admin password is usually Admin@123 unless backend env changed it.'}
              dark
              required
            />

            {authMode === 'register' && (
              <SelectField
                label="Role"
                value={authForm.role}
                onChange={(value) => setAuthForm((current) => ({ ...current, role: value }))}
                options={[
                  { value: 'receptionist', label: 'Receptionist' },
                  { value: 'admin', label: 'Admin' },
                ]}
                dark
              />
            )}

            <button
              type="submit"
              disabled={busy || !backendReady}
              className="w-full rounded-2xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? 'Please wait...' : !backendReady ? 'Backend Offline' : authMode === 'login' ? 'Login' : 'Register User'}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}

export default AuthScreen
