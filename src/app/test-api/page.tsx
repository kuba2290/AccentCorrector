'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function TestAPIPage() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);

  const [transcriptionResult, setTranscriptionResult] = useState<any>(null);
  const [feedbackResult, setFeedbackResult] = useState<any>(null);
  const [sessionResult, setSessionResult] = useState<any>(null);

  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Test data
  const [expectedText, setExpectedText] = useState('The weather is nice today');
  const [transcription, setTranscription] = useState('The weather is nice today');

  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const file = new File([blob], 'test-recording.webm', { type: 'audio/webm' });
        setAudioFile(file);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setRecording(true);
    } catch (error) {
      setErrors({ recording: 'Microphone access denied' });
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setRecording(false);
    }
  };

  // Test /api/transcribe
  const testTranscribe = async () => {
    if (!audioFile) {
      setErrors({ transcribe: 'No audio file. Record audio first.' });
      return;
    }

    setLoading({ ...loading, transcribe: true });
    setErrors({ ...errors, transcribe: '' });

    try {
      const formData = new FormData();
      formData.append('audio', audioFile);

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Transcription failed');
      }

      setTranscriptionResult(data);
      setTranscription(data.transcription); // Update for feedback test
    } catch (error: any) {
      setErrors({ ...errors, transcribe: error.message });
    } finally {
      setLoading({ ...loading, transcribe: false });
    }
  };

  // Test /api/feedback
  const testFeedback = async () => {
    setLoading({ ...loading, feedback: true });
    setErrors({ ...errors, feedback: '' });

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expected_text: expectedText,
          transcription: transcription,
          prompt_category: 'th_sounds',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Feedback generation failed');
      }

      setFeedbackResult(data);
    } catch (error: any) {
      setErrors({ ...errors, feedback: error.message });
    } finally {
      setLoading({ ...loading, feedback: false });
    }
  };

  // Test /api/sessions (POST)
  const testSaveSession = async () => {
    if (!feedbackResult) {
      setErrors({ session: 'Generate feedback first' });
      return;
    }

    setLoading({ ...loading, session: true });
    setErrors({ ...errors, session: '' });

    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt_id: 'test-prompt-1',
          expected_text: expectedText,
          prompt_category: 'th_sounds',
          transcription: transcription,
          transcription_confidence: transcriptionResult?.confidence || 0.95,
          audio_duration_seconds: transcriptionResult?.duration_seconds || 5,
          feedback: feedbackResult,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Session save failed');
      }

      setSessionResult(data);
    } catch (error: any) {
      setErrors({ ...errors, session: error.message });
    } finally {
      setLoading({ ...loading, session: false });
    }
  };

  // Test /api/sessions (GET)
  const testGetSessions = async () => {
    setLoading({ ...loading, getSessions: true });
    setErrors({ ...errors, getSessions: '' });

    try {
      const response = await fetch('/api/sessions?limit=5');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch sessions');
      }

      console.log('Sessions:', data);
      alert(`Found ${data.total} sessions. Check console for details.`);
    } catch (error: any) {
      setErrors({ ...errors, getSessions: error.message });
    } finally {
      setLoading({ ...loading, getSessions: false });
    }
  };

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">API Routes Testing</h1>

      {/* Step 1: Record Audio */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>1. Record Audio</CardTitle>
          <CardDescription>Test audio recording functionality</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button
              onClick={startRecording}
              disabled={recording}
              variant={recording ? 'secondary' : 'default'}
            >
              {recording ? 'Recording...' : 'Start Recording'}
            </Button>
            <Button
              onClick={stopRecording}
              disabled={!recording}
              variant="outline"
            >
              Stop Recording
            </Button>
          </div>
          {audioFile && (
            <Alert>
              <AlertDescription>
                Audio recorded: {audioFile.name} ({(audioFile.size / 1024).toFixed(2)} KB)
              </AlertDescription>
            </Alert>
          )}
          {errors.recording && (
            <Alert variant="destructive">
              <AlertDescription>{errors.recording}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Step 2: Test Transcribe API */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>2. Test /api/transcribe</CardTitle>
          <CardDescription>Send audio file to Deepgram for transcription</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={testTranscribe}
            disabled={!audioFile || loading.transcribe}
          >
            {loading.transcribe ? 'Transcribing...' : 'Test Transcribe API'}
          </Button>

          {transcriptionResult && (
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold mb-2">Transcription Result:</h3>
              <pre className="text-sm whitespace-pre-wrap">
                {JSON.stringify(transcriptionResult, null, 2)}
              </pre>
            </div>
          )}

          {errors.transcribe && (
            <Alert variant="destructive">
              <AlertDescription>{errors.transcribe}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Step 3: Test Feedback API */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>3. Test /api/feedback</CardTitle>
          <CardDescription>Get AI feedback from Claude Opus</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Expected Text:</label>
            <Textarea
              value={expectedText}
              onChange={(e) => setExpectedText(e.target.value)}
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Actual Transcription:</label>
            <Textarea
              value={transcription}
              onChange={(e) => setTranscription(e.target.value)}
              rows={2}
            />
          </div>

          <Button
            onClick={testFeedback}
            disabled={loading.feedback}
          >
            {loading.feedback ? 'Generating Feedback...' : 'Test Feedback API'}
          </Button>

          {feedbackResult && (
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold mb-2">Feedback Result:</h3>
              <pre className="text-sm whitespace-pre-wrap max-h-96 overflow-auto">
                {JSON.stringify(feedbackResult, null, 2)}
              </pre>
            </div>
          )}

          {errors.feedback && (
            <Alert variant="destructive">
              <AlertDescription>{errors.feedback}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Step 4: Test Sessions API */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>4. Test /api/sessions</CardTitle>
          <CardDescription>Save and retrieve practice sessions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button
              onClick={testSaveSession}
              disabled={!feedbackResult || loading.session}
            >
              {loading.session ? 'Saving...' : 'Save Session (POST)'}
            </Button>

            <Button
              onClick={testGetSessions}
              disabled={loading.getSessions}
              variant="outline"
            >
              {loading.getSessions ? 'Loading...' : 'Get Sessions (GET)'}
            </Button>
          </div>

          {sessionResult && (
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold mb-2">Session Saved:</h3>
              <pre className="text-sm whitespace-pre-wrap">
                {JSON.stringify(sessionResult, null, 2)}
              </pre>
            </div>
          )}

          {errors.session && (
            <Alert variant="destructive">
              <AlertDescription>{errors.session}</AlertDescription>
            </Alert>
          )}

          {errors.getSessions && (
            <Alert variant="destructive">
              <AlertDescription>{errors.getSessions}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Testing Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2">
            <li>Click "Start Recording" and speak clearly for 5-10 seconds</li>
            <li>Click "Stop Recording" when done</li>
            <li>Click "Test Transcribe API" to send audio to Deepgram</li>
            <li>Review the transcription result</li>
            <li>Click "Test Feedback API" to get AI feedback from Claude</li>
            <li>Review the feedback (clarity score, pronunciation issues, etc.)</li>
            <li>Click "Save Session" to store in database</li>
            <li>Click "Get Sessions" to retrieve saved sessions</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
