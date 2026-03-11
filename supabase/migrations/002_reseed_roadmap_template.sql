-- ============================================================
-- SEED: 1-Year Science-Based Language Learning Roadmap
-- Based on Krashen (Comprehensible Input), Swain (Output Hypothesis),
-- Ebbinghaus (Spaced Repetition), and Cognitive Psychology
-- Goal: Beginner → B2 in 12 months (~45-60 min/day)
-- ============================================================

-- Clear existing template data (cascades to phases, stages, tasks)
TRUNCATE TABLE roadmap_templates CASCADE;

-- ============================================================
-- ROADMAP TEMPLATE
-- ============================================================
INSERT INTO roadmap_templates (id, language, title, description, total_phases)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'pt-BR',
  'Brazilian Portuguese: Beginner to B2 in 12 Months',
  'A science-based roadmap using Krashen Comprehensible Input, Swain Output Hypothesis, Ebbinghaus Spaced Repetition, and cognitive psychology. Goal: ~45-60 min/day → B2 level in 12 months. Core daily structure: 25-40 min Input + 10-15 min SRS + 10-20 min Output.',
  4
);

-- ============================================================
-- PHASE 1 (Months 1–3): Build the Foundation
-- ============================================================
INSERT INTO phase_templates (id, roadmap_template_id, phase_number, title, description, cognitive_objective, linguistic_objective, target_hours, duration_weeks, exit_criteria, order_index)
VALUES (
  '22222222-0001-0000-0000-000000000001',
  '11111111-1111-1111-1111-111111111111',
  1,
  'Phase 1: Build the Foundation',
  'Survival communication. Learn pronunciation early, master the 1000 most frequent words, and absorb sentence patterns through comprehensible input. 20 min beginner input + 10 min SRS + 10 min shadowing daily.',
  'Establish phonological representations of Portuguese. Prevent fossilization of pronunciation errors. Build procedural memory for high-frequency patterns through daily repetition.',
  'Understand basic sentences and handle everyday interactions. Produce and comprehend 1000+ high-frequency words. Handle greetings, introductions, ordering food, asking directions.',
  90,
  12,
  '{"min_completion_pct": 70, "min_category_scores": {"pronunciation": 65, "listening": 60, "vocabulary": 60, "grammar": 50, "speaking": 50, "reflection": 0, "review": 0}, "min_consecutive_days": 5, "mastery_threshold": 60}',
  1
);

-- ============================================================
-- PHASE 2 (Months 4–6): Expand Communication
-- ============================================================
INSERT INTO phase_templates (id, roadmap_template_id, phase_number, title, description, cognitive_objective, linguistic_objective, target_hours, duration_weeks, exit_criteria, order_index)
VALUES (
  '22222222-0002-0000-0000-000000000001',
  '11111111-1111-1111-1111-111111111111',
  2,
  'Phase 2: Expand Communication',
  'Comfortable everyday conversations. 30 min intermediate input + 10-15 min SRS (phrases over single words) + 15 min speaking/writing daily. 2 conversations per week + 1 journal entry.',
  'Shift from phoneme-level to sentence-level processing. Build syntactic parser through increased comprehensible input. Begin procedural knowledge for common sentence frames and collocations.',
  'Comfortable everyday conversations. Handle daily life topics. Read graded readers. Understand show with target language subtitles. Topic-based vocabulary at A2–B1 level.',
  90,
  12,
  '{"min_completion_pct": 70, "min_category_scores": {"pronunciation": 70, "listening": 70, "vocabulary": 70, "grammar": 65, "speaking": 65, "reflection": 0, "review": 0}, "min_consecutive_days": 5, "mastery_threshold": 68}',
  2
);

-- ============================================================
-- PHASE 3 (Months 7–9): Develop Fluency
-- ============================================================
INSERT INTO phase_templates (id, roadmap_template_id, phase_number, title, description, cognitive_objective, linguistic_objective, target_hours, duration_weeks, exit_criteria, order_index)
VALUES (
  '22222222-0003-0000-0000-000000000001',
  '11111111-1111-1111-1111-111111111111',
  3,
  'Phase 3: Develop Fluency',
  'Thinking in the language. Authentic native media without subtitles. 3+ conversations per week. Extended writing. Begin to reduce mental translation. Push through the intermediate plateau.',
  'Develop automatic retrieval of high-frequency patterns. Build discourse-level competence (turn-taking, repair strategies). Reduce L1 interference. Approach thinking in Portuguese.',
  'Hold 20-30 min conversations on varied topics. Understand podcasts and videos at natural speed. Read news articles. Write coherent paragraphs and short essays. Vocabulary 2000+ words.',
  90,
  12,
  '{"min_completion_pct": 65, "min_category_scores": {"pronunciation": 75, "listening": 75, "vocabulary": 75, "grammar": 70, "speaking": 75, "reflection": 0, "review": 0}, "min_consecutive_days": 4, "mastery_threshold": 72}',
  3
);

-- ============================================================
-- PHASE 4 (Months 10–12): Refinement
-- ============================================================
INSERT INTO phase_templates (id, roadmap_template_id, phase_number, title, description, cognitive_objective, linguistic_objective, target_hours, duration_weeks, exit_criteria, order_index)
VALUES (
  '22222222-0004-0000-0000-000000000001',
  '11111111-1111-1111-1111-111111111111',
  4,
  'Phase 4: Refinement',
  'Confident and nuanced usage. Engage with culture, humor, slang, regional variation. Reduce reliance on mental translation. Develop a Portuguese-speaking identity.',
  'Consolidate implicit knowledge. Develop metalinguistic awareness. Build cultural schemas. Reduce L1 transfer. Approach native-like prosody and cultural fluency.',
  'Participate confidently in social gatherings. Understand movies, series, music. Read literature. Vocabulary 4000+ words. Negotiate meaning in complex discussions. B2 level.',
  90,
  12,
  '{"min_completion_pct": 60, "min_category_scores": {"pronunciation": 80, "listening": 80, "vocabulary": 80, "grammar": 75, "speaking": 80, "reflection": 0, "review": 0}, "min_consecutive_days": 4, "mastery_threshold": 78}',
  4
);

-- ============================================================
-- PHASE 1 STAGES (Months 1–3, 12 weeks / 3 stages per month)
-- ============================================================

-- Month 1: Pronunciation & Survival Phrases
INSERT INTO stage_templates (id, phase_template_id, title, description, week_number, is_review_week, is_recovery_variant, order_index) VALUES
('33333333-0101-0000-0000-000000000001', '22222222-0001-0000-0000-000000000001',
 'Month 1, Week 1–2: Sound System & First Words',
 'Master Portuguese phonemes that differ from English/Spanish: nasal vowels (ã, õ, ão), palatal d/t before i, sibilants. Learn 100 survival words. Begin Anki SRS.',
 1, false, false, 1),
('33333333-0102-0000-0000-000000000001', '22222222-0001-0000-0000-000000000001',
 'Month 1, Week 3–4: Survival Phrases & Prosody',
 'Learn 50 survival phrases. Master Portuguese stress-timed rhythm vs Spanish syllable-timed. First weekly conversation (15–20 min). First written text (~100 words).',
 3, false, false, 2),
('33333333-0103-0000-0000-000000000001', '22222222-0001-0000-0000-000000000001',
 'Month 2, Week 5–6: Basic Sentence Patterns',
 'Absorb ser/estar/ter, present tense, question formation through input. Grammar emerges from comprehension, not rule memorization. 200+ words in SRS.',
 5, false, false, 3),
('33333333-0104-0000-0000-000000000001', '22222222-0001-0000-0000-000000000001',
 'Month 2, Week 7–8: Daily Life Vocabulary',
 'Vocabulary for home, food, transport, work. Past tense through storytelling input. Continue weekly conversations and written texts.',
 7, false, false, 4),
('33333333-0105-0000-0000-000000000001', '22222222-0001-0000-0000-000000000001',
 'Month 3, Week 9–10: Comprehensible Input Push',
 'Increase input volume. Beginner podcasts, graded readers level 1. 500+ words in SRS. Weekly speaking recordings. Grammar through pattern noticing.',
 9, false, false, 5),
('33333333-0106-0000-0000-000000000001', '22222222-0001-0000-0000-000000000001',
 'Month 3, Week 11–12: Phase 1 Consolidation',
 'Review all Phase 1 material. Retrieval practice on 1000 words. Self-assessment recording. Prepare for Phase 2.',
 11, true, false, 6),
('33333333-01a1-0000-0000-000000000001', '22222222-0001-0000-0000-000000000001',
 'Recovery: Foundation Reset',
 'Reduced load. Focus only on enjoyable input and pronunciation. Rebuild momentum with small wins.',
 0, false, true, 99);

-- ============================================================
-- PHASE 2 STAGES (Months 4–6)
-- ============================================================

INSERT INTO stage_templates (id, phase_template_id, title, description, week_number, is_review_week, is_recovery_variant, order_index) VALUES
('33333333-0201-0000-0000-000000000001', '22222222-0002-0000-0000-000000000001',
 'Month 4, Week 1–2: Intermediate Input Flood',
 'Step up to intermediate content: learner podcasts, simple YouTube channels. Phrases over single words in SRS. First conversations with a tutor/language exchange.',
 1, false, false, 1),
('33333333-0202-0000-0000-000000000001', '22222222-0002-0000-0000-000000000001',
 'Month 4, Week 3–4: Graded Readers & Writing',
 'Begin graded readers level 2. Start journaling in Portuguese (200 words/week). 2 conversations per week. Topic vocabulary: work and relationships.',
 3, false, false, 2),
('33333333-0203-0000-0000-000000000001', '22222222-0002-0000-0000-000000000001',
 'Month 5, Week 1–2: Show with Target Language Subtitles',
 'Begin watching a simple show with Portuguese subtitles (not English). Note new expressions. Continue 2 conversations/week. Journal 200–300 words/week.',
 5, false, false, 3),
('33333333-0204-0000-0000-000000000001', '22222222-0002-0000-0000-000000000001',
 'Month 5, Week 3–4: Speaking Expansion',
 'Extend conversation sessions to 20 min. Introduce new topics: travel, opinions, culture. Write about what you watched or read. Collocations and phrases in SRS.',
 7, false, false, 4),
('33333333-0205-0000-0000-000000000001', '22222222-0002-0000-0000-000000000001',
 'Month 6, Week 1–2: Topic-Based Vocabulary Sprint',
 'Deep dive into 3 topic areas you care about (food, sports, music, etc.). Read articles, watch videos, discuss in conversations. Add 200+ topic words to SRS.',
 9, false, false, 5),
('33333333-0206-0000-0000-000000000001', '22222222-0002-0000-0000-000000000001',
 'Month 6, Week 3–4: Phase 2 Consolidation',
 'Review all Phase 2 material. Extended conversation session. Write a 300-word journal entry. Prepare for Phase 3 authentic media.',
 11, true, false, 6),
('33333333-02a1-0000-0000-000000000001', '22222222-0002-0000-0000-000000000001',
 'Recovery: Enjoyable Input Reset',
 'Only enjoyable activities: watch something you like, music, light reading. No pressure on production.',
 0, false, true, 99);

-- ============================================================
-- PHASE 3 STAGES (Months 7–9)
-- ============================================================

INSERT INTO stage_templates (id, phase_template_id, title, description, week_number, is_review_week, is_recovery_variant, order_index) VALUES
('33333333-0301-0000-0000-000000000001', '22222222-0003-0000-0000-000000000001',
 'Month 7, Week 1–2: Authentic Media Introduction',
 'Attempt native content without subtitles. Authentic podcasts, news clips. Accept not understanding everything — focus on global comprehension. Increase to 3 conversations/week.',
 1, false, false, 1),
('33333333-0302-0000-0000-000000000001', '22222222-0003-0000-0000-000000000001',
 'Month 7, Week 3–4: Extended Output',
 'Push conversation length to 25+ min. Introduce monologue practice (describe, narrate, argue). Self-recording and review. Write 300+ word entries.',
 3, false, false, 2),
('33333333-0303-0000-0000-000000000001', '22222222-0003-0000-0000-000000000001',
 'Month 8, Week 1–2: Immersion Acceleration',
 'Watch episodes without subtitles. Listen to native podcasts as main input source. Use Portuguese for any hobby you have. Notice when you start thinking in Portuguese.',
 5, false, false, 3),
('33333333-0304-0000-0000-000000000001', '22222222-0003-0000-0000-000000000001',
 'Month 8, Week 3–4: Error Correction Focus',
 'Identify your most persistent errors from recordings. Deliberate practice on problem areas (e.g. subjunctive, ser/estar, nasal vowels). Targeted drills.',
 7, false, false, 4),
('33333333-0305-0000-0000-000000000001', '22222222-0003-0000-0000-000000000001',
 'Month 9, Week 1–2: Discourse-Level Skills',
 'Practice discourse: turn-taking, repair strategies (asking for repetition, clarification), topic management. Write short essays 400+ words. Read news articles.',
 9, false, false, 5),
('33333333-0306-0000-0000-000000000001', '22222222-0003-0000-0000-000000000001',
 'Month 9, Week 3–4: Phase 3 Mastery Check',
 'Full review. 30-min conversation on a topic you choose. Write and record a 5-min monologue without preparation. Assess thinking-in-Portuguese frequency.',
 11, true, false, 6),
('33333333-03a1-0000-0000-000000000001', '22222222-0003-0000-0000-000000000001',
 'Recovery: Pleasure Immersion',
 'Only enjoyable native content. No structured practice. Let the brain consolidate. Rebuild intrinsic motivation.',
 0, false, true, 99);

-- ============================================================
-- PHASE 4 STAGES (Months 10–12)
-- ============================================================

INSERT INTO stage_templates (id, phase_template_id, title, description, week_number, is_review_week, is_recovery_variant, order_index) VALUES
('33333333-0401-0000-0000-000000000001', '22222222-0004-0000-0000-000000000001',
 'Month 10, Week 1–2: Cultural Deep Dive',
 'Brazilian music, film, literature. Cultural context for language. Regional accents: São Paulo, Rio, Northeast. Humor and wordplay.',
 1, false, false, 1),
('33333333-0402-0000-0000-000000000001', '22222222-0004-0000-0000-000000000001',
 'Month 10, Week 3–4: Slang & Informal Register',
 'Gíria, memes, WhatsApp Portuguese, informal vs formal registers. Watch Brazilian stand-up comedy. Understand cultural references.',
 3, false, false, 2),
('33333333-0403-0000-0000-000000000001', '22222222-0004-0000-0000-000000000001',
 'Month 11, Week 1–2: Complex Opinions & Debate',
 'Express nuanced opinions. Debate topics: politics, culture, ethics. Subjunctive in opinion expressions. Write argumentative essays 500+ words.',
 5, false, false, 3),
('33333333-0404-0000-0000-000000000001', '22222222-0004-0000-0000-000000000001',
 'Month 11, Week 3–4: Professional & Academic Register',
 'Formal writing, business vocabulary, academic reading. Email writing. Complex sentence structures. Reduce gaps between written and spoken competence.',
 7, false, false, 4),
('33333333-0405-0000-0000-000000000001', '22222222-0004-0000-0000-000000000001',
 'Month 12, Week 1–2: Identity & Native Interaction',
 'Seek out Brazilian communities or events. Think of yourself as a Portuguese speaker. Reduce conscious effort in comprehension and production.',
 9, false, false, 5),
('33333333-0406-0000-0000-000000000001', '22222222-0004-0000-0000-000000000001',
 'Month 12, Week 3–4: B2 Assessment & Maintenance Plan',
 'Final comprehensive assessment. Record a 10-min free conversation. Write a 600-word essay. Plan your long-term maintenance strategy.',
 11, true, false, 6),
('33333333-04a1-0000-0000-000000000001', '22222222-0004-0000-0000-000000000001',
 'Recovery: Identity Immersion',
 'Do something you genuinely enjoy in Portuguese. No study pressure. This is your language now.',
 0, false, true, 99);

-- ============================================================
-- TASK TEMPLATES: PHASE 1, STAGE 1 (Month 1, Week 1–2)
-- Daily: 20 min input + 10 min SRS + 10 min shadowing
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
-- PRONUNCIATION (10 min/day, every day)
('44444444-0101-0001-0000-000000000001', '33333333-0101-0000-0000-000000000001',
 'pronunciation', 'Shadowing Practice',
 'Shadow a native speaker for 10 minutes. Focus on rhythm and intonation first, then nasal vowels (ã, õ, ão). Use any beginner Portuguese audio. Exaggerate the sounds.',
 10, true, false, 0, 1.0, 1,
 'Ericsson deliberate practice: shadowing builds procedural articulatory memory. Nasal vowels are the #1 area of L1 transfer errors.'),

-- LISTENING / INPUT (20 min/day, every day)
('44444444-0101-0002-0000-000000000001', '33333333-0101-0000-0000-000000000001',
 'listening', 'Comprehensible Input (Beginner)',
 'Listen to beginner Portuguese podcast or video (PortuguesePod101, Semantica Portuguese, or Brazilian Portuguese for Beginners YouTube). Content should be ~80% comprehensible. Relax and absorb.',
 20, true, false, 0, 1.0, 2,
 'Krashen i+1: input slightly above current level drives acquisition. 80% comprehension is the sweet spot.'),

-- VOCABULARY / SRS (10 min/day, every day)
('44444444-0101-0003-0000-000000000001', '33333333-0101-0000-0000-000000000001',
 'vocabulary', 'Spaced Repetition (SRS) Review',
 'Review due cards and add 10 new high-frequency words. Use Anki or any SRS app. Focus on the 1000 most common Brazilian Portuguese words. Include example sentences on cards.',
 10, true, false, 0, 1.0, 3,
 'Ebbinghaus forgetting curve + Cepeda spaced repetition: reviewing at optimal intervals maximizes retention with minimal time.'),

-- GRAMMAR (5 min/day, every day — pattern noticing only)
('44444444-0101-0004-0000-000000000001', '33333333-0101-0000-0000-000000000001',
 'grammar', 'Pattern Noticing',
 'Read 3–5 simple Portuguese sentences from today''s listening. Identify patterns: gender agreement, verb conjugation, ser vs estar. Do NOT memorize rules. Just notice.',
 5, false, false, 0, 0.8, 4,
 'Krashen: grammar is acquired through comprehensible input, not rule memorization. Schmidt noticing hypothesis: conscious noticing of forms in input accelerates acquisition.'),

-- WEEKLY REVIEW (Sunday)
('44444444-0101-0005-0000-000000000001', '33333333-0101-0000-0000-000000000001',
 'review', 'Weekly Retrieval Practice',
 'Without notes: write all words learned this week, record a 2-min introduction in Portuguese, list 5 sounds that are still difficult for you. Check your answers afterward.',
 20, true, false, 7, 1.5, 5,
 'Testing effect (Roediger & Karpicke): retrieval practice strengthens memory more than re-studying. Effortful recall is the mechanism.'),

-- WEEKLY REFLECTION (Sunday)
('44444444-0101-0006-0000-000000000001', '33333333-0101-0000-0000-000000000001',
 'reflection', 'Weekly Reflection',
 'Write briefly: What felt easy this week? What was hard? What will you focus on next week? Rate your confidence 1–10 in pronunciation, listening, vocabulary.',
 10, false, false, 7, 0.5, 6,
 'Metacognitive research: self-reflection improves learning strategy selection and maintains motivation.');

-- ============================================================
-- TASK TEMPLATES: PHASE 1, STAGE 2 (Month 1, Week 3–4)
-- Daily: 20 min input + 10 min SRS + 10 min shadowing
-- Weekly: 1 conversation (15–20 min) + 1 written text (~100 words)
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0102-0001-0000-000000000001', '33333333-0102-0000-0000-000000000001',
 'pronunciation', 'Prosody Shadowing',
 'Shadow a 10-min audio focusing on Portuguese rhythm. Portuguese is stress-timed (like English) — very different from Spanish syllable-timing. Exaggerate the stressed syllables.',
 10, true, false, 0, 1.0, 1,
 'Prosody is acquired early and affects comprehensibility more than individual phonemes. Ericsson: exaggeration builds awareness.'),

('44444444-0102-0002-0000-000000000001', '33333333-0102-0000-0000-000000000001',
 'listening', 'Survival Phrase Input',
 'Listen to audio of 50 survival phrases. Pause and repeat each one. Focus on real communicative phrases: "Pode repetir?", "Não entendi", "Como se diz...?".',
 20, true, false, 0, 1.0, 2,
 'Krashen i+1 with high-relevance context: survival phrases are immediately usable, which increases intake from input.'),

('44444444-0102-0003-0000-000000000001', '33333333-0102-0000-0000-000000000001',
 'vocabulary', 'SRS Review + Survival Phrases',
 'Review due cards + add 10 new survival phrases as cards. Include audio pronunciation on each card if your SRS app supports it.',
 10, true, false, 0, 1.0, 3,
 'Cepeda: phrase-level SRS cards build chunked knowledge faster than single-word cards.'),

('44444444-0102-0004-0000-000000000001', '33333333-0102-0000-0000-000000000001',
 'speaking', 'First Conversation (15–20 min)',
 'Schedule a 15–20 min conversation with a tutor (italki/Preply) or language exchange partner. Topic: introduce yourself. It''s okay to be bad — this is exposure, not performance.',
 20, true, false, 3, 1.2, 4,
 'Swain output hypothesis: producing language reveals gaps between intention and expression. Interaction is essential, not optional.'),

('44444444-0102-0005-0000-000000000001', '33333333-0102-0000-0000-000000000001',
 'speaking', 'Write Your First Text (100 words)',
 'Write ~100 words in Portuguese: describe yourself, your daily routine, or your city. Don''t worry about grammar — just produce. Check with a tool like LanguageTool afterward.',
 15, true, false, 5, 1.0, 5,
 'Swain: writing forces attention to form and reveals gaps in linguistic knowledge. 100 words is the beginner threshold.'),

('44444444-0102-0006-0000-000000000001', '33333333-0102-0000-0000-000000000001',
 'review', 'Weekly Retrieval Practice',
 'Recall all 50 survival phrases from memory. Record yourself using 10 of them in a natural context. How many can you produce fluently without thinking?',
 20, true, false, 7, 1.5, 6,
 'Retrieval practice: recall is more powerful than recognition for long-term retention.'),

('44444444-0102-0007-0000-000000000001', '33333333-0102-0000-0000-000000000001',
 'reflection', 'Weekly Reflection',
 'After your first conversation: what surprised you? What worked? What do you need to practice before next time? Update your confidence ratings.',
 10, false, false, 7, 0.5, 7,
 'Deliberate practice requires feedback and reflection. Post-conversation debriefs accelerate improvement.');

-- ============================================================
-- TASK TEMPLATES: PHASE 1, STAGE 3 (Month 2, Week 5–6)
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0103-0001-0000-000000000001', '33333333-0103-0000-0000-000000000001',
 'pronunciation', 'Connected Speech Shadowing',
 'Shadow a 10-min dialogue. Focus on how words link together: "tá bom" (está bom), "num" (em um), vowel reduction. Native speech sounds nothing like written Portuguese.',
 10, true, false, 0, 1.0, 1,
 'Connected speech phenomena must be learned separately from isolated pronunciation. Ericsson: move from isolated sounds to connected speech.'),

('44444444-0103-0002-0000-000000000001', '33333333-0103-0000-0000-000000000001',
 'listening', 'Comprehensible Input (Story Focus)',
 'Listen to a simple story in Portuguese. Comprehensible Input works best with narrative — stories are inherently engaging and provide rich contextual clues.',
 20, true, false, 0, 1.0, 2,
 'Krashen: narrative input is especially powerful. Stories provide redundant context that makes i+1 input more comprehensible.'),

('44444444-0103-0003-0000-000000000001', '33333333-0103-0000-0000-000000000001',
 'vocabulary', 'SRS Review + Verb Patterns',
 'Review due cards + add 10 verbs with their conjugations in a sentence (not a table). E.g. "Eu gosto de café" — learn verbs in context, not as isolated items.',
 10, true, false, 0, 1.0, 3,
 'Bjork desirable difficulty + contextual encoding: verbs learned in sentences are retained better than in conjugation tables.'),

('44444444-0103-0004-0000-000000000001', '33333333-0103-0000-0000-000000000001',
 'grammar', 'Pattern Noticing: Ser/Estar/Ter/Haver',
 'Find 10 sentences using ser, estar, ter, haver. Notice patterns — when is each used? Do not look up grammar rules. Trust the examples.',
 10, true, false, 0, 0.9, 4,
 'Krashen natural order hypothesis: these verbs are acquired in sequence through input. Forcing rules disrupts natural acquisition.'),

('44444444-0103-0005-0000-000000000001', '33333333-0103-0000-0000-000000000001',
 'speaking', 'Weekly Conversation (15–20 min)',
 'Second conversation of the month. Topic: your daily routine, your hobbies. Ask your partner questions using question words (o que, onde, quando, por que, como).',
 20, true, false, 3, 1.2, 5,
 'Interaction hypothesis (Long): negotiation of meaning in real conversation drives acquisition beyond input alone.'),

('44444444-0103-0006-0000-000000000001', '33333333-0103-0000-0000-000000000001',
 'speaking', 'Written Text: Describe Your Routine (100 words)',
 'Write ~100 words describing your daily routine. Use present tense verbs. Include times, activities, places. This is your output record — keep all your writings to track progress.',
 15, true, false, 5, 1.0, 6,
 'Swain: written output forces attention to form. Keeping a corpus of your writing lets you track your own development.'),

('44444444-0103-0007-0000-000000000001', '33333333-0103-0000-0000-000000000001',
 'review', 'Weekly Retrieval: Verbs & Phrases',
 'Without notes: conjugate 5 common verbs in a sentence, recall 20 vocabulary words, describe your routine orally for 2 minutes. Rate yourself on fluency and accuracy.',
 20, true, false, 7, 1.5, 7,
 'Interleaved retrieval practice across categories: harder, but produces much better long-term retention than blocked practice.'),

('44444444-0103-0008-0000-000000000001', '33333333-0103-0000-0000-000000000001',
 'reflection', 'Weekly Reflection',
 'How comfortable are you with conversations now vs Week 1? What grammar patterns are you noticing in input? Any sounds that are getting easier?',
 10, false, false, 7, 0.5, 8,
 'Metacognitive monitoring: tracking your own progress improves both motivation and learning strategy.');

-- ============================================================
-- TASK TEMPLATES: PHASE 1, STAGE 4 (Month 2, Week 7–8)
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0104-0001-0000-000000000001', '33333333-0104-0000-0000-000000000001',
 'pronunciation', 'Shadowing + Recording',
 'Shadow 10 min of audio, then record yourself saying the same passage. Compare your recording with the original. Focus on nasal vowels and word-final reductions.',
 10, true, false, 0, 1.0, 1,
 'Ericsson deliberate practice with feedback: self-comparison to a model is the most effective phonological training method.'),

('44444444-0104-0002-0000-000000000001', '33333333-0104-0000-0000-000000000001',
 'listening', 'Comprehensible Input + Notes',
 'Listen to 20 min of beginner Portuguese content. This time, write down 5 new words or phrases you encounter. Look them up and add them to your SRS.',
 20, true, false, 0, 1.0, 2,
 'Krashen + noticing: intentional word-harvesting from input combines natural acquisition with deliberate vocabulary expansion.'),

('44444444-0104-0003-0000-000000000001', '33333333-0104-0000-0000-000000000001',
 'vocabulary', 'SRS Review + Past Tense Phrases',
 'Review due cards + add 10 phrases in past tense. "Fui ao mercado", "Comi pizza", "Acordei tarde". Learn past tense through phrases, not paradigm tables.',
 10, true, false, 0, 1.0, 3,
 'Formulaic language research: past tense chunks like "eu fui" are acquired faster than paradigms and enable faster fluency.'),

('44444444-0104-0004-0000-000000000001', '33333333-0104-0000-0000-000000000001',
 'speaking', 'Conversation: Past Events (20 min)',
 'Talk about something that happened to you this week. Use past tense. It''s fine to struggle — your partner can help. Ask them about their week too.',
 20, true, false, 3, 1.2, 4,
 'Task-based learning: using past tense in a real communicative context accelerates implicit acquisition of the form.'),

('44444444-0104-0005-0000-000000000001', '33333333-0104-0000-0000-000000000001',
 'speaking', 'Written Text: Something That Happened (100 words)',
 'Write ~100 words about something that happened to you recently. Use past tense. Keep it simple — the goal is production, not perfection.',
 15, true, false, 5, 1.0, 5,
 'Output hypothesis: writing about personal experiences is highly motivating and creates strong memory traces.'),

('44444444-0104-0006-0000-000000000001', '33333333-0104-0000-0000-000000000001',
 'review', 'Interleaved Weekly Review',
 'Mix all categories: listen to 5 min of audio → write 5 words you heard → say them aloud → conjugate them in a sentence. Interleaving is harder but builds deeper connections.',
 25, true, false, 7, 1.5, 6,
 'Bjork interleaving: mixing practice types in a single session improves long-term retention and transfer vs blocked practice.'),

('44444444-0104-0007-0000-000000000001', '33333333-0104-0000-0000-000000000001',
 'reflection', 'Mid-Phase Check-In',
 'You are halfway through Phase 1. Honest self-assessment: are you getting comprehensible input daily? Are SRS reviews happening? What is your biggest obstacle right now?',
 10, false, false, 7, 0.5, 7,
 'Self-regulated learning: mid-phase check-ins help identify and correct strategy problems before they become habits.');

-- ============================================================
-- TASK TEMPLATES: PHASE 1, STAGE 5 (Month 3, Week 9–10)
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0105-0001-0000-000000000001', '33333333-0105-0000-0000-000000000001',
 'pronunciation', 'Speed Shadowing',
 'Shadow audio at 1.0x and then 1.1x speed. Building tolerance for slightly faster speech improves comprehension. Focus on the rhythm, not individual words.',
 10, true, false, 0, 1.0, 1,
 'Bjork desirable difficulty: slightly faster input creates a challenge that builds processing speed.'),

('44444444-0105-0002-0000-000000000001', '33333333-0105-0000-0000-000000000001',
 'listening', 'Graded Reader (Listening + Text)',
 'Listen to a Level 1 graded reader audio while following the text. Then listen again without the text. How much more do you understand the second time?',
 20, true, false, 0, 1.0, 2,
 'Reading while listening leverages both channels. The second listen without text is a retrieval practice exercise.'),

('44444444-0105-0003-0000-000000000001', '33333333-0105-0000-0000-000000000001',
 'vocabulary', 'SRS Sprint: Reach 500 Words',
 'Review all due cards. Push to reach 500 total words in your SRS deck. Add 15 new words today. Prioritize the most common words you keep hearing but don''t know.',
 15, true, false, 0, 1.1, 3,
 'Research shows 500 high-frequency words cover ~80% of everyday spoken Portuguese. This milestone enables real comprehension.'),

('44444444-0105-0004-0000-000000000001', '33333333-0105-0000-0000-000000000001',
 'grammar', 'Pattern Noticing: Questions',
 'Collect 10 question sentences from your input this week. How are questions formed? Is it just intonation? Is there inversion? Note the patterns without looking up rules.',
 10, false, false, 0, 0.8, 4,
 'Noticing hypothesis: consciously attending to form in input accelerates acquisition of specific structures.'),

('44444444-0105-0005-0000-000000000001', '33333333-0105-0000-0000-000000000001',
 'speaking', 'Conversation: Current Events or Opinions (20 min)',
 'Talk about something in the news or your opinion on a topic. It''s okay to be basic — just communicate your thoughts. Ask your partner their opinion.',
 20, true, false, 3, 1.2, 5,
 'Pushed output: expressing opinions requires more complex grammar and vocabulary than narrating events.'),

('44444444-0105-0006-0000-000000000001', '33333333-0105-0000-0000-000000000001',
 'speaking', 'Written Text: Opinion (100–150 words)',
 'Write your opinion on a topic: a film, a place, a habit. Use "Eu acho que...", "Na minha opinião...", "É importante porque...". Express a clear position.',
 15, true, false, 5, 1.0, 6,
 'Opinion writing forces subjective language, hedging, and discourse markers — all key B1+ competencies.'),

('44444444-0105-0007-0000-000000000001', '33333333-0105-0000-0000-000000000001',
 'review', 'Weekly Retrieval Practice',
 'Oral recall: describe your week in Portuguese for 5 minutes without notes. Count how many different topics and tenses you used. This is your growing fluency in action.',
 20, true, false, 7, 1.5, 7,
 'Extended free production is the ultimate test of implicit knowledge — it cannot be faked with explicit rules.'),

('44444444-0105-0008-0000-000000000001', '33333333-0105-0000-0000-000000000001',
 'reflection', 'Weekly Reflection',
 'Are you starting to understand more in your input? Notice any thoughts coming in Portuguese automatically? Write about your most memorable moment this week in Portuguese.',
 10, false, false, 7, 0.5, 8,
 'Early signs of implicit acquisition: automatic understanding without translation, spontaneous L2 thoughts.');

-- ============================================================
-- TASK TEMPLATES: PHASE 1, STAGE 6 (Month 3, Week 11–12: Consolidation)
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0106-0001-0000-000000000001', '33333333-0106-0000-0000-000000000001',
 'pronunciation', 'Pronunciation Self-Assessment',
 'Record yourself reading a paragraph. Score yourself on: nasal vowels (1–10), rhythm/prosody (1–10), connected speech (1–10), overall clarity (1–10). Compare with the same recording from Week 1.',
 15, true, false, 0, 1.0, 1,
 'Calibration research: comparing current performance to baseline reveals genuine progress and sustains motivation.'),

('44444444-0106-0002-0000-000000000001', '33333333-0106-0000-0000-000000000001',
 'listening', 'Comprehension Challenge',
 'Listen to 20 min of content slightly harder than usual (reduce subtitles, increase speed by 10%). Push your comprehension ceiling. Summarize in Portuguese what you understood.',
 20, true, false, 0, 1.1, 2,
 'Bjork desirable difficulty: slightly harder input builds more durable comprehension skills than comfortable input.'),

('44444444-0106-0003-0000-000000000001', '33333333-0106-0000-0000-000000000001',
 'vocabulary', 'Phase 1 Vocabulary Retrieval',
 'Without opening your SRS app: write as many Phase 1 words as you can from memory in 10 minutes. Check against your deck. What did you forget? Focus extra review on those.',
 15, true, false, 0, 1.2, 3,
 'Cumulative retrieval practice: end-of-phase testing at longer intervals produces superior long-term retention.'),

('44444444-0106-0004-0000-000000000001', '33333333-0106-0000-0000-000000000001',
 'speaking', 'Phase 1 Speaking Assessment: 5-min Monologue',
 'Record a 5-min monologue without preparation: introduce yourself, describe your life, talk about your goals with Portuguese. No notes. Listen back — note 3 things to improve.',
 20, true, false, 0, 1.2, 4,
 'Swain: unprepared output reveals true procedural competence vs rehearsed performance. This is your Phase 1 benchmark.'),

('44444444-0106-0005-0000-000000000001', '33333333-0106-0000-0000-000000000001',
 'speaking', 'Final Written Text: Your Portuguese Journey (150 words)',
 'Write 150 words: why you are learning Portuguese, what you have achieved in 3 months, and what you want to achieve by Month 6. Write it in Portuguese.',
 20, true, false, 5, 1.0, 5,
 'Personal relevance + future planning: writing about personal goals creates a motivational anchor for Phase 2.'),

('44444444-0106-0006-0000-000000000001', '33333333-0106-0000-0000-000000000001',
 'review', 'Phase 1 Comprehensive Review',
 'Full retrieval test: 50 vocabulary words from memory, 5-min free speech recording, 3 grammar patterns you have noticed, phoneme discrimination test on 10 pairs. Grade yourself honestly.',
 45, true, false, 7, 2.0, 6,
 'Cumulative end-of-phase retrieval practice produces superior long-term retention vs re-studying.'),

('44444444-0106-0007-0000-000000000001', '33333333-0106-0000-0000-000000000001',
 'reflection', 'Phase 1 Reflection & Phase 2 Planning',
 'Detailed review: strengths, weaknesses, confidence per category (1–10), total conversations had, total words written, total SRS cards. Set 3 concrete goals for Phase 2.',
 15, false, false, 7, 0.5, 7,
 'Self-regulated learning: end-of-phase goal setting is one of the strongest predictors of continued progress.');

-- ============================================================
-- PHASE 1 RECOVERY STAGE TASKS
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-01a1-0001-0000-000000000001', '33333333-01a1-0000-0000-000000000001',
 'pronunciation', 'Gentle Shadowing',
 'Shadow easy, slow audio for 10 min. No pressure on accuracy. The goal is just to engage with Portuguese today.',
 10, true, false, 0, 0.8, 1,
 'BJ Fogg tiny habits: when a habit breaks, restart with the smallest possible version to rebuild momentum.'),

('44444444-01a1-0002-0000-000000000001', '33333333-01a1-0000-0000-000000000001',
 'listening', 'Pleasure Listening',
 'Listen to Portuguese music, a podcast about something you love, or watch a short video — anything enjoyable. No exercises. Just be in the language.',
 15, true, false, 0, 0.8, 2,
 'Krashen affective filter: low-anxiety input promotes acquisition. Enjoyment reduces the filter and increases intake.'),

('44444444-01a1-0003-0000-000000000001', '33333333-01a1-0000-0000-000000000001',
 'vocabulary', 'SRS Review Only',
 'Only review existing due cards — do NOT add new cards this week. Maintain the deck without the pressure of expansion.',
 10, false, false, 0, 0.5, 3,
 'Spaced repetition maintenance: keeping up with reviews prevents forgetting without the cognitive load of new learning.'),

('44444444-01a1-0004-0000-000000000001', '33333333-01a1-0000-0000-000000000001',
 'reflection', 'Recovery Reflection',
 'What caused the break in your routine? Energy? Time? Difficulty? Boredom? Plan one small, specific change for next week. Momentum comes from tiny consistent actions.',
 5, true, false, 0, 0.5, 4,
 'Implementation intention research: planning a specific recovery strategy is far more effective than general intentions.');

-- ============================================================
-- PHASE 2 TASKS: STAGE 1 (Month 4, Week 1–2: Intermediate Input Flood)
-- Daily: 30 min input + 10-15 min SRS (phrases) + 15 min speaking/writing
-- Weekly: 2 conversations (30 min each) + 1 journal entry (200–300 words)
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0201-0001-0000-000000000001', '33333333-0201-0000-0000-000000000001',
 'pronunciation', 'Advanced Shadowing (Phrases & Intonation)',
 'Shadow 10 min of intermediate-level speech. Focus on intonation patterns for questions, statements, and exclamations. Notice how emotion is expressed prosodically.',
 10, true, false, 0, 1.0, 1,
 'Prosodic competence: intonation patterns carry significant pragmatic meaning in Brazilian Portuguese.'),

('44444444-0201-0002-0000-000000000001', '33333333-0201-0000-0000-000000000001',
 'listening', 'Intermediate Podcast (30 min)',
 'Step up to intermediate content: Português com Carla, Devcast (Brazilian tech podcast), or a simple YouTube channel you enjoy. Take notes on new phrases in Portuguese.',
 30, true, false, 0, 1.0, 2,
 'Krashen i+1: graduated difficulty. Phase 2 requires more challenging input to continue driving acquisition.'),

('44444444-0201-0003-0000-000000000001', '33333333-0201-0000-0000-000000000001',
 'vocabulary', 'SRS: Phrases Over Single Words',
 'This phase: add chunks and collocations, not just single words. "Não foi mal", "Com certeza", "Tá bom", "Pelo amor de Deus". Phrases build fluency faster than word lists.',
 15, true, false, 0, 1.0, 3,
 'Formulaic language research (Wray): multi-word units are the building blocks of fluency and must be learned as chunks.'),

('44444444-0201-0004-0000-000000000001', '33333333-0201-0000-0000-000000000001',
 'speaking', 'Conversation #1 (30 min)',
 'First conversation of the week, 30 min. Introduce new topics beyond introductions: your city, current events, something you watched. Push for longer turns.',
 30, true, false, 2, 1.2, 4,
 'Interaction hypothesis: 30-min conversations with push toward complexity accelerate acquisition beyond 15-min sessions.'),

('44444444-0201-0005-0000-000000000001', '33333333-0201-0000-0000-000000000001',
 'speaking', 'Conversation #2 (30 min)',
 'Second conversation of the week. Try a different topic or a different partner. Notice which topics come easier and which still feel slow.',
 30, true, false, 5, 1.2, 5,
 'Variability of practice: conversing with different partners and on different topics builds flexible, transfer-ready language.'),

('44444444-0201-0006-0000-000000000001', '33333333-0201-0000-0000-000000000001',
 'speaking', 'Journal Entry (200–300 words)',
 'Write a 200–300 word journal entry about your week, something you read, or an opinion. Check grammar with LanguageTool or DeepL after writing. Keep all entries to track progress.',
 20, true, false, 4, 1.0, 6,
 'Regular journaling is one of the highest-yield writing practices for intermediate learners. Error feedback loop is essential.'),

('44444444-0201-0007-0000-000000000001', '33333333-0201-0000-0000-000000000001',
 'review', 'Weekly Interleaved Review',
 'Mix: listen to 5 min → summarize orally → write 5 key phrases → check pronunciation of those phrases. Interleaving all four skills in one session.',
 25, true, false, 7, 1.5, 7,
 'Bjork interleaving across modalities: builds deeper encoding and more flexible retrieval than single-skill review.'),

('44444444-0201-0008-0000-000000000001', '33333333-0201-0000-0000-000000000001',
 'reflection', 'Weekly Reflection',
 'Are you noticing phrases from your SRS appearing in your input? Are your conversations getting easier? What topic do you want to explore next week?',
 10, false, false, 7, 0.5, 8,
 'Noticing transfer between SRS and natural input is a sign of successful learning — worth tracking.');

-- ============================================================
-- PHASE 2 TASKS: STAGE 3 (Month 5, Week 1–2: Show with Subtitles)
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0203-0001-0000-000000000001', '33333333-0203-0000-0000-000000000001',
 'pronunciation', 'Shadowing from TV',
 'Shadow 5–10 min of dialogue from the show you are watching. TV characters use natural speed and real prosody — shadowing from TV is highly effective.',
 10, true, false, 0, 1.0, 1,
 'Authentic input shadowing: media characters provide varied, natural speech models. Prosody varies much more than in textbook audio.'),

('44444444-0203-0002-0000-000000000001', '33333333-0203-0000-0000-000000000001',
 'listening', 'Show Episode (Portuguese Subtitles)',
 'Watch one episode (~30 min) with Portuguese subtitles (not English). Read the subtitles — this trains reading at speech speed and connects written and spoken forms.',
 30, true, false, 0, 1.0, 2,
 'Captions in target language are superior to L1 subtitles for vocabulary acquisition and comprehension (Vanderplank research).'),

('44444444-0203-0003-0000-000000000001', '33333333-0203-0000-0000-000000000001',
 'vocabulary', 'SRS: Phrases from the Show',
 'Harvest 5 phrases from each episode to add to your SRS. Phrases with rich cultural meaning are especially valuable. Include the scene context in your card.',
 10, true, false, 0, 1.0, 3,
 'Input-derived vocabulary: words learned in a meaningful context are retained significantly better than decontextualized list items.'),

('44444444-0203-0004-0000-000000000001', '33333333-0203-0000-0000-000000000001',
 'grammar', 'Grammar Through Shows',
 'Pause on 3 sentences in the episode that have an interesting structure. Copy them. What grammar pattern is at work? This is incidental grammar acquisition at its best.',
 10, false, false, 0, 0.8, 4,
 'Incidental acquisition through authentic media: grammar patterns absorbed via TV are more durable than textbook rules.'),

('44444444-0203-0005-0000-000000000001', '33333333-0203-0000-0000-000000000001',
 'speaking', 'Conversation #1: Discuss the Show (30 min)',
 'Talk about the show with your language partner: summarize what happened, your opinion, interesting characters. This gives you rich, specific vocabulary to practice.',
 30, true, false, 2, 1.2, 5,
 'Task-based learning with shared context: discussing shared media creates natural communicative pressure and topic-specific vocabulary.'),

('44444444-0203-0006-0000-000000000001', '33333333-0203-0000-0000-000000000001',
 'speaking', 'Conversation #2: Free Choice (30 min)',
 'Second conversation — choose a topic you want to practice. Try to extend your turns. Ask follow-up questions. Notice when you understand everything vs when you get lost.',
 30, true, false, 5, 1.2, 6,
 'Pushed output: attempting to maintain longer turns forces lexical and grammatical stretch.'),

('44444444-0203-0007-0000-000000000001', '33333333-0203-0000-0000-000000000001',
 'speaking', 'Journal Entry (200–300 words): Show Review',
 'Write a review of the show episode. What happened? Did you like it? What surprised you? Use the phrases you harvested in your SRS.',
 20, true, false, 4, 1.0, 7,
 'Productive use of recently learned vocabulary cements retention. Writing about media extends authentic engagement.'),

('44444444-0203-0008-0000-000000000001', '33333333-0203-0000-0000-000000000001',
 'review', 'Weekly Review + Show Phrase Recall',
 'Without looking: recall 10 phrases from the show this week and use each one in a new sentence. Then do a full SRS review session.',
 25, true, false, 7, 1.5, 8,
 'Generative use of learned phrases (using them in new contexts) is the strongest predictor of retention and flexible use.');

-- ============================================================
-- PHASE 3 TASKS: STAGE 1 (Month 7, Week 1–2: Authentic Media)
-- Daily: 40 min authentic input + 15 min SRS + 20 min output
-- Weekly: 3 conversations (25–30 min each) + extended writing
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0301-0001-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'pronunciation', 'Accent Refinement Drill',
 'Record yourself reading a paragraph. Compare your recording to a native model side by side. Focus on the 2–3 specific features you most want to improve this month.',
 10, true, false, 0, 1.0, 1,
 'Ericsson deliberate practice: targeted practice on specific weaknesses with immediate feedback produces the fastest improvement.'),

('44444444-0301-0002-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'listening', 'Native Podcast (No Subtitles, 40 min)',
 'Listen to an authentic Brazilian podcast at full speed. Try: Café Brasil, NerdCast, or any show on a topic you like. Accept not understanding everything. Global comprehension is the goal.',
 40, true, false, 0, 1.0, 2,
 'Krashen: transition to authentic input when i+1 allows. Tolerance for ambiguity is a key advanced learner skill.'),

('44444444-0301-0003-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'vocabulary', 'SRS: Collocations & Expressions',
 'Harvest collocations from your authentic input: "dar uma olhada", "ficar de boa", "tá ligado?". Add with full sentence context and audio if possible.',
 15, true, false, 0, 1.0, 3,
 'Collocational knowledge is a key differentiator between intermediate and advanced speakers (Nesselhauf research).'),

('44444444-0301-0004-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'grammar', 'Grammar: Subjunctive in Context',
 'Collect 5 examples of subjunctive from your input this week. Where does it appear? After "que", "quando", "se"? Notice the pattern before you look it up.',
 10, true, false, 0, 1.0, 4,
 'Subjunctive is a Phase 3 acquisition milestone. Noticing it in context before studying it explicitly leads to faster internalization.'),

('44444444-0301-0005-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'speaking', 'Conversation #1 (25–30 min)',
 'Monday conversation. Push for longer turns — aim for 5+ sentence responses. Ask "por quê?" and "como assim?" to dig deeper into topics.',
 30, true, false, 1, 1.2, 5,
 'Interaction hypothesis: "why" and "how" questions force elaboration and create authentic communicative pressure.'),

('44444444-0301-0006-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'speaking', 'Conversation #2 (25–30 min)',
 'Wednesday conversation on a different topic. Try to use subjunctive naturally in at least 2 turns: "Espero que...", "É importante que...", "Quero que...".',
 30, true, false, 3, 1.2, 6,
 'Focused use of target structures in conversation accelerates transition from declarative to procedural knowledge.'),

('44444444-0301-0007-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'speaking', 'Conversation #3 (25–30 min)',
 'Friday conversation. Discuss something from the podcast you listened to. Summarize, share your opinion, ask about your partner''s view.',
 30, true, false, 5, 1.2, 7,
 'Three conversations per week is the Phase 3 target. Frequency drives automaticity.'),

('44444444-0301-0008-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'speaking', 'Monologue Practice (10 min recording)',
 'Record a 5–10 min monologue on any topic — no preparation. Notice how your vocabulary range, sentence complexity, and fluency compare to Month 1.',
 15, false, false, 0, 0.8, 8,
 'Monologue production reveals implicit knowledge. Unprepared output cannot rely on rehearsed phrases.'),

('44444444-0301-0009-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'review', 'Weekly Review + Podcast Summary',
 'Summarize this week''s podcast orally (5 min) + in writing (100 words). Practice: listen → speak → write is a powerful triple-encoding sequence.',
 25, true, false, 7, 1.5, 9,
 'Multi-modal encoding: processing the same content through listening, speaking, and writing creates the strongest memory traces.'),

('44444444-0301-0010-0000-000000000001', '33333333-0301-0000-0000-000000000001',
 'reflection', 'Thinking-in-Portuguese Tracker',
 'Did you have any thoughts in Portuguese this week without trying? When? What triggers them? This spontaneous mental Portuguese is a key sign of implicit acquisition.',
 10, false, false, 7, 0.5, 10,
 'Spontaneous L2 thought is a documented milestone in implicit knowledge development. Tracking it is motivating and informative.');

-- ============================================================
-- PHASE 3 RECOVERY TASKS
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-03a1-0001-0000-000000000001', '33333333-03a1-0000-0000-000000000001',
 'listening', 'Pleasure Immersion Only',
 'Watch something you enjoy in Portuguese. No exercises. No notes. Just immerse in the language for pleasure. Recovery weeks are about rebuilding your intrinsic motivation.',
 30, true, false, 0, 0.8, 1,
 'Deci & Ryan self-determination theory: intrinsic motivation is the strongest predictor of long-term language maintenance.'),

('44444444-03a1-0002-0000-000000000001', '33333333-03a1-0000-0000-000000000001',
 'vocabulary', 'SRS Maintenance',
 'Only review due cards. Do not add new cards. Keep your deck alive without the pressure of expansion.',
 10, false, false, 0, 0.5, 2,
 'Spaced repetition maintenance prevents forgetting without the cognitive load of new learning.'),

('44444444-03a1-0003-0000-000000000001', '33333333-03a1-0000-0000-000000000001',
 'reflection', 'Recovery Reflection',
 'What depleted you? Set one sustainable habit for next week. Remember: 20 minutes consistently beats 2 hours occasionally.',
 5, true, false, 0, 0.5, 3,
 'Habit science: consistency is the primary variable in long-term language acquisition. Sustainability trumps intensity.');

-- ============================================================
-- PHASE 4 TASKS: STAGE 1 (Month 10, Week 1–2: Cultural Deep Dive)
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0401-0001-0000-000000000001', '33333333-0401-0000-0000-000000000001',
 'pronunciation', 'Native-Like Prosody',
 'Shadow a complex native text: a speech, a TED talk in Portuguese, a comedian. Focus on matching the speaker''s energy, timing, and emotional prosody — not just phonemes.',
 10, true, false, 0, 1.0, 1,
 'Ericsson: at advanced levels, deliberate imitation of expert models is the path to expert-level performance.'),

('44444444-0401-0002-0000-000000000001', '33333333-0401-0000-0000-000000000001',
 'listening', 'Cultural Media Immersion (No Subtitles, 40 min)',
 'Watch 40 min of Brazilian film, series, or stand-up without subtitles. Note 5 cultural references or expressions you want to understand. Research them.',
 40, true, false, 0, 1.0, 2,
 'Cultural competence is the Phase 4 goal. Language and culture are inseparable at the advanced level.'),

('44444444-0401-0003-0000-000000000001', '33333333-0401-0000-0000-000000000001',
 'vocabulary', 'Advanced SRS: Idioms & Gíria',
 'Add 10 Brazilian idioms, slang, or cultural expressions per week. Include cultural context. E.g. "Saudade", "Jeitinho brasileiro", "Mano", "Cara".',
 15, true, false, 0, 1.0, 3,
 'Cultural vocabulary acquisition: idioms are the last frontier of near-native competence and require intentional study.'),

('44444444-0401-0004-0000-000000000001', '33333333-0401-0000-0000-000000000001',
 'grammar', 'Complex Structure Analysis',
 'Read a journalism or literature excerpt. Identify: subjunctive uses, relative clauses, passive constructions, discourse markers. Analyze how native writers build complex meaning.',
 10, true, false, 0, 1.0, 4,
 'Schmidt noticing: conscious attention to complex forms accelerates acquisition at advanced levels where implicit acquisition slows.'),

('44444444-0401-0005-0000-000000000001', '33333333-0401-0000-0000-000000000001',
 'speaking', 'Conversation: Complex Cultural Topics (30 min)',
 'Discuss Brazilian culture, society, humor, regional differences. Ask your partner to explain a cultural reference you don''t understand. Notice how they explain culture to outsiders.',
 30, true, false, 2, 1.2, 5,
 'Cultural competence through interaction: native speakers are the most authentic source of cultural-linguistic knowledge.'),

('44444444-0401-0006-0000-000000000001', '33333333-0401-0000-0000-000000000001',
 'speaking', 'Challenge: Present Something',
 'Prepare and deliver a 5-min presentation in Portuguese on a topic you know well. This could be your work, a hobby, a passion. Prepare once, then do it without notes.',
 20, false, true, 4, 1.0, 6,
 'Ericsson: performance under pressure builds automaticity. Presentation practice exposes gaps in automatic retrieval.'),

('44444444-0401-0007-0000-000000000001', '33333333-0401-0000-0000-000000000001',
 'speaking', 'Journal Entry: Culture Reflection (300+ words)',
 'Write 300+ words reflecting on an aspect of Brazilian culture that surprised, confused, or fascinated you. Use cultural vocabulary from your SRS.',
 25, true, false, 5, 1.0, 7,
 'Cultural reflection writing consolidates cultural schemas and forces integration of cultural and linguistic knowledge.'),

('44444444-0401-0008-0000-000000000001', '33333333-0401-0000-0000-000000000001',
 'review', 'Multi-Skill Integration Review',
 'Read an article → discuss orally with yourself or partner → write a 150-word summary → record a 3-min opinion response. Full skill integration in one session.',
 30, true, false, 7, 1.5, 8,
 'Skill integration at advanced level: the ability to switch between modalities rapidly is a hallmark of B2+ competence.'),

('44444444-0401-0009-0000-000000000001', '33333333-0401-0000-0000-000000000001',
 'reflection', 'Identity Reflection',
 'Do you feel like a Portuguese speaker now? When do you feel most confident? When do you still struggle? How has your relationship to the language changed since Month 1?',
 10, false, false, 7, 0.5, 9,
 'Language identity development research: L2 identity integration is the strongest predictor of long-term language maintenance.');

-- ============================================================
-- PHASE 4 TASKS: STAGE 6 (Month 12, Week 3–4: Final Assessment)
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-0406-0001-0000-000000000001', '33333333-0406-0000-0000-000000000001',
 'pronunciation', 'Final Pronunciation Recording',
 'Record the same paragraph you recorded in Week 1 and in Month 3. Compare all three recordings. This is your 12-month phonological journey in audio form.',
 15, true, false, 0, 1.0, 1,
 'Longitudinal self-comparison is one of the most motivating and diagnostic tools for language learners.'),

('44444444-0406-0002-0000-000000000001', '33333333-0406-0000-0000-000000000001',
 'listening', 'Final Comprehension Challenge',
 'Watch 30 min of difficult authentic content — news broadcast, interview, comedy — and write a detailed summary. Measure your comprehension percentage.',
 30, true, false, 0, 1.0, 2,
 'Final comprehension assessment: compare your comprehension of similar content from Month 1 to see the full arc of your acquisition.'),

('44444444-0406-0003-0000-000000000001', '33333333-0406-0000-0000-000000000001',
 'speaking', 'B2 Speaking Assessment: 10-min Free Conversation',
 'Record a 10-min unscripted conversation on any complex topic. B2 indicators: complex sentences, discourse markers, hedging, repair strategies, range of tenses, subjunctive use.',
 30, true, false, 0, 1.5, 3,
 'B2 CEFR assessment: extended spontaneous conversation on unfamiliar topics without preparation is the key B2 speaking indicator.'),

('44444444-0406-0004-0000-000000000001', '33333333-0406-0000-0000-000000000001',
 'speaking', 'Final Essay: 600 Words',
 'Write a 600-word essay on any topic you choose. B2 writing indicators: clear argument, topic sentences, supporting details, conclusion, range of vocabulary, few errors.',
 45, true, false, 3, 1.5, 4,
 'B2 CEFR writing: clear, detailed text on familiar topics with complex grammar and varied vocabulary is the B2 writing benchmark.'),

('44444444-0406-0005-0000-000000000001', '33333333-0406-0000-0000-000000000001',
 'review', 'Year-End Comprehensive Review',
 'Full self-assessment: vocabulary (how many words?), conversations (how many hours?), input (how many hours?), writing (how many words total?). Calculate your total study time.',
 30, true, false, 7, 2.0, 5,
 'Quantitative self-assessment: measuring total exposure hours gives a clear picture of progress and predicts maintenance needs.'),

('44444444-0406-0006-0000-000000000001', '33333333-0406-0000-0000-000000000001',
 'reflection', 'Year Reflection & Maintenance Plan',
 'Write your 12-month reflection: what worked, what did not, what surprised you. Then write your maintenance plan for the next year — how will you keep Portuguese alive?',
 20, false, false, 7, 0.5, 6,
 'Long-term maintenance planning: the biggest risk after 12 months of study is attrition. A written maintenance plan dramatically reduces dropout.');

-- ============================================================
-- PHASE 4 RECOVERY TASKS
-- ============================================================

INSERT INTO task_templates (id, stage_template_id, category, title, description, target_minutes, is_mandatory, is_challenge, day_of_week, weight, order_index, science_reference)
VALUES
('44444444-04a1-0001-0000-000000000001', '33333333-04a1-0000-0000-000000000001',
 'listening', 'Do Something You Love in Portuguese',
 'Watch, read, or listen to something purely for enjoyment. At this stage, Portuguese is part of your life. Let it be fun today.',
 30, true, false, 0, 0.8, 1,
 'Intrinsic motivation maintenance: choosing autonomous, enjoyable activities sustains long-term engagement.'),

('44444444-04a1-0002-0000-000000000001', '33333333-04a1-0000-0000-000000000001',
 'vocabulary', 'SRS Maintenance',
 'Review due cards only. The goal now is maintenance, not expansion. Your SRS deck is a long-term asset.',
 10, false, false, 0, 0.5, 2,
 'SRS maintenance at advanced levels: periodic review prevents attrition of even well-learned vocabulary.'),

('44444444-04a1-0003-0000-000000000001', '33333333-04a1-0000-0000-000000000001',
 'reflection', 'Final Recovery Note',
 'You have come a long way. What small, sustainable habit will keep Portuguese in your life every day from now on?',
 5, false, false, 0, 0.5, 3,
 'Habit formation research: the simplest sustainable habit is better than the most ambitious unsustainable one.');
