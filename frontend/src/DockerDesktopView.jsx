import React, { useState, useEffect } from 'react'

export default function DockerDesktopView() {
  const [activeItem, setActiveItem] = useState('Containers')
  const [copiedIndex, setCopiedIndex] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [logs, setLogs] = useState({
    gateway: '2026-11-06T08:43:53.503Z INFO 1 --- [MS-API-GATEWAY] [rap-executor-%d] c.n.d.s.r.aws.ConfigClusterResolver : Resolving eureka endpoints via configuration',
    ms1: '2026-11-06T08:44:00.554Z INFO 1 --- [MS2] [rap-executor-%d] c.n.d.s.r.aws.ConfigClusterResolver : Resolving eureka endpoints via configuration',
    ms2_2: '2026-11-06T08:44:01.197Z INFO 1 --- [MS1] [rap-executor-%d] c.n.d.s.r.aws.ConfigClusterResolver : Resolving eureka endpoints via configuration',
    ms2_1: '2026-11-06T08:44:02.418Z INFO 1 --- [MS2] [rap-executor-%d] c.n.d.s.r.aws.ConfigClusterResolver : Resolving eureka endpoints via configuration',
    postgres: '2026-11-06T08:44:40.384Z INFO 1 --- [MS-EUREKA-SERVER] [a-EvictionTimer] c.n.e.registry.AbstractInstanceRegistry : Running the evict task with compensationTime 5ms',
    eureka: '2026-11-06T08:46:40.385Z INFO 1 --- [MS-EUREKA-SERVER] [a-EvictionTimer] c.n.e.registry.AbstractInstanceRegistry : Running the evict task with compensationTime 5ms'
  })

  const containers = [
    {
      name: 'api-gateway',
      subtext: 'soa-ms-backend-api-gateway-1',
      port: '8000:8000',
      portUrl: 'http://localhost:8000',
      dotColor: '#e879f9', // magenta/purple
      tagLabel: 'api-gateway',
      log: logs.gateway
    },
    {
      name: 'ms1',
      subtext: 'soa-ms-backend-ms1-1',
      port: '8001:8001',
      portUrl: 'http://localhost:8001',
      dotColor: '#38bdf8', // cyan
      tagLabel: 'ms2-1',
      log: logs.ms1
    },
    {
      name: 'ms2-2',
      subtext: 'soa-ms-backend-ms2-2-1',
      port: '8003:8003',
      portUrl: 'http://localhost:8003',
      dotColor: '#38bdf8', // blue
      tagLabel: 'ms1',
      log: logs.ms2_2
    },
    {
      name: 'ms2-1',
      subtext: 'soa-ms-backend-ms2-1-1',
      port: '8002:8002',
      portUrl: 'http://localhost:8002',
      dotColor: '#38bdf8', // blue
      tagLabel: 'ms2-2',
      log: logs.ms2_1
    },
    {
      name: 'postgres',
      subtext: 'postgres:15-alpine',
      port: '5432:5432',
      portUrl: '#',
      dotColor: '#34d399', // green
      tagLabel: 'eureka-server',
      log: logs.postgres
    },
    {
      name: 'eureka-server',
      subtext: 'soa-ms-backend-eureka-server-1',
      port: '8761:8761',
      portUrl: 'http://localhost:8761',
      dotColor: '#e879f9', // magenta
      tagLabel: 'eureka-server',
      log: logs.eureka
    }
  ]

  const copyLog = (text, idx) => {
    navigator.clipboard?.writeText(text)
    setCopiedIndex(idx)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <div style={{
      background: '#070b14',
      color: '#f1f5f9',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      borderRadius: '10px',
      overflow: 'hidden',
      border: '1px solid #1e293b',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
    }}>
      {/* Top Docker Desktop Header */}
      <div style={{
        background: '#091428',
        borderBottom: '1px solid #1e293b',
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '46px'
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {/* Whale icon */}
            <span style={{ fontSize: '18px' }}>🐳</span>
            <span style={{ fontWeight: 700, fontSize: '14px', letterSpacing: '-0.3px', color: '#ffffff' }}>
              docker desktop
            </span>
          </div>
          <span style={{
            fontSize: '10px',
            background: '#1e293b',
            color: '#94a3b8',
            padding: '2px 6px',
            borderRadius: '4px',
            fontWeight: 600
          }}>
            PERSONAL
          </span>
        </div>

        {/* Center Search Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          background: '#0d1d36',
          border: '1px solid #1e3a5f',
          borderRadius: '6px',
          padding: '4px 12px',
          width: '320px',
          height: '30px'
        }}>
          <span style={{ color: '#64748b', fontSize: '13px', marginRight: '8px' }}>🔍</span>
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#ffffff',
              fontSize: '12px',
              width: '100%'
            }}
          />
          <span style={{
            fontSize: '10px',
            background: '#1a2e4c',
            color: '#94a3b8',
            padding: '1px 5px',
            borderRadius: '3px',
            border: '1px solid #2d456b'
          }}>
            Ctrl+K
          </span>
        </div>

        {/* Right Action Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '14px', color: '#94a3b8' }}>
          <span>❔</span>
          <span style={{ position: 'relative' }}>
            🔔
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-6px',
              background: '#ef4444',
              color: '#ffffff',
              fontSize: '9px',
              borderRadius: '50%',
              width: '13px',
              height: '13px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold'
            }}>1</span>
          </span>
          <span>⚡</span>
          <span>⚙️</span>
          <span>▦</span>
          <button style={{
            background: '#ffffff',
            color: '#091428',
            border: 'none',
            borderRadius: '4px',
            padding: '4px 10px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer'
          }}>
            Sign in
          </button>
          <div style={{ display: 'flex', gap: '8px', marginLeft: '6px', color: '#64748b' }}>
            <span>─</span>
            <span>□</span>
            <span>✕</span>
          </div>
        </div>
      </div>

      {/* Body: Left Sidebar + Main Containers View */}
      <div style={{ display: 'flex', minHeight: '520px' }}>
        {/* Left Sidebar */}
        <div style={{
          width: '160px',
          background: '#070c16',
          borderRight: '1px solid #1e293b',
          padding: '12px 0',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            {[
              { id: 'Gordon', label: 'Gordon', icon: '🤖' },
              { id: 'Containers', label: 'Containers', icon: '📦' },
              { id: 'Images', label: 'Images', icon: '🖼️' },
              { id: 'Logs', label: 'Logs', icon: '📄' },
              { id: 'Volumes', label: 'Volumes', icon: '💾' },
              { id: 'Kubernetes', label: 'Kubernetes', icon: '☸️' },
              { id: 'Builds', label: 'Builds', icon: '🔨' },
              { id: 'Models', label: 'Models', icon: '🧠' },
              { id: 'MCP Toolkit', label: 'MCP Toolkit', icon: '🧰', badge: 'BETA' },
              { id: 'Docker Hub', label: 'Docker Hub', icon: '🌐' }
            ].map((item) => (
              <div
                key={item.id}
                onClick={() => setActiveItem(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '7px 16px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  color: activeItem === item.id ? '#ffffff' : '#94a3b8',
                  background: activeItem === item.id ? '#132035' : 'transparent',
                  borderLeft: activeItem === item.id ? '3px solid #38bdf8' : '3px solid transparent'
                }}
              >
                <span style={{ fontSize: '13px' }}>{item.icon}</span>
                <span>{item.label}</span>
                {item.badge && (
                  <span style={{
                    fontSize: '8px',
                    background: '#1d4ed8',
                    color: '#ffffff',
                    padding: '1px 4px',
                    borderRadius: '3px',
                    fontWeight: 700
                  }}>
                    {item.badge}
                  </span>
                )}
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #1e293b', paddingTop: '8px' }}>
            <div style={{ padding: '6px 16px', fontSize: '12px', color: '#94a3b8', display: 'flex', gap: '8px' }}>
              <span>⚙️</span> Settings
            </div>
            <div style={{ padding: '6px 16px', fontSize: '12px', color: '#94a3b8', display: 'flex', gap: '8px' }}>
              <span>🧩</span> Extensions
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#0a101d' }}>
          {/* Breadcrumb Header Bar */}
          <div style={{
            padding: '12px 20px',
            borderBottom: '1px solid #1e293b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: '#64748b', cursor: 'pointer', fontSize: '14px' }}>&lt;</span>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                background: '#042f2e',
                border: '1px solid #0d9488',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px'
              }}>
                🥞
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '14px', color: '#ffffff' }}>
                  soa-ms-backend
                </div>
                <div style={{ fontSize: '11px', color: '#64748b', fontFamily: 'monospace' }}>
                  C:\Users\sivad\Downloads\soa-ms-backend
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button style={{
                background: 'transparent',
                border: '1px solid #1e3a5f',
                color: '#38bdf8',
                fontSize: '11px',
                padding: '5px 12px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}>
                View configurations
              </button>
              <button style={{
                background: '#1e293b',
                border: 'none',
                color: '#64748b',
                width: '28px',
                height: '28px',
                borderRadius: '4px',
                cursor: 'not-allowed'
              }}>
                ▶
              </button>
              <button style={{
                background: '#2563eb',
                border: 'none',
                color: '#ffffff',
                width: '28px',
                height: '28px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}>
                ⏹
              </button>
              <button style={{
                background: '#ef4444',
                border: 'none',
                color: '#ffffff',
                width: '28px',
                height: '28px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}>
                🗑
              </button>
            </div>
          </div>

          {/* Containers List with Side-by-Side Live Logs */}
          <div style={{ flex: 1, display: 'flex' }}>
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {containers.map((c, idx) => (
                <div
                  key={c.name}
                  style={{
                    display: 'flex',
                    borderBottom: '1px solid #1e293b',
                    minHeight: '68px',
                    alignItems: 'stretch'
                  }}
                >
                  {/* Container info column */}
                  <div style={{
                    width: '320px',
                    padding: '12px 16px',
                    borderRight: '1px solid #1e293b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#0a101d'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '4px',
                        background: '#0d2238',
                        border: '1px solid #0284c7',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '13px',
                        color: '#38bdf8'
                      }}>
                        🧊
                      </div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontWeight: 600, fontSize: '13px', color: '#ffffff' }}>
                            {c.name}
                          </span>
                          <span style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '50%',
                            background: c.dotColor
                          }}></span>
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          {c.subtext}
                        </div>
                        <div style={{ marginTop: '2px' }}>
                          <a
                            href={c.portUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              color: '#38bdf8',
                              fontSize: '11px',
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '3px'
                            }}
                          >
                            {c.port} ↗
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Middle control icons */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '12px' }}>
                      <span title="Open CLI Terminal" style={{ cursor: 'pointer' }}>🖥️</span>
                      <span title="Actions" style={{ cursor: 'pointer' }}>⋮</span>
                      <span title="Delete Container" style={{ cursor: 'pointer', color: '#f87171' }}>🗑️</span>
                      <span style={{
                        color: '#c084fc',
                        fontSize: '11px',
                        fontFamily: 'monospace',
                        marginLeft: '4px'
                      }}>
                        {c.tagLabel}
                      </span>
                    </div>
                  </div>

                  {/* Live Log Stream Column */}
                  <div style={{
                    flex: 1,
                    background: '#060911',
                    padding: '12px 16px',
                    fontFamily: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace',
                    fontSize: '11px',
                    lineHeight: '1.5',
                    color: '#e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    overflowX: 'auto'
                  }}>
                    <div style={{ wordBreak: 'break-all', paddingRight: '12px' }}>
                      {c.log}
                    </div>

                    <button
                      onClick={() => copyLog(c.log, idx)}
                      style={{
                        background: '#1e293b',
                        border: '1px solid #334155',
                        borderRadius: '4px',
                        color: copiedIndex === idx ? '#10b981' : '#94a3b8',
                        padding: '4px 8px',
                        fontSize: '10px',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {copiedIndex === idx ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Right dock sidebar tools */}
            <div style={{
              width: '42px',
              borderLeft: '1px solid #1e293b',
              background: '#09101c',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              paddingTop: '12px',
              gap: '16px',
              color: '#38bdf8',
              fontSize: '15px'
            }}>
              <span title="Search logs" style={{ cursor: 'pointer' }}>🔍</span>
              <span title="Wrap lines" style={{ cursor: 'pointer', color: '#64748b' }}>📑</span>
              <span title="Preferences" style={{ cursor: 'pointer', color: '#64748b' }}>🎛️</span>
              <span title="Copy all logs" style={{ cursor: 'pointer' }}>📋</span>
              <span title="Filter logs" style={{ cursor: 'pointer' }}>⚡</span>
            </div>
          </div>

          {/* Bottom Engine Status Bar */}
          <div style={{
            background: '#070c16',
            borderTop: '1px solid #1e293b',
            padding: '4px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: '#94a3b8',
            height: '26px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ color: '#10b981', fontWeight: 600 }}>● Engine running</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontFamily: 'monospace', fontSize: '10px' }}>
              <span>RAM 2.44 GB</span>
              <span>CPU 0.92%</span>
              <span>Disk: 4.72 GB used (limit 1006.85 GB)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
