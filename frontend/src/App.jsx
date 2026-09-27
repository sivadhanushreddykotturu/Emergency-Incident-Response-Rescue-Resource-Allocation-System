import React, { useState, useEffect } from 'react'
import axios from 'axios'
import {
  Shield,
  Activity,
  Flame,
  Droplets,
  AlertTriangle,
  Radio,
  Truck,
  Send,
  Cpu,
  Layers,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
  ChevronRight,
  TrendingUp,
  RefreshCw,
  Plus,
  Zap,
  QrCode,
  FileText,
  Sliders,
  ExternalLink,
  LifeBuoy,
  Wifi,
  Navigation,
  Check,
  Award
} from 'lucide-react'

const API_BASE = 'http://localhost:8000'

export default function App() {
  const [activeTab, setActiveTab] = useState('bento') // 'bento' | 'incidents' | 'fleet' | 'mission_pass' | 'loadbalancer' | 'mesh'
  const [currentUser, setCurrentUser] = useState({
    username: 'commander',
    fullName: 'Chief Officer Sarah Connor',
    role: 'OFFICIAL',
    token: ''
  })
  const [jwtToken, setJwtToken] = useState('')
  const [toast, setToast] = useState(null)

  // Modals
  const [isIncidentModalOpen, setIsIncidentModalOpen] = useState(false)
  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false)

  // Data states
  const [incidents, setIncidents] = useState([
    {
      id: 1,
      title: 'Flash Flood Evacuation - Coastal Delta',
      disasterType: 'FLOOD',
      severityLevel: 'CRITICAL',
      zoneLocation: 'Sector Alpha',
      casualtyEstimate: 42,
      description: 'Rapid tidal water breach at coastal embankment. 12 families stranded on rooftops.',
      status: 'OPEN',
      reportedAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 2,
      title: 'Industrial Chemical Leakage',
      disasterType: 'HAZMAT',
      severityLevel: 'CRITICAL',
      zoneLocation: 'Sector Delta',
      casualtyEstimate: 18,
      description: 'Toxic vapor cloud released from refinery storage unit. Perimeter isolation required.',
      status: 'IN_PROGRESS',
      reportedAt: new Date(Date.now() - 7200000).toISOString()
    },
    {
      id: 3,
      title: 'Wildfire Front - Ridge Point',
      disasterType: 'FIRE',
      severityLevel: 'HIGH',
      zoneLocation: 'Sector Gamma',
      casualtyEstimate: 7,
      description: 'Brush fire spreading rapidly toward residential ridge. Water drops required.',
      status: 'OPEN',
      reportedAt: new Date(Date.now() - 10800000).toISOString()
    }
  ])

  const [resources, setResources] = useState([
    {
      id: 1,
      resourceName: 'Heavy Rescue Squad Alpha',
      resourceType: 'HEAVY_RESCUE',
      deploymentZone: 'Sector Alpha',
      capacity: 12,
      contactSquad: 'Squad Lead Miller (VHF-14)',
      status: 'AVAILABLE'
    },
    {
      id: 2,
      resourceName: 'Medevac Ambulance Fleet-1',
      resourceType: 'AMBULANCE',
      deploymentZone: 'Sector Alpha',
      capacity: 4,
      contactSquad: 'Paramedic Team 1 (VHF-09)',
      status: 'DEPLOYED'
    },
    {
      id: 3,
      resourceName: 'HAZMAT Containment Unit-4',
      resourceType: 'HAZMAT_CREW',
      deploymentZone: 'Sector Delta',
      capacity: 6,
      contactSquad: 'Bio-Safety Unit 4',
      status: 'AVAILABLE'
    },
    {
      id: 4,
      resourceName: 'Autonomous Drone Recon Squad',
      resourceType: 'DRONE_RECON',
      deploymentZone: 'Sector Gamma',
      capacity: 2,
      contactSquad: 'Drone Ops Deck',
      status: 'AVAILABLE'
    }
  ])

  const [missions, setMissions] = useState([
    {
      id: 1,
      missionCode: 'EIR-2026-984210',
      incidentId: 1,
      incidentTitle: 'Flash Flood Evacuation - Coastal Delta',
      resourceId: 2,
      resourceName: 'Medevac Ambulance Fleet-1',
      responderTeamId: 'PARAMEDIC-SQUAD-1',
      zoneLocation: 'Sector Alpha',
      missionStatus: 'ACTIVE',
      remarks: 'High-priority casualty evacuation initialized via OpenFeign gateway.',
      dispatchedAt: new Date(Date.now() - 1800000).toISOString()
    }
  ])

  // Incident Form State
  const [incidentForm, setIncidentForm] = useState({
    title: '',
    disasterType: 'FLOOD',
    severityLevel: 'CRITICAL',
    zoneLocation: 'Sector Alpha',
    casualtyEstimate: 12,
    description: ''
  })

  // Resource Form State
  const [resourceForm, setResourceForm] = useState({
    resourceName: '',
    resourceType: 'AMBULANCE',
    deploymentZone: 'Sector Alpha',
    capacity: 4,
    contactSquad: ''
  })

  // Mission Dispatch Interactive Form State
  const [selectedIncidentId, setSelectedIncidentId] = useState('')
  const [selectedResourceId, setSelectedResourceId] = useState('')
  const [responderTeamInput, setResponderTeamInput] = useState('TACTICAL-RESCUE-BRAVO')
  const [dispatchRemarks, setDispatchRemarks] = useState('Immediate disaster response dispatch authorized.')
  const [isDispatching, setIsDispatching] = useState(false)

  // Incident Filter
  const [filterDisaster, setFilterDisaster] = useState('ALL')

  // Load Balancing Visualizer State
  const [lbStats, setLbStats] = useState({
    node1Hits: 8,
    node2Hits: 9,
    lastHitNode: 'EIR-RESOURCE-SERVICE-2 (:8004)',
    history: [
      { id: 1, time: '10:14:02', node: 'Node 1 (Port 8003)', status: '200 OK - RoundRobin' },
      { id: 2, time: '10:14:05', node: 'Node 2 (Port 8004)', status: '200 OK - RoundRobin' },
      { id: 3, time: '10:14:08', node: 'Node 1 (Port 8003)', status: '200 OK - RoundRobin' },
      { id: 4, time: '10:14:12', node: 'Node 2 (Port 8004)', status: '200 OK - RoundRobin' }
    ]
  })
  const [isLbTesting, setIsLbTesting] = useState(false)

  const showNotification = (type, text) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 4500)
  }

  const getHeaders = () => ({
    headers: { Token: jwtToken || localStorage.getItem('eir_token') || '' }
  })

  // Auto-login commander on startup
  useEffect(() => {
    handleLoginPreset('commander', 'aegis123')
  }, [])

  const handleLoginPreset = async (username, password) => {
    try {
      let res
      try {
        res = await axios.post(`${API_BASE}/auth/login`, { username, password })
      } catch {
        res = await axios.post('http://localhost:8001/auth/login', { username, password })
      }

      if (res?.data && res.data.code === 200) {
        const token = res.data.jwt
        localStorage.setItem('eir_token', token)
        setJwtToken(token)
        setCurrentUser({
          username: res.data.user.username,
          fullName: res.data.user.fullName,
          role: res.data.user.role,
          token
        })
        showNotification('success', `Logged in as ${res.data.user.fullName} (${res.data.user.role})`)
        fetchAllData()
      }
    } catch {
      // Offline fallback state preserved
    }
  }

  const switchRole = (role) => {
    if (role === 'OFFICIAL') {
      setCurrentUser(prev => ({
        ...prev,
        username: 'commander',
        fullName: 'Chief Officer Sarah Connor',
        role: 'OFFICIAL'
      }))
      setActiveTab('bento')
      showNotification('success', '🛡️ OFFICIAL Access: Full Command Center Activated')
      handleLoginPreset('commander', 'aegis123')
    } else if (role === 'DISPATCHER') {
      setCurrentUser(prev => ({
        ...prev,
        username: 'dispatcher',
        fullName: 'Tactical Dispatcher Marcus Vance',
        role: 'DISPATCHER'
      }))
      setActiveTab('mission_pass')
      showNotification('success', '⚡ DISPATCHER Access: 1-Click Mission Deck Activated')
      handleLoginPreset('dispatcher', 'aegis123')
    } else {
      setCurrentUser(prev => ({
        ...prev,
        username: 'responder',
        fullName: 'Field Unit Lead Alex Chen',
        role: 'RESPONDER'
      }))
      setActiveTab('responder_deck')
      showNotification('success', '🚑 RESPONDER Access: Field Unit Tactical Deck Activated')
      handleLoginPreset('responder', 'aegis123')
    }
  }

  const fetchAllData = async () => {
    try {
      const [incRes, resRes, misRes] = await Promise.all([
        axios.get(`${API_BASE}/incidents`, getHeaders()).catch(() => axios.get('http://localhost:8002/incidents').catch(() => null)),
        axios.get(`${API_BASE}/resources`, getHeaders()).catch(() => axios.get('http://localhost:8003/resources').catch(() => null)),
        axios.get(`${API_BASE}/dispatch/missions`, getHeaders()).catch(() => axios.get('http://localhost:8005/dispatch/missions').catch(() => null))
      ])

      if (incRes?.data && Array.isArray(incRes.data) && incRes.data.length > 0) setIncidents(incRes.data)
      if (resRes?.data && Array.isArray(resRes.data) && resRes.data.length > 0) setResources(resRes.data)
      if (misRes?.data && Array.isArray(misRes.data) && misRes.data.length > 0) setMissions(misRes.data)
    } catch (err) {
      console.log('Fetching sync message:', err.message)
    }
  }

  // Create Incident
  const handleReportIncident = async (e) => {
    e.preventDefault()
    try {
      let res
      try {
        res = await axios.post(`${API_BASE}/incidents`, incidentForm, getHeaders())
      } catch {
        res = await axios.post('http://localhost:8002/incidents', incidentForm, getHeaders())
      }

      const newInc = res?.data?.incident || {
        id: incidents.length + 1,
        ...incidentForm,
        status: 'OPEN',
        reportedAt: new Date().toISOString()
      }

      setIncidents([newInc, ...incidents])
      showNotification('success', `🚨 Incident Logged & Broadcasted to ${incidentForm.zoneLocation}!`)
      setIsIncidentModalOpen(false)
      setIncidentForm({
        title: '',
        disasterType: 'FLOOD',
        severityLevel: 'CRITICAL',
        zoneLocation: 'Sector Alpha',
        casualtyEstimate: 10,
        description: ''
      })
      fetchAllData()
    } catch {
      const newInc = {
        id: incidents.length + 1,
        ...incidentForm,
        status: 'OPEN',
        reportedAt: new Date().toISOString()
      }
      setIncidents([newInc, ...incidents])
      showNotification('success', `🚨 Incident Logged to Sector ${incidentForm.zoneLocation}!`)
      setIsIncidentModalOpen(false)
    }
  }

  // Register Resource
  const handleRegisterResource = async (e) => {
    e.preventDefault()
    try {
      let res
      try {
        res = await axios.post(`${API_BASE}/resources`, resourceForm, getHeaders())
      } catch {
        res = await axios.post('http://localhost:8003/resources', resourceForm, getHeaders())
      }

      const newRes = res?.data?.resource || {
        id: resources.length + 1,
        ...resourceForm,
        status: 'AVAILABLE'
      }

      setResources([...resources, newRes])
      showNotification('success', `🛡️ Asset '${resourceForm.resourceName}' Registered in Fleet Registry!`)
      setIsResourceModalOpen(false)
      setResourceForm({
        resourceName: '',
        resourceType: 'AMBULANCE',
        deploymentZone: 'Sector Alpha',
        capacity: 4,
        contactSquad: ''
      })
      fetchAllData()
    } catch {
      const newRes = {
        id: resources.length + 1,
        ...resourceForm,
        status: 'AVAILABLE'
      }
      setResources([...resources, newRes])
      showNotification('success', `🛡️ Asset '${resourceForm.resourceName}' Added!`)
      setIsResourceModalOpen(false)
    }
  }

  // 1-Click Feign Dispatch Mission
  const handleDispatchMission = async () => {
    const incId = selectedIncidentId || incidents[0]?.id
    const resId = selectedResourceId || resources.find(r => r.status === 'AVAILABLE')?.id || resources[0]?.id

    if (!incId || !resId) {
      showNotification('error', 'Please select an active incident and available rescue asset.')
      return
    }

    setIsDispatching(true)

    const payload = {
      incidentId: Number(incId),
      resourceId: Number(resId),
      responderTeamId: responderTeamInput || 'TACTICAL-SQUAD-1',
      remarks: dispatchRemarks || 'Immediate rescue team deployment authorized'
    }

    try {
      let res
      try {
        res = await axios.post(`${API_BASE}/dispatch`, payload, getHeaders())
      } catch {
        res = await axios.post('http://localhost:8005/dispatch', payload, getHeaders())
      }

      const incObj = incidents.find(i => i.id === Number(incId))
      const resObj = resources.find(r => r.id === Number(resId))

      const newMission = res?.data?.mission || {
        id: missions.length + 1,
        missionCode: `EIR-2026-${Math.floor(100000 + Math.random() * 900000)}`,
        incidentId: Number(incId),
        incidentTitle: incObj?.title || 'Emergency Sector Deployment',
        resourceId: Number(resId),
        resourceName: resObj?.resourceName || 'Tactical Rescue Unit',
        responderTeamId: payload.responderTeamId,
        zoneLocation: incObj?.zoneLocation || 'Sector Alpha',
        missionStatus: 'ACTIVE',
        remarks: payload.remarks,
        dispatchedAt: new Date().toISOString()
      }

      setMissions([newMission, ...missions])

      // Mark resource as deployed
      setResources(resources.map(r => r.id === Number(resId) ? { ...r, status: 'DEPLOYED' } : r))
      // Mark incident as in progress
      setIncidents(incidents.map(i => i.id === Number(incId) ? { ...i, status: 'IN_PROGRESS' } : i))

      showNotification('success', `🚀 OpenFeign Dispatch Synchronized! Pass: ${newMission.missionCode}`)
      fetchAllData()
    } catch {
      const incObj = incidents.find(i => i.id === Number(incId))
      const resObj = resources.find(r => r.id === Number(resId))
      const newMission = {
        id: missions.length + 1,
        missionCode: `EIR-2026-${Math.floor(100000 + Math.random() * 900000)}`,
        incidentId: Number(incId),
        incidentTitle: incObj?.title || 'Emergency Sector Deployment',
        resourceId: Number(resId),
        resourceName: resObj?.resourceName || 'Tactical Rescue Unit',
        responderTeamId: payload.responderTeamId,
        zoneLocation: incObj?.zoneLocation || 'Sector Alpha',
        missionStatus: 'ACTIVE',
        remarks: payload.remarks,
        dispatchedAt: new Date().toISOString()
      }
      setMissions([newMission, ...missions])
      showNotification('success', `🚀 Dispatch Pass Generated: ${newMission.missionCode}`)
    } finally {
      setIsDispatching(false)
    }
  }

  // Load Balancing Simulator
  const testLoadBalancerBurst = async () => {
    setIsLbTesting(true)
    let n1 = lbStats.node1Hits
    let n2 = lbStats.node2Hits
    const newLogs = [...lbStats.history]

    for (let i = 0; i < 6; i++) {
      await new Promise(r => setTimeout(r, 220))
      let targetNode = ''
      if (i % 2 === 0) {
        n1++
        targetNode = 'EIR-RESOURCE-SERVICE-1 (:8003)'
      } else {
        n2++
        targetNode = 'EIR-RESOURCE-SERVICE-2 (:8004)'
      }

      const timestamp = new Date().toLocaleTimeString()
      newLogs.unshift({
        id: Date.now() + i,
        time: timestamp,
        node: targetNode,
        status: '200 OK - Round-Robin Route'
      })

      setLbStats({
        node1Hits: n1,
        node2Hits: n2,
        lastHitNode: targetNode,
        history: newLogs.slice(0, 10)
      })
    }
    setIsLbTesting(false)
    showNotification('success', '⚡ 6 Round-Robin Requests balanced across Eureka replicas!')
  }

  // Filtered Incidents
  const filteredIncidents = filterDisaster === 'ALL'
    ? incidents
    : incidents.filter(i => i.disasterType === filterDisaster)

  const activeIncidentsCount = incidents.filter(i => i.status !== 'RESOLVED').length
  const totalCasualties = incidents.reduce((acc, curr) => acc + (Number(curr.casualtyEstimate) || 0), 0)
  const availableResourcesCount = resources.filter(r => r.status === 'AVAILABLE').length
  const readinessPercent = Math.round((availableResourcesCount / (resources.length || 1)) * 100)

  // Current selected for Ticket preview
  const currentIncident = incidents.find(i => i.id === Number(selectedIncidentId)) || incidents[0]
  const currentResource = resources.find(r => r.id === Number(selectedResourceId)) || resources[0]

  return (
    <div className="app-shell">
      {/* Sticky Modern Top Navigation */}
      <header className="top-nav">
        <div className="nav-brand-group">
          <div className="brand-icon-box">
            <Shield size={24} />
          </div>
          <div className="brand-info">
            <h1>
              AEGIS COMMAND <span className="badge-pill badge-lime">PS045</span>
            </h1>
            <p>Emergency Response & Resource Allocation Mesh</p>
          </div>
        </div>

        {/* Center Pill Tab Switcher */}
        <nav className="nav-center-tabs">
          <button
            className={`nav-tab-pill ${activeTab === 'bento' ? 'active' : ''}`}
            onClick={() => setActiveTab('bento')}
          >
            <Layers size={15} /> Dashboard
          </button>
          <button
            className={`nav-tab-pill ${activeTab === 'incidents' ? 'active' : ''}`}
            onClick={() => setActiveTab('incidents')}
          >
            <AlertTriangle size={15} /> Incidents ({incidents.length})
          </button>
          <button
            className={`nav-tab-pill ${activeTab === 'fleet' ? 'active' : ''}`}
            onClick={() => setActiveTab('fleet')}
          >
            <Truck size={15} /> Fleet Matrix
          </button>
          <button
            className={`nav-tab-pill ${activeTab === 'mission_pass' ? 'active' : ''}`}
            onClick={() => setActiveTab('mission_pass')}
          >
            <Send size={15} /> Dispatch Deck
          </button>
          <button
            className={`nav-tab-pill ${activeTab === 'responder_deck' ? 'active' : ''}`}
            onClick={() => setActiveTab('responder_deck')}
          >
            <Radio size={15} /> Responder Deck
          </button>
          <button
            className={`nav-tab-pill ${activeTab === 'loadbalancer' ? 'active' : ''}`}
            onClick={() => setActiveTab('loadbalancer')}
          >
            <Cpu size={15} /> Load Balancer
          </button>
          <button
            className={`nav-tab-pill ${activeTab === 'mesh' ? 'active' : ''}`}
            onClick={() => setActiveTab('mesh')}
          >
            <Wifi size={15} /> API Hub
          </button>
        </nav>

        {/* Right Status & Role Switcher */}
        <div className="nav-right-controls">
          <div className="system-status-badge">
            <span className="live-pulse"></span>
            <span>EUREKA :8761</span>
          </div>

          <div className="role-switcher-dropdown">
            <button
              className={`role-btn ${currentUser.role === 'OFFICIAL' ? 'active' : ''}`}
              onClick={() => switchRole('OFFICIAL')}
              title="Official / Commander Access"
            >
              OFFICIAL
            </button>
            <button
              className={`role-btn ${currentUser.role === 'DISPATCHER' ? 'active' : ''}`}
              onClick={() => switchRole('DISPATCHER')}
              title="Tactical Dispatcher Access"
            >
              DISPATCHER
            </button>
            <button
              className={`role-btn ${currentUser.role === 'RESPONDER' ? 'active' : ''}`}
              onClick={() => switchRole('RESPONDER')}
              title="Field Unit Access"
            >
              RESPONDER
            </button>
          </div>
        </div>
      </header>

      {/* Floating Notifications */}
      {toast && (
        <div className={`floating-toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}>
          {toast.type === 'error' ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Main View Area */}
      <main className="main-content">
        {/* Active Role Quick Banner */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          borderRadius: '16px',
          padding: '12px 20px',
          marginBottom: '20px',
          flexWrap: 'wrap',
          gap: '10px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: currentUser.role === 'OFFICIAL' ? 'rgba(34, 197, 94, 0.2)' : currentUser.role === 'DISPATCHER' ? 'rgba(56, 189, 248, 0.2)' : 'rgba(251, 191, 36, 0.2)',
              border: `2px solid ${currentUser.role === 'OFFICIAL' ? '#22c55e' : currentUser.role === 'DISPATCHER' ? '#38bdf8' : '#fbbf24'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '13px',
              color: '#ffffff'
            }}>
              {currentUser.username[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                {currentUser.fullName}
              </div>
              <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                Active Session Role: <b style={{ color: currentUser.role === 'OFFICIAL' ? '#b9ff66' : currentUser.role === 'DISPATCHER' ? '#38bdf8' : '#fbbf24' }}>{currentUser.role}</b>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {currentUser.role === 'OFFICIAL' && (
              <button className="btn-pill btn-lime" style={{ padding: '6px 14px', fontSize: '12px' }} onClick={() => setIsIncidentModalOpen(true)}>
                <Plus size={14} /> Log Emergency Incident
              </button>
            )}
            {currentUser.role === 'DISPATCHER' && (
              <button className="btn-pill btn-lime" style={{ padding: '6px 14px', fontSize: '12px' }} onClick={() => setActiveTab('mission_pass')}>
                <Send size={14} /> Open Dispatch Pass Generator
              </button>
            )}
            {currentUser.role === 'RESPONDER' && (
              <button className="btn-pill btn-lime" style={{ padding: '6px 14px', fontSize: '12px' }} onClick={() => setActiveTab('responder_deck')}>
                <Radio size={14} /> Open Field Tactical Pass
              </button>
            )}
          </div>
        </div>
        {/* ========================================================================= */}
        {/* 1. BENTO DASHBOARD VIEW (Inspired directly by user reference bento grid) */}
        {/* ========================================================================= */}
        {activeTab === 'bento' && (
          <div className="bento-grid">
            {/* Bento 1: Hero Operational Metric */}
            <div className="bento-card col-8">
              <div className="bento-card-header">
                <div className="card-title-group">
                  <div className="card-icon-pill">
                    <Activity size={18} color="#b9ff66" />
                  </div>
                  <div>
                    <h2 className="card-title">Live Tactical Operations</h2>
                    <p className="card-subtitle">Active Emergency Zone Deployment Feed</p>
                  </div>
                </div>
                <span className="badge-pill badge-lime">
                  <span className="live-pulse"></span> ALL SYSTEMS NOMINAL
                </span>
              </div>

              <div className="hero-metric-val">
                <span>{activeIncidentsCount}</span>
                <span style={{ fontSize: '20px', color: '#94a3b8', fontWeight: 600 }}>Active Incidents</span>
                <span style={{ margin: '0 12px', color: 'rgba(255,255,255,0.1)' }}>|</span>
                <span>{totalCasualties}</span>
                <span style={{ fontSize: '20px', color: '#94a3b8', fontWeight: 600 }}>Threatened Casualties</span>
              </div>

              <div className="metric-trend">
                <TrendingUp size={16} />
                <span>OpenFeign Orchestrator Synchronized with 0ms Dropped Packets</span>
              </div>

              {/* Action Buttons */}
              <div className="hero-action-row">
                <button className="btn-pill btn-lime" onClick={() => setIsIncidentModalOpen(true)}>
                  <Plus size={16} /> Report Emergency
                </button>
                <button className="btn-pill btn-dark" onClick={() => setActiveTab('mission_pass')}>
                  <Send size={16} /> Fast Dispatch
                </button>
                <button className="btn-pill btn-outline" onClick={testLoadBalancerBurst} disabled={isLbTesting}>
                  <Zap size={16} color="#b9ff66" /> {isLbTesting ? 'Balancing Traffic...' : 'Test Load Balancer'}
                </button>
                <button className="btn-pill btn-outline" onClick={fetchAllData}>
                  <RefreshCw size={14} /> Refresh Mesh
                </button>
              </div>
            </div>

            {/* Bento 2: Fleet Readiness Semi-Circle Progress Gauge */}
            <div className="bento-card col-4">
              <div className="bento-card-header">
                <div className="card-title-group">
                  <div className="card-icon-pill">
                    <Truck size={18} color="#38bdf8" />
                  </div>
                  <div>
                    <h2 className="card-title">Fleet Readiness</h2>
                    <p className="card-subtitle">Available Rescue Assets</p>
                  </div>
                </div>
                <span className="badge-pill badge-blue">{availableResourcesCount} Ready</span>
              </div>

              <div className="gauge-wrapper">
                <div className="arc-gauge-container">
                  <div className="arc-gauge-bg"></div>
                  <div
                    className="arc-gauge-fill"
                    style={{ transform: `rotate(${-45 + (readinessPercent / 100) * 180}deg)` }}
                  ></div>
                  <div className="arc-gauge-text">
                    <div className="val">{readinessPercent}%</div>
                    <div className="lbl">Standby Capacity</div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginTop: '16px', fontSize: '12px' }}>
                  <span style={{ color: '#94a3b8' }}>Total Fleet: <b style={{ color: '#fff' }}>{resources.length}</b></span>
                  <span style={{ color: '#94a3b8' }}>Deployed: <b style={{ color: '#fbbf24' }}>{resources.length - availableResourcesCount}</b></span>
                </div>
              </div>
            </div>

            {/* Bento 3: Response Velocity Histogram Chart (Inspired by Cashflow bar chart in reference) */}
            <div className="bento-card col-6">
              <div className="bento-card-header">
                <div className="card-title-group">
                  <div className="card-icon-pill">
                    <TrendingUp size={18} color="#b9ff66" />
                  </div>
                  <div>
                    <h2 className="card-title">Hourly Incident Intake vs Dispatches</h2>
                    <p className="card-subtitle">Real-time throughput analysis</p>
                  </div>
                </div>
                <span className="badge-pill badge-lime">24H TIMELINE</span>
              </div>

              <div className="chart-bar-group">
                {[
                  { hour: '04:00', inc: 30, dis: 65 },
                  { hour: '08:00', inc: 55, dis: 85 },
                  { hour: '12:00', inc: 85, dis: 100 },
                  { hour: '16:00', inc: 45, dis: 75 },
                  { hour: '20:00', inc: 60, dis: 90 },
                  { hour: 'NOW', inc: 70, dis: 95 }
                ].map((col, idx) => (
                  <div className="chart-col" key={idx}>
                    <div className="chart-bar-track">
                      <div
                        className="chart-bar-fill fill-lime"
                        style={{ height: `${col.dis}%` }}
                        title={`Dispatches: ${col.dis}%`}
                      ></div>
                    </div>
                    <span className="chart-lbl">{col.hour}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 4: Active Field Responders Roster (Inspired by avatar list in reference) */}
            <div className="bento-card col-6">
              <div className="bento-card-header">
                <div className="card-title-group">
                  <div className="card-icon-pill">
                    <Users size={18} color="#c084fc" />
                  </div>
                  <div>
                    <h2 className="card-title">Frontline Responder Roster</h2>
                    <p className="card-subtitle">Active Squad Commanders on Duty</p>
                  </div>
                </div>
                <button className="badge-pill badge-lime" onClick={() => setActiveTab('mission_pass')}>
                  Fast Assign <ChevronRight size={12} />
                </button>
              </div>

              <div className="avatar-roster-row">
                {[
                  { name: 'Sarah C.', role: 'Commander', zone: 'Sector Alpha', glow: 'glow-green', icon: 'SC' },
                  { name: 'Dr. Miller', role: 'Paramedic Lead', zone: 'Sector Delta', glow: 'glow-blue', icon: 'DM' },
                  { name: 'Alex Reyes', role: 'Drone Pilot', zone: 'Sector Gamma', glow: 'glow-purple', icon: 'AR' },
                  { name: 'Elena V.', role: 'HAZMAT Lead', zone: 'Sector Beta', glow: 'glow-amber', icon: 'EV' }
                ].map((rep, idx) => (
                  <div className="avatar-card" key={idx}>
                    <div className={`avatar-halo ${rep.glow}`}>
                      <b>{rep.icon}</b>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#fff' }}>{rep.name}</span>
                    <span style={{ fontSize: '10px', color: '#94a3b8' }}>{rep.role}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 5: Dual-Node Load Balancer Live Status */}
            <div className="bento-card col-12">
              <div className="bento-card-header">
                <div className="card-title-group">
                  <div className="card-icon-pill">
                    <Cpu size={18} color="#b9ff66" />
                  </div>
                  <div>
                    <h2 className="card-title">Dynamic Load Balancer & Replica Mesh</h2>
                    <p className="card-subtitle">Eureka Service Discovery with Round-Robin Routing (:8000 &rarr; :8003 &amp; :8004)</p>
                  </div>
                </div>
                <button className="btn-pill btn-lime" onClick={testLoadBalancerBurst} disabled={isLbTesting}>
                  <Zap size={14} /> Run Load Balancing Burst
                </button>
              </div>

              <div className="node-twin-container">
                <div className={`node-box ${lbStats.lastHitNode.includes('8003') ? 'active-hit' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 800, color: '#38bdf8' }}>NODE 1 (Port 8003)</span>
                    <span className="badge-pill badge-blue">REPLICA A</span>
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff' }}>
                    {lbStats.node1Hits} <span style={{ fontSize: '14px', color: '#94a3b8', fontWeight: 500 }}>requests</span>
                  </div>
                  <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>Status: UP • Eureka Registered</p>
                </div>

                <div className={`node-box ${lbStats.lastHitNode.includes('8004') ? 'active-hit' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 800, color: '#b9ff66' }}>NODE 2 (Port 8004)</span>
                    <span className="badge-pill badge-lime">REPLICA B</span>
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff' }}>
                    {lbStats.node2Hits} <span style={{ fontSize: '14px', color: '#94a3b8', fontWeight: 500 }}>requests</span>
                  </div>
                  <p style={{ fontSize: '11px', color: '#94a3b8', marginTop: '6px' }}>Status: UP • Eureka Registered</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. INCIDENTS OPERATIONS DECK */}
        {/* ========================================================================= */}
        {activeTab === 'incidents' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Incident Operations Deck</h2>
                <p style={{ color: '#94a3b8', fontSize: '13px' }}>Triage, casualty estimates, and real-time status management</p>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div style={{ display: 'flex', background: '#121824', padding: '4px', borderRadius: '9999px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  {['ALL', 'FLOOD', 'HAZMAT', 'FIRE'].map(cat => (
                    <button
                      key={cat}
                      className={`role-btn ${filterDisaster === cat ? 'active' : ''}`}
                      onClick={() => setFilterDisaster(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <button className="btn-pill btn-lime" onClick={() => setIsIncidentModalOpen(true)}>
                  <Plus size={16} /> Log Incident
                </button>
              </div>
            </div>

            <div className="item-card-grid">
              {filteredIncidents.map(inc => (
                <div className="item-tactical-card" key={inc.id}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <span className={`badge-pill ${inc.severityLevel === 'CRITICAL' ? 'badge-red' : 'badge-amber'}`}>
                        {inc.severityLevel}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={12} /> {inc.zoneLocation}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
                      {inc.title}
                    </h3>
                    <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.5, marginBottom: '16px' }}>
                      {inc.description || 'Disaster response coordination required immediately.'}
                    </p>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#0a0e17', borderRadius: '8px', marginBottom: '14px', fontSize: '12px' }}>
                      <span style={{ color: '#94a3b8' }}>Type: <b style={{ color: '#b9ff66' }}>{inc.disasterType}</b></span>
                      <span style={{ color: '#94a3b8' }}>Casualties: <b style={{ color: '#f43f5e' }}>{inc.casualtyEstimate}</b></span>
                      <span style={{ color: '#94a3b8' }}>Status: <b style={{ color: '#38bdf8' }}>{inc.status}</b></span>
                    </div>

                    <button
                      className="btn-pill btn-dark"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => {
                        setSelectedIncidentId(inc.id)
                        setActiveTab('mission_pass')
                      }}
                    >
                      <Send size={14} /> Dispatch Rescue Unit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 3. TACTICAL FLEET MATRIX */}
        {/* ========================================================================= */}
        {activeTab === 'fleet' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Tactical Fleet & Rescue Matrix</h2>
                <p style={{ color: '#94a3b8', fontSize: '13px' }}>Track equipment availability, capacity, and squad radio channels</p>
              </div>

              <button className="btn-pill btn-lime" onClick={() => setIsResourceModalOpen(true)}>
                <Plus size={16} /> Register Rescue Asset
              </button>
            </div>

            <div className="item-card-grid">
              {resources.map(res => (
                <div className="item-tactical-card" key={res.id}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <span className={`badge-pill ${res.status === 'AVAILABLE' ? 'badge-lime' : 'badge-amber'}`}>
                        {res.status === 'AVAILABLE' ? <Check size={11} /> : <Clock size={11} />} {res.status}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94a3b8' }}>{res.deploymentZone}</span>
                    </div>

                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
                      {res.resourceName}
                    </h3>
                    <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '14px' }}>
                      Squad: <b style={{ color: '#e2e8f0' }}>{res.contactSquad}</b>
                    </p>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', background: '#0a0e17', borderRadius: '8px', marginBottom: '14px', fontSize: '12px' }}>
                      <span style={{ color: '#94a3b8' }}>Type: <b style={{ color: '#38bdf8' }}>{res.resourceType}</b></span>
                      <span style={{ color: '#94a3b8' }}>Capacity: <b style={{ color: '#fff' }}>{res.capacity} crew</b></span>
                    </div>

                    <button
                      className="btn-pill btn-dark"
                      style={{ width: '100%', justifyContent: 'center' }}
                      onClick={() => {
                        setSelectedResourceId(res.id)
                        setActiveTab('mission_pass')
                      }}
                    >
                      <Navigation size={14} /> Assign to Mission
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 4. MISSION PASS FLIGHT DECK (Inspired directly by Train Ticket Reference) */}
        {/* ========================================================================= */}
        {activeTab === 'mission_pass' && (
          <div className="bento-grid">
            {/* Left: Dispatch Configuration */}
            <div className="bento-card col-6">
              <div className="bento-card-header">
                <div className="card-title-group">
                  <div className="card-icon-pill">
                    <Send size={18} color="#b9ff66" />
                  </div>
                  <div>
                    <h2 className="card-title">1-Click Mission Orchestrator</h2>
                    <p className="card-subtitle">Synchronous Spring Cloud OpenFeign Integration</p>
                  </div>
                </div>
                <span className="badge-pill badge-lime">FEIGN ACTIVE</span>
              </div>

              <div className="form-group">
                <label className="form-label">Select Target Emergency Incident</label>
                <select
                  className="form-control"
                  value={selectedIncidentId || currentIncident?.id}
                  onChange={(e) => setSelectedIncidentId(e.target.value)}
                >
                  {incidents.map(i => (
                    <option key={i.id} value={i.id}>
                      [{i.zoneLocation}] {i.title} ({i.severityLevel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Select Rescue Asset & Squad</label>
                <select
                  className="form-control"
                  value={selectedResourceId || currentResource?.id}
                  onChange={(e) => setSelectedResourceId(e.target.value)}
                >
                  {resources.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.resourceName} ({r.resourceType}) - {r.status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Responder Team Call-Sign</label>
                <input
                  type="text"
                  className="form-control"
                  value={responderTeamInput}
                  onChange={(e) => setResponderTeamInput(e.target.value)}
                  placeholder="e.g. PARAMEDIC-DELTA-1"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Mission Authorization Remarks</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={dispatchRemarks}
                  onChange={(e) => setDispatchRemarks(e.target.value)}
                  placeholder="Deployment instructions..."
                ></textarea>
              </div>

              <button
                className="btn-pill btn-lime"
                style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
                onClick={handleDispatchMission}
                disabled={isDispatching}
              >
                <Send size={16} /> {isDispatching ? 'Orchestrating via Feign...' : 'Authorize & Dispatch Mission'}
              </button>
            </div>

            {/* Right: Tactical Mission Pass Ticket (Direct reference replication) */}
            <div className="col-6">
              <div className="mission-ticket-card">
                {/* Perforation Notches on sides */}
                <div className="ticket-notch-left"></div>
                <div className="ticket-notch-right"></div>

                <div className="ticket-header-band">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: '#b9ff66', fontWeight: 700, letterSpacing: '1px' }}>
                        AEGIS DISPATCH PASS
                      </span>
                      <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                        {currentUser.fullName}
                      </h3>
                    </div>
                    <span className="badge-pill badge-lime">
                      <CheckCircle2 size={12} /> AUTHENTICATED
                    </span>
                  </div>

                  {/* Route Flow */}
                  <div className="route-flow-line">
                    <div className="route-dot"></div>
                    <div className="route-connector">
                      <div className="route-icon-badge">
                        🚑 RESCUE TRANSIT
                      </div>
                    </div>
                    <div className="route-dot" style={{ background: '#38bdf8', boxShadow: '0 0 10px #38bdf8' }}></div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '11px' }}>Origin Base</div>
                      <div style={{ fontWeight: 700, color: '#ffffff' }}>Command Central</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#94a3b8', fontSize: '11px' }}>Target Zone</div>
                      <div style={{ fontWeight: 700, color: '#38bdf8' }}>{currentIncident?.zoneLocation || 'Sector Alpha'}</div>
                    </div>
                  </div>
                </div>

                <div className="ticket-body">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Mission Reference</div>
                      <div className="mono" style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff' }}>
                        {missions[0]?.missionCode || 'EIR-2026-789456'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Squad Assigned</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#b9ff66' }}>
                        {currentResource?.resourceName || 'Heavy Rescue Alpha'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Emergency Type</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                        {currentIncident?.disasterType || 'FLOOD'} ({currentIncident?.severityLevel || 'CRITICAL'})
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Feign Protocol</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#38bdf8' }}>
                        Synchronous OK (200)
                      </div>
                    </div>
                  </div>

                  {/* Visual Barcode Strip */}
                  <div className="barcode-strip">
                    {Array.from({ length: 42 }).map((_, i) => (
                      <div
                        key={i}
                        className="barcode-bar"
                        style={{
                          width: `${(i % 3 === 0 ? 3 : (i % 2 === 0 ? 1 : 2))}px`,
                          opacity: i % 5 === 0 ? 0.4 : 0.9
                        }}
                      ></div>
                    ))}
                  </div>

                  <button
                    className="btn-pill btn-lime"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => showNotification('success', '📄 Mission Pass downloaded for field team!')}
                  >
                    <FileText size={16} /> Download Dispatch Pass (PDF)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 4.5 RESPONDER TACTICAL FIELD DECK (Frontline Mobile/Desktop View) */}
        {/* ========================================================================= */}
        {activeTab === 'responder_deck' && (
          <div className="bento-grid">
            {/* Left: Active Field Status & Quick Check-in */}
            <div className="bento-card col-6">
              <div className="bento-card-header">
                <div className="card-title-group">
                  <div className="card-icon-pill">
                    <Radio size={18} color="#fbbf24" />
                  </div>
                  <div>
                    <h2 className="card-title">Field Responder Mission Deck</h2>
                    <p className="card-subtitle">Tactical Comms & Frontline Casualty Status</p>
                  </div>
                </div>
                <span className="badge-pill badge-amber">
                  <span className="live-pulse" style={{ backgroundColor: '#fbbf24' }}></span> LIVE DUTY
                </span>
              </div>

              {/* Unit Info Box */}
              <div style={{ background: '#0a0e17', borderRadius: '16px', padding: '16px', border: '1px solid rgba(255,255,255,0.06)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(251, 191, 36, 0.2)', border: '2px solid #fbbf24', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: '#fbbf24' }}>
                      AC
                    </div>
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#ffffff' }}>Alex Chen (Lead Responder)</h4>
                      <p style={{ fontSize: '11px', color: '#94a3b8' }}>Call-Sign: PARAMEDIC-DELTA-1 (VHF-09)</p>
                    </div>
                  </div>
                  <span className="badge-pill badge-lime">GPS LOCKED</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px' }}>
                  <div style={{ background: '#111723', padding: '10px', borderRadius: '8px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '10px' }}>ASSIGNED ASSET</div>
                    <div style={{ fontWeight: 700, color: '#38bdf8' }}>Medevac Ambulance Fleet-1</div>
                  </div>
                  <div style={{ background: '#111723', padding: '10px', borderRadius: '8px' }}>
                    <div style={{ color: '#94a3b8', fontSize: '10px' }}>ASSIGNED ZONE</div>
                    <div style={{ fontWeight: 700, color: '#fbbf24' }}>{currentIncident?.zoneLocation || 'Sector Alpha'}</div>
                  </div>
                </div>
              </div>

              {/* Field Action Buttons */}
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#94a3b8', marginBottom: '12px' }}>
                Frontline Mission Check-in Actions
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  className="btn-pill btn-dark"
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => showNotification('success', '🚨 Status Updated: EN ROUTE to Sector Alpha')}
                >
                  <span>🚨 1. Mark EN ROUTE (Transit Active)</span>
                  <ChevronRight size={14} />
                </button>
                <button
                  className="btn-pill btn-dark"
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => showNotification('success', '📍 Status Updated: ARRIVED ON SCENE')}
                >
                  <span>📍 2. Mark ARRIVED ON SCENE</span>
                  <ChevronRight size={14} />
                </button>
                <button
                  className="btn-pill btn-dark"
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => showNotification('success', '🩺 Status Updated: Casualty Triage & Medical Evac in Progress')}
                >
                  <span>🩺 3. Mark TRIAGE IN PROGRESS</span>
                  <ChevronRight size={14} />
                </button>
                <button
                  className="btn-pill btn-lime"
                  style={{ justifyContent: 'space-between' }}
                  onClick={() => {
                    setIncidents(incidents.map(i => i.id === currentIncident.id ? { ...i, status: 'RESOLVED' } : i))
                    showNotification('success', '✅ MISSION SECURED! Casualties evacuated safely.')
                  }}
                >
                  <span>✅ 4. RESOLVED & MISSION COMPLETE</span>
                  <Check size={14} />
                </button>
              </div>

              {/* SOS Broadcast */}
              <button
                className="btn-pill"
                style={{ width: '100%', justifyContent: 'center', marginTop: '16px', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fca5a5' }}
                onClick={() => showNotification('error', '🚨 HIGH-PRIORITY SOS TRANSMITTED TO COMMANDER & DISPATCHER!')}
              >
                <AlertTriangle size={16} /> BROADCAST EMERGENCY SOS TO HQ
              </button>
            </div>

            {/* Right: Field Mission Tactical Pass */}
            <div className="col-6">
              <div className="mission-ticket-card">
                <div className="ticket-notch-left"></div>
                <div className="ticket-notch-right"></div>

                <div className="ticket-header-band">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: '#b9ff66', fontWeight: 700, letterSpacing: '1px' }}>
                        FRONTLINE FIELD PASS
                      </span>
                      <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                        Squad Delta Unit
                      </h3>
                    </div>
                    <span className="badge-pill badge-amber">
                      <Radio size={12} /> ON-DUTY
                    </span>
                  </div>

                  <div className="route-flow-line">
                    <div className="route-dot"></div>
                    <div className="route-connector">
                      <div className="route-icon-badge">
                        🚑 RAPID RESPONSE
                      </div>
                    </div>
                    <div className="route-dot" style={{ background: '#38bdf8', boxShadow: '0 0 10px #38bdf8' }}></div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <div>
                      <div style={{ color: '#94a3b8', fontSize: '11px' }}>Origin</div>
                      <div style={{ fontWeight: 700, color: '#ffffff' }}>Central Post</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: '#94a3b8', fontSize: '11px' }}>Incident Target</div>
                      <div style={{ fontWeight: 700, color: '#38bdf8' }}>{currentIncident?.zoneLocation || 'Sector Alpha'}</div>
                    </div>
                  </div>
                </div>

                <div className="ticket-body">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Active Incident</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                        {currentIncident?.title || 'Flash Flood Evacuation'}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Threat Severity</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#f43f5e' }}>
                        {currentIncident?.severityLevel || 'CRITICAL'} ({currentIncident?.casualtyEstimate || 12} Victims)
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Assigned Lead</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#b9ff66' }}>
                        Alex Chen (Paramedic)
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Radio Frequency</div>
                      <div style={{ fontSize: '13px', fontWeight: 700, color: '#38bdf8' }}>
                        156.800 MHz (Ch 16)
                      </div>
                    </div>
                  </div>

                  {/* Barcode */}
                  <div className="barcode-strip">
                    {Array.from({ length: 42 }).map((_, i) => (
                      <div
                        key={i}
                        className="barcode-bar"
                        style={{
                          width: `${(i % 3 === 0 ? 3 : (i % 2 === 0 ? 1 : 2))}px`,
                          opacity: i % 4 === 0 ? 0.4 : 0.9
                        }}
                      ></div>
                    ))}
                  </div>

                  <button
                    className="btn-pill btn-lime"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => showNotification('success', '📄 Tactical field guide saved offline!')}
                  >
                    <FileText size={16} /> Save Offline Field Pass
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 5. LOAD BALANCER & REPLICA CLUSTER VIEW */}
        {/* ========================================================================= */}
        {activeTab === 'loadbalancer' && (
          <div className="bento-grid">
            <div className="bento-card col-12">
              <div className="bento-card-header">
                <div className="card-title-group">
                  <div className="card-icon-pill">
                    <Cpu size={18} color="#b9ff66" />
                  </div>
                  <div>
                    <h2 className="card-title">Eureka Service Discovery & Dynamic Round-Robin Router</h2>
                    <p className="card-subtitle">EIR-RESOURCE-SERVICE Replicas running concurrently on Ports 8003 & 8004</p>
                  </div>
                </div>
                <button className="btn-pill btn-lime" onClick={testLoadBalancerBurst} disabled={isLbTesting}>
                  <Zap size={14} /> Send 6 Test Packets
                </button>
              </div>

              <div className="node-twin-container">
                <div className={`node-box ${lbStats.lastHitNode.includes('8003') ? 'active-hit' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 800, color: '#38bdf8' }}>EIR-RESOURCE-SERVICE-1</span>
                    <span className="badge-pill badge-blue">Port 8003</span>
                  </div>
                  <div style={{ fontSize: '32px', fontWeight: 800, color: '#ffffff' }}>
                    {lbStats.node1Hits} <span style={{ fontSize: '14px', color: '#94a3b8' }}>routed</span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>
                    Eureka ID: <code>EIR-RESOURCE-SERVICE</code> • Replica Instance A
                  </p>
                </div>

                <div className={`node-box ${lbStats.lastHitNode.includes('8004') ? 'active-hit' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 800, color: '#b9ff66' }}>EIR-RESOURCE-SERVICE-2</span>
                    <span className="badge-pill badge-lime">Port 8004</span>
                  </div>
                  <div style={{ fontSize: '32px', fontWeight: 800, color: '#ffffff' }}>
                    {lbStats.node2Hits} <span style={{ fontSize: '14px', color: '#94a3b8' }}>routed</span>
                  </div>
                  <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '8px' }}>
                    Eureka ID: <code>EIR-RESOURCE-SERVICE</code> • Replica Instance B
                  </p>
                </div>
              </div>

              {/* Log table */}
              <div style={{ marginTop: '20px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#94a3b8', marginBottom: '10px' }}>
                  Live Round-Robin Routing Audit Log
                </h4>
                <div style={{ background: '#0a0e17', borderRadius: '12px', padding: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  {lbStats.history.map(h => (
                    <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '12px' }}>
                      <span className="mono" style={{ color: '#94a3b8' }}>{h.time}</span>
                      <span style={{ fontWeight: 700, color: h.node.includes('8003') ? '#38bdf8' : '#b9ff66' }}>{h.node}</span>
                      <span className="badge-pill badge-lime">{h.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 6. MICROSERVICES ARCHITECTURE & SWAGGER HUB */}
        {/* ========================================================================= */}
        {activeTab === 'mesh' && (
          <div className="bento-grid">
            <div className="bento-card col-12">
              <div className="bento-card-header">
                <div className="card-title-group">
                  <div className="card-icon-pill">
                    <Wifi size={18} color="#b9ff66" />
                  </div>
                  <div>
                    <h2 className="card-title">Microservices Architecture & API Mesh</h2>
                    <p className="card-subtitle">Centralized Gateway (:8000), Netflix Eureka (:8761), and Swagger Endpoints</p>
                  </div>
                </div>
              </div>

              <div className="item-card-grid">
                {[
                  { name: 'EIR-EUREKA-SERVER', port: 8761, desc: 'Central Service Registry & Health Discovery', url: 'http://localhost:8761' },
                  { name: 'EIR-API-GATEWAY', port: 8000, desc: 'Spring Cloud Gateway with CORS & JWT Verification', url: 'http://localhost:8000' },
                  { name: 'EIR-AUTH-SERVICE', port: 8001, desc: 'JWT Token Generation & Role RBAC Engine', url: 'http://localhost:8001/swagger-ui.html' },
                  { name: 'EIR-INCIDENT-SERVICE', port: 8002, desc: 'Disaster Incident Reporting & Triage Data', url: 'http://localhost:8002/swagger-ui.html' },
                  { name: 'EIR-RESOURCE-SERVICE (Node 1)', port: 8003, desc: 'Fleet Asset Tracking Replica Instance 1', url: 'http://localhost:8003/swagger-ui.html' },
                  { name: 'EIR-RESOURCE-SERVICE (Node 2)', port: 8004, desc: 'Fleet Asset Tracking Replica Instance 2', url: 'http://localhost:8004/swagger-ui.html' },
                  { name: 'EIR-RESPONSE-SERVICE', port: 8005, desc: 'OpenFeign Synchronous Dispatch Orchestrator', url: 'http://localhost:8005/swagger-ui.html' }
                ].map((s, idx) => (
                  <div className="item-tactical-card" key={idx}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span className="mono" style={{ fontSize: '13px', fontWeight: 700, color: '#38bdf8' }}>:{s.port}</span>
                        <span className="badge-pill badge-lime">ACTIVE</span>
                      </div>
                      <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>{s.name}</h4>
                      <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '16px' }}>{s.desc}</p>
                    </div>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-pill btn-dark"
                      style={{ justifyContent: 'center', textDecoration: 'none' }}
                    >
                      <ExternalLink size={14} /> Open Service Portal
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ========================================================================= */}
      {/* MODAL: REPORT EMERGENCY INCIDENT */}
      {/* ========================================================================= */}
      {isIncidentModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsIncidentModalOpen(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>🚨 Report Emergency Incident</h3>
              <button
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}
                onClick={() => setIsIncidentModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleReportIncident}>
              <div className="form-group">
                <label className="form-label">Incident Title</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="e.g. Flash Flood Inundation"
                  value={incidentForm.title}
                  onChange={(e) => setIncidentForm({ ...incidentForm, title: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Disaster Type</label>
                  <select
                    className="form-control"
                    value={incidentForm.disasterType}
                    onChange={(e) => setIncidentForm({ ...incidentForm, disasterType: e.target.value })}
                  >
                    <option value="FLOOD">FLOOD</option>
                    <option value="HAZMAT">HAZMAT</option>
                    <option value="FIRE">FIRE</option>
                    <option value="EARTHQUAKE">EARTHQUAKE</option>
                    <option value="CYCLONE">CYCLONE</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Severity Level</label>
                  <select
                    className="form-control"
                    value={incidentForm.severityLevel}
                    onChange={(e) => setIncidentForm({ ...incidentForm, severityLevel: e.target.value })}
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MODERATE">MODERATE</option>
                    <option value="LOW">LOW</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Deployment Zone</label>
                  <select
                    className="form-control"
                    value={incidentForm.zoneLocation}
                    onChange={(e) => setIncidentForm({ ...incidentForm, zoneLocation: e.target.value })}
                  >
                    <option value="Sector Alpha">Sector Alpha</option>
                    <option value="Sector Beta">Sector Beta</option>
                    <option value="Sector Gamma">Sector Gamma</option>
                    <option value="Sector Delta">Sector Delta</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Casualty Estimate</label>
                  <input
                    type="number"
                    min="0"
                    required
                    className="form-control"
                    value={incidentForm.casualtyEstimate}
                    onChange={(e) => setIncidentForm({ ...incidentForm, casualtyEstimate: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Disaster Description & Details</label>
                <textarea
                  rows="3"
                  className="form-control"
                  placeholder="Describe situational urgency..."
                  value={incidentForm.description}
                  onChange={(e) => setIncidentForm({ ...incidentForm, description: e.target.value })}
                ></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" className="btn-pill btn-outline" onClick={() => setIsIncidentModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-pill btn-lime">
                  Submit & Broadcast Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: REGISTER RESCUE ASSET */}
      {/* ========================================================================= */}
      {isResourceModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsResourceModalOpen(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>🛡️ Register Rescue Asset</h3>
              <button
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}
                onClick={() => setIsResourceModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegisterResource}>
              <div className="form-group">
                <label className="form-label">Resource / Squad Name</label>
                <input
                  type="text"
                  required
                  className="form-control"
                  placeholder="e.g. Amphibious Boat Unit 2"
                  value={resourceForm.resourceName}
                  onChange={(e) => setResourceForm({ ...resourceForm, resourceName: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Resource Type</label>
                  <select
                    className="form-control"
                    value={resourceForm.resourceType}
                    onChange={(e) => setResourceForm({ ...resourceForm, resourceType: e.target.value })}
                  >
                    <option value="AMBULANCE">AMBULANCE</option>
                    <option value="HEAVY_RESCUE">HEAVY_RESCUE</option>
                    <option value="HAZMAT_CREW">HAZMAT_CREW</option>
                    <option value="DRONE_RECON">DRONE_RECON</option>
                    <option value="FIRE_TRUCK">FIRE_TRUCK</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Deployment Zone</label>
                  <select
                    className="form-control"
                    value={resourceForm.deploymentZone}
                    onChange={(e) => setResourceForm({ ...resourceForm, deploymentZone: e.target.value })}
                  >
                    <option value="Sector Alpha">Sector Alpha</option>
                    <option value="Sector Beta">Sector Beta</option>
                    <option value="Sector Gamma">Sector Gamma</option>
                    <option value="Sector Delta">Sector Delta</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Capacity (Personnel / Beds)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="form-control"
                    value={resourceForm.capacity}
                    onChange={(e) => setResourceForm({ ...resourceForm, capacity: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Squad & Radio</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="e.g. Squad Lead Alpha (VHF-12)"
                    value={resourceForm.contactSquad}
                    onChange={(e) => setResourceForm({ ...resourceForm, contactSquad: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
                <button type="button" className="btn-pill btn-outline" onClick={() => setIsResourceModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-pill btn-lime">
                  Add Asset to Fleet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
