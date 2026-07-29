import React from 'react';
import { Target, RefreshCw, Cpu, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Header({ backendConnected, sessionId, currentStep, onReset }) {
  return (
    <header className="glass-card" style={{ borderRadius: '0 0 20px 20px', padding: '1rem 2rem', marginBottom: '2rem' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)'
          }}>
            <Target size={24} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: '800', lineHeight: 1.1 }}>
              Interview <span className="gradient-text">Coach AI</span>
            </h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tailored Technical Mock Interviews</p>
          </div>
        </div>

        {/* System & Session Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Backend Connection Badge */}
          <div className={`badge ${backendConnected ? 'badge-emerald' : 'badge-rose'}`} style={{ gap: '0.4rem', padding: '0.4rem 0.8rem' }}>
            {backendConnected ? (
              <>
                <CheckCircle2 size={14} />
                <span>Backend Online</span>
              </>
            ) : (
              <>
                <AlertCircle size={14} />
                <span>Backend Offline</span>
              </>
            )}
          </div>

          {/* Session ID indicator */}
          {sessionId && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.4rem 0.8rem',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '9999px',
              border: '1px solid var(--border-color)',
              fontSize: '0.8rem',
              color: 'var(--text-muted)'
            }}>
              <Cpu size={14} color="#818cf8" />
              <span>Session: <strong style={{ color: 'var(--text-main)' }}>{sessionId.slice(0, 8)}</strong></span>
            </div>
          )}

          {/* Reset Button */}
          {currentStep !== 'setup' && (
            <button 
              onClick={onReset} 
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
              title="Start New Interview Session"
            >
              <RefreshCw size={15} />
              <span>New Interview</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
