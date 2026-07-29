import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Mic, MicOff, Send, ArrowRight, Loader2, Sparkles, CheckCircle2, Award, History, ChevronDown, ChevronUp } from 'lucide-react';

export default function InterviewStep({
  questions,
  currentQuestionIndex,
  onEvaluateAnswer,
  onNextQuestion,
  onFinishInterview,
  isEvaluating,
  streamingFeedback,
  qaHistory
}) {
  const [answer, setAnswer] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const recognitionRef = useRef(null);
  const currentQuestion = questions[currentQuestionIndex] || '';

  // Initialize Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setAnswer((prev) => (prev ? prev + ' ' + transcript : transcript));
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Text to speech for reading question aloud
  const handleSpeakQuestion = () => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        const utterance = new SpeechSynthesisUtterance(currentQuestion);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  // Toggle Speech Recognition microphone
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please type your answer.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSubmitAnswer = (e) => {
    e.preventDefault();
    if (!answer.trim() || isEvaluating) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    if (isSpeaking && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    onEvaluateAnswer(answer);
  };

  const handleNext = () => {
    setAnswer('');
    onNextQuestion();
  };

  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '950px', margin: '0 auto', padding: '0 1rem 3rem' }}>
      
      {/* Top Header & Progress */}
      <div className="glass-card" style={{ padding: '1.25rem 1.75rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="badge badge-indigo">
              Question {currentQuestionIndex + 1} of {questions.length}
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>
              {Math.round(progressPercent)}% Completed
            </span>
          </div>

          {qaHistory.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="btn btn-secondary"
              style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem', borderRadius: 'var(--radius-sm)' }}
            >
              <History size={14} />
              <span>Q&A History ({qaHistory.length})</span>
              {showHistory ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
        </div>

        {/* Animated Progress Bar */}
        <div style={{
          width: '100%',
          height: '8px',
          background: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '9999px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${progressPercent}%`,
            height: '100%',
            background: 'var(--gradient-primary)',
            borderRadius: '9999px',
            transition: 'width 0.4s ease'
          }} />
        </div>
      </div>

      {/* Accordion Q&A History Drawer */}
      {showHistory && qaHistory.length > 0 && (
        <div className="glass-card animate-fade-in" style={{ padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid var(--border-glow)' }}>
          <h4 style={{ fontSize: '1rem', color: '#818cf8', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={16} />
            <span>Interview Log & Feedback History</span>
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
            {qaHistory.map((item, idx) => (
              <div key={idx} style={{
                background: 'rgba(15, 23, 42, 0.6)',
                borderRadius: 'var(--radius-sm)',
                padding: '1rem',
                border: '1px solid var(--border-color)'
              }}>
                <p style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                  Q{idx + 1}: {item.question}
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.6rem', fontStyle: 'italic' }}>
                  Your Answer: "{item.answer}"
                </p>
                <div style={{
                  fontSize: '0.82rem',
                  color: '#cbd5e1',
                  whiteSpace: 'pre-wrap',
                  background: 'rgba(99, 102, 241, 0.08)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: '3px solid var(--accent-primary)'
                }}>
                  {item.feedback}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Current Question Card */}
      <div className="glass-card glass-card-glow" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={18} color="#818cf8" />
            <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Interview Question
            </span>
          </div>

          <button
            type="button"
            onClick={handleSpeakQuestion}
            className="btn btn-secondary"
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', borderRadius: '9999px' }}
            title={isSpeaking ? "Stop Reading" : "Read Question Aloud"}
          >
            {isSpeaking ? <VolumeX size={15} color="#f43f5e" /> : <Volume2 size={15} color="#818cf8" />}
            <span>{isSpeaking ? "Stop" : "Listen"}</span>
          </button>
        </div>

        <h3 style={{ fontSize: '1.35rem', color: 'var(--text-main)', lineHeight: 1.45, fontWeight: '600' }}>
          {currentQuestion}
        </h3>
      </div>

      {/* Answer Input Section */}
      <form onSubmit={handleSubmitAnswer} className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <label style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-main)' }}>
            Your Answer
          </label>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Voice Dictation Button */}
            <button
              type="button"
              onClick={toggleListening}
              className={`btn ${isListening ? 'btn-emerald' : 'btn-secondary'}`}
              style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem', borderRadius: '9999px' }}
              title="Voice Dictation"
            >
              {isListening ? (
                <>
                  <MicOff size={14} className="animate-spin" />
                  <span>Listening... (Click to stop)</span>
                </>
              ) : (
                <>
                  <Mic size={14} color="#06b6d4" />
                  <span>Voice Typing</span>
                </>
              )}
            </button>

            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
              {answer.length} chars
            </span>
          </div>
        </div>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Type or speak your answer here. Provide specific technical examples where possible..."
          rows={5}
          disabled={isEvaluating}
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
            marginBottom: '1rem',
            transition: 'border 0.2s ease'
          }}
          onFocus={(e) => e.target.style.borderColor = 'var(--accent-primary)'}
          onBlur={(e) => e.target.style.borderColor = 'var(--border-color)'}
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button
            type="submit"
            disabled={isEvaluating || !answer.trim()}
            className="btn btn-primary"
            style={{ padding: '0.75rem 1.75rem' }}
          >
            {isEvaluating ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Evaluating Answer...</span>
              </>
            ) : (
              <>
                <Send size={16} />
                <span>Submit Answer for AI Review</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Streaming Evaluation Output */}
      {(streamingFeedback || isEvaluating) && (
        <div className="glass-card animate-fade-in" style={{
          padding: '2rem',
          border: '1px solid var(--border-glow)',
          background: 'rgba(17, 24, 39, 0.85)',
          marginBottom: '1.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Award size={20} color="#34d399" />
              <h4 style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>Live AI Evaluation & Feedback</h4>
            </div>
            {isEvaluating && (
              <span style={{ fontSize: '0.8rem', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Loader2 size={14} className="animate-spin" />
                Streaming Feedback...
              </span>
            )}
          </div>

          {/* Feedback Body */}
          <div style={{
            fontSize: '0.95rem',
            color: '#e2e8f0',
            lineHeight: 1.7,
            whiteSpace: 'pre-wrap',
            background: 'rgba(15, 23, 42, 0.7)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            maxHeight: '400px',
            overflowY: 'auto'
          }}>
            {streamingFeedback || "AI is evaluating your response..."}
          </div>

          {/* Next Action Button */}
          {!isEvaluating && streamingFeedback && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              {isLastQuestion ? (
                <button
                  onClick={onFinishInterview}
                  className="btn btn-emerald"
                  style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}
                >
                  <CheckCircle2 size={18} />
                  <span>Generate Final Interview Report</span>
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="btn btn-primary"
                  style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}
                >
                  <span>Next Question</span>
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
