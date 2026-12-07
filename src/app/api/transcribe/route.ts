import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@deepgram/sdk';
import { createClient as createSupabaseClient } from '@/lib/supabase/server';
import { validateAudioFile } from '@/lib/audio/validators';
import type { TranscriptionResponse } from '@/types/practice';

export async function POST(request: NextRequest) {
  try {
    // Validate authentication
    const supabase = await createSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized. Please log in.' },
        { status: 401 }
      );
    }

    // Parse FormData
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    // Validate audio file
    const validation = validateAudioFile(audioFile);
    if (!validation.isValid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    // Validate Deepgram API key
    if (!process.env.DEEPGRAM_API_KEY) {
      console.error('DEEPGRAM_API_KEY is not configured');
      return NextResponse.json(
        { error: 'Transcription service not configured' },
        { status: 500 }
      );
    }

    // Convert File to Buffer for Deepgram
    const arrayBuffer = await audioFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Initialize Deepgram client
    const deepgram = createClient(process.env.DEEPGRAM_API_KEY);

    // Transcribe audio
    const { result, error: deepgramError } = await deepgram.listen.prerecorded.transcribeFile(
      buffer,
      {
        model: 'nova-2',
        smart_format: true,
        punctuate: true,
        utterances: true,
        diarize: false,
      }
    );

    if (deepgramError) {
      console.error('Deepgram transcription error:', deepgramError);
      return NextResponse.json(
        { error: 'Failed to transcribe audio' },
        { status: 500 }
      );
    }

    // Extract transcription data
    const transcript = result.results?.channels?.[0]?.alternatives?.[0];

    if (!transcript || !transcript.transcript) {
      return NextResponse.json(
        { error: 'No transcription generated. Please speak clearly and try again.' },
        { status: 400 }
      );
    }

    const response: TranscriptionResponse = {
      transcription: transcript.transcript,
      confidence: transcript.confidence || 0,
      duration_seconds: result.metadata?.duration || 0,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Transcription API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during transcription' },
      { status: 500 }
    );
  }
}
