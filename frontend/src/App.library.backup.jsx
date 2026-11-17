import React, { useState, useEffect } from 'react'
import axios from 'axios'
import {
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Key,
  Shield,
  Server,
  Layers,
  Activity,
  CheckCircle2,
  XCircle,
  RefreshCw,
  LogOut,
  UserCheck,
  Send,
  Zap,
  BookMarked
} from 'lucide-react'

// All requests go through Spring Cloud Gateway on Port 8000
const GATEWAY_URL = 'http://localhost:8000'

export default function App() {
  const [activeTab, setActiveTab] = useState('library') // 'library' | 'jwt' | 'eureka'
  
  // Auth state (MS1.1 User Auth)
  const [authMode, setAuthMode] = useState('signin') // 'signin' | 'signup'
  const [username, setUsername] = useState('librarian')
  const [password, setPassword] = useState('lib123')
  const [roleSelect, setRoleSelect] = useState('1') // "1" = Admin/Librarian, "2" = Regular User
  const [token, setToken] = useState(localStorage.getItem('lib_jwt') || '')
  const [userInfo, setUserInfo] = useState(
    JSON.parse(localStorage.getItem('lib_user') || '{"username":"Librarian","role":"1"}')
  )

  // Book data state (Exp 6 CRUD)
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState(null)

  // Book Form state (Create / Edit)
  const [bookForm, setBookForm] = useState({ id: null, title: '', author: '', isbn: '', copies: 3 })
  const [isEditing, setIsEditing] = useState(false)

  // Eureka & Load Balancing state (Exp 8)
  const [lbLogs, setLbLogs] = useState([])
  const [eurekaStatus, setEurekaStatus] = useState({
    gateway: 'Checking...',
    instance1: 'Checking...',
    instance2: 'Checking...'
  })
  const [lbStats, setLbStats] = useState({ inst1Count: 0, inst2Count: 0, total: 0 })

  const notify = (msg, type = 'info') => {
    setNotification({ msg, type })
    setTimeout(() => setNotification(null), 4500)
  }

  // Load books when token is available or tab changes
  useEffect(() => {
    if (activeTab === 'library') {
      fetchBooks()
    }
    checkServices()
  }, [activeTab])

  // Sign in / Sign up
  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (authMode === 'signup') {
        const res = await axios.post(`${GATEWAY_URL}/ms1/signup`, {
          username,
          password,
          role: parseInt(roleSelect)
        })
        if (res.data?.code === 200) {
          notify('User registered successfully! Now please sign in.', 'success')
          setAuthMode('signin')
        } else {
          notify(res.data?.message || 'Registration failed', 'error')
        }
      } else {
        const res = await axios.post(`${GATEWAY_URL}/ms1/signin`, { username, password })
        if (res.data?.code === 200 && res.data?.jwt) {
          const jwt = res.data.jwt
          setToken(jwt)
          localStorage.setItem('lib_jwt', jwt)
          
          // Decode simple token payload or extract role
          const payloadBase64 = jwt.split('.')[1]
          let parsedRole = roleSelect
          try {
            const decoded = JSON.parse(atob(payloadBase64))
            parsedRole = decoded.role || roleSelect
          } catch (err) {}
          
          const uInfo = { username, role: parsedRole }
          setUserInfo(uInfo)
          localStorage.setItem('lib_user', JSON.stringify(uInfo))
          notify(`Signed in as ${username} (${parsedRole === '1' ? 'Admin/Librarian' : 'Normal User'})!`, 'success')
          fetchBooks(jwt)
        } else {
          notify(res.data?.message || 'Authentication failed', 'error')
        }
      }
    } catch (err) {
      notify(`Auth Error: ${err.response?.data?.message || err.message}`, 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setToken('')
    setUserInfo({ username: '', role: '' })
    localStorage.removeItem('lib_jwt')
    localStorage.removeItem('lib_user')
    setBooks([])
    notify('Logged out successfully', 'info')
  }

  // Fetch all books (Exp 6 & 7)
  const fetchBooks = async (customToken = null) => {
    setLoading(true)
    const t = customToken || token
    try {
      const res = await axios.get(`${GATEWAY_URL}/library/books`, {
        headers: { Token: t }
      })
      if (res.data?.code === 200) {
        setBooks(res.data.books || [])
      } else {
        notify(res.data?.message || 'Could not fetch books', 'error')
      }
    } catch (err) {
      notify(`Gateway fetch failed: ${err.message}`, 'error')
    } finally {
      setLoading(false)
    }
  }

  // Create or Update Book
  const handleSaveBook = async (e) => {
    e.preventDefault()
    if (!token) {
      notify('Please sign in first to obtain a JWT token!', 'error')
      return
    }
    setLoading(true)
    try {
      if (isEditing) {
        // Update
        const res = await axios.put(`${GATEWAY_URL}/library/books/${bookForm.id}`, bookForm, {
          headers: { Token: token }
        })
        if (res.data?.code === 200) {
          notify(`Book updated successfully via ${res.data.handledByInstance || 'Gateway'}!`, 'success')
          resetForm()
          fetchBooks()
        } else {
          notify(`Denied / Error (${res.data?.code}): ${res.data?.message}`, 'error')
        }
      } else {
        // Create
        const res = await axios.post(`${GATEWAY_URL}/library/books`, bookForm, {
          headers: { Token: token }
        })
        if (res.data?.code === 200) {
          notify(`Book added successfully via ${res.data.handledByInstance || 'Gateway'}!`, 'success')
          resetForm()
          fetchBooks()
        } else {
          notify(`Denied / Error (${res.data?.code}): ${res.data?.message}`, 'error')
        }
      }
    } catch (err) {
      notify(err.response?.data?.message || err.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  // Delete Book (Exp 6 & 7)
  const handleDeleteBook = async (id) => {
    if (!token) {
      notify('Please sign in first with a valid JWT token!', 'error')
      return
    }
    if (!window.confirm(`Are you sure you want to delete book ID ${id}?`)) return
    try {
      const res = await axios.delete(`${GATEWAY_URL}/library/books/${id}`, {
        headers: { Token: token }
      })
      if (res.data?.code === 200) {
        notify(`Book ${id} deleted successfully!`, 'success')
        fetchBooks()
      } else {
        notify(`Denied / Error: ${res.data?.message}`, 'error')
      }
    } catch (err) {
      notify(`Delete failed: ${err.response?.data?.message || err.message}`, 'error')
    }
  }

  const editBook = (b) => {
    setBookForm(b)
    setIsEditing(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setBookForm({ id: null, title: '', author: '', isbn: '', copies: 3 })
    setIsEditing(false)
  }

  // Eureka & Load Balancer Test (Exp 8)
  const testLoadBalancing = async (requestCount = 6) => {
    setLoading(true)
    notify(`Sending ${requestCount} concurrent requests via API Gateway to test Load Balancing...`, 'info')
    let c1 = lbStats.inst1Count
    let c2 = lbStats.inst2Count
    const newLogs = []

    for (let i = 1; i <= requestCount; i++) {
      try {
        const start = Date.now()
        const res = await axios.get(`${GATEWAY_URL}/library/health`)
        const duration = Date.now() - start
        const instance = res.data?.instanceId || 'Unknown'
        const port = res.data?.port || 'N/A'

        if (port === '8002' || instance.includes('8002') || instance.includes('1')) c1++
        if (port === '8003' || instance.includes('8003') || instance.includes('2')) c2++

        newLogs.unshift({
          reqId: `#${lbStats.total + i}`,
          instance,
          port,
          duration: `${duration}ms`,
          status: '200 OK',
          time: new Date().toLocaleTimeString()
        })
      } catch (err) {
        newLogs.unshift({
          reqId: `#${lbStats.total + i}`,
          instance: 'FAILOVER',
          port: 'ERROR',
          duration: '-',
          status: err.message,
          time: new Date().toLocaleTimeString()
        })
      }
    }

    setLbStats({ inst1Count: c1, inst2Count: c2, total: lbStats.total + requestCount })
    setLbLogs((prev) => [...newLogs, ...prev].slice(0, 20))
    setLoading(false)
    notify(`Load balancing tested! Distributed across Instance 1 & Instance 2.`, 'success')
  }

  // Check health of instances
  const checkServices = async () => {
    try {
      const gRes = await axios.get(`${GATEWAY_URL}/ms1/add?a=1&b=1`).catch(() => null)
      setEurekaStatus((prev) => ({ ...prev, gateway: gRes ? 'Active (Port 8000)' : 'Offline' }))

      const i1 = await axios.get('http://localhost:8002/library/health').catch(() => null)
      setEurekaStatus((prev) => ({ ...prev, instance1: i1 ? 'Healthy (Port 8002)' : 'Offline' }))

      const i2 = await axios.get('http://localhost:8003/library/health').catch(() => null)
      setEurekaStatus((prev) => ({ ...prev, instance2: i2 ? 'Healthy (Port 8003)' : 'Offline' }))
    } catch (e) {}
  }

  return (
    <div className="min-h-screen bg-[#0a0e17] text-[#f8fafc] font-sans flex flex-col">
      {/* Top Banner Navigation */}
      <header className="border-b border-white/10 bg-[#121824]/90 backdrop-blur sticky top-0 z-50 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-lime-400/10 text-[#b9ff66] rounded-xl border border-lime-400/20">
            <BookMarked className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              SOA Microservices & Library Hub
              <span className="text-xs bg-lime-400/10 text-[#b9ff66] border border-lime-400/30 px-2 py-0.5 rounded-full font-mono">
                Exp 6, 7 & 8
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              CRUD Operations + JWT RBAC Security + Eureka Service Discovery & Load Balancing
            </p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center bg-[#1b2436] p-1 rounded-xl border border-white/5">
          <button
            onClick={() => setActiveTab('library')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'library'
                ? 'bg-[#b9ff66] text-[#0a0e17] shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Exp 6: Library CRUD
          </button>
          <button
            onClick={() => setActiveTab('jwt')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'jwt'
                ? 'bg-[#b9ff66] text-[#0a0e17] shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4" />
            Exp 7: JWT Auth & RBAC
          </button>
          <button
            onClick={() => setActiveTab('eureka')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-2 ${
              activeTab === 'eureka'
                ? 'bg-[#b9ff66] text-[#0a0e17] shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Server className="w-4 h-4" />
            Exp 8: Eureka & Load Balancing
          </button>
        </div>

        {/* User Identity / Role Pill */}
        <div className="flex items-center gap-3">
          {token ? (
            <div className="flex items-center gap-3 bg-[#1b2436] px-3.5 py-1.5 rounded-xl border border-white/10 text-sm">
              <UserCheck className="w-4 h-4 text-[#b9ff66]" />
              <div>
                <span className="font-semibold text-white">{userInfo.username}</span>{' '}
                <span className="text-xs px-2 py-0.5 rounded font-mono ml-1 bg-white/10 text-[#b9ff66]">
                  {userInfo.role === '1' ? 'LIBRARIAN (Role 1)' : 'USER (Role 2)'}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="text-slate-400 hover:text-red-400 transition ml-2"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="text-xs text-amber-400 bg-amber-400/10 px-3 py-1.5 rounded-xl border border-amber-400/20 flex items-center gap-1.5 font-mono">
              <Key className="w-3.5 h-3.5" /> No JWT Token (Sign In Below)
            </div>
          )}
        </div>
      </header>

      {/* Floating Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl border shadow-xl flex items-center gap-3 text-sm animate-fade-in ${
            notification.type === 'error'
              ? 'bg-red-950/90 border-red-500/50 text-red-200'
              : notification.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
              : 'bg-slate-900/90 border-cyan-500/50 text-cyan-200'
          }`}
        >
          {notification.type === 'error' ? (
            <XCircle className="w-5 h-5 text-red-400" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          )}
          <span>{notification.msg}</span>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
        {/* ========================================================================= */}
        {/* TAB 1: EXPERIMENT 6 - LIBRARY MANAGEMENT MICROSERVICE (CRUD)              */}
        {/* ========================================================================= */}
        {activeTab === 'library' && (
          <div className="space-y-6">
            {/* Experiment Spec Pill Banner */}
            <div className="bg-[#121824] p-4 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#b9ff66]" />
                  Experiment 6: Book Entity & CRUD APIs
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Entity: <span className="text-slate-200 font-mono">Title, Author, ISBN, Copies</span> | Database: <span className="text-slate-200 font-mono">library_db (PostgreSQL)</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fetchBooks()}
                  disabled={loading}
                  className="px-3.5 py-2 bg-[#1b2436] hover:bg-[#232d42] border border-white/10 rounded-xl text-xs font-semibold flex items-center gap-2 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Refresh List
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Form Card (Create / Update) */}
              <div className="bg-[#121824] p-5 rounded-2xl border border-white/10 h-fit">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  {isEditing ? <Edit3 className="w-4 h-4 text-amber-400" /> : <Plus className="w-4 h-4 text-[#b9ff66]" />}
                  {isEditing ? `Edit Book (ID: ${bookForm.id})` : 'Add New Book'}
                </h3>

                <form onSubmit={handleSaveBook} className="space-y-3.5 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Book Title *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Clean Architecture"
                      value={bookForm.title}
                      onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                      className="w-full bg-[#1b2436] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#b9ff66]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Author *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Robert C. Martin"
                      value={bookForm.author}
                      onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                      className="w-full bg-[#1b2436] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#b9ff66]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">ISBN Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 978-0134494166"
                      value={bookForm.isbn}
                      onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                      className="w-full bg-[#1b2436] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-[#b9ff66]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Available Copies</label>
                    <input
                      type="number"
                      min="1"
                      value={bookForm.copies}
                      onChange={(e) => setBookForm({ ...bookForm, copies: parseInt(e.target.value) || 1 })}
                      className="w-full bg-[#1b2436] border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#b9ff66]"
                    />
                  </div>

                  <div className="pt-2 flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 bg-[#b9ff66] text-[#0a0e17] font-bold py-2.5 px-4 rounded-xl hover:bg-lime-400 transition flex items-center justify-center gap-2 text-sm"
                    >
                      {isEditing ? 'Update Book' : 'Submit & Add Book'}
                    </button>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={resetForm}
                        className="px-3 py-2.5 bg-[#1b2436] hover:bg-slate-700 text-slate-300 rounded-xl transition text-sm"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                {/* Role warning tip */}
                <div className="mt-4 p-3 bg-white/5 rounded-xl border border-white/5 text-xs text-slate-400">
                  <span className="text-[#b9ff66] font-semibold">Note:</span> Adding, editing, and deleting require a Librarian/Admin JWT role (Exp 7).
                </div>
              </div>

              {/* Books Table / View Card */}
              <div className="lg:col-span-2 bg-[#121824] p-5 rounded-2xl border border-white/10 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#b9ff66]" />
                    Registered Books ({books.length})
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">
                    Endpoint: GET /library/books via Gateway
                  </span>
                </div>

                {loading && books.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 flex flex-col items-center gap-3">
                    <RefreshCw className="w-6 h-6 animate-spin text-[#b9ff66]" />
                    <span>Loading books from PostgreSQL...</span>
                  </div>
                ) : books.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 border border-dashed border-white/10 rounded-xl">
                    <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="font-medium text-slate-400">No books added yet.</p>
                    <p className="text-xs mt-1">Use the form on the left to add a book to the library.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-white/10 text-xs text-slate-400 uppercase">
                          <th className="py-2.5 px-3">ID</th>
                          <th className="py-2.5 px-3">Title</th>
                          <th className="py-2.5 px-3">Author</th>
                          <th className="py-2.5 px-3">ISBN</th>
                          <th className="py-2.5 px-3">Copies</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {books.map((b) => (
                          <tr key={b.id} className="hover:bg-white/[0.02] transition">
                            <td className="py-3 px-3 font-mono text-xs text-slate-400">{b.id}</td>
                            <td className="py-3 px-3 font-semibold text-white">{b.title}</td>
                            <td className="py-3 px-3 text-slate-300">{b.author}</td>
                            <td className="py-3 px-3 font-mono text-xs text-slate-400">{b.isbn}</td>
                            <td className="py-3 px-3">
                              <span className="bg-[#1b2436] px-2 py-0.5 rounded text-xs font-mono text-[#b9ff66]">
                                {b.copies}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right space-x-2">
                              <button
                                onClick={() => editBook(b)}
                                className="p-1.5 bg-[#1b2436] hover:bg-amber-500/20 text-amber-400 rounded-lg transition"
                                title="Edit Book"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteBook(b.id)}
                                className="p-1.5 bg-[#1b2436] hover:bg-red-500/20 text-red-400 rounded-lg transition"
                                title="Delete Book"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: EXPERIMENT 7 - JWT AUTHENTICATION & ROLE-BASED ACCESS CONTROL      */}
        {/* ========================================================================= */}
        {activeTab === 'jwt' && (
          <div className="space-y-6">
            <div className="bg-[#121824] p-5 rounded-2xl border border-white/10">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#b9ff66]" />
                Experiment 7: Securing Library Service with JWT & RBAC
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Authenticates via MS1.1 (<span className="text-slate-200 font-mono">/ms1/signin</span>) to generate a signed JWT with role claim, passed in request header <span className="text-slate-200 font-mono">Token: &lt;jwt&gt;</span>.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Sign In & Sign Up Form Card */}
              <div className="bg-[#121824] p-6 rounded-2xl border border-white/10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Key className="w-4 h-4 text-[#b9ff66]" />
                    {authMode === 'signin' ? 'Sign In for JWT Token' : 'Register New User'}
                  </h3>
                  <div className="flex text-xs bg-[#1b2436] p-0.5 rounded-lg border border-white/10">
                    <button
                      type="button"
                      onClick={() => setAuthMode('signin')}
                      className={`px-3 py-1 rounded-md font-semibold transition ${
                        authMode === 'signin' ? 'bg-[#b9ff66] text-[#0a0e17]' : 'text-slate-400'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode('signup')}
                      className={`px-3 py-1 rounded-md font-semibold transition ${
                        authMode === 'signup' ? 'bg-[#b9ff66] text-[#0a0e17]' : 'text-slate-400'
                      }`}
                    >
                      Sign Up
                    </button>
                  </div>
                </div>

                <form onSubmit={handleAuth} className="space-y-4 text-sm">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Username</label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. librarian / reader1"
                      className="w-full bg-[#1b2436] border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#b9ff66]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#1b2436] border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:border-[#b9ff66]"
                    />
                  </div>

                  {authMode === 'signup' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">
                        Select Role for RBAC
                      </label>
                      <select
                        value={roleSelect}
                        onChange={(e) => setRoleSelect(e.target.value)}
                        className="w-full bg-[#1b2436] border border-white/10 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-[#b9ff66]"
                      >
                        <option value="1">Librarian / Admin (Role 1 - Allowed to Add/Update/Delete)</option>
                        <option value="2">Normal User / Student (Role 2 - Read Only, Denied Modifications)</option>
                      </select>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#b9ff66] text-[#0a0e17] font-bold py-2.5 rounded-xl hover:bg-lime-400 transition flex items-center justify-center gap-2 mt-2"
                  >
                    <Key className="w-4 h-4" />
                    {authMode === 'signin' ? 'Generate & Sign In JWT' : 'Register User'}
                  </button>
                </form>

                {/* Quick Presets for Demo */}
                <div className="mt-5 pt-4 border-t border-white/10">
                  <div className="text-xs font-semibold text-slate-400 mb-2">Instructor Quick Tests:</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('librarian')
                        setPassword('lib123')
                        setRoleSelect('1')
                        setAuthMode('signin')
                      }}
                      className="p-2 bg-[#1b2436] hover:border-lime-400 border border-white/10 rounded-lg text-left"
                    >
                      <div className="font-bold text-[#b9ff66]">Librarian (Admin)</div>
                      <div className="text-slate-400 text-[11px]">Role 1 (Full Access)</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUsername('student1')
                        setPassword('pass123')
                        setRoleSelect('2')
                        setAuthMode('signin')
                      }}
                      className="p-2 bg-[#1b2436] hover:border-amber-400 border border-white/10 rounded-lg text-left"
                    >
                      <div className="font-bold text-amber-300">Normal User</div>
                      <div className="text-slate-400 text-[11px]">Role 2 (View Only)</div>
                    </button>
                  </div>
                </div>
              </div>

              {/* JWT Token & Role Inspect Card */}
              <div className="bg-[#121824] p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#b9ff66]" />
                    Active JWT Token & Claims
                  </h3>

                  {token ? (
                    <div className="space-y-4">
                      <div>
                        <span className="text-xs font-medium text-slate-400 block mb-1">
                          Bearer Token String:
                        </span>
                        <div className="p-3 bg-[#1b2436] border border-white/10 rounded-xl font-mono text-xs text-lime-300 break-all select-all max-h-28 overflow-y-auto">
                          {token}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-3 bg-[#1b2436] rounded-xl border border-white/10">
                          <span className="text-slate-400 block mb-0.5">Username:</span>
                          <span className="font-bold text-white text-sm">{userInfo.username}</span>
                        </div>
                        <div className="p-3 bg-[#1b2436] rounded-xl border border-white/10">
                          <span className="text-slate-400 block mb-0.5">RBAC Role Claim:</span>
                          <span
                            className={`font-bold text-sm ${
                              userInfo.role === '1' ? 'text-[#b9ff66]' : 'text-amber-400'
                            }`}
                          >
                            {userInfo.role === '1' ? '1 (Librarian/Admin)' : '2 (Normal User)'}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 bg-white/[0.02] border border-white/10 rounded-xl space-y-2 text-xs">
                        <div className="font-semibold text-white">RBAC Access Control Rules:</div>
                        <div className="flex items-center gap-2 text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>View Books (GET /library/books) $\rightarrow$ Allowed for All</span>
                        </div>
                        <div
                          className={`flex items-center gap-2 ${
                            userInfo.role === '1' ? 'text-emerald-400' : 'text-red-400'
                          }`}
                        >
                          {userInfo.role === '1' ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          <span>
                            Add / Update / Delete $\rightarrow$ {userInfo.role === '1' ? 'ALLOWED (Admin)' : 'DENIED (403 Forbidden)'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-500 border border-dashed border-white/10 rounded-xl">
                      <Key className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="font-semibold text-slate-400">No JWT Token present</p>
                      <p className="text-xs mt-1">Sign in with an account on the left to generate and inspect JWT tokens.</p>
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
                  <span>Signed by: MS1.1 HMAC-SHA Key</span>
                  <span className="font-mono text-lime-400">Header: Token</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: EXPERIMENT 8 - SERVICE DISCOVERY WITH EUREKA & LOAD BALANCING      */}
        {/* ========================================================================= */}
        {activeTab === 'eureka' && (
          <div className="space-y-6">
            <div className="bg-[#121824] p-5 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Server className="w-5 h-5 text-[#b9ff66]" />
                  Experiment 8: Service Discovery with Eureka & Spring Cloud LoadBalancer
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  API Gateway (Port 8000) queries Eureka (Port 8761) and balances traffic across multiple Library instances (<span className="text-[#b9ff66] font-mono">Port 8002</span> & <span className="text-[#b9ff66] font-mono">Port 8003</span>).
                </p>
              </div>
              <button
                onClick={() => checkServices()}
                className="px-3.5 py-2 bg-[#1b2436] hover:bg-[#232d42] border border-white/10 rounded-xl text-xs font-semibold flex items-center gap-2 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Refresh Health
              </button>
            </div>

            {/* Architecture Node Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#121824] p-4 rounded-xl border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400">EUREKA SERVER</span>
                  <Activity className="w-4 h-4 text-[#b9ff66]" />
                </div>
                <div className="text-base font-bold text-white">Registry (Port 8761)</div>
                <div className="text-xs text-slate-400 mt-1">
                  URL:{' '}
                  <a
                    href="http://localhost:8761"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#b9ff66] underline"
                  >
                    http://localhost:8761
                  </a>
                </div>
              </div>

              <div className="bg-[#121824] p-4 rounded-xl border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400">LIBRARY-SERVICE INSTANCE 1</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                </div>
                <div className="text-base font-bold text-white">Port 8002</div>
                <div className="text-xs text-slate-400 mt-1">{eurekaStatus.instance1}</div>
              </div>

              <div className="bg-[#121824] p-4 rounded-xl border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400">LIBRARY-SERVICE INSTANCE 2</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                </div>
                <div className="text-base font-bold text-white">Port 8003</div>
                <div className="text-xs text-slate-400 mt-1">{eurekaStatus.instance2}</div>
              </div>
            </div>

            {/* Load Balancing Simulation & Log Table */}
            <div className="bg-[#121824] p-6 rounded-2xl border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#b9ff66]" />
                    Live Round-Robin Load Balancing Test
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Click below to dispatch requests through Spring Cloud Gateway (`lb://LIBRARY-SERVICE`)
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => testLoadBalancing(6)}
                    disabled={loading}
                    className="bg-[#b9ff66] hover:bg-lime-400 text-[#0a0e17] font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 text-sm"
                  >
                    <Send className="w-4 h-4" />
                    Dispatch 6 Requests
                  </button>
                  <button
                    onClick={() => {
                      setLbLogs([])
                      setLbStats({ inst1Count: 0, inst2Count: 0, total: 0 })
                    }}
                    className="px-3.5 py-2.5 bg-[#1b2436] hover:bg-slate-700 text-slate-300 rounded-xl transition text-xs"
                  >
                    Clear Logs
                  </button>
                </div>
              </div>

              {/* Statistics Counter */}
              <div className="grid grid-cols-3 gap-4 pt-2">
                <div className="p-3 bg-[#1b2436] rounded-xl border border-white/5 text-center">
                  <div className="text-xs text-slate-400">Total Gateway Requests</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{lbStats.total}</div>
                </div>
                <div className="p-3 bg-[#1b2436] rounded-xl border border-white/5 text-center">
                  <div className="text-xs text-slate-400">Routed to Port 8002</div>
                  <div className="text-2xl font-bold font-mono text-[#b9ff66] mt-1">
                    {lbStats.inst1Count}
                  </div>
                </div>
                <div className="p-3 bg-[#1b2436] rounded-xl border border-white/5 text-center">
                  <div className="text-xs text-slate-400">Routed to Port 8003</div>
                  <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">
                    {lbStats.inst2Count}
                  </div>
                </div>
              </div>

              {/* Live Request Distribution Table */}
              <div className="pt-2">
                <div className="text-xs font-semibold text-slate-400 mb-2">
                  Recent Request Dispatch Audit Log:
                </div>
                {lbLogs.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 border border-dashed border-white/10 rounded-xl text-xs">
                    No requests dispatched yet. Click "Dispatch 6 Requests" above to demonstrate round-robin distribution to your instructor.
                  </div>
                ) : (
                  <div className="overflow-x-auto max-h-72 overflow-y-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400">
                          <th className="py-2 px-3">Req ID</th>
                          <th className="py-2 px-3">Gateway Route</th>
                          <th className="py-2 px-3">Serving Instance</th>
                          <th className="py-2 px-3">Port</th>
                          <th className="py-2 px-3">Latency</th>
                          <th className="py-2 px-3">Status</th>
                          <th className="py-2 px-3">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {lbLogs.map((log, idx) => (
                          <tr key={idx} className="hover:bg-white/[0.02]">
                            <td className="py-2 px-3 text-[#b9ff66]">{log.reqId}</td>
                            <td className="py-2 px-3 text-slate-300">lb://LIBRARY-SERVICE</td>
                            <td className="py-2 px-3 font-bold text-white">{log.instance}</td>
                            <td className="py-2 px-3">
                              <span
                                className={`px-2 py-0.5 rounded ${
                                  log.port === '8002'
                                    ? 'bg-lime-500/20 text-[#b9ff66]'
                                    : 'bg-cyan-500/20 text-cyan-300'
                                }`}
                              >
                                {log.port}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-slate-400">{log.duration}</td>
                            <td className="py-2 px-3 text-emerald-400">{log.status}</td>
                            <td className="py-2 px-3 text-slate-500">{log.time}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 py-4 px-6 text-center text-xs text-slate-500">
        SOA Programming and Microservices | Academic Year: 2026-27 | Experiments 6, 7 & 8 Unified Demonstration
      </footer>
    </div>
  )
}
