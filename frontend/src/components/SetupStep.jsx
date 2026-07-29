import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle, Sparkles, ArrowRight, Loader2, Code2, Cpu, Layout } from 'lucide-react';

const SAMPLE_JDS = [
  {
    title: "Full Stack Developer",
    icon: Code2,
    desc: "We are looking for a Full Stack Developer with experience in React, Node.js, and MongoDB. Knowledge of real-time systems and WebRTC is a plus."
  },
  {
    title: "AI / ML Engineer",
    icon: Cpu,
    desc: "Seeking an AI Engineer with expertise in PyTorch, LangChain, RAG architectures, LLM fine-tuning, and vector databases like FAISS or Pinecone."
  },
  {
    title: "Frontend Engineer",
    icon: Layout,
    desc: "Looking for a Senior Frontend Engineer proficient in React, TypeScript, Next.js, performance optimization, and sleek UI/UX design systems."
  }
];

export default function SetupStep({ onResumeUploaded, onStartInterview, isUploading, isStarting, uploadMessage }) {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState(SAMPLE_JDS[0].desc);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      setFile(selectedFile);
      onResumeUploaded(selectedFile);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      onResumeUploaded(selectedFile);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!jobDescription.trim()) return;
    onStartInterview(jobDescription);
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '900px', margin: '0 auto', padding: '0 1rem 3rem' }}>
      
      {/* Intro Banner */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div className="badge badge-indigo" style={{ marginBottom: '0.75rem', padding: '0.4rem 1rem' }}>
          <Sparkles size={14} />
          <span>AI-Powered Technical Interviewer</span>
        </div>
        <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '0.75rem' }}>
          Prepare for Your Next <span className="gradient-text">Dream Role</span>
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Upload your resume and paste the target job description. Our AI coach will generate customized interview questions using RAG context.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        
        {/* Section 1: Upload Resume */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(99, 102, 241, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#818cf8'
            }}>
              <UploadCloud size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)' }}>1. Upload Your Resume (PDF)</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Required for personalized context retrieval</p>
            </div>
          </div>

          <div 
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${dragActive ? 'var(--accent-primary)' : file ? 'var(--accent-emerald)' : 'var(--border-color)'}`,
              borderRadius: 'var(--radius-md)',
              padding: '2.5rem 1.5rem',
              textAlign: 'center',
              background: dragActive ? 'rgba(99, 102, 241, 0.08)' : file ? 'rgba(16, 185, 129, 0.05)' : 'rgba(255,255,255,0.02)',
              transition: 'all 0.25s ease',
              cursor: 'pointer'
            }}
            onClick={() => document.getElementById('resume-input').click()}
          >
            <input 
              id="resume-input"
              type="file" 
              accept=".pdf"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />

            {isUploading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <Loader2 size={36} color="#818cf8" className="animate-spin" />
                <p style={{ color: 'var(--text-main)', fontWeight: '600' }}>Processing PDF & Indexing Vectors...</p>
              </div>
            ) : file ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={40} color="#10b981" />
                <p style={{ color: 'var(--text-main)', fontWeight: '600', fontSize: '1.05rem' }}>{file.name}</p>
                <p style={{ color: 'var(--accent-emerald)', fontSize: '0.85rem', fontWeight: '500' }}>
                  {uploadMessage || 'Resume Processed Successfully'}
                </p>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textDecoration: 'underline' }}>Click to replace file</span>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  padding: '1rem',
                  borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.1)',
                  color: '#818cf8'
                }}>
                  <FileText size={32} />
                </div>
                <div>
                  <p style={{ color: 'var(--text-main)', fontWeight: '600', fontSize: '1rem' }}>
                    Click or drag & drop your resume PDF here
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                    Supports .PDF format (Max 10MB)
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Job Description */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'rgba(168, 85, 247, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#c084fc'
              }}>
                <FileText size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)' }}>2. Target Job Description</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Paste the job listing or choose a preset template</p>
              </div>
            </div>
          </div>

          {/* Preset Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', alignSelf: 'center' }}>Presets:</span>
            {SAMPLE_JDS.map((sample, idx) => {
              const IconComp = sample.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setJobDescription(sample.desc)}
                  className="btn btn-secondary"
                  style={{
                    padding: '0.35rem 0.75rem',
                    fontSize: '0.8rem',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <IconComp size={14} color="#818cf8" />
                  <span>{sample.title}</span>
                </button>
              );
            })}
          </div>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste job description here..."
            rows={5}
            style={{
              width: '100%',
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-main)',
              fontFamily: 'var(--font-sans)',
              fontSize: '0.95rem',
              resize: 'vertical',
              outline: 'none',
              transition: 'border 0.2s ease'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
          />
        </div>

        {/* Start Interview Action */}
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={handleSubmit}
            disabled={isStarting || isUploading || !jobDescription.trim()}
            className="btn btn-primary"
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '1rem 2rem',
              fontSize: '1.1rem',
              borderRadius: 'var(--radius-md)'
            }}
          >
            {isStarting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                <span>Generating Personalized Questions...</span>
              </>
            ) : (
              <>
                <span>Start Technical Interview</span>
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
