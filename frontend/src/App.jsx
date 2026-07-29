import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SetupStep from './components/SetupStep';
import InterviewStep from './components/InterviewStep';
import ReportStep from './components/ReportStep';

const API_BASE_URL = 'http://127.0.0.1:8000';

export default function App() {
  const [currentStep, setCurrentStep] = useState('setup'); // 'setup' | 'interview' | 'report'
  const [backendConnected, setBackendConnected] = useState(false);
  const [sessionId, setSessionId] = useState('');
  
  // Setup State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [isStarting, setIsStarting] = useState(false);

  // Interview State
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [streamingFeedback, setStreamingFeedback] = useState('');
  const [qaHistory, setQaHistory] = useState([]);

  // Report State
  const [reportText, setReportText] = useState('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Check backend connection on mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/docs`, { method: 'HEAD' });
        if (res.ok || res.status === 200 || res.status === 307) {
          setBackendConnected(true);
        } else {
          setBackendConnected(true);
        }
      } catch (err) {
        // Retry with simple GET
        try {
          await fetch(API_BASE_URL);
          setBackendConnected(true);
        } catch {
          setBackendConnected(false);
        }
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 10000);
    return () => clearInterval(interval);
  }, []);

  // Generate unique session ID on setup
  useEffect(() => {
    if (!sessionId) {
      const newId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'session_' + Math.random().toString(36).substr(2, 9);
      setSessionId(newId);
    }
  }, [sessionId]);

  // Handle Resume Upload
  const handleResumeUploaded = async (file) => {
    setIsUploading(true);
    setUploadMessage('');
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_BASE_URL}/upload-resume`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Upload failed with status ${res.status}`);
      }

      const data = await res.json();
      setUploadMessage(data.message || 'Resume processed successfully!');
      setBackendConnected(true);
    } catch (err) {
      console.error('Resume upload error:', err);
      alert(`Resume upload failed: ${err.message}. Make sure backend is running at ${API_BASE_URL}`);
    } finally {
      setIsUploading(false);
    }
  };

  // Start Interview
  const handleStartInterview = async (jobDescription) => {
    setIsStarting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/start-interview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_description: jobDescription,
          session_id: sessionId,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server returned ${res.status}`);
      }

      const data = await res.json();
      setQuestions(data.questions || []);
      setCurrentQuestionIndex(0);
      setQaHistory([]);
      setCurrentStep('interview');
      setBackendConnected(true);
    } catch (err) {
      console.error('Start interview error:', err);
      alert(`Failed to start interview: ${err.message}`);
    } finally {
      setIsStarting(false);
    }
  };

  // Evaluate Answer with Real-time Streaming Response
  const handleEvaluateAnswer = async (answerText) => {
    setIsEvaluating(true);
    setStreamingFeedback('');

    try {
      const res = await fetch(`${API_BASE_URL}/evaluate-answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          question_index: currentQuestionIndex,
          answer: answerText,
        }),
      });

      if (!res.ok) {
        throw new Error(`Evaluation failed with status ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let fullFeedback = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullFeedback += chunk;
        setStreamingFeedback((prev) => prev + chunk);
      }

      // Add to Q&A history
      setQaHistory((prev) => [
        ...prev,
        {
          question: questions[currentQuestionIndex],
          answer: answerText,
          feedback: fullFeedback,
        },
      ]);
    } catch (err) {
      console.error('Evaluate answer error:', err);
      setStreamingFeedback(`Error evaluating answer: ${err.message}`);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Next Question
  const handleNextQuestion = () => {
    setStreamingFeedback('');
    setCurrentQuestionIndex((prev) => prev + 1);
  };

  // Generate Final Report
  const handleFinishInterview = async () => {
    setIsGeneratingReport(true);
    try {
      const res = await fetch(`${API_BASE_URL}/final-report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId }),
      });

      if (!res.ok) {
        throw new Error(`Report generation failed with status ${res.status}`);
      }

      const data = await res.json();
      setReportText(data.report || 'Report generated successfully.');
      setCurrentStep('report');
    } catch (err) {
      console.error('Final report error:', err);
      alert(`Failed to generate final report: ${err.message}`);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Reset Session
  const handleReset = () => {
    const newId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'session_' + Math.random().toString(36).substr(2, 9);
    setSessionId(newId);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setStreamingFeedback('');
    setQaHistory([]);
    setReportText('');
    setUploadMessage('');
    setCurrentStep('setup');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        backendConnected={backendConnected}
        sessionId={sessionId}
        currentStep={currentStep}
        onReset={handleReset}
      />

      <main style={{ flex: 1 }}>
        {currentStep === 'setup' && (
          <SetupStep
            onResumeUploaded={handleResumeUploaded}
            onStartInterview={handleStartInterview}
            isUploading={isUploading}
            isStarting={isStarting}
            uploadMessage={uploadMessage}
          />
        )}

        {currentStep === 'interview' && (
          <InterviewStep
            questions={questions}
            currentQuestionIndex={currentQuestionIndex}
            onEvaluateAnswer={handleEvaluateAnswer}
            onNextQuestion={handleNextQuestion}
            onFinishInterview={handleFinishInterview}
            isEvaluating={isEvaluating}
            streamingFeedback={streamingFeedback}
            qaHistory={qaHistory}
          />
        )}

        {currentStep === 'report' && (
          <ReportStep
            reportText={reportText}
            onReset={handleReset}
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '1.5rem',
        borderTop: '1px solid var(--border-color)',
        color: 'var(--text-dim)',
        fontSize: '0.85rem'
      }}>
        Interview Coach AI &copy; {new Date().getFullYear()} — Powered by LangChain, Ollama & FastAPI
      </footer>
    </div>
  );
}
