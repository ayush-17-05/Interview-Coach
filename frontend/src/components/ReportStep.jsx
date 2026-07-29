import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, CheckCircle2, Copy, Download, RefreshCw, Sparkles, ThumbsUp, AlertTriangle, Lightbulb } from 'lucide-react';

export default function ReportStep({ reportText, onReset }) {
  
  // Trigger confetti on report render
  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.log('Confetti error:', e);
    }
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(reportText);
    alert('Final Interview Report copied to clipboard!');
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([reportText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `Interview_Report_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Detect hiring recommendation badge
  const getRecommendationBadge = () => {
    const lower = reportText.toLowerCase();
    if (lower.includes('strong yes')) {
      return <span className="badge badge-emerald" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>🏆 Recommendation: Strong Yes</span>;
    } else if (lower.includes('hiring recommendation: yes') || lower.includes('recommendation: yes')) {
      return <span className="badge badge-indigo" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>👍 Recommendation: Yes</span>;
    } else if (lower.includes('maybe')) {
      return <span className="badge badge-amber" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>⚖️ Recommendation: Maybe</span>;
    } else if (lower.includes('no')) {
      return <span className="badge badge-rose" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>⚠️ Recommendation: Needs Work</span>;
    }
    return <span className="badge badge-indigo" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>📊 Evaluation Complete</span>;
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '900px', margin: '0 auto', padding: '0 1rem 4rem' }}>
      
      {/* Celebration Banner */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div className="badge badge-emerald" style={{ marginBottom: '0.75rem', padding: '0.4rem 1rem' }}>
          <CheckCircle2 size={14} />
          <span>Interview Completed</span>
        </div>
        <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.75rem' }}>
          Your <span className="gradient-text">Performance Report</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
          Comprehensive evaluation based on your answers and target job requirements.
        </p>
        <div style={{ marginTop: '1.25rem' }}>
          {getRecommendationBadge()}
        </div>
      </div>

      {/* Main Report Body Card */}
      <div className="glass-card glass-card-glow" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Award size={26} color="#818cf8" />
            <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)' }}>AI Technical Evaluation</h3>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={handleCopy}
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}
              title="Copy Report"
            >
              <Copy size={15} />
              <span>Copy</span>
            </button>
            <button
              onClick={handleDownload}
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}
              title="Download Text File"
            >
              <Download size={15} />
              <span>Export</span>
            </button>
          </div>
        </div>

        {/* Report Content */}
        <div style={{
          fontSize: '1rem',
          color: '#e2e8f0',
          lineHeight: 1.8,
          whiteSpace: 'pre-wrap',
          fontFamily: 'var(--font-sans)',
          background: 'rgba(15, 23, 42, 0.6)',
          padding: '1.75rem',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-color)'
        }}>
          {reportText}
        </div>
      </div>

      {/* Action Footer */}
      <div style={{ textAlign: 'center' }}>
        <button
          onClick={onReset}
          className="btn btn-primary"
          style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}
        >
          <RefreshCw size={18} />
          <span>Practice Another Interview</span>
        </button>
      </div>

    </div>
  );
}
