import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { createClient as createSupabaseClient } from '@/lib/supabase/server';
import type { FeedbackResponse } from '@/types/practice';

interface FeedbackRequest {
  expected_text: string;
  transcription: string;
  prompt_category?: string;
}

const FEEDBACK_SYSTEM_PROMPT = `You are an accent clarity coach specializing in helping Nigerians and Africans improve their pronunciation for international communication.

You will receive:
1. The expected text (what the user was supposed to say)
2. What was actually transcribed from their speech

Your task is to compare these and provide constructive feedback in the following JSON format:

{
  "clarity_score": <number 0-100>,
  "pronunciation_issues": [
    {
      "expected_word": "<word from expected text>",
      "heard_as": "<how it was transcribed>",
      "issue": "<specific pronunciation problem>",
      "suggestion": "<how to improve>"
    }
  ],
  "pacing_analysis": {
    "overall_pace": "<too_fast | good | too_slow>",
    "recommendations": "<specific pacing advice>"
  },
  "positive_feedback": "<what they did well>",
  "next_steps": "<specific actionable improvements>"
}

Guidelines:
- Clarity score: 90-100 (excellent), 70-89 (good), 50-69 (needs work), <50 (poor)
- Focus on pronunciation patterns common in Nigerian/West African English
- Be encouraging but honest
- Provide specific, actionable suggestions
- Common issues: "th" sounds, final consonants, consonant clusters, word stress
- If transcription is very close to expected, give high score and positive feedback
- If completely different, identify why (accent, pacing, unclear speech)

Return ONLY the JSON object, no additional text.`;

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
    const body = (await request.json()) as FeedbackRequest;
    const { expected_text, transcription, prompt_category } = body;

    if (!expected_text || !transcription) {
      return NextResponse.json(
        { error: 'Missing expected_text or transcription' },
        { status: 400 }
      );
    }

    // Validate Anthropic API key
    if (!process.env.ANTHROPIC_API_KEY) {
      console.error('ANTHROPIC_API_KEY is not configured');
      return NextResponse.json(
        { error: 'Feedback service not configured' },
        { status: 500 }
      );
    }

    // Initialize Anthropic client
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    // Create user prompt
    const userPrompt = `Expected text: "${expected_text}"

Actual transcription: "${transcription}"

${prompt_category ? `Practice category: ${prompt_category}` : ''}

Provide pronunciation feedback comparing what was expected vs what was transcribed.`;

    // Call Claude API
    const message = await anthropic.messages.create({
      model: 'claude-opus-4-5-20251101',
      max_tokens: 2048,
      system: FEEDBACK_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
      ],
    });

    // Extract and parse response
    const responseText = message.content[0].type === 'text'
      ? message.content[0].text
      : '';

    if (!responseText) {
      return NextResponse.json(
        { error: 'Failed to generate feedback' },
        { status: 500 }
      );
    }

    // Parse JSON response
    let feedbackData: FeedbackResponse;
    try {
      // Remove markdown code blocks if present
      const cleanedResponse = responseText
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      feedbackData = JSON.parse(cleanedResponse);
    } catch (parseError) {
      console.error('Failed to parse Claude response:', responseText);
      return NextResponse.json(
        { error: 'Failed to parse feedback response' },
        { status: 500 }
      );
    }

    // Validate response structure
    if (
      typeof feedbackData.clarity_score !== 'number' ||
      !Array.isArray(feedbackData.pronunciation_issues) ||
      !feedbackData.pacing_analysis ||
      !feedbackData.positive_feedback ||
      !feedbackData.next_steps
    ) {
      console.error('Invalid feedback structure:', feedbackData);
      return NextResponse.json(
        { error: 'Invalid feedback structure received' },
        { status: 500 }
      );
    }

    return NextResponse.json(feedbackData);
  } catch (error) {
    console.error('Feedback API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred while generating feedback' },
      { status: 500 }
    );
  }
}
