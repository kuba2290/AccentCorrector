# AccentCorrector API Testing Plan

## Overview
This test plan covers testing the three main API routes with the frontend components built in Phase C.

## Prerequisites
- [ ] Database migration applied (prompt_id, expected_text, prompt_category columns added)
- [ ] Environment variables configured in `.env.local`:
  - `DEEPGRAM_API_KEY`
  - `ANTHROPIC_API_KEY`
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] User authenticated in the app
- [ ] Development server running (`npm run dev`)

---

## Test Suite 1: Audio Recording & Transcription Flow

### 1.1 Basic Recording and Transcription
**Component:** `AudioRecorder` + `/api/transcribe`

**Steps:**
1. Navigate to `/practice` page
2. Select a prompt category (e.g., "TH Sounds")
3. Click on a specific prompt
4. Grant microphone permission when prompted
5. Click "Start Recording"
6. Read the prompt text aloud clearly
7. Click "Stop Recording" after 5-10 seconds
8. Observe the transcription process

**Expected Results:**
- ✅ Recording indicator shows active state
- ✅ Timer shows elapsed recording time
- ✅ Audio waveform visualizer displays (if implemented)
- ✅ API call to `/api/transcribe` succeeds
- ✅ Transcription displays on screen
- ✅ Confidence score is shown (0-1 range)
- ✅ Duration matches actual recording length

**Common Issues to Check:**
- ❌ Microphone permission denied → Show helpful error message
- ❌ Audio too short (< 1 second) → Validation error
- ❌ Audio too long (> 30 seconds) → Stopped automatically
- ❌ File size exceeds 10MB → Validation error

---

### 1.2 Edge Cases - Transcription

**Test Case 1: Silent Audio**
- Record 5 seconds of silence
- Expected: "No transcription generated" error or empty transcription with low confidence

**Test Case 2: Background Noise**
- Record with loud background music/noise
- Expected: Transcription may be inaccurate, confidence score should be low

**Test Case 3: Multiple Attempts**
- Record 3-4 times in quick succession
- Expected: Each attempt should work independently without errors

---

## Test Suite 2: AI Feedback Generation

### 2.1 Basic Feedback Flow
**Component:** `FeedbackDisplay` + `/api/feedback`

**Steps:**
1. Complete a recording (from Test 1.1)
2. Wait for transcription to complete
3. API automatically calls `/api/feedback` with:
   - `expected_text`: The prompt text
   - `transcription`: What was actually said
   - `prompt_category`: Selected category
4. Observe feedback display

**Expected Results:**
- ✅ Clarity score (0-100) displays with appropriate color:
  - 90-100: Green (Excellent)
  - 70-89: Blue (Good)
  - 50-69: Yellow (Needs Work)
  - <50: Red (Poor)
- ✅ Pronunciation issues list shows:
  - Expected word
  - How it was heard
  - Specific issue
  - Helpful suggestion
- ✅ Pacing analysis shows:
  - Overall pace (too_fast/good/too_slow)
  - Specific recommendations
- ✅ Positive feedback section displayed
- ✅ Next steps section with actionable advice

**Test Data Examples:**

**Perfect Match:**
- Expected: "The weather is nice today"
- Transcription: "The weather is nice today"
- Expected Score: 95-100

**Accent Issues:**
- Expected: "I think this is the right path"
- Transcription: "I tink dis is de right pat"
- Expected: Multiple pronunciation issues flagged (th → t/d, final consonants)

**Completely Different:**
- Expected: "The weather is nice today"
- Transcription: "Hello my name is John"
- Expected Score: <20, feedback about unclear speech

---

### 2.2 Category-Specific Feedback

**Test for each category:**

| Category | Prompt Example | Test Focus |
|----------|----------------|------------|
| `th_sounds` | "The three brothers thank them" | TH pronunciation (th → t/d) |
| `consonant_clusters` | "Strictly speaking, the script is strong" | Cluster simplification (str → st) |
| `final_consonants` | "I walked past the fast food restaurant" | Final consonant dropping |
| `vowel_pairs` | "Please feed the sheep some meat" | Vowel distinctions (ee/ea) |
| `ng_sounds` | "The king is singing in the morning" | NG vs N pronunciation |
| `diphthongs` | "The boy made noise about his choice" | Diphthong pronunciation |
| `spelling` | "Their business received eight pieces" | Commonly confused words |
| `stress` | "REcord vs reCORD, PERmit vs perMIT" | Word stress patterns |

---

## Test Suite 3: Session Saving & Retrieval

### 3.1 Save Practice Session
**Component:** Practice flow + `/api/sessions` POST

**Steps:**
1. Complete full practice flow (record → transcribe → feedback)
2. Verify auto-save triggers after feedback is received
3. Check browser console for API call status

**Expected Results:**
- ✅ POST request to `/api/sessions` succeeds (201 status)
- ✅ Response includes session ID
- ✅ All fields saved correctly:
  - `prompt_id`
  - `expected_text`
  - `prompt_category`
  - `transcription`
  - `transcription_confidence`
  - `audio_duration_seconds`
  - `clarity_score`
  - `pronunciation_issues`
  - `pacing_analysis`
  - `raw_feedback`

---

### 3.2 View Session History
**Component:** History page + `/api/sessions` GET

**Steps:**
1. Navigate to `/history` page
2. View list of past practice sessions
3. Test pagination controls
4. Test sorting options

**Expected Results:**
- ✅ Sessions display in reverse chronological order (newest first)
- ✅ Each session shows:
  - Date/time
  - Prompt category
  - Clarity score
  - Truncated transcription
- ✅ Pagination works (limit=10 default)
- ✅ "Load More" or page navigation functions
- ✅ Empty state message if no sessions exist

**Test Cases:**
- No sessions: "Start practicing to see your history"
- 1-10 sessions: All display on one page
- 11+ sessions: Pagination appears

---

### 3.3 View Individual Session
**Component:** Session detail view + `/api/sessions/[id]` GET

**Steps:**
1. Click on a session from history list
2. View full session details

**Expected Results:**
- ✅ Full feedback displays
- ✅ All pronunciation issues listed
- ✅ Pacing analysis visible
- ✅ Timestamp accurate
- ✅ "Practice Again" button with same prompt

---

### 3.4 Delete Session
**Component:** Session actions + `/api/sessions/[id]` DELETE

**Steps:**
1. Navigate to session detail or history page
2. Click "Delete" button
3. Confirm deletion (if confirmation modal exists)

**Expected Results:**
- ✅ DELETE request succeeds
- ✅ Session removed from list immediately
- ✅ Toast/notification confirms deletion
- ✅ Redirect back to history page

---

## Test Suite 4: Error Handling

### 4.1 Network Errors

**Test Scenarios:**
1. **Offline Mode**
   - Disable internet connection
   - Attempt to record and submit
   - Expected: User-friendly error message

2. **Slow Network**
   - Throttle network to 3G speed (Chrome DevTools)
   - Submit recording
   - Expected: Loading indicators, eventually completes or times out gracefully

3. **API Down**
   - Expected: "Service temporarily unavailable" message

---

### 4.2 Authentication Errors

**Test Scenarios:**
1. **Not Logged In**
   - Clear cookies/local storage
   - Try to access `/practice`
   - Expected: Redirect to login page

2. **Expired Session**
   - Let session expire (or manually delete auth token)
   - Try to submit recording
   - Expected: 401 error → prompt to log in again

---

### 4.3 Validation Errors

**Test Scenarios:**
1. **Audio File Too Large**
   - Record very long audio (shouldn't happen with 30s limit, but test manually)
   - Expected: Validation error before upload

2. **Invalid Audio Format**
   - Manually try to upload .mp3 file (if recorder produces .webm)
   - Expected: "Unsupported format" error

3. **Missing Required Fields**
   - Use browser DevTools to modify API request, remove required fields
   - Expected: 400 Bad Request with specific error message

---

## Test Suite 5: Integration & User Flow

### 5.1 Complete End-to-End Flow

**Happy Path:**
1. User logs in
2. Navigates to practice page
3. Selects "TH Sounds" category
4. Chooses prompt: "The weather is nice today"
5. Grants microphone permission
6. Records audio reading the prompt
7. Stops recording after 8 seconds
8. Waits for transcription (2-5 seconds)
9. Receives AI feedback (5-10 seconds)
10. Views clarity score and pronunciation tips
11. Session auto-saves
12. Clicks "Practice Again" with new prompt
13. Completes 2-3 more sessions
14. Navigates to `/history`
15. Views past sessions
16. Clicks on first session to see details
17. Deletes a practice session
18. Navigates to `/progress` to see improvement trends

**Expected Total Time:** 5-10 minutes

---

### 5.2 Multi-Device Testing

**Devices to Test:**
- [ ] Chrome Desktop (Mac/Windows)
- [ ] Safari Desktop (Mac)
- [ ] Firefox Desktop
- [ ] Chrome Mobile (Android)
- [ ] Safari Mobile (iOS)
- [ ] Edge Desktop

**Focus Areas:**
- Microphone permissions flow
- Audio recording quality
- MediaRecorder API compatibility
- UI responsiveness
- Touch interactions (mobile)

---

## Test Suite 6: Performance & Cost

### 6.1 API Response Times

**Benchmarks:**
- Transcription (`/api/transcribe`): 2-10 seconds (depends on audio length)
- Feedback (`/api/feedback`): 3-15 seconds (Claude Opus processing)
- Session save (`/api/sessions` POST): < 1 second
- Session fetch (`/api/sessions` GET): < 500ms

**How to Measure:**
- Check Network tab in browser DevTools
- Look at API response times
- Note any requests taking > 30 seconds (timeout risk)

---

### 6.2 Cost Monitoring

**Track Usage:**
1. **Deepgram:** Monitor in Deepgram console
   - Cost per minute of audio transcribed
   - Total minutes used

2. **Anthropic Claude:** Monitor in Anthropic console
   - Input tokens (prompt + transcription)
   - Output tokens (feedback response)
   - Cost per API call (~$0.01-0.05 per session with Opus)

3. **Supabase:** Monitor database usage
   - Number of practice sessions stored
   - Database size

---

## Test Suite 7: Accessibility & UX

### 7.1 Keyboard Navigation
- [ ] Tab through all interactive elements
- [ ] Start/stop recording with keyboard (if shortcuts exist)
- [ ] Navigate history with keyboard
- [ ] All buttons accessible via keyboard

### 7.2 Screen Reader Support
- [ ] Test with VoiceOver (Mac) or NVDA (Windows)
- [ ] Recording status announced
- [ ] Feedback results readable
- [ ] Error messages announced

### 7.3 Visual Feedback
- [ ] Clear loading states during API calls
- [ ] Progress indicators for recording
- [ ] Error messages highly visible
- [ ] Success confirmation for saves

---

## Test Checklist Summary

### Critical Path (Must Test)
- [ ] Record audio successfully
- [ ] Transcription returns accurate text
- [ ] Feedback generated with all sections
- [ ] Session saves to database
- [ ] History page displays sessions
- [ ] User can delete sessions

### Important (Should Test)
- [ ] All 8 prompt categories work
- [ ] Error messages user-friendly
- [ ] Microphone permission flow smooth
- [ ] Loading states clear
- [ ] Mobile devices work

### Nice to Have (Could Test)
- [ ] Performance under slow network
- [ ] Multiple sessions in quick succession
- [ ] Different browsers
- [ ] Screen reader compatibility
- [ ] Keyboard-only navigation

---

## Bug Reporting Template

When you find issues, document them like this:

```
**Issue:** [Brief description]
**Severity:** Critical / High / Medium / Low
**Steps to Reproduce:**
1.
2.
3.

**Expected:** [What should happen]
**Actual:** [What actually happened]
**Browser:** Chrome 120 / Safari 17 / etc.
**Console Errors:** [Any errors in browser console]
**Screenshots:** [If applicable]
```

---

## Testing Tools

### Browser DevTools
- **Network Tab:** Monitor API calls, response times
- **Console:** Check for JavaScript errors
- **Application Tab:** Inspect cookies, local storage, service workers

### Browser Extensions
- **React DevTools:** Inspect component state
- **Redux DevTools:** If using Redux/Zustand
- **Lighthouse:** Check performance, accessibility scores

### Manual Testing Aids
- **Chrome Device Mode:** Test mobile responsive design
- **Network Throttling:** Simulate slow connections
- **Microphone Input:** Use headset for consistent audio quality

---

## Success Criteria

Phase D API routes are considered fully tested when:

- ✅ All Critical Path tests pass
- ✅ No console errors during happy path flow
- ✅ Error handling tested for at least 5 scenarios
- ✅ At least 2 different browsers tested
- ✅ Mobile testing completed on 1 device (iOS or Android)
- ✅ Session data persists correctly in database
- ✅ API response times within acceptable ranges
- ✅ All 8 prompt categories tested with real audio

---

## Next Steps After Testing

Once testing is complete:
1. Document any bugs found and prioritize fixes
2. Create a list of UX improvements discovered during testing
3. Consider adding automated tests (Jest, Playwright)
4. Move to Phase E: Progress tracking and analytics
5. Optimize slow API calls if needed
6. Add rate limiting to prevent API cost overruns

---

**Happy Testing! 🚀**
