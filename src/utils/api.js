// ============================================================================
// HealthDriver — OpenAI API Integration
// ============================================================================
// 🔑 DROP YOUR OPENAI API KEY BELOW
// ============================================================================

const OPENAI_API_KEY = 'YOUR_OPENAI_API_KEY_HERE';

// ============================================================================
// Step 1: Transcribe audio using OpenAI Whisper API
// ============================================================================
export async function transcribeAudio(audioUri) {
  const formData = new FormData();

  // Expo Audio records as .m4a by default
  formData.append('file', {
    uri: audioUri,
    type: 'audio/m4a',
    name: 'recording.m4a',
  });
  formData.append('model', 'whisper-1');
  formData.append('language', 'en');

  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('Whisper API error:', errorBody);
    throw new Error(`Whisper transcription failed: ${response.status}`);
  }

  const data = await response.json();
  return data.text;
}

// ============================================================================
// Step 2: Structure transcription into medical JSON using GPT-4o-mini
// ============================================================================
export async function structureTranscription(transcriptionText, patient) {
  const systemPrompt = `You are a medical AI scribe for an emergency triage system called HealthDriver.

Your job is to take a raw voice transcription from a patient experiencing a medical crisis and structure it into a standardized pre-arrival medical brief.

The patient's known profile:
- Patient ID: ${patient.id}
- Known Conditions: ${patient.conditions.join(', ')}
- Blood Type: ${patient.bloodType}

You MUST respond with ONLY valid JSON in this exact schema, no markdown, no explanation:

{
  "patient_id": "${patient.id}",
  "known_conditions": ${JSON.stringify(patient.conditions)},
  "chief_complaint": "<Summarize the patient's complaint in one professional medical sentence>",
  "severity_flag": "<One of: LOW - ROUTINE, MODERATE - PRIORITY, HIGH - IMMEDIATE TRIAGE>",
  "recommended_specialist": "<Specialist recommendation based on symptoms>",
  "eta_minutes": <10 for HIGH, 15 for MODERATE, 20 for LOW>
}

Severity Rules:
- HIGH - IMMEDIATE TRIAGE: Life-threatening, urgent symptoms (e.g. hypoglycemia, chest pain, stroke signs)
- MODERATE - PRIORITY: Serious but stable (e.g. persistent vomiting, high fever)
- LOW - ROUTINE: Non-urgent, monitoring needed (e.g. mild headache, minor wound)`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Here is the patient's voice transcription during a medical emergency:\n\n"${transcriptionText}"`,
        },
      ],
      temperature: 0.1,  // Low temp = deterministic structured output (SKILL_openai_integration)
      max_tokens: 400,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('GPT API error:', errorBody);
    throw new Error(`GPT structuring failed: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content.trim();

  // Parse the JSON response — strip markdown code fences if present
  let cleanContent = content;
  if (cleanContent.startsWith('```')) {
    cleanContent = cleanContent
      .replace(/^```(?:json)?\s*\n?/, '')
      .replace(/\n?```\s*$/, '');
  }

  try {
    return JSON.parse(cleanContent);
  } catch (e) {
    console.error('Failed to parse GPT response:', cleanContent);
    throw new Error('AI returned invalid JSON structure');
  }
}

// ============================================================================
// Step 3: Simulate SMS dispatch to hospital (mock for hackathon)
// ============================================================================
function dispatchViaSMS(payload, hospital) {
  // In production: call Twilio, Africa's Talking, or Termii API here.
  // For hackathon demo, we log the "dispatch" and return success.
  console.log(`\n🚨 DISPATCHING TO ${hospital.name} — ${hospital.department}`);
  console.log('📋 MEDICAL PAYLOAD:', JSON.stringify(payload, null, 2));
  console.log(`📱 SMS TARGET: ${hospital.phone}\n`);
  return { success: true, timestamp: new Date().toISOString() };
}

// ============================================================================
// Full pipeline: Record → Transcribe → Structure → Dispatch
// ============================================================================
export async function processAudioToMedicalBrief(audioUri, patient, hospital) {
  // Step 1: Transcribe
  const transcription = await transcribeAudio(audioUri);
  console.log('📝 Transcript:', transcription);

  // Step 2: Structure into medical payload
  const medicalPayload = await structureTranscription(transcription, patient);

  // Step 3: Dispatch to hospital
  if (hospital) {
    dispatchViaSMS(medicalPayload, hospital);
  }

  return {
    transcription,
    medicalPayload,
  };
}

// ============================================================================
// Mock version for testing without API key
// ============================================================================
export async function processAudioMock() {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 3000));

  const transcription =
    'I am feeling very dizzy and confused right now. My blood sugar might be low, I haven\'t eaten anything since yesterday evening. My hands are shaking and I feel very weak. I think I might pass out.';

  const medicalPayload = {
    patient_id: 'AUTH_123',
    known_conditions: ['Diabetes Type 2'],
    chief_complaint:
      'Patient reporting dizziness, confusion, and tremors with suspected hypoglycemia secondary to prolonged fasting since previous evening.',
    severity_flag: 'HIGH - IMMEDIATE TRIAGE',
    recommended_specialist: 'Endocrinologist / ER Attending',
    eta_minutes: 15,
  };

  return { transcription, medicalPayload };
}

// ============================================================================
// Determine which pipeline to use based on API key presence
// ============================================================================
export function isApiKeyConfigured() {
  return (
    OPENAI_API_KEY &&
    OPENAI_API_KEY !== 'YOUR_OPENAI_API_KEY_HERE' &&
    OPENAI_API_KEY.startsWith('sk-')
  );
}
