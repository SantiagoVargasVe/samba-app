import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const GOOGLE_TTS_API_KEY = Deno.env.get('GOOGLE_TTS_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { card_id, text, language = 'pt-BR' } = await req.json();

    if (!card_id || !text) {
      return new Response(
        JSON.stringify({ error: 'card_id and text are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1. Generate SHA-256 hash for cache key
    const hashInput = `${text}|${language}`;
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(hashInput));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const textHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    // 2. Check tts_cache for existing audio
    const { data: cached } = await supabase
      .from('tts_cache')
      .select('storage_path')
      .eq('text_hash', textHash)
      .single();

    if (cached) {
      // Cache hit — update the vocabulary card and return
      await supabase
        .from('vocabulary_cards')
        .update({
          tts_audio_path: cached.storage_path,
          tts_status: 'ready',
        })
        .eq('id', card_id);

      return new Response(
        JSON.stringify({ status: 'ready', path: cached.storage_path, cached: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Mark card as generating
    await supabase
      .from('vocabulary_cards')
      .update({ tts_status: 'generating' })
      .eq('id', card_id);

    // 4. Call Google Cloud TTS API
    const voiceName = language === 'pt-BR' ? 'pt-BR-Standard-A' : 'es-US-Standard-A';
    const ttsResponse = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${GOOGLE_TTS_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { text },
          voice: {
            languageCode: language,
            name: voiceName,
          },
          audioConfig: {
            audioEncoding: 'MP3',
            sampleRateHertz: 24000,
            speakingRate: 0.9, // Slightly slower for learners
          },
        }),
      }
    );

    if (!ttsResponse.ok) {
      const errorBody = await ttsResponse.text();
      console.error('Google TTS error:', errorBody);

      await supabase
        .from('vocabulary_cards')
        .update({ tts_status: 'error' })
        .eq('id', card_id);

      return new Response(
        JSON.stringify({ error: 'TTS generation failed', details: errorBody }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const ttsData = await ttsResponse.json();
    const audioContent = ttsData.audioContent; // base64-encoded MP3

    // 5. Upload MP3 to Supabase Storage
    const storagePath = `${textHash}.mp3`;
    const audioBuffer = Uint8Array.from(atob(audioContent), c => c.charCodeAt(0));

    const { error: uploadError } = await supabase.storage
      .from('tts-audio')
      .upload(storagePath, audioBuffer, {
        contentType: 'audio/mpeg',
        upsert: true,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      await supabase
        .from('vocabulary_cards')
        .update({ tts_status: 'error' })
        .eq('id', card_id);

      return new Response(
        JSON.stringify({ error: 'Storage upload failed' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 6. Insert into tts_cache
    await supabase
      .from('tts_cache')
      .upsert({
        text_hash: textHash,
        storage_path: storagePath,
        text_content: text,
      });

    // 7. Update vocabulary card
    await supabase
      .from('vocabulary_cards')
      .update({
        tts_audio_path: storagePath,
        tts_status: 'ready',
      })
      .eq('id', card_id);

    return new Response(
      JSON.stringify({ status: 'ready', path: storagePath, cached: false }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('TTS function error:', err);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
