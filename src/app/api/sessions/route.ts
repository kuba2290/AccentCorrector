import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@/lib/supabase/server';
import type { FeedbackResponse } from '@/types/practice';

interface CreateSessionRequest {
  prompt_id: string;
  expected_text: string;
  prompt_category?: string;
  transcription: string;
  transcription_confidence: number;
  audio_duration_seconds: number;
  feedback: FeedbackResponse;
}

export async function GET(request: NextRequest) {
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

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    const orderBy = searchParams.get('order_by') || 'created_at';
    const order = searchParams.get('order') === 'asc' ? 'asc' : 'desc';

    // Fetch user's practice sessions
    const { data: sessions, error: fetchError, count } = await supabase
      .from('practice_sessions')
      .select('*', { count: 'exact' })
      .eq('user_id', user.id)
      .order(orderBy, { ascending: order === 'asc' })
      .range(offset, offset + limit - 1);

    if (fetchError) {
      console.error('Error fetching sessions:', fetchError);
      return NextResponse.json(
        { error: 'Failed to fetch practice sessions' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      sessions: sessions || [],
      total: count || 0,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Sessions GET API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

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

    // Parse request body
    const body = (await request.json()) as CreateSessionRequest;
    const {
      transcription,
      transcription_confidence,
      audio_duration_seconds,
      feedback,
    } = body;

    // Validate required fields
    if (!transcription || !feedback) {
      return NextResponse.json(
        { error: 'Missing required fields: transcription and feedback' },
        { status: 400 }
      );
    }

    if (
      typeof audio_duration_seconds !== 'number' ||
      audio_duration_seconds <= 0 ||
      audio_duration_seconds > 120
    ) {
      return NextResponse.json(
        { error: 'Invalid audio_duration_seconds (must be 1-120)' },
        { status: 400 }
      );
    }

    if (
      typeof transcription_confidence !== 'number' ||
      transcription_confidence < 0 ||
      transcription_confidence > 1
    ) {
      return NextResponse.json(
        { error: 'Invalid transcription_confidence (must be 0-1)' },
        { status: 400 }
      );
    }

    // Create practice session record
    const { data: session, error: insertError } = await supabase
      .from('practice_sessions')
      .insert({
        user_id: user.id,
        prompt_id: body.prompt_id,
        expected_text: body.expected_text,
        prompt_category: body.prompt_category,
        transcription,
        transcription_confidence,
        audio_duration_seconds,
        clarity_score: feedback.clarity_score,
        pronunciation_issues: feedback.pronunciation_issues,
        pacing_analysis: feedback.pacing_analysis,
        raw_feedback: JSON.stringify(feedback),
        recorded_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error creating session:', insertError);
      return NextResponse.json(
        { error: 'Failed to save practice session' },
        { status: 500 }
      );
    }

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    console.error('Sessions POST API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
