import React, { useEffect, useState } from 'react';

const CATEGORIES = ['all', 'hair', 'skin', 'nails', 'spa', 'other'];
const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];
const API_BASE = window.API_BASE || (['localhost', '127.0.0.1'].includes(location.hostname)
  ? `${location.port === '5001' ? location.origin : 'http://localhost:5001'}/api`
  : 'https://spotlight-salon-appointment-app.onrender.com/api');

function storedUser() { try { return JSON.parse(localStorage.getItem('salonUser')) || null; } catch { localStorage.removeItem('salonUser'); return null; } }
function money(value) { return `Rs. ${Number(value || 0).toLocaleString('en-IN')}`; }
function dateOffset(days) { const date = new Date(); date.setDate(date.getDate() + days); return date.toISOString().slice(0, 10); }
function getRoute() { const [path, query = ''] = location.hash.slice(1).split('?'); return { path: path || 'home', params: new URLSearchParams(query) }; }
function PageHead({ title, children }) { return <header className="page-head"><div className="page-head-inner"><p className="eyebrow">Spotlight Salon</p><h1>{title}</h1>{children && <p>{children}</p>}</div></header>; }
function Alert({ type = 'error', children }) { return <div className={`alert alert-${type}`}>{children}</div>; }
function Empty({ children }) { return <div className="empty">{children}</div>; }
function Field({ label, ...props }) { return <div className="field"><label>{label}</label>{props.children || <input {...props} />}</div>; }

function Navigation({ route, user, onLogout }) {
  const [open, setOpen] = useState(false);
  const link = (name, label, href = `#${name}`) => <a className={route.path === name ? 'active' : ''} href={href} onClick={() => setOpen(false)}>{label}</a>;
  return <nav className="topbar"><a className="brand" href="#home"><span className="brand-mark">S</span><span>Spotlight Salon</span></a><button className="menu-toggle" type="button" onClick={() => setOpen(!open)}>Menu</button><div className={`nav-links ${open ? 'open' : ''}`}>
    {link('home', 'Home')}{link('services', 'Services')}
    {user ? <>{link('book', 'Book Appointment')}{user.role === 'admin' ? link('admin', 'Admin') : link('dashboard', 'My Bookings')}<button onClick={onLogout}>Sign Out</button></> : <>{link('login', 'Sign In')}{link('register', 'Book Appointment')}</>}
  </div></nav>;
}

function HomeSection({ services }) {
  return <><section className="hero"><div className="hero-inner"><p className="eyebrow">Premium Beauty Studio - Lahore</p><h1>Beauty crafted for you.</h1><p>Haircuts, facials, nail art, and spa treatments, all bookable online in moments.</p><div className="actions"><a className="btn btn-primary" href="#register">Book an Appointment</a><a className="btn btn-ghost" href="#services">Explore Services</a></div></div></section>
    <section className="section"><div className="grid grid-3">{[['Expert Stylists', 'Experienced professionals focused on polished, personal results.'], ['Premium Products', 'Clean products selected for hair, skin, and nail care.'], ['Easy Booking', 'Choose a service, pick your time, and manage appointments online.']].map(([title, copy]) => <article className="card" key={title}><h3>{title}</h3><p className="muted">{copy}</p></article>)}</div></section>
    <section className="section"><div className="toolbar"><div><p className="eyebrow">Our Treatments</p><h2>Popular services</h2></div><a className="btn btn-secondary" href="#services">View all services</a></div><ServiceGrid services={services.slice(0, 3)} /></section></>;
}

function ServiceGrid({ services, user, onBook }) {
  if (!services.length) return <Empty>No services found in this category.</Empty>;
  return <div className="grid grid-3">{services.map((service) => <ServiceCard key={service._id} service={service} user={user} onBook={onBook} />)}</div>;
}
function ServiceCard({ service, user, onBook }) {
  const fallback = { hair: 'photo-1560066984-138dadb4c035', skin: 'photo-1570172619644-dfd03ed5d881', nails: 'photo-1604654894610-df63bc536371', spa: 'photo-1600334129128-685c5582fd35', other: 'photo-1519741497674-611481863552' };
  const image = service.image || `https://images.unsplash.com/${fallback[service.category] || fallback.other}?w=900&auto=format&fit=crop&q=80`;
  return <article className="service-card"><div className="service-image"><img src={image} alt={service.name} loading="lazy" /></div><div className="service-body"><span className="pill">{service.category || 'other'}</span><h3 style={{ marginTop: 12 }}>{service.name}</h3><p className="muted">{service.description}</p><div className="price-row"><div><strong>{money(service.price)}</strong><br /><span className="muted">{service.duration} mins</span></div><a className="btn btn-primary" href={user ? `#book?serviceId=${service._id}` : '#login'} onClick={() => onBook?.(service._id)}>Book Now</a></div></div></article>;
}

function ServicesSection({ services, user, onLoadError }) {
  const [category, setCategory] = useState('all');
  const visible = category === 'all' ? services : services.filter((service) => service.category === category);
  return <><PageHead title="Our Services">Every treatment is tailored to you. Browse below and book the one that fits your day.</PageHead><section className="section"><div className="filters">{CATEGORIES.map((cat) => <button key={cat} className={`pill ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>{cat}</button>)}</div><div style={{ marginTop: 24 }}><ServiceGrid services={visible} user={user} /></div></section></>;
}

function AuthSection({ mode, onAuth }) {
  const [error, setError] = useState('');
  const register = mode === 'register';
  async function submit(event) { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget)); try { setError(''); await onAuth(mode, data); } catch (err) { setError(err.message); } }
  return <section className="auth-wrap"><div className="auth-card"><h2>{register ? 'Create account' : 'Welcome back'}</h2><p className="muted">{register ? 'Join Spotlight and book your first treatment.' : 'Sign in to manage your appointments.'}</p><div className="form-panel">{error && <Alert>{error}</Alert>}<form onSubmit={submit}>
    {register && <><Field label="Full name"><input name="name" required autoFocus /></Field><Field label="Phone"><input name="phone" type="tel" /></Field></>}
    <Field label="Email"><input name="email" type="email" required autoFocus={!register} /></Field><Field label="Password"><input name="password" type="password" minLength={register ? 6 : undefined} required /></Field>
    {register && <Field label="Confirm password"><input name="confirm" type="password" minLength="6" required /></Field>}
    <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>{register ? 'Create account' : 'Sign in'}</button></form>{!register && <p className="muted">Demo admin: admin@salon.com / admin123456</p>}</div><p className="muted">{register ? <>Already have an account? <a href="#login">Sign in</a></> : <>New here? <a href="#register">Create an account</a></>}</p></div></section>;
}

function BookingSection({ services, selectedId, onSubmit, api }) {
  const [date, setDate] = useState(''); const [serviceId, setServiceId] = useState(selectedId); const [slots, setSlots] = useState([]); const [slot, setSlot] = useState(''); const [error, setError] = useState('');
  useEffect(() => { setSlot(''); if (!serviceId || !date) { setSlots([]); return; } api(`/appointments/slots?serviceId=${encodeURIComponent(serviceId)}&date=${encodeURIComponent(date)}`).then((data) => setSlots(data.slots)).catch((err) => setError(err.message)); }, [serviceId, date]);
  const service = services.find((item) => item._id === serviceId);
  async function submit(e) { e.preventDefault(); if (!slot) { setError('Please choose a time slot'); return; } setError(''); await onSubmit(Object.fromEntries(new FormData(e.currentTarget)), slot); }
  return <><PageHead title="Book an Appointment">Pick your service, choose a date and time, then confirm your booking.</PageHead><section className="section">{error && <Alert>{error}</Alert>}<form className="form-panel booking-steps" onSubmit={submit}><Field label="Service"><select name="serviceId" value={serviceId} onChange={(e) => setServiceId(e.target.value)} required><option value="">Select a service</option>{services.map((s) => <option key={s._id} value={s._id}>{s.name} - {money(s.price)} - {s.duration} mins</option>)}</select></Field><Field label="Date"><input name="date" type="date" min={dateOffset(1)} max={dateOffset(60)} value={date} onChange={(e) => setDate(e.target.value)} required /></Field><div><label className="muted">Available time slots</label><div className="slots">{!date || !serviceId ? <span className="muted">Choose a service and date.</span> : slots.length ? slots.map((s) => <button key={s} type="button" className={`pill ${slot === s ? 'active' : ''}`} onClick={() => setSlot(s)}>{s}</button>) : <span className="muted">No slots available for this date.</span>}</div></div><Field label="Notes"><textarea name="notes" rows="3" placeholder="Optional requests for your stylist" /></Field>{service && date && slot && <div className="selected-summary"><strong>Confirming: {service.name}</strong><span>{date} at {slot}</span><span>{service.duration} mins - {money(service.price)}</span></div>}<button className="btn btn-primary" type="submit">Confirm appointment</button></form></section></>;
}

function AppointmentCard({ appointment, onCancel }) { const service = appointment.service || {}; const canCancel = ['pending', 'confirmed'].includes(appointment.status); return <article className="appointment-card"><div className="appointment-top"><div><h3>{service.name || 'Salon Service'}</h3><div className="meta-grid"><span>Date: {appointment.date}</span><span>Time: {appointment.timeSlot}</span><span>Duration: {service.duration || 0} mins</span><span>Price: {money(appointment.pricePaid)}</span></div>{appointment.notes && <p className="muted">{appointment.notes}</p>}</div><div><span className={`badge badge-${appointment.status}`}>{appointment.status}</span>{canCancel && <button className="btn btn-danger" style={{ marginTop: 10 }} onClick={() => onCancel(appointment._id)}>Cancel</button>}</div></div></article>; }
function DashboardSection({ user, api, appointments, onChanged }) {
  const [filter, setFilter] = useState('all'); const list = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter);
  return <><PageHead title={`Hello, ${user.name.split(' ')[0]}`}>Manage your appointments and book your next visit.</PageHead><section className="section"><div className="toolbar"><h2>My Appointments</h2><a className="btn btn-primary" href="#book">Book new appointment</a></div><div className="filters">{['all', ...STATUSES].map((s) => <button key={s} className={`pill ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>{s}</button>)}</div><div style={{ marginTop: 22 }}>{list.length ? list.map((a) => <AppointmentCard key={a._id} appointment={a} onCancel={async (id) => { if (confirm('Cancel this appointment?')) { await api(`/appointments/${id}/cancel`, { method: 'PUT' }); onChanged('Appointment cancelled.'); } }} />) : <Empty>No {filter === 'all' ? '' : filter} appointments found.</Empty>}</div></section></>;
}

function ServiceModal({ service, onClose, onSave }) { async function submit(e) { e.preventDefault(); const f = e.currentTarget; const data = Object.fromEntries(new FormData(f)); data.price = Number(data.price); data.duration = Number(data.duration); data.isAvailable = f.elements.isAvailable.checked; await onSave(service?._id, data); }
  return <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}><div className="modal" role="dialog" aria-modal="true"><div className="toolbar"><h2>{service ? 'Edit Service' : 'Add Service'}</h2><button className="btn btn-secondary" onClick={onClose}>Close</button></div><form onSubmit={submit}><Field label="Name"><input name="name" defaultValue={service?.name} required /></Field><Field label="Price"><input name="price" type="number" min="0" defaultValue={service?.price} required /></Field><Field label="Duration minutes"><input name="duration" type="number" min="15" defaultValue={service?.duration} required /></Field><Field label="Category"><select name="category" defaultValue={service?.category || 'hair'}>{CATEGORIES.filter((c) => c !== 'all').map((c) => <option key={c}>{c}</option>)}</select></Field><Field label="Image URL"><input name="image" type="url" defaultValue={service?.image} /></Field><Field label="Description"><textarea name="description" rows="3" defaultValue={service?.description} required /></Field><label><input type="checkbox" name="isAvailable" defaultChecked={service?.isAvailable !== false} /> Available for booking</label><div className="actions"><button className="btn btn-primary">Save service</button></div></form></div></div>;
}

function AdminSection({ api, appointments, services, onChanged }) {
  const route = getRoute(); const tab = route.params.get('tab') || 'appointments'; const [modal, setModal] = useState(undefined);
  const stats = [['Total bookings', appointments.length], ['Pending', appointments.filter(a => a.status === 'pending').length], ['Confirmed', appointments.filter(a => a.status === 'confirmed').length], ['Revenue', money(appointments.filter(a => a.status !== 'cancelled').reduce((sum, a) => sum + Number(a.pricePaid || 0), 0))]];
  async function updateStatus(id, status) { await api(`/appointments/admin/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }); onChanged('Appointment status updated.'); }
  async function saveService(id, data) { await api(id ? `/services/${id}` : '/services', { method: id ? 'PUT' : 'POST', body: JSON.stringify(data) }); setModal(undefined); onChanged('Service saved.'); }
  async function deleteService(id) { if (confirm('Delete this service?')) { await api(`/services/${id}`, { method: 'DELETE' }); onChanged('Service deleted.'); } }
  return <><PageHead title="Admin Dashboard">Review bookings, update statuses, and manage the service menu.</PageHead><section className="section"><div className="stats">{stats.map(([label, value]) => <article className="card stat" key={label}><span className="muted">{label}</span><strong>{value}</strong></article>)}</div><div className="tabs"><a className={`pill ${tab === 'appointments' ? 'active' : ''}`} href="#admin?tab=appointments">Appointments</a><a className={`pill ${tab === 'services' ? 'active' : ''}`} href="#admin?tab=services">Services</a></div><div style={{ marginTop: 22 }}>
    {tab === 'services' ? <><div className="toolbar"><p className="muted">{services.length} services</p><button className="btn btn-primary" onClick={() => setModal(null)}>Add service</button></div><div className="table-wrap"><table><thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Duration</th><th>Available</th><th>Actions</th></tr></thead><tbody>{services.map(s => <tr key={s._id}><td><strong>{s.name}</strong></td><td>{s.category}</td><td>{money(s.price)}</td><td>{s.duration} mins</td><td>{s.isAvailable ? 'Yes' : 'No'}</td><td><button className="btn btn-secondary" onClick={() => setModal(s)}>Edit</button> <button className="btn btn-danger" onClick={() => deleteService(s._id)}>Delete</button></td></tr>)}</tbody></table></div></> : <div className="table-wrap"><table><thead><tr><th>Client</th><th>Service</th><th>Date</th><th>Time</th><th>Price</th><th>Status</th><th>Action</th></tr></thead><tbody>{appointments.map(a => <tr key={a._id}><td><strong>{a.user?.name}</strong><br /><span className="muted">{a.user?.email}</span></td><td>{a.service?.name}</td><td>{a.date}</td><td>{a.timeSlot}</td><td>{money(a.pricePaid)}</td><td><span className={`badge badge-${a.status}`}>{a.status}</span></td><td><select value={a.status} onChange={e => updateStatus(a._id, e.target.value)}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>}
  </div></section>{modal !== undefined && <ServiceModal service={modal} onClose={() => setModal(undefined)} onSave={saveService} />}</>;
}

function App() {
  const [route, setRoute] = useState(getRoute); const [user, setUser] = useState(storedUser); const [services, setServices] = useState([]); const [appointments, setAppointments] = useState([]); const [adminServices, setAdminServices] = useState([]); const [notice, setNotice] = useState('');
  const api = async (path, options = {}) => { const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }; if (user?.token) headers.Authorization = `Bearer ${user.token}`; const response = await fetch(`${API_BASE}${path}`, { ...options, headers }); const text = await response.text(); const data = text ? JSON.parse(text) : null; if (!response.ok) { if (response.status === 401) { localStorage.removeItem('salonUser'); setUser(null); } throw new Error(data?.message || 'Request failed'); } return data; };
  const refreshServices = async () => { const rows = await api('/services'); setServices(rows); };
  const refreshDashboard = async () => { setAppointments(await api(user?.role === 'admin' ? '/appointments/admin/all' : '/appointments/my')); if (user?.role === 'admin') setAdminServices(await api('/services/all')); };
  useEffect(() => { const change = () => setRoute(getRoute()); window.addEventListener('hashchange', change); return () => window.removeEventListener('hashchange', change); }, []);
  useEffect(() => { refreshServices().catch(() => {}); }, []);
  useEffect(() => { if (user && ['dashboard', 'admin'].includes(route.path)) refreshDashboard().catch(() => {}); }, [user, route.path, route.params.toString()]);
  const changeNotice = async (text) => { setNotice(text); await refreshDashboard(); await refreshServices().catch(() => {}); };
  async function auth(mode, data) { if (mode === 'register' && data.password !== data.confirm) throw new Error('Passwords do not match'); const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'; const payload = mode === 'register' ? { name: data.name, email: data.email, phone: data.phone, password: data.password } : data; const result = await api(endpoint, { method: 'POST', body: JSON.stringify(payload) }); localStorage.setItem('salonUser', JSON.stringify(result)); setUser(result); location.hash = result.role === 'admin' ? 'admin' : 'dashboard'; }
  function logout() { localStorage.removeItem('salonUser'); setUser(null); location.hash = 'home'; }
  let content;
  if (route.path === 'home') content = <HomeSection services={services} />;
  else if (route.path === 'services') content = <ServicesSection services={services} user={user} />;
  else if (['login', 'register'].includes(route.path)) content = user ? <PageHead title="You are signed in" /> : <AuthSection key={route.path} mode={route.path} onAuth={auth} />;
  else if (route.path === 'book') content = user ? <BookingSection services={services} selectedId={route.params.get('serviceId') || ''} api={api} onSubmit={async (data, slot) => { await api('/appointments', { method: 'POST', body: JSON.stringify({ ...data, timeSlot: slot }) }); location.hash = 'dashboard'; await changeNotice('Appointment booked.'); }} /> : <PageHead title="Sign in to book" />;
  else if (route.path === 'dashboard') content = user ? <DashboardSection user={user} api={api} appointments={appointments} onChanged={changeNotice} /> : <PageHead title="Sign in to continue" />;
  else if (route.path === 'admin') content = user?.role === 'admin' ? <AdminSection api={api} appointments={appointments} services={adminServices} onChanged={changeNotice} /> : <PageHead title="Admin access required" />;
  else content = <><PageHead title="Page not found">That page does not exist.</PageHead><section className="section"><Empty>Try using the navigation above.</Empty></section></>;
  return <><Navigation route={route} user={user} onLogout={logout} /><main>{notice && <div className="section"><div className="alert alert-success">{notice}</div></div>}{content}</main><footer className="footer"><div><strong>Spotlight Salon</strong><p>Premium hair, beauty, and wellness services in Lahore.</p></div><div><span>Vaishali Nagar, Lahore</span><a href="mailto:contact@spotlightsalon.in">contact@spotlightsalon.in</a></div></footer></>;
}

export default App;
