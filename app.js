// ============================================================
// LT Companion – app.js
// Audio-first architecture:
//   - Each lesson item has a real Audio() element (WAV placeholder,
//     swap for MP3 recordings later)
//   - Media Session API attaches to that element → hardware buttons work
//   - CC toggle shows/hides the lesson text overlay
//   - TTS is OFF by default — audio files carry the content
// ============================================================

// ── LESSON DATA ──────────────────────────────────────────────
const LESSON_ITEMS = [

  // ── MODULE 0: Vowels ──────────────────────────────────────
  {
    id: "vowel_intro",
    title: "Five sounds, always the same",
    type: "concept",
    audioSrc: "audio/vowel_intro.mp3",
    caption: `Here's the most important thing in Spanish pronunciation, and it's simpler than English, not harder.

Spanish has exactly five vowel sounds. Just five. They never change.

English has somewhere around fifteen vowel sounds, and they shift depending on the word, the accent, even the speed you're speaking. Your ear has spent years learning to ignore that chaos.

For Spanish, you're going to unlearn it. Five sounds. Always the same.`,
  },
  {
    id: "vowel_a",
    type: "vowel",
    vowelLetter: "A",
    audioSrc: "audio/vowel_a.mp3",
    caption: `The Spanish A. Always "{{es:A}}" like the sound a doctor asks you to make. Open, from the back of the throat. Not like the "A" in "face" or the "A" in "about." Just: {{es:ah}}. Examples: {{es:casa}} - {{pause:0.25s}} "{{es:A}}", or {{es:gracias}} -{{pause}} "{{es:A}}". Every single time.`,
  },
  {
    id: "vowel_e",
    type: "vowel",
    vowelLetter: "E",
    audioSrc: "audio/vowel_e.mp3",
    caption: `The Spanish E. Always {{es:E}} like the {{en:eh}} in "bed." Short and clean. Not "ee" as in "he,"  or "a" as in "they." Just {{es:E}} Examples: {{es:LECHE}} or {{es:nombre}}. {{pause}} {{es:E}} Consistent every time.`,
  },
  {
    id: "vowel_i",
    type: "vowel",
    vowelLetter: "I",
    audioSrc: "audio/vowel_i.mp3",
    caption: `The Spanish I. Always "ee," like the "ee" in "feet." Pure, held. Not like the "I" in "bit." Not like the "I" in "mine." Just "I". For example, "yes" in Spanish is "Sí": "ee". And book is "Libro": "ee". It never wavers.`,
    script: `The Spanish I. Always "ee," like the "ee" in "feet." Pure, held. Not like the "I" in "bit." Not like the "I" in "mine." Just "ee". For example, "yes" in Spanish is "see": {{pause:0.25s}} "ee". And book is {{es:Libro}}": {{pause:0.25s}} "ee". {{pause:0.25s}} It never wavers.`,
  },
  {
    id: "vowel_o",
    type: "vowel",
    vowelLetter: "O",
    audioSrc: "audio/vowel_o.mp3",
    caption: `The Spanish O. Always "oh," like "go," but shorter, without the "w" glide at the end that English speakers add. Not like the O in "more." Or like the O in "come." Just: {{es:O}}. Examples: "{{es:hola}}" which means "hello." {{pause:0.25s}} Or "{{es:poco}}" which means "a little." {{es:O}}: Pure and round.`,
  },
  {
    id: "vowel_u",
    type: "vowel",
    vowelLetter: "U",
    audioSrc: "audio/vowel_u.mp3",
    caption: `{{en:The Spanish U. Always}} "oo," {{en:like "food." Lips forward and consistent. Not like the U in "use." And not like the U in "cup." Just}} {{es:U}}. Examples: "tú" which means "you" or "your." {{pause:0.25s}} And "mucho" which means "a lot". {{es:U}}. Every time.`,
  },
  {
    id: "vowel_sequence",
    title: "All five, in order",
    type: "concept",
    audioSrc: "audio/vowel_sequence.mp3",
    caption: `Say the five vowels out loud, in order: {{pause:0.25s}} {{es:A}}.  {{pause:0.25s}}{{es:E}}.{{pause:0.25s}} {{es:I}}. {{pause:0.25s}} {{es:O}}.  {{pause:0.25s}}{{es:U}} {{pause:0.25s}}. These five sounds are your foundation. Every Spanish word you'll ever say is built from them. From now on, every vowel you hear in a Spanish word is one of these five.`,
  },
  {
    id: "vowel_spanish",
    title: "A E I O U in Spanish",
    type: "concept",
    audioSrc: "audio/vowel_spanish.mp3",
    caption: `{{es:A}}. {{es:E}}. {{es:I}}. {{es:O}}. {{es:U}}.`,
  },

  // ── MODULE 1: -tion → -ción ───────────────────────────────
  {
    id: "concept_tion_intro",
    title: "-tion becomes -ción",
    type: "concept",
    audioSrc: "audio/concept_tion_intro.mp3",
    caption: `Here's your first pattern, and it's going to give you hundreds of words instantly. Any English word ending in T {{pause:0.25s}} I {{pause:0.25s}} O {{pause:0.25s}} N, {{pause:0.25s}} or "-tion" almost certainly exists in Spanish too. You just change the ending to "-ción." The stress always lands on that ending: "-ción." Let's see it work.`,
  },
  {
    id: "worked_nation",
    type: "worked",
    english: "nation",
    answer: "nación",
    audioSrc: "audio/worked_nation.mp3",
    caption: `"nation" ends in "-tion," so change it to "-ción": {{pause:0.5s}} nación. Notice the vowels: A is "ah," O is "oh." {{en:Say it:}} {{pause:0.25s}} {{es:nación}}. The stress falls on the end: {{es:nación}}.`,
  },
  {
    id: "prompt_information",
    type: "prompt",
    rules: ["concept_tion_intro", "worked_nation"],
    english: "information",
    answer: "información",
    hint: `in-for-ma-SYON`,
    audioSrc: "audio/prompt_information.mp3",
  },
  {
    id: "prompt_conversation",
    type: "prompt",
    rules: ["concept_tion_intro", "worked_nation"],
    english: "conversation",
    answer: "conversación",
    hint: `con-ver-sa-SYON`,
    audioSrc: "audio/prompt_conversation.mp3",
  },
  {
    id: "concept_e_before_s",
    title: "E before S + consonant",
    type: "concept",
    audioSrc: "audio/concept_e_before_s.mp3",
    caption: `Before the next one, you need one more piece. It explains something you may have already noticed about Spanish.

Native Spanish words almost never begin with an S followed right away by another consonant. Where English has a word that starts that way, the Spanish word usually has an {{es:E}} sound in front of the S.

Listen: Spain, España. {{pause:0.25s}} Spanish, español. {{pause:0.25s}} {{en:School,}} escuela. {{pause:0.25s}} Student, estudiante. {{pause:0.25s}} Special, especial.

Neither word comes from the other. Each pair are relatives, both descended from Latin, and this {{es:E}} is one of the regular differences between them.

So when you're converting an English word that starts with S plus a consonant, add that {{es:E}} sound first, before anything else. "Spanish" isn't "spañol." It's "español."`,
  },
  {
    id: "prompt_station",
    type: "prompt",
    rules: ["concept_tion_intro", "concept_e_before_s"],
    english: "station",
    answer: "estación",
    hint: `Starts with S + T, so it needs the E — then -tion becomes -ción`,
    audioSrc: "audio/prompt_station.mp3",
  },

  // ── MODULE 2: -al → -al (stress shift) ───────────────────
  {
    id: "concept_al_intro",
    title: "-al words: the stress moves to the end",
    type: "concept",
    audioSrc: "audio/concept_al_intro.mp3",
    caption: `Here's a pattern that's almost free: the word doesn't change at all.

A whole family of English words ending in A L, "-al" are the same words in Spanish. Normal. Natural. Total. Metal. Animal. Hospital. Same words.

What changes is where you put the weight. In English we front-load these words: NOR-mal. TO-tal. AN-i-mal. In Spanish the stress moves to the end: nor-MAL. tot-AL. a-ni-MAL.

And this isn't arbitrary. Spanish has a rule: when a word ends in a consonant other than N or S, the stress falls on the last syllable. "-al" ends in L. So the stress always pulls to that final AL.`,
    script: `Here's a pattern that's almost free: the word doesn't change at all.

A whole family of English words ending in A L, {{pause:0.25s}} "-al" are the same words in Spanish. Normal. Natural. Total. Metal. Animal. Hospital. Same words.

What changes is where you put the weight. In English we front-load these words: Normal. Total. Animal. In Spanish the stress moves to the end: {{es:normal}}. {{es:total}}. {{es:animal}}.

And this isn't arbitrary. Spanish has a rule: when a word ends in a consonant other than N or S, the stress falls on the last syllable. "-al" ends in L. So the stress always pulls to that final AL.`,
  },
  {
    id: "worked_normal",
    type: "worked",
    english: "normal",
    answer: "normal",
    audioSrc: "audio/worked_normal.mp3",
    caption: `"normal" is the same word in both languages. But listen to the difference: English says NOR-mal, weight at the front. Spanish says normal, weight at the end. And your vowels snap into place: O is "oh," A is "ah." normal.`,
    script: `"normal" is the same word in both languages. But listen to the difference: English says Normal, with the weight at the front. Spanish says {{es:normal}}, with weight at the end. And your vowels snap into place: O is "{{es:O}}" {{pause:0.25s}}  A is "{{es:A}}" {{pause:0.25s}}  {{es:normal}}.`,
  },
  {
    id: "worked_natural",
    type: "worked",
    english: "natural",
    answer: "natural",
    audioSrc: "audio/worked_natural.mp3",
    caption: `"natural": the same word again. English flattens it: NATCH-ral. Spanish gives every vowel its full value and stresses the end: natural. Three clean vowels: ah, oo, ah. natural.`,
    script: `"natural": the same word again. English flattens it: {{pause:0.25s}} {{en:NATURAL}}. {{pause:0.25s}} Spanish gives every vowel its full value and stresses the end: {{es:natural}}. Three clean vowels: {{pause:0.25s}} {{es:A}}, {{es:U}}, {{es:A}}. {{pause:0.25s}}  {{es:natural}}.`,
  },
  {
    id: "prompt_metal",
    type: "prompt",
    rules: ["concept_al_intro", "worked_normal"],
    english: "metal",
    answer: "metal",
    hint: `Same spelling — me-TAL, stress on the end`,
    audioSrc: "audio/prompt_metal.mp3",
  },
  {
    id: "prompt_animal",
    type: "prompt",
    rules: ["concept_al_intro", "worked_normal"],
    english: "animal",
    answer: "animal",
    hint: `a-ni-MAL — three "ah"/"ee" vowels, stress on the end`,
    audioSrc: "audio/prompt_animal.mp3",
  },
  {
    id: "prompt_total",
    type: "prompt",
    rules: ["concept_al_intro", "worked_normal"],
    english: "total",
    answer: "total",
    hint: `to-TAL — same spelling, stress on the end`,
    audioSrc: "audio/prompt_total.mp3",
  },
  {
    id: "concept_silent_h",
    title: "The silent H",
    type: "concept",
    audioSrc: "audio/concept_silent_h.mp3",
    caption: `One more thing before the next word, and it's a rule with no exceptions.

The letter H is completely silent in Spanish. Always. Spanish keeps the H in its words, but you never hear it.

"hola" has no H sound, so it is never "hola" "hora," meaning hour, opens on the O. "hombre," meaning man, opens on the O too.

This is easier than it sounds, because English does the same thing in a handful of words you already say: "hour," "honest," "honor." Spanish just applies it to every single H.

So when an English word starts with H, the Spanish version starts straight on the vowel.`,
    script: `One more thing before the next word, and it's a rule with no exceptions.

The letter H is completely silent in Spanish. Always. Spanish keeps the H in its words, but you never hear it.

"hola" has no H sound, so it is never "{{en:hoe la}}." {{pause:1s}} "hora," meaning hour, opens on the O. {{pause:0.5s}}  "hombre," meaning man, opens on the O too.

This is easier than it sounds, because English does the same thing in a handful of words you already say, like "hour," "honest," and "honor." Spanish just applies it to every single H.

So when an English word starts with H, the Spanish version starts straight on the vowel.`,
  },
  {
    id: "prompt_hospital",
    type: "prompt",
    rules: ["concept_al_intro", "concept_silent_h"],
    english: "hospital",
    answer: "hospital",
    hint: `Same spelling — but the H is silent: os-pi-TAL`,
    audioSrc: "audio/prompt_hospital.mp3",
  },

  // ── MODULE 3: -ic → -ico ─────────────────────────────────
  {
    id: "concept_ic_intro",
    title: "-ic becomes -ico",
    type: "concept",
    audioSrc: "audio/concept_ic_intro.mp3",
    caption: `Another pattern. English words ending in I C, "-ic" become "-ico" in Spanish. This one is almost mechanical: the word usually stays the same, you just add an "o" and shift the stress. Watch.`,
    script: `Another pattern. English words ending in IC, {{pause:0.5s}} "ick" {{pause:0.25s}}  become {{pause:0.25s}} "-ico" in Spanish. This one is almost mechanical: the word usually stays the same, you just add an "o" and shift the stress. Watch.`,
  },
  {
    id: "worked_electric",
    type: "worked",
    english: "electric",
    answer: "eléctrico",
    audioSrc: "audio/worked_electric.mp3",
    caption: `"electric": add an "o" to the end, and you get {{es:eléctrico}}. The stress falls on the second syllable: {{es:eléctrico}}. Vowels: {{es:E}}. {{es:E}}. {{es:I}}. {{es:O}}. You already know them all. {{es:eléctrico}}`,
  },
  {
    id: "prompt_public",
    type: "prompt",
    rules: ["concept_ic_intro", "worked_electric"],
    english: "public",
    answer: "público",
    hint: `POO-blee-koh — add the -o`,
    audioSrc: "audio/prompt_public.mp3",
  },
  {
    id: "prompt_historic",
    type: "prompt",
    rules: ["concept_ic_intro", "worked_electric"],
    english: "historic",
    answer: "histórico",
    hint: `ees-TOR-ee-koh`,
    audioSrc: "audio/prompt_historic.mp3",
  },

  // ── MODULE 3: Verb I-form ─────────────────────────────────
  {
    id: "concept_verbs_intro",
    title: "Verbs: saying \"I\"",
    type: "concept",
    audioSrc: "audio/concept_verbs_intro.mp3",
    caption: `Now let's look at verbs: how to say "I do something." Spanish verbs in their base form (the infinitive) end in -ar, -er, {{pause:0.25s}} or -{{es:ir}}. {{pause:0.25s}} For example: "hablar" means "to speak." "comer" means "to eat." To say "I" do something, you drop that infinitive ending and replace it with -o. hablar → hablo. comer → como. The -o ending always means "I."`,
  },
  {
    id: "worked_querer",
    type: "worked",
    english: "I want",
    answer: "quiero",
    audioSrc: "audio/worked_querer.mp3",
    caption: `The verb "to want" is {{es:querer}}. Drop the infinitive ending {{pause:0.25s}} -er, {{pause:0.5s}} {{en:then add}} -{{es:o}}… {{pause:0.25s}} but this verb has a small sound change in the middle: {{pause:0.25s}} querer → {{es:quiero}}. "I want" = {{es:quiero}}. Say it again: {{pause:0.25s}} {{es:quiero}}. {{pause:0.25s}} Hear those pure vowels: {{es:I}}, {{es:E}}, {{es:O}}.`,
  },
  {
    id: "concept_necesitar",
    title: "necesitar: to need",
    type: "concept",
    audioSrc: "audio/concept_necesitar.mp3",
    caption: `The verb "to need" is {{es:necesitar}}. {{pause:0.25s}} {{en:Said with four syllables}}. Try saying it a few times. Now apply the rule: drop -{{es:ar}}, add -{{es:o}}. {{es:necesitar }}→ {{es:necesito}}. {{pause:0.25s}} "I need."`,
  },
  {
    id: "prompt_necesito",
    type: "prompt",
    rules: ["concept_necesitar"],
    english: "I need",
    answer: "necesito",
    hint: `necesitar → drop -ar, add -o`,
    audioSrc: "audio/prompt_necesito.mp3",
  },
  {
    id: "worked_usar",
    type: "worked",
    english: "I use",
    answer: "uso",
    audioSrc: "audio/worked_usar.mp3",
    caption: `"to use" is {{es:usar}}. Drop the -{{es:ar}} ending, then add -{{es:o}}: {{pause:0.5s}} {{es:uso}}. Said with two syllables. This is a regular verb ending in -{{es:ar}}.`,
  },
  {
    id: "concept_hablar",
    title: "hablar: to speak",
    type: "concept",
    audioSrc: "audio/concept_hablar.mp3",
    caption: `Here's a very common verb you'll use often. "To speak" is {{es:hablar}}. Remember, that H is silent, so it opens on the A.

There are two syllables, and the stress on the end. And because it ends in R, a consonant that isn't N or S. It's the same stress rule you learned with the -{{es:al }} words.

Say it a few times: {{es:hablar}}. {{es:hablar}}.

Now you know what it means and how it sounds. Next you'll put the -o ending on it yourself.`,
  },
  {
    id: "prompt_hablo",
    type: "prompt",
    rules: ["concept_verbs_intro", "concept_hablar"],
    english: "I speak",
    answer: "hablo",
    hint: `hablar → drop -ar, add -o → AH-blo`,
    audioSrc: "audio/prompt_hablo.mp3",
  },

  // ── MODULE 4: Chaining verbs ──────────────────────────────
  {
    id: "concept_chaining",
    title: "Chaining verbs",
    type: "concept",
    audioSrc: "audio/concept_chaining.mp3",
    caption: `Here's where things get powerful. {{pause:0.25s}} In English you can chain verbs. {{pause:0.25s}} For example, "I want to use." {{pause:0.25s}} or "I need to speak." {{pause:0.25s}} Spanish works the same way: you conjugate the first verb by adding the -o ending, then you leave the second verb in its infinitive form. {{pause:0.25s}} "I want to use" → {{es:quiero usar}}. {{es:Quiero}} {{pause:0.25s}} {{es:usar}}. {{pause:0.25s}} You only ever conjugate one verb in a chain. The rest stay as infinitives.`,
  },
  {
    id: "worked_quiero_usar",
    type: "worked",
    english: "I want to use it",
    answer: "quiero usarlo",
    audioSrc: "audio/worked_quiero_usar.mp3",
    caption: `"I want" = {{es:quiero}}. "to use" = {{es:usar}}. To add the pronoun, "it" {{pause:0.25s}} to the sentence, ("{{es:lo}}" in Spanish), you glue it to the end of the infinitive: {{es:usar}} + {{es:lo}} = {{es:usarlo}}. {{es:Quiero}} {{pause:0.25s}} {{es:usarlo}}. {{pause:0.25s}} The chain: {{pause:0.25s}} conjugated verb + infinitive-with-pronoun. {{es:Quiero}} {{pause:0.25s}} {{es:usarlo}}.`,
  },
  {
    id: "prompt_need_to_use",
    type: "prompt",
    rules: ["concept_chaining", "worked_quiero_usar"],
    english: "I need to use it",
    answer: "necesito usarlo",
    hint: `necesito + usar + lo`,
    audioSrc: "audio/prompt_need_to_use.mp3",
  },
  {
    id: "prompt_want_to_speak",
    type: "prompt",
    rules: ["concept_chaining"],
    english: "I want to speak",
    answer: "quiero hablar",
    hint: `quiero + hablar`,
    audioSrc: "audio/prompt_want_to_speak.mp3",
  },
  {
    id: "concept_negation",
    title: "Making it negative with no",
    type: "concept",
    audioSrc: "audio/concept_negation.mp3",
    caption: `Making something negative in Spanish is easier than in English.

In English we have to bring in a helper verb: "I use it" becomes "I DON'T use it." That word "don't" seems to appear out of nowhere.

Spanish does none of that. You put "{{es:no}}" in front of the verb and you're finished.

"{{es:Quiero}}" {{en:means I want}}. {{pause:0.25s}} "{{es:No quiero}}" {{en:means I don't want}}. {{pause:0.25s}} {{es:No }}{{es:quiero}}. {{pause:0.25s}} 
"{{es:Hablo}}" {{en:means I speak}}. {{pause:0.25s}} "{{es:No hablo}}" {{en:means I don't speak}}. {{es:No}} {{es:hablo}}. {{pause:0.25s}}
One word, in front, no rearranging. When you hear "don't" in English, just reach for "{{es:no}}" {{en:and keep everything else exactly where it was}}.`,
  },
  {
    id: "prompt_dont_want_to_use",
    type: "prompt",
    rules: ["concept_negation"],
    english: "I don't want to use it",
    answer: "no quiero usarlo",
    hint: `"no" in front, everything else unchanged`,
    audioSrc: "audio/prompt_dont_want_to_use.mp3",
  },
];

const PROMPT_ITEMS = LESSON_ITEMS.filter((i) => i.type === "prompt");

// Each prompt's `rules` names the teaching items it depends on. The review
// replays them when a learner keeps missing the prompt, and they make
// invariant 2 checkable: every rule must come before the prompt.
const ITEM_BY_ID = Object.fromEntries(LESSON_ITEMS.map((i) => [i.id, i]));
PROMPT_ITEMS.forEach((p) => {
  if (!p.rules || !p.rules.length) console.error(`${p.id} has no rules`);
  (p.rules || []).forEach((r) => {
    const at = LESSON_ITEMS.indexOf(ITEM_BY_ID[r]);
    if (at < 0) console.error(`${p.id}: unknown rule ${r}`);
    else if (at > LESSON_ITEMS.indexOf(p)) console.error(`${p.id}: rule ${r} is taught after it`);
  });
});

// Captions embed {{es:…}} / {{en:…}} / {{ipa:shown|…}} / {{say:shown|…}}
// markers that tell the audio generator how to pronounce a span, and
// {{pause}} / {{pause:2s}}, which show nothing. Only the shown text may
// reach the screen.
function stripLangMarkers(text) {
  return String(text)
    .replace(/ ?\{\{pause[^}]*\}\}/gi, "")
    .replace(/\{\{(?:es|en|ipa|say):([^}|]*)(?:\|[^}]*)?\}\}/gi, "$1");
}

// ── SM-2 SPACED REPETITION ────────────────────────────────
function sm2Update(card, quality) {
  const q = [0, 3, 5][quality];
  let { ef = 2.5, interval = 1, repetitions = 0 } = card;
  if (q < 3) { repetitions = 0; interval = 1; }
  else {
    if (repetitions === 0) interval = 1;
    else if (repetitions === 1) interval = 6;
    else interval = Math.round(interval * ef);
    repetitions += 1;
  }
  ef = Math.max(1.3, ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  return { ef, interval, repetitions, nextReview: Date.now() + interval * 86400000 };
}

// Within one day, only a miss may move a card again. Without this, a review
// right after the lesson that hears "got it" three times would push an item
// out to two weeks on the strength of a few minutes' echo.
function sm2Apply(card, quality) {
  const today = new Date().toDateString();
  if (quality > 0 && card.day === today) return card;
  return { ...sm2Update(card, quality), day: today };
}

function loadProgress() {
  try { return JSON.parse(localStorage.getItem("lt_progress") || "{}"); }
  catch { return {}; }
}

// The most recent outcome for each prompt: got | almost | missed | none.
// "none" is a prompt with no self-report. It's recorded only so the review
// brings it back; SM-2 is never told about it (invariant 3).
const OUTCOME = ["missed", "almost", "got"];
function loadLast() {
  try { return JSON.parse(localStorage.getItem("lt_last") || "{}"); }
  catch { return {}; }
}
function saveLast(id, outcome) {
  const d = loadLast();
  d[id] = { outcome, at: Date.now() };
  try { localStorage.setItem("lt_last", JSON.stringify(d)); } catch {}
}
function saveProgress(d) {
  try { localStorage.setItem("lt_progress", JSON.stringify(d)); } catch {}
}

// Append-only log of every lesson and review result: latency, outcome,
// speed and phase, the evaluation's primary signals. sessionResults is lost
// when the session ends; this isn't. Instrumentation only: any storage
// failure is swallowed, and something unreadable is left alone rather than
// overwritten.
function loadLog() {
  try {
    const v = JSON.parse(localStorage.getItem("lt_log") || "[]");
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}
function logResult(entry) {
  try {
    const raw = localStorage.getItem("lt_log");
    const log = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(log)) return;
    log.push({ ...entry, participant: loadParticipant(), build: BUILD, at: new Date().toISOString() });
    localStorage.setItem("lt_log", JSON.stringify(log));
    dbg("✎ logged", `${entry.id} · ${log.length} in lt_log`);
  } catch {}
}

// ── CC PREFERENCE ─────────────────────────────────────────
function loadCC() {
  try { return localStorage.getItem("lt_cc") === "on"; } catch { return false; }
}
function saveCC(val) {
  try { localStorage.setItem("lt_cc", val ? "on" : "off"); } catch {}
}

// ── PLAYBACK SPEED ────────────────────────────────────────
// Applies to lesson clips only. The Spanish answer stays at its natural
// pace (it's the model to imitate), cues stay put, and the wait sound must
// never change speed because its length is the timeout.
const SPEEDS = [0.8, 0.9, 1, 1.1, 1.25];
function loadSpeed() {
  try {
    const v = Number(localStorage.getItem("lt_speed"));
    return SPEEDS.includes(v) ? v : 1;
  } catch { return 1; }
}
function saveSpeed(v) {
  try { localStorage.setItem("lt_speed", String(v)); } catch {}
}

// ── BUILD STAMP ───────────────────────────────────────────
// Bump this whenever behavior changes. The debug panel prints it so
// you can tell instantly whether the browser served a cached file.
const BUILD = "2026-12-11 · session log";

// ── TIMING ────────────────────────────────────────────────
// Language Transfer's own recordings leave roughly 3–5s of silence
// before the student answers; these windows are anchored to that,
// with margin so a real attempt is never cut off.
const TEACHING_GAP    = 1800;  // beat after a teaching clip before auto-advancing
const PROMPT_TIMEOUT  = 9000;  // thinking time before the answer is revealed
const REPORT_TIMEOUT  = 7000;  // time to self-report before we move on

let phaseTimer = null;
// A pending timeout and the wait sound that measures it are one thing:
// clearing either clears both.
function clearPhaseTimer() {
  clearTimeout(phaseTimer);
  phaseTimer = null;
  if (state.waiting) {
    state.waiting = false;
    clipToken++;
    lessonAudio.pause();
  }
}

// ── DEBUG PANEL ───────────────────────────────────────────
// Enable with ?debug=1 in the URL. Logs every media/input event
// so you can see exactly which handler a hardware button triggers.
const DEBUG = new URLSearchParams(location.search).has("debug");
let debugLines = [];

function dbg(event, detail) {
  if (!DEBUG) return;
  const t = new Date().toLocaleTimeString("en-US", { hour12: false });
  debugLines.unshift(`[${t}] ${event}${detail ? " · " + detail : ""}`);
  debugLines = debugLines.slice(0, 14);
  const panel = document.getElementById("debug-log");
  if (panel) panel.textContent = debugLines.join("\n");
}

function dbgState() {
  if (!DEBUG) return;
  const el = document.getElementById("debug-state");
  if (!el) return;
  const a = lessonAudio;
  el.textContent =
    `build: ${BUILD}\n` +
    `phase: ${state.phase}\n` +
    `item: ${state.currentItem ? state.currentItem.id : "—"}\n` +
    `queue: ${state.queue.length} left · ${state.presented} shown\n` +
    `timer: ${phaseTimer ? "armed" : "—"}\n` +
    `audioPaused flag: ${state.audioPaused}\n` +
    `el.paused: ${a.paused}  el.ended: ${a.ended}\n` +
    `time: ${a.currentTime.toFixed(1)}s / ${isNaN(a.duration) ? "?" : a.duration.toFixed(1)}s\n` +
    `mediaSession: ${("mediaSession" in navigator) ? navigator.mediaSession.playbackState : "unsupported"}\n` +
    `secure context: ${window.isSecureContext}`;
}

if (DEBUG) setInterval(dbgState, 250);

// ── AUDIO ENGINE ──────────────────────────────────────────
// Primary audio element — Media Session attaches here.
// All lesson audio plays through this one element.
const lessonAudio = new Audio();
lessonAudio.preload = "none";

// Fallback TTS (only used if audio file fails to load)
function ttsFallback(text, lang = "en-US", onEnd) {
  if (!("speechSynthesis" in window)) { onEnd && onEnd(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang; u.rate = 0.92;
  if (onEnd) u.onend = onEnd;
  window.speechSynthesis.speak(u);
}

function playItem(item, onEnd) {
  clipToken++;
  window.speechSynthesis && window.speechSynthesis.cancel();
  lessonAudio.pause();
  lessonAudio.currentTime = 0;

  lessonAudio.src = item.audioSrc;
  setRate(state.speed);
  state.lessonClip = true;

  lessonAudio.onended = () => {
    state.audioPaused = false;
    updateWaveform(false);
    onEnd && onEnd();
  };

  lessonAudio.onerror = () => {
    state.audioPaused = false;
    // Audio file missing — fall back to TTS
    const text = stripLangMarkers(item.script || item.caption || item.hint || item.english || "");
    ttsFallback(text, "en-US", onEnd);
  };

  lessonAudio.play()
    .then(() => {
      updateWaveform(true);
      if ("mediaSession" in navigator) {
        navigator.mediaSession.playbackState = "playing";
      }
    })
    .catch((e) => {
      // Interrupted by a press or the next clip, not a failed file.
      if (e.name === "AbortError") return;
      const text = stripLangMarkers(item.script || item.caption || item.hint || item.english || "");
      ttsFallback(text, "en-US", onEnd);
    });
}

// Loading a new src resets playbackRate to defaultPlaybackRate, so set both.
function setRate(r) {
  lessonAudio.defaultPlaybackRate = r;
  lessonAudio.playbackRate = r;
}

function stopAudio() {
  state.audioPaused = false;
  lessonAudio.pause();
  lessonAudio.currentTime = 0;
  window.speechSynthesis && window.speechSynthesis.cancel();
  updateWaveform(false);
}

// ── WAVEFORM ANIMATION ────────────────────────────────────
function updateWaveform(playing) {
  const bars = document.querySelectorAll(".wave-bar");
  bars.forEach((b) => b.classList.toggle("playing", playing));
}

// ── APP STATE ─────────────────────────────────────────────
const state = {
  phase: "idle",      // idle | listening | wait_response | show_answer | review_intro | done
  mode: "lesson",     // lesson | review
  review: null,       // review bookkeeping: misses, re-asks, replays, deferred
  queue: [],          // items still to present this session
  presented: 0,       // how many have been shown (incl. requeues)
  requeued: {},       // id -> times returned to the queue this session
  currentItem: null,
  promptStartTime: null,
  sessionResults: [],
  progress: loadProgress(),
  _pendingLatency: null,
  _pendingTimedOut: false,
  ccOn: loadCC(),
  audioPaused: false,   // true while user has manually paused mid-item
  waiting: false,       // true while the wait sound times a response window
  speed: loadSpeed(),   // lesson-clip playback rate
  lessonClip: false,    // true while lessonAudio holds a lesson clip
  modulesFrom: "start", // screen to return to when leaving the modules list
};

// ── DOM REFS ─────────────────────────────────────────────
const screen = {
  start:   document.getElementById("screen-start"),
  lesson:  document.getElementById("screen-lesson"),
  answer:  document.getElementById("screen-answer"),
  summary: document.getElementById("screen-summary"),
  modules: document.getElementById("screen-modules"),
  quiz:    document.getElementById("screen-quiz"),
};

const els = {
  startBtn:        document.getElementById("btn-start"),
  continueBtn:     document.getElementById("btn-continue"),
  // lesson
  moduleTag:       document.getElementById("module-tag"),
  itemTypeLabel:   document.getElementById("item-label"),
  vowelDisplay:    document.getElementById("vowel-display"),
  promptDisplay:   document.getElementById("prompt-display"),
  ccPanel:         document.getElementById("cc-panel"),
  ccText:          document.getElementById("cc-text"),
  ccToggle:        document.getElementById("btn-cc"),
  speedBtn:        document.getElementById("btn-speed"),
  tapZone:         document.getElementById("tap-zone"),
  tapInstruction:  document.getElementById("tap-instruction"),
  progressBar:     document.getElementById("progress-bar"),
  progressText:    document.getElementById("progress-text"),
  // answer
  answerEnglish:   document.getElementById("answer-english"),
  answerText:      document.getElementById("answer-text"),
  answerHint:      document.getElementById("answer-hint"),
  latencyBadge:    document.getElementById("latency-badge"),
  btnNo:           document.getElementById("btn-no"),
  btnMaybe:        document.getElementById("btn-maybe"),
  btnYes:          document.getElementById("btn-yes"),
  // summary
  summaryBody:     document.getElementById("summary-body"),
  btnRestart:      document.getElementById("btn-restart"),
  reviewBtn:       document.getElementById("btn-review"),
  // modules
  modulesBtn:      document.getElementById("btn-modules"),
  lessonModulesBtn:document.getElementById("btn-lesson-modules"),
  modulesBack:     document.getElementById("btn-modules-back"),
  modulesList:     document.getElementById("modules-list"),
  expandAll:       document.getElementById("btn-expand-all"),
  collapseAll:     document.getElementById("btn-collapse-all"),
};

// ── SCREEN SWITCHING ─────────────────────────────────────
function showScreen(name) {
  Object.values(screen).forEach((s) => s.classList.remove("active"));
  screen[name].classList.add("active");
}

// ── CC TOGGLE ────────────────────────────────────────────
function applyCC() {
  els.ccPanel.classList.toggle("cc-visible", state.ccOn);
  els.ccToggle.classList.toggle("cc-active", state.ccOn);
  els.ccToggle.setAttribute("aria-pressed", state.ccOn);
}

// ── SPEED TOGGLE ─────────────────────────────────────────
// One button that steps through SPEEDS and wraps around.
function applySpeed() {
  els.speedBtn.textContent = `${state.speed}×`;
  els.speedBtn.setAttribute("aria-label", `Lesson speed ${state.speed}×. Tap to change.`);
  if (state.lessonClip) setRate(state.speed);
}

els.speedBtn.addEventListener("click", () => {
  state.speed = SPEEDS[(SPEEDS.indexOf(state.speed) + 1) % SPEEDS.length];
  saveSpeed(state.speed);
  dbg("⏩ speed", `${state.speed}×`);
  applySpeed();
});

els.ccToggle.addEventListener("click", () => {
  state.ccOn = !state.ccOn;
  saveCC(state.ccOn);
  applyCC();
});

// ── PROGRESS BAR ─────────────────────────────────────────
function updateProgress() {
  const total = state.presented + state.queue.length;
  const pct = total ? Math.round((state.presented / total) * 100) : 0;
  els.progressBar.style.width = pct + "%";
  els.progressText.textContent = `${state.presented} / ${total}`;
}

// ── MODULE LABEL ─────────────────────────────────────────
function getModuleTag(item) {
  if (item.id.startsWith("vowel")) return "Module 0 · Vowels";
  if (["concept_tion_intro","worked_nation","prompt_information",
       "prompt_conversation","concept_e_before_s","prompt_station"].includes(item.id))
    return "Module 1 · -tion → -ción";
  if (["concept_al_intro","worked_normal","worked_natural","prompt_metal",
       "prompt_animal","prompt_total","concept_silent_h","prompt_hospital"].includes(item.id))
    return "Module 2 · -al (stress shift)";
  if (["concept_ic_intro","worked_electric","prompt_public",
       "prompt_historic"].includes(item.id))
    return "Module 3 · -ic → -ico";
  if (["concept_verbs_intro","worked_querer","concept_necesitar","prompt_necesito",
       "worked_usar","concept_hablar","prompt_hablo"].includes(item.id))
    return "Module 4 · Verb I-form";
  return "Module 5 · Chaining";
}

// ── POSITION (for "Continue") ────────────────────────────
// Index into LESSON_ITEMS of the furthest new item reached. Requeued
// items don't move it, so continuing never steps backwards.
function loadPosition() {
  try { return Number(localStorage.getItem("lt_position")) || 0; } catch { return 0; }
}
function savePosition(i) {
  try { localStorage.setItem("lt_position", String(i)); } catch {}
}

function updateContinueBtn() {
  const pos = loadPosition();
  els.continueBtn.classList.toggle("hidden", pos <= 0);
  if (pos > 0) els.continueBtn.textContent =
    `Continue · ${getModuleTag(LESSON_ITEMS[pos])}`;
  // Review needs something to review: at least one prompt already met.
  const seen = PROMPT_ITEMS.filter((p) => loadLast()[p.id]).length;
  els.reviewBtn.classList.toggle("hidden", seen === 0);
  if (seen) els.reviewBtn.textContent = `Review what I've practiced (${seen})`;
}

// ── LESSON FLOW ──────────────────────────────────────────
// fromIndex lets the modules list start anywhere; the session then runs
// on through every module after it.
function startLesson(fromIndex = 0) {
  state.mode = "lesson";
  state.review = null;
  state.queue = LESSON_ITEMS.slice(fromIndex);
  state.presented = 0;
  state.requeued = {};
  state.sessionResults = [];
  dbg("▶ session", `from ${LESSON_ITEMS[fromIndex].id}`);
  showScreen("lesson");
  applyCC();
  nextItem();
}

// An item that got no response was never assessed, so its SM-2 state
// is left untouched and it simply comes back — same as a card you
// never answered in Anki. Capped at one requeue per session so a
// fully hands-free learner can't loop forever.
function requeueItem(item) {
  const n = state.requeued[item.id] || 0;
  if (n >= 1) {
    dbg("↷ not requeued", item.id + " (already returned once)");
    return false;
  }
  state.requeued[item.id] = n + 1;
  state.queue.push(item);
  dbg("↷ requeued", item.id);
  return true;
}

function nextItem() {
  clearPhaseTimer();
  if (state.queue.length === 0) {
    if (state.mode === "lesson") lessonFinished();
    else showSummary();
    return;
  }

  const item = state.queue.shift();
  state.currentItem = item;
  state.presented++;
  updateProgress();
  if (state.mode === "lesson" && !state.requeued[item.id])
    savePosition(LESSON_ITEMS.indexOf(item));

  els.moduleTag.textContent =
    (state.mode === "review" ? "Review · " : "") + getModuleTag(item);
  updateMediaMetadata(item);

  if (item.type === "prompt") showPrompt(item);
  else showListenItem(item);
}

// Concept, vowel, worked — all share the listening screen layout
function showListenItem(item) {
  state.phase = "listening";

  // Type badge
  const labels = { concept: "Listen", vowel: "Vowel", worked: "Worked Example" };
  els.itemTypeLabel.textContent = (labels[item.type] || "Listen") +
    (state.mode === "review" ? " again" : "");
  els.itemTypeLabel.dataset.type = item.type;

  // Vowel letter or hide it
  if (item.type === "vowel") {
    els.vowelDisplay.textContent = item.vowelLetter;
    els.vowelDisplay.classList.remove("hidden");
  } else {
    els.vowelDisplay.classList.add("hidden");
  }

  // Worked example: show English → answer above waveform
  if (item.type === "worked") {
    els.promptDisplay.textContent = `"${item.english}" → ${item.answer}`;
    els.promptDisplay.classList.remove("hidden");
  } else {
    els.promptDisplay.classList.add("hidden");
  }

  // CC text. Captions carry {{es:…}} / {{en:…}} pronunciation markers for
  // the audio generator; strip them for display.
  els.ccText.textContent = stripLangMarkers(item.caption || "");

  els.tapInstruction.textContent = "Tap or press Space to continue";
  els.tapZone.classList.remove("pulsing");

  playItem(item, () => {
    els.tapZone.classList.add("pulsing");
    // Teaching items carry no measurement, so flowing on automatically
    // costs nothing. A press during the gap just advances sooner.
    // The gap is a silent track, not a setTimeout: with the screen locked,
    // iOS suspends the page the moment audio stops, so a timer here never
    // fired until the phone was unlocked. Advancing from the track's
    // `ended` event keeps one clip chaining straight into the next.
    startWait("gap", TEACHING_GAP, () => {
      dbg("⏩ auto-advance", item.id);
      handleAdvance();
    });
  });
}

function showPrompt(item) {
  state.phase = "wait_response";
  state.promptStartTime = null;

  els.itemTypeLabel.textContent = "Your turn";
  els.itemTypeLabel.dataset.type = "prompt";
  els.vowelDisplay.classList.add("hidden");

  // Big English word — the only thing on screen
  els.promptDisplay.textContent = `"${item.english}"`;
  els.promptDisplay.classList.remove("hidden");

  els.ccText.textContent = "";  // No CC spoiler on prompt
  els.tapInstruction.textContent = "Think of the answer, then tap or press Space";
  els.tapZone.classList.remove("pulsing");

  playItem(item, () => {
    state.promptStartTime = Date.now();
    els.tapZone.classList.add("pulsing");
    // No response within the window is MISSING DATA, not a wrong answer.
    // We reveal the answer but record no latency and no rating.
    startWait("prompt", PROMPT_TIMEOUT, () => {
      dbg("⏰ prompt timeout", item.id + " — no attempt recorded");
      revealAnswer({ timedOut: true });
    });
  });
}

function revealAnswer(opts) {
  clearPhaseTimer();
  const timedOut = !!(opts && opts.timedOut);
  const item = state.currentItem;
  // A timed-out prompt yields no latency — imputing one would put a pile
  // of identical ceiling values into the analysis and flatten any real signal.
  const latencyMs = (!timedOut && state.promptStartTime)
    ? Date.now() - state.promptStartTime
    : null;
  state.phase = "show_answer";
  stopAudio();
  showScreen("answer");
  updateMediaMetadata(item, true);

  els.answerEnglish.textContent = `"${item.english}"`;
  els.answerText.textContent = item.answer;
  els.answerHint.textContent = item.hint || "";

  if (latencyMs !== null) {
    els.latencyBadge.textContent = `${(latencyMs / 1000).toFixed(1)}s`;
    els.latencyBadge.classList.remove("hidden");
  } else {
    els.latencyBadge.classList.add("hidden");
  }

  state._pendingLatency = latencyMs;
  state._pendingTimedOut = timedOut;

  // Say the answer, then cue that a self-report is expected. With the
  // screen off this spoken cue is the only affordance the learner has.
  speakAnswer(item, awaitReport);
}

// Self-report is optional. Staying silent is not a rating — the item
// is left unassessed and simply returns.
function awaitReport() {
  const item = state.currentItem;
  playCue("how_did_you_do", () => {
    startWait("report", REPORT_TIMEOUT, () => {
      dbg("⏰ report timeout", item.id + " — no rating recorded");
      skipReport();
    });
  });
}

// No self-report given. SM-2 is deliberately NOT updated: the item was
// never assessed, so its interval stays exactly where it was and the
// item comes back rather than being scored on silence.
function skipReport() {
  clearPhaseTimer();
  const item = state.currentItem;
  const result = {
    id: item.id,
    quality: null,
    latencyMs: null,
    outcome: state._pendingTimedOut ? "no_attempt" : "no_report",
    speed: state.speed,
    phase: state.mode,
  };
  state.sessionResults.push(result);
  logResult(result);
  saveLast(item.id, "none");
  dbg("○ no response", `${item.id} — SM-2 untouched`);
  requeueItem(item);
  showScreen("lesson");
  nextItem();
}

// ── ANSWER-PHASE AUDIO ────────────────────────────────────
// The answer, the spoken cues, and the wait sound all play through
// lessonAudio. Device speech goes silent once the screen locks, and any
// gap in playback lets the phone drop its media controls, which would
// leave a hands-free learner with no way to self-report.
// The token makes a superseded or cancelled clip unable to call onEnd.
let clipToken = 0;

const CUE_TEXT = {
  how_did_you_do: "How did you do?",
  got_it:    "Got it.",
  come_back: "We'll come back to that.",
  review_intro: "Now let's review. Press one time to skip.",
  go_back:   "Let's go back over that.",
  next_time: "We'll pick this up next time.",
};

// opts: onEnd, fallbackText/fallbackLang (device voice if the file fails),
// wave (animate the waveform), onFail (replaces the fallback entirely).
function playClip(src, opts) {
  const { onEnd, fallbackText, fallbackLang = "en-US", wave = true, onFail } = opts;
  const token = ++clipToken;
  const finish = () => {
    if (token !== clipToken) return;
    clipToken++;
    state.audioPaused = false;
    updateWaveform(false);
    onEnd && onEnd();
  };
  let fellBack = false;
  const fallback = () => {
    if (token !== clipToken || fellBack) return;
    fellBack = true;
    if (onFail) { onFail(); return; }
    if (!fallbackText || !("speechSynthesis" in window)) { finish(); return; }
    // Device voice beats nothing, but it may never finish with the screen
    // off, so it gets a deadline rather than stranding the flow.
    const u = new SpeechSynthesisUtterance(fallbackText);
    u.lang = fallbackLang; u.rate = 0.9;
    u.onend = finish;
    u.onerror = finish;
    setTimeout(finish, 4000);
    window.speechSynthesis.speak(u);
  };

  window.speechSynthesis && window.speechSynthesis.cancel();
  lessonAudio.pause();
  lessonAudio.src = src;
  setRate(1);
  state.lessonClip = false;
  lessonAudio.onended = finish;
  lessonAudio.onerror = fallback;
  lessonAudio.play()
    .then(() => { if (token === clipToken && wave) updateWaveform(true); })
    .catch((e) => { if (e.name !== "AbortError") fallback(); });
}

// The Spanish answer. Replayable from the answer screen.
function speakAnswer(item, onEnd) {
  playClip(`audio/answers/${item.id}.mp3`,
    { onEnd, fallbackText: item.answer, fallbackLang: "es-MX" });
}

function playCue(name, onEnd) {
  playClip(`audio/ui/cue_${name}.mp3`, { onEnd, fallbackText: CUE_TEXT[name], wave: false });
}

// Waiting for the learner. A soft pad plays, with a gentle chime a few
// seconds before time is up. The track is exactly `ms` long and its end IS
// the timeout: timers can be delayed with the screen off, audio events
// aren't. The timer is only a backstop in case the track can't play.
function startWait(kind, ms, onTimeout) {
  clearPhaseTimer();
  state.waiting = true;
  const done = () => {
    if (!state.waiting) return;
    clearPhaseTimer();
    onTimeout();
  };
  playClip(`audio/ui/wait_${kind}.wav`, { onEnd: done, wave: false, onFail: () => {} });
  phaseTimer = setTimeout(done, ms + 1500);
}

// A response supersedes whatever answer-phase clip is playing.
function cancelClip() {
  clipToken++;
  stopAudio();
}

function rateAnswer(quality) {
  const item = state.currentItem;
  clipToken++;
  clearPhaseTimer();
  clearTimeout(pressTimer);
  pressCount = 0;
  dbg("★ rated", `${item.id} = ${["missed","almost","got it"][quality]}`);
  state.progress[item.id] = sm2Apply(state.progress[item.id] || {}, quality);
  saveProgress(state.progress);
  const result = {
    id: item.id,
    quality,
    latencyMs: state._pendingLatency,
    // Rated after a timed-out prompt: the rating stands, but there is no
    // usable latency, so it must stay out of the timing analysis.
    outcome: state._pendingTimedOut ? "rated_no_attempt" : "rated",
    // Lesson speed is the learner's choice, so it travels with each result:
    // a slowed-down lesson is a different exposure.
    speed: state.speed,
    // A review answer is a second exposure, so it's kept apart in analysis.
    phase: state.mode,
  };
  state.sessionResults.push(result);
  logResult(result);
  saveLast(item.id, OUTCOME[quality]);
  if (state.mode === "review") reviewFollowUp(item, quality);
  showScreen("lesson");
  nextItem();
}

// ── REVIEW ────────────────────────────────────────────────
// Plays straight after the lesson (one press during the intro skips it)
// and from "Review what I've practiced" on the start screen. Every prompt
// already met comes back, weak ones more often:
//
//   missed 3×, almost 2×, no self-report 2×, got it 1×
//
// Copies are dealt in rounds (everything once, then the weak ones, then
// the missed ones), each round shuffled, so repeats are spread across the
// review instead of bunched (spacing). Within the review:
//
//   missed once   → asked again two prompts later
//   missed twice  → "Let's go back over that": its teaching items replay
//                   (the prompt's `rules`), then one more try
//   missed thrice → "We'll pick this up next time": dropped from this
//                   review and left to SM-2, which brings it back tomorrow
//   almost        → asked again once
//   no response   → returns once, never rated (invariant 3)
//
// The cap is deliberate. Looping until "got it" traps a hands-free learner,
// and the "got it" that ends such a loop is often a press to escape rather
// than a judgment (judgments of learning run overconfident), which would
// put false ratings into the data.
const REVIEW_WEIGHT = { missed: 3, almost: 2, none: 2, got: 1 };

function buildReviewDeck(outcomes) {
  const items = PROMPT_ITEMS.filter((p) => outcomes[p.id]);
  const weight = (p) => REVIEW_WEIGHT[outcomes[p.id]] || 1;
  const deck = [];
  for (let round = 1; round <= 3; round++) {
    const r = shuffled(items.filter((p) => weight(p) >= round));
    // Never the same prompt twice in a row across a round boundary.
    if (r.length && r[0] === deck[deck.length - 1]) {
      if (r.length > 1) [r[0], r[1]] = [r[1], r[0]];
      else r.shift();
    }
    deck.push(...r);
  }
  return deck;
}

// This session's lesson, final outcome per prompt.
function sessionOutcomes() {
  const o = {};
  state.sessionResults
    .filter((r) => r.phase === "lesson")
    .forEach((r) => { o[r.id] = r.quality === null ? "none" : OUTCOME[r.quality]; });
  return o;
}

function savedOutcomes() {
  return Object.fromEntries(Object.entries(loadLast()).map(([id, v]) => [id, v.outcome]));
}

// The lesson ran to its end. Offer the review with a spoken cue; the beat
// after it is the silent gap track, so a locked phone carries straight on.
function lessonFinished() {
  savePosition(0);  // reached the end: the next session starts fresh
  if (!state.sessionResults.some((r) => r.phase === "lesson")) { showSummary(); return; }
  state.phase = "review_intro";
  state.currentItem = null;
  showScreen("lesson");
  els.moduleTag.textContent = "Review";
  els.itemTypeLabel.textContent = "Review";
  els.itemTypeLabel.dataset.type = "prompt";
  els.vowelDisplay.classList.add("hidden");
  els.promptDisplay.textContent = "Now let's review";
  els.promptDisplay.classList.remove("hidden");
  els.ccText.textContent = CUE_TEXT.review_intro;
  els.tapInstruction.textContent = "Tap or press Space to skip the review";
  els.tapZone.classList.add("pulsing");
  updateMediaMetadata("Review");
  playCue("review_intro", () =>
    startWait("gap", TEACHING_GAP, () => startReview("lesson")));
}

function skipReview() {
  dbg("⏭ review skipped");
  clearPhaseTimer();
  cancelClip();
  showSummary();
}

// source: "lesson" (the session just finished) | "menu" (saved outcomes)
function startReview(source) {
  clearPhaseTimer();
  const deck = buildReviewDeck(source === "lesson" ? sessionOutcomes() : savedOutcomes());
  if (!deck.length) { showSummary(); return; }
  state.mode = "review";
  state.review = { source, misses: {}, reasked: {}, replays: 0, deferred: [] };
  if (source === "menu") state.sessionResults = [];
  state.queue = deck;
  state.presented = 0;
  state.requeued = {};
  dbg("▶ review", `${deck.length} prompts from ${source}`);
  showScreen("lesson");
  applyCC();
  nextItem();
}

// Two other prompts in between: hearing it again straight away is echo,
// not recall. If a copy is already that close, it serves.
function askAgainLater(item) {
  if (state.queue.slice(0, 3).includes(item)) return;
  state.queue.splice(Math.min(2, state.queue.length), 0, item);
}

function reviewFollowUp(item, quality) {
  const rv = state.review;
  if (quality === 2) return;
  if (quality === 1) {
    if (!rv.reasked[item.id]) { rv.reasked[item.id] = true; askAgainLater(item); }
    return;
  }
  const n = rv.misses[item.id] = (rv.misses[item.id] || 0) + 1;
  if (n === 1) {
    askAgainLater(item);
  } else if (n === 2) {
    const lessons = (item.rules || []).map((id) => ITEM_BY_ID[id]).filter(Boolean);
    state.queue.splice(0, 0, ...lessons);
    // One other prompt between the replay and the retry, when there is one.
    state.queue.splice(lessons.length + Math.min(1, state.queue.length - lessons.length), 0, item);
    rv.replays++;
    dbg("↺ replaying", `${item.rules.join(", ")} for ${item.id}`);
  } else {
    rv.deferred.push(item.id);
    state.queue = state.queue.filter((i) => i !== item);
    dbg("→ deferred", `${item.id} — left to SM-2`);
  }
}

// The cue after a "missed it" says what happens next in a review.
function missCue() {
  if (state.mode !== "review" || !state.currentItem) return "come_back";
  const n = (state.review.misses[state.currentItem.id] || 0) + 1;
  return n === 2 ? "go_back" : n >= 3 ? "next_time" : "come_back";
}

function summaryRows(r) {
  const count = (q) => r.filter((x) => x.quality === q).length;
  // Latency stats exclude every unanswered prompt — a timeout has no
  // measured response time and averaging one in would be fiction.
  const lats = r.filter((x) => typeof x.latencyMs === "number");
  const avg = lats.length
    ? (lats.reduce((s, x) => s + x.latencyMs, 0) / lats.length / 1000).toFixed(1) + "s" : "—";
  return {
    timed: lats.length,
    html: `
    <div class="stat-row got"><span>✓ Got it</span><strong>${count(2)}</strong></div>
    <div class="stat-row maybe"><span>~ Almost</span><strong>${count(1)}</strong></div>
    <div class="stat-row missed"><span>✗ Missed</span><strong>${count(0)}</strong></div>
    <div class="stat-row"><span>○ No response</span><strong>${count(null)}</strong></div>
    <div class="stat-row"><span>Avg response time</span><strong>${avg}</strong></div>`,
  };
}

function showSummary() {
  state.phase = "done";
  stopAudio();
  showScreen("summary");
  updateMediaMetadata("Session complete");
  const lesson = state.sessionResults.filter((x) => x.phase !== "review");
  const review = state.sessionResults.filter((x) => x.phase === "review");
  const parts = [];

  if (lesson.length) {
    const s = summaryRows(lesson);
    const concepts = LESSON_ITEMS.filter((i) => i.type !== "prompt").length;
    parts.push(`
    <h3 class="summary-heading">Lesson</h3>
    <div class="stat-row"><span>Items presented</span><strong>${lesson.length}</strong></div>
    <div class="stat-row"><span>Concepts covered</span><strong>${concepts}</strong></div>
    ${s.html}`);
  }

  if (review.length) {
    const s = summaryRows(review);
    const rv = state.review || { replays: 0, deferred: [] };
    const later = rv.deferred.map((id) => `“${ITEM_BY_ID[id].english}”`).join(", ");
    parts.push(`
    <h3 class="summary-heading">Review</h3>
    <div class="stat-row"><span>Prompts asked</span><strong>${review.length}</strong></div>
    ${s.html}
    <div class="stat-row"><span>Lessons replayed</span><strong>${rv.replays}</strong></div>
    ${later ? `<p class="summary-note">Coming back next time: ${later}.</p>` : ""}`);
  }

  els.summaryBody.innerHTML = parts.join("") + `
    <p class="summary-note">
      Missed items reappear sooner next session. Unanswered items keep their
      existing schedule — they were never assessed, so nothing was inferred
      from the silence.
    </p>`;
}

// ── MULTI-PRESS DETECTION ─────────────────────────────────
// Many headsets (Apple EarPods on Windows among them) only ever report
// a single play/pause action — the OS never synthesizes nexttrack or
// previoustrack from a double or triple click. So we count the presses
// ourselves: collect actions arriving in quick succession and resolve
// once the user stops pressing. One physical button, three commands.
const MULTI_PRESS_WINDOW = 450;  // ms of quiet before we decide
let pressCount = 0;
let pressTimer = null;

function registerPress(onResolve) {
  pressCount++;
  dbg("· press " + pressCount, "waiting…");
  clearTimeout(pressTimer);
  pressTimer = setTimeout(() => {
    const n = pressCount;
    pressCount = 0;
    dbg("⇢ resolved", n + (n === 1 ? " press" : " presses"));
    onResolve(n);
  }, MULTI_PRESS_WINDOW);
}

// Answer screen: 1 = got it, 2 = missed it, 3+ = replay the answer.
function handleAnswerPress() {
  // The learner is responding, so cancel the no-response timeout before
  // it can fire while we're still counting presses.
  clearPhaseTimer();
  cancelClip();
  registerPress((n) => {
    if (n === 1) {
      playCue("got_it", () => rateAnswer(2));
    } else if (n === 2) {
      playCue(missCue(), () => rateAnswer(0));
    } else {
      // Replay, then restart the window so they still get a chance to rate.
      speakAnswer(state.currentItem, awaitReport);
    }
  });
}

// ── INPUT HANDLING ────────────────────────────────────────
function isAudioPlaying() {
  // The wait sound is a clock, not content: a press during it answers.
  if (state.waiting) return false;
  if (!lessonAudio.paused && !lessonAudio.ended) return true;
  if ("speechSynthesis" in window && window.speechSynthesis.speaking) return true;
  return false;
}

// Space / tap / single headset press.
// Priority: replay-answer → pause → resume → advance.
function handleTap() {
  // On the answer screen every press feeds the multi-press counter,
  // which resolves to a rating once you stop pressing.
  if (state.phase === "show_answer") {
    handleAnswerPress();
    return;
  }
  // The review intro says "press one time to skip", so a press skips.
  if (state.phase === "review_intro") {
    skipReview();
    return;
  }

  if (isAudioPlaying()) {
    // Pause mid-item
    state.audioPaused = true;
    lessonAudio.pause();
    window.speechSynthesis && window.speechSynthesis.pause();
    updateWaveform(false);
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused";
    els.tapZone.classList.remove("pulsing");
    els.tapInstruction.textContent = "Tap or Space to resume";
  } else if (state.audioPaused) {
    // Resume from where it left off
    state.audioPaused = false;
    lessonAudio.play().then(() => {
      updateWaveform(true);
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing";
    });
    window.speechSynthesis && window.speechSynthesis.resume();
    els.tapInstruction.textContent = "Tap or press Space to continue";
  } else {
    // Audio has ended — advance
    handleAdvance();
  }
}

function handleAdvance() {
  if (state.phase === "listening") {
    stopAudio();
    nextItem();
  } else if (state.phase === "wait_response") {
    revealAnswer();
  } else if (state.phase === "review_intro") {
    // A real "next" button means go on, so the review starts now.
    startReview("lesson");
  }
}

els.tapZone.addEventListener("click", () => { dbg("👆 tap zone"); handleTap(); });
document.addEventListener("keydown", (e) => {
  // Buttons and list headings handle Space themselves.
  if (e.target.tagName === "BUTTON" || e.target.tagName === "SUMMARY") return;
  if (!screen.lesson.classList.contains("active") &&
      !screen.answer.classList.contains("active")) return;
  if (e.code === "Space") { e.preventDefault(); dbg("⌨ Space"); handleTap(); }
});

els.btnNo.addEventListener("click",    () => rateAnswer(0));
els.btnMaybe.addEventListener("click", () => rateAnswer(1));
els.btnYes.addEventListener("click",   () => rateAnswer(2));

document.addEventListener("keydown", (e) => {
  if (state.phase !== "show_answer") return;
  if (e.code === "KeyN" || e.code === "Digit1") rateAnswer(0);
  if (e.code === "KeyM" || e.code === "Digit2") rateAnswer(1);
  if (e.code === "KeyY" || e.code === "Digit3") rateAnswer(2);
});

els.startBtn.addEventListener("click",    () => startLesson(0));
els.continueBtn.addEventListener("click", () => startLesson(loadPosition()));
els.reviewBtn.addEventListener("click",   () => startReview("menu"));
els.btnRestart.addEventListener("click",  () => { updateContinueBtn(); showScreen("start"); });

// ── MODULES SCREEN ────────────────────────────────────────
// Modules in lesson order, each with its items and their array index.
function getModules() {
  const mods = [];
  LESSON_ITEMS.forEach((item, index) => {
    const name = getModuleTag(item);
    let m = mods[mods.length - 1];
    if (!m || m.name !== name) mods.push(m = { name, items: [] });
    m.items.push({ item, index });
  });
  return mods;
}

const TYPE_LABELS = { concept: "Listen", vowel: "Vowel", worked: "Example", prompt: "Your turn" };

// Prompts show only the English: listing the answer would spoil the recall.
function itemTitle(item) {
  if (item.type === "prompt") return `Say: "${item.english}"`;
  if (item.type === "worked") return `"${item.english}" → ${item.answer}`;
  if (item.type === "vowel") return `The Spanish ${item.vowelLetter}`;
  return item.title || item.id;
}

function itemDetail(item) {
  if (item.type === "prompt") return "You'll be asked to say this in Spanish.";
  return stripLangMarkers(item.caption || "");
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function renderModules() {
  // Mid-lesson, "here" is the item on screen; otherwise the saved position.
  const here = state.modulesFrom === "lesson" && state.currentItem
    ? LESSON_ITEMS.indexOf(state.currentItem) : loadPosition();
  els.modulesList.replaceChildren();

  getModules().forEach((mod) => {
    const prompts = mod.items.filter(({ item }) => item.type === "prompt");
    const practiced = prompts.filter(({ item }) => state.progress[item.id]).length;
    const isCurrent = mod.items.some(({ index }) => index === here);

    const details = el("details", "module" + (isCurrent ? " is-current" : ""));
    details.open = isCurrent;

    const summary = el("summary");
    const title = el("span", "module-title");
    title.append(
      el("span", "module-name", mod.name),
      el("span", "module-meta", `${mod.items.length} items` +
        (prompts.length ? ` · ${practiced}/${prompts.length} practiced` : ""))
    );
    summary.append(title);

    const body = el("div", "module-body");
    const startBtn = el("button", "btn-secondary", "Start this module");
    startBtn.addEventListener("click", () => startLesson(mod.items[0].index));
    const list = el("ul", "module-items");

    mod.items.forEach(({ item, index }) => {
      const row = el("details", "module-item" + (index === here ? " is-current" : ""));
      const rowSummary = el("summary");
      const chip = el("span", "type-chip", TYPE_LABELS[item.type]);
      chip.dataset.type = item.type;
      rowSummary.append(chip, el("span", "item-name", itemTitle(item)));
      if (item.type === "prompt" && state.progress[item.id])
        rowSummary.append(el("span", "item-done", "✓"));

      const detail = el("div", "item-detail");
      const playBtn = el("button", "btn-chip", "Start here →");
      playBtn.addEventListener("click", () => startLesson(index));
      detail.append(el("p", null, itemDetail(item)), playBtn);

      row.append(rowSummary, detail);
      const li = el("li");
      li.append(row);
      list.append(li);
    });

    body.append(startBtn, list);
    details.append(summary, body);
    els.modulesList.append(details);
  });
}

// Leaving a lesson for the list pauses it completely: no timer may fire
// and nothing may keep playing while the learner browses.
function openModules(from) {
  if (from === "lesson") {
    clearPhaseTimer();
    clearTimeout(pressTimer);
    pressCount = 0;
    cancelClip();
    state.phase = "idle";
  }
  state.modulesFrom = from;
  renderModules();
  showScreen("modules");
  const current = els.modulesList.querySelector(".module.is-current");
  if (current) current.scrollIntoView({ block: "nearest" });
}

// Back to a lesson replays the item that was interrupted from its start.
function closeModules() {
  const item = state.currentItem;
  if (state.modulesFrom === "lesson" && item) {
    showScreen("lesson");
    if (item.type === "prompt") showPrompt(item);
    else showListenItem(item);
  } else {
    updateContinueBtn();
    showScreen("start");
  }
}

function setAllOpen(open) {
  els.modulesList.querySelectorAll("details").forEach((d) => { d.open = open; });
}

els.modulesBtn.addEventListener("click",       () => openModules("start"));
els.lessonModulesBtn.addEventListener("click", () => openModules("lesson"));
els.modulesBack.addEventListener("click",      closeModules);
els.expandAll.addEventListener("click",        () => setAllOpen(true));
els.collapseAll.addEventListener("click",      () => setAllOpen(false));

// ── MEDIA SESSION API ─────────────────────────────────────
// The lock screen, notification and a connected car show this as the track.
// A prompt shows only the English until the answer is revealed (anything
// sooner would spoil the recall); from the reveal on, the Spanish is the
// title, so a learner can read the word without unlocking the phone.
function updateMediaMetadata(item, revealed = false) {
  if (!("mediaSession" in navigator) || !("MediaMetadata" in window)) return;
  const answer = revealed && typeof item === "object";
  const title =
    typeof item === "string" ? item :
    answer                  ? item.answer :
    item.type === "prompt"  ? `Say: "${item.english}"` :
    item.type === "vowel"   ? `Vowel: ${item.vowelLetter}` :
    item.type === "worked"  ? `"${item.english}" → ${item.answer}` :
    getModuleTag(item);
  navigator.mediaSession.metadata = new MediaMetadata({
    title,
    artist: answer ? `"${item.english}" in Spanish` : "LT Companion · Spanish",
    album:  "Language Transfer",
  });
}

if ("mediaSession" in navigator) {
  // A single headset press is ONE physical gesture, but the OS sends
  // either "play" or "pause" depending on what it believes the playback
  // state is. After a clip ends it believes playback stopped, so it sends
  // "play" — which must mean "continue", not "replay". Routing both
  // actions through handleTap() makes the gesture state-aware:
  //   playing      → pause
  //   paused       → resume
  //   ended        → advance to next item
  //   answer shown → replay the Spanish answer
  navigator.mediaSession.setActionHandler("play", () => {
    dbg("▶ MEDIA: play");
    handleTap();
  });

  navigator.mediaSession.setActionHandler("pause", () => {
    dbg("⏸ MEDIA: pause");
    handleTap();
  });

  // Next = advance (or rate Yes on answer screen). Hardware that reports
  // real track-skip gets the rating immediately, bypassing the press timer.
  navigator.mediaSession.setActionHandler("nexttrack", () => {
    dbg("⏭ MEDIA: nexttrack", state.phase === "show_answer" ? "rate YES" : "advance");
    if (state.phase === "show_answer") {
      clearTimeout(pressTimer); pressCount = 0;
      clearPhaseTimer();
      cancelClip();
      playCue("got_it", () => rateAnswer(2));
    } else handleAdvance();
  });

  // Prev = rate No on answer screen; replay on listen screen
  navigator.mediaSession.setActionHandler("previoustrack", () => {
    dbg("⏮ MEDIA: previoustrack", state.phase === "show_answer" ? "rate NO" : "replay");
    if (state.phase === "show_answer") {
      clearTimeout(pressTimer); pressCount = 0;
      clearPhaseTimer();
      cancelClip();
      playCue(missCue(), () => rateAnswer(0));
    }
    else if (state.currentItem) {
      stopAudio();
      if (state.phase === "listening") showListenItem(state.currentItem);
      else if (state.phase === "wait_response") showPrompt(state.currentItem);
    }
  });

  // Diagnostic only — these reveal what your hardware actually sends.
  // Some headsets/car controls emit seek instead of track-skip.
  ["seekbackward", "seekforward", "seekto", "stop"].forEach((action) => {
    try {
      navigator.mediaSession.setActionHandler(action, () => {
        dbg("⚙ MEDIA: " + action, "(unmapped)");
      });
    } catch (e) {
      dbg("⚠ unsupported action", action);
    }
  });
}

// Update media session playback state on audio events
lessonAudio.addEventListener("play",  () => {
  dbg("🔊 audio play", lessonAudio.src.split("/").pop());
  if ("mediaSession" in navigator)
    navigator.mediaSession.playbackState = "playing";
});
lessonAudio.addEventListener("pause", () => {
  dbg("🔇 audio pause");
  if ("mediaSession" in navigator)
    navigator.mediaSession.playbackState = "paused";
});
lessonAudio.addEventListener("ended", () => dbg("⏹ audio ended"));
lessonAudio.addEventListener("error", () => dbg("❌ audio error", lessonAudio.src.split("/").pop()));
document.addEventListener("visibilitychange", () =>
  dbg("👁 visibility", document.visibilityState));

// ── ASSESSMENT (pre/post) ─────────────────────────────────
// A separate screen with its own state: it never touches the lesson
// queue, the media session, or lessonAudio. CLAUDE.md "Assessment" records
// the course concept behind each choice here and what was turned down.
//
//   transfer  rule taught, word never heard in any lesson: did it generalize?
//   trained   drilled verbatim in the lesson: memorized?
//   control   real Spanish patterns the lesson never teaches: any gain here
//             is test-retest artifact, the baseline that justifies giving
//             the same form twice
//
// No item may be spelled the same in both languages (capital, animal were
// dropped): typing the English prompt back would score as correct.
const QUIZ_ITEMS = [
  { id: "q_education",      type: "transfer", prompt: "education",       expected: "educación" },
  { id: "q_celebration",    type: "transfer", prompt: "celebration",     expected: "celebración" },
  { id: "q_spiritual",      type: "transfer", prompt: "spiritual",       expected: "espiritual" },
  { id: "q_fantastic",      type: "transfer", prompt: "fantastic",       expected: "fantástico" },
  { id: "q_need_to_speak",  type: "transfer", prompt: "I need to speak", expected: "necesito hablar" },
  { id: "q_station",        type: "trained",  prompt: "station",         expected: "estación" },
  { id: "q_public",         type: "trained",  prompt: "public",          expected: "público" },
  { id: "q_want_to_speak",  type: "trained",  prompt: "I want to speak", expected: "quiero hablar" },
  { id: "q_university",     type: "control",  prompt: "university",      expected: "universidad" },
  { id: "q_exactly",        type: "control",  prompt: "exactly",         expected: "exactamente" },
  { id: "q_famous",         type: "control",  prompt: "famous",          expected: "famoso" },
];

// Case, spacing and punctuation never count. Accents are scored on their
// own: the lesson is audio and never teaches where a written accent goes.
function quizNormalize(s, keepAccents) {
  let t = String(s).toLowerCase().replace(/[.,;:!?¡¿"'()]/g, " ").replace(/\s+/g, " ").trim();
  t = t.normalize("NFD");
  if (!keepAccents) t = t.replace(/\p{M}/gu, "");
  return t.normalize("NFC");
}

// What an answer sounds like in Mexican Spanish. Learners mostly HEARD
// these words, so any Spanish spelling of the right sounds is the word:
// necesito / nesesito, hablar / ablar, quiero / kiero, público / publiko.
// English-style spellings ("ee", "oo") are not Spanish spellings and don't
// count. Both sides go through the same mapping, so it only has to be
// consistent, not phonetically complete.
function soundKey(s) {
  return quizNormalize(String(s).toLowerCase().replace(/ñ/g, "ny"))
    .replace(/ch/g, "§")            // keep ch while h is dropped
    .replace(/h/g, "")              // h is silent
    .replace(/§/g, "ch")
    .replace(/qu(?=[ei])/g, "k")
    .replace(/gu(?=[ei])/g, "g")
    .replace(/g(?=[ei])/g, "j")     // ge, gi sound like je, ji
    .replace(/c(?=[ei])/g, "s")     // ce, ci = se, si in Latin America
    .replace(/c(?!h)/g, "k")
    .replace(/q/g, "k")
    .replace(/z/g, "s")
    .replace(/x/g, "ks")
    .replace(/v/g, "b")
    .replace(/ll/g, "y")
    .replace(/y/g, "i")
    .replace(/([^r])\1+/g, "$1");  // doubled letters sound single; rr is its own sound
}

// Three levels, reported separately: sounds right (the headline: what the
// audio lesson teaches), spelled right, accent right.
function scoreAnswer(given, expected) {
  const blank = given.trim() === "";
  const soundCorrect = !blank && soundKey(given) === soundKey(expected);
  const correct = !blank && quizNormalize(given) === quizNormalize(expected);
  return { soundCorrect, correct, accentCorrect: correct && quizNormalize(given, true) === quizNormalize(expected, true) };
}

function quizScore(items) {
  const score = {};
  for (const k of ["transfer", "trained", "control"]) score[k] = { n: 0, soundCorrect: 0, correct: 0, accentCorrect: 0 };
  for (const it of items) {
    const s = score[it.type];
    s.n++;
    if (it.soundCorrect) s.soundCorrect++;
    if (it.correct) s.correct++;
    if (it.accentCorrect) s.accentCorrect++;
  }
  return score;
}

function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Results stay on this device until the learner chooses to send them.
function loadParticipant() {
  try { return localStorage.getItem("lt_participant") || ""; } catch { return ""; }
}
function saveParticipant(code) {
  try { localStorage.setItem("lt_participant", code); } catch {}
}
function loadQuizResults() {
  try { return JSON.parse(localStorage.getItem("lt_quiz_results") || "[]"); } catch { return []; }
}
function saveQuizResult(result) {
  try {
    const all = loadQuizResults();
    all.push(result);
    localStorage.setItem("lt_quiz_results", JSON.stringify(all));
  } catch {}
}

const quiz = {
  participant: "",
  phase: "pre",
  order: [],
  index: 0,
  answerFrom: null,   // when the spoken prompt finished: latency starts here
  startedAt: null,
  answers: [],
  result: null,
};

const qel = {
  intro:       document.getElementById("quiz-intro"),
  question:    document.getElementById("quiz-question"),
  results:     document.getElementById("quiz-results"),
  participant: document.getElementById("quiz-participant"),
  participantError: document.getElementById("quiz-participant-error"),
  history:     document.getElementById("quiz-history"),
  form:        document.getElementById("quiz-form"),
  count:       document.getElementById("quiz-count"),
  prompt:      document.getElementById("quiz-prompt"),
  answer:      document.getElementById("quiz-answer"),
  resultsTitle:document.getElementById("quiz-results-title"),
  resultsBody: document.getElementById("quiz-results-body"),
  exportStatus:document.getElementById("quiz-export-status"),
  email:       document.getElementById("btn-quiz-email"),
  emailAddress:document.getElementById("quiz-email-address"),
};

// Results travel by the learner's own email: nothing leaves the device
// until they send it. The address is also shown as text, for a device with
// no mail app set up (where a mailto: link does nothing).
const RESEARCHER_EMAIL = "emagana6+cs6460@gatech.edu";

function resultMailto(r) {
  const when = r.phase === "pre" ? "before the lessons" : "after the lessons";
  const subject = `LT Companion results: ${r.participant}, ${when}`;
  const body = "Paste your results below this line, then send.\n\n";
  // "+" is encoded: some mail handlers read a bare "+" as a space.
  return `mailto:${RESEARCHER_EMAIL.replace("+", "%2B")}` +
    `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Step 2 is the main button only once step 1 is done, so the order reads
// at a glance: copy, then email.
function setSendStep(copied) {
  els.quizCopy.className = copied ? "btn-secondary" : "btn-primary";
  els.quizCopy.textContent = copied ? "Copied ✓ (copy again)" : "Copy my results";
  qel.email.className = copied ? "btn-primary" : "btn-secondary";
}

function showQuizView(name) {
  for (const v of ["intro", "question", "results"]) qel[v].classList.toggle("hidden", v !== name);
  window.scrollTo(0, 0);
}

const phaseRadios = () => [...document.querySelectorAll('input[name="quiz-phase"]')];

// Default to "after" once this participant has a "before" on this device.
// Either can still be chosen, so a grader can try both.
function refreshQuizIntro() {
  const code = qel.participant.value.trim();
  const mine = loadQuizResults().filter((r) => r.participant === code);
  const phase = mine.some((r) => r.phase === "pre") && !mine.some((r) => r.phase === "post") ? "post" : "pre";
  phaseRadios().forEach((r) => { r.checked = r.value === phase; });

  qel.history.replaceChildren();
  if (!code || !mine.length) return;
  qel.history.append(el("p", "quiz-label", "Completed on this device"));
  mine.forEach((r) => {
    const row = el("div", "quiz-history-row");
    const when = new Date(r.finishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const copy = el("button", "btn-chip", "1. Copy");
    copy.type = "button";
    copy.addEventListener("click", () => copyQuizResult(r, copy));
    const email = el("a", "btn-chip", "2. Email");
    email.href = resultMailto(r);
    const actions = el("span", "quiz-history-actions");
    actions.append(copy, email);
    row.append(el("span", null, `${r.phase === "pre" ? "Before" : "After"} the lessons · ${when}`), actions);
    qel.history.append(row);
  });
}

function openQuiz() {
  qel.participant.value = loadParticipant();
  qel.participantError.textContent = "";
  refreshQuizIntro();
  showScreen("quiz");
  showQuizView("intro");
}

function beginQuiz() {
  const code = qel.participant.value.trim();
  if (!code) {
    qel.participantError.textContent = "Enter your participant code so your results can be matched up.";
    qel.participant.focus();
    return;
  }
  saveParticipant(code);
  quiz.participant = code;
  quiz.phase = phaseRadios().find((r) => r.checked).value;
  quiz.order = shuffled(QUIZ_ITEMS);
  quiz.index = 0;
  quiz.answers = [];
  quiz.result = null;
  quiz.startedAt = new Date().toISOString();
  showQuizView("question");
  showQuizItem();
}

// The prompt is spoken, as in the lesson ("How would you say: …"), through its
// own element: the quiz never touches lessonAudio or the media session.
const quizAudio = new Audio();
let quizPromptToken = 0;

function playQuizPrompt(item, startsClock) {
  const token = ++quizPromptToken;
  const finished = () => {
    if (token === quizPromptToken && startsClock && quiz.answerFrom === null)
      quiz.answerFrom = performance.now();
  };
  quizAudio.pause();
  quizAudio.src = `audio/quiz/${item.id}.mp3`;
  quizAudio.onended = finished;
  quizAudio.onerror = finished;  // no audio: the on-screen prompt still works
  quizAudio.play().catch((e) => { if (e.name !== "AbortError") finished(); });
}

function stopQuizAudio() {
  quizPromptToken++;
  quizAudio.pause();
}

function showQuizItem() {
  const item = quiz.order[quiz.index];
  qel.count.textContent = `${quiz.index + 1} / ${quiz.order.length}`;
  qel.prompt.textContent = `"${item.prompt}"`;
  qel.answer.value = "";
  qel.answer.focus();
  quiz.answerFrom = null;
  playQuizPrompt(item, true);
}

function submitQuizAnswer(given) {
  const item = quiz.order[quiz.index];
  const { soundCorrect, correct, accentCorrect } = scoreAnswer(given, item.expected);
  const now = performance.now();
  stopQuizAudio();
  quiz.answers.push({
    id: item.id,
    type: item.type,
    prompt: item.prompt,
    expected: item.expected,
    given: given.trim(),
    soundCorrect,
    correct,
    accentCorrect,
    // Like lesson prompts, timed from the end of the spoken prompt. An
    // answer submitted before the prompt finished records 0.
    latencyMs: quiz.answerFrom === null ? 0 : Math.round(now - quiz.answerFrom),
  });
  quiz.index++;
  if (quiz.index < quiz.order.length) showQuizItem();
  else finishQuiz();
}

function finishQuiz() {
  quiz.result = {
    participant: quiz.participant,
    phase: quiz.phase,
    build: BUILD,
    startedAt: quiz.startedAt,
    finishedAt: new Date().toISOString(),
    items: quiz.answers,
    score: quizScore(quiz.answers),
  };
  saveQuizResult(quiz.result);
  renderQuizResults();
  showQuizView("results");
}

// No feedback after "before": a score or corrections would turn the
// pre-test into a lesson and invite looking words up.
function renderQuizResults() {
  const r = quiz.result;
  qel.exportStatus.textContent = "";
  qel.email.href = resultMailto(r);
  qel.emailAddress.textContent = RESEARCHER_EMAIL;
  setSendStep(false);
  qel.resultsBody.replaceChildren();
  if (r.phase === "pre") {
    qel.resultsTitle.textContent = "All done, thank you";
    qel.resultsBody.append(el("p", "quiz-lead",
      "Your answers are saved on this device only. To send them to the " +
      "researcher, follow the two steps below."));
    return;
  }
  // After the post-test nothing is left to protect, so the learner gets
  // the score and a review of every item. Scored on sound, the same way
  // as the headline result.
  qel.resultsTitle.textContent = "Your results";
  const right = r.items.filter((it) => it.soundCorrect).length;
  qel.resultsBody.append(el("p", "quiz-total", `${right} / ${r.items.length} sounded right`));
  const rows = [
    ["New words, taught patterns", r.score.transfer],
    ["Words from the lessons", r.score.trained],
    ["Patterns not in the lessons", r.score.control],
  ];
  rows.forEach(([label, s]) => {
    const row = el("div", "stat-row");
    row.append(el("span", null, label), el("strong", null, `${s.soundCorrect} / ${s.n}`));
    qel.resultsBody.append(row);
  });

  const review = el("details", "quiz-review");
  review.append(el("summary", null, "Review each answer"));
  const list = el("ul", "quiz-review-list");
  r.items.forEach((it) => {
    const li = el("li", it.soundCorrect ? "is-right" : "is-wrong");
    li.append(
      el("span", "quiz-review-mark", it.soundCorrect ? "✓" : "✗"),
      el("span", "quiz-review-prompt", it.prompt),
      el("span", "quiz-review-given", it.given || "(no answer)"),
      el("span", "quiz-review-expected",
        it.soundCorrect && it.given.toLowerCase() === it.expected ? "" : `→ ${it.expected}`));
    list.append(li);
  });
  review.append(list);
  qel.resultsBody.append(review,
    el("p", "quiz-lead", "To send your answers to the researcher, follow the two steps below."));
}

function quizFileName(r) {
  const safe = r.participant.replace(/[^\w-]+/g, "_");
  return `lt-assessment-${safe}-${r.phase}-${r.finishedAt.slice(0, 10)}.json`;
}

// Shared by the assessment export and the session-data export.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and some in-app webviews: fall back to a hidden textarea.
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch {}
    ta.remove();
    return ok;
  }
}

function downloadJson(obj, fileName) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Compact JSON: it's pasted into a message, not read.
async function copyQuizResult(r, button) {
  const ok = await copyText(JSON.stringify(r));
  const msg = ok ? "Copied. Now tap Email my results and paste into the message."
                 : "Couldn't copy here. Download the file instead and attach it to your email.";
  if (button && button !== els.quizCopy) { button.textContent = ok ? "Copied" : "Copy failed"; return; }
  if (ok) setSendStep(true);
  qel.exportStatus.textContent = msg;
}

function downloadQuizResult(r) {
  const name = quizFileName(r);
  downloadJson(r, name);
  qel.exportStatus.textContent = `Saved as ${name}.`;
}

// ── SESSION DATA EXPORT ───────────────────────────────────
// Everything in lt_log, in the shape analyze.mjs reads as a lesson log.
// Like the assessment, it stays on the device until the learner sends it.
function sessionExport() {
  return { participant: loadParticipant(), build: BUILD, exportedAt: new Date().toISOString(), log: loadLog() };
}
function sessionFileName(d) {
  const safe = (d.participant || "no-code").replace(/[^\w-]+/g, "_");
  return `lt-session-${safe}-${d.exportedAt.slice(0, 10)}.json`;
}
const sessionStatus = document.getElementById("session-export-status");
document.getElementById("btn-session-copy").addEventListener("click", async () => {
  const d = sessionExport();
  const ok = await copyText(JSON.stringify(d));
  sessionStatus.textContent = ok
    ? `Copied ${d.log.length} results. Paste them into your email to the researcher.`
    : "Couldn't copy here. Download the file instead and attach it to your email.";
});
document.getElementById("btn-session-download").addEventListener("click", () => {
  const d = sessionExport();
  const name = sessionFileName(d);
  downloadJson(d, name);
  sessionStatus.textContent = `Saved as ${name}.`;
});

function exitQuiz() {
  const midway = !qel.question.classList.contains("hidden") && quiz.answers.length > 0;
  if (midway && !confirm("Leave the assessment? Your answers so far won't be saved.")) return;
  stopQuizAudio();
  updateContinueBtn();
  showScreen("start");
}

els.quizCopy = document.getElementById("btn-quiz-copy");

document.getElementById("btn-quiz").addEventListener("click", openQuiz);
document.getElementById("btn-quiz-begin").addEventListener("click", beginQuiz);
document.getElementById("btn-quiz-exit").addEventListener("click", exitQuiz);
document.getElementById("btn-quiz-done").addEventListener("click", exitQuiz);
qel.participant.addEventListener("input", () => {
  qel.participantError.textContent = "";
  refreshQuizIntro();
});
qel.form.addEventListener("submit", (e) => {
  e.preventDefault();
  // An empty Enter is usually a slip, not a choice; "I don't know" is explicit.
  if (!qel.answer.value.trim()) { qel.answer.focus(); return; }
  submitQuizAnswer(qel.answer.value);
});
document.getElementById("btn-quiz-skip").addEventListener("click", () => submitQuizAnswer(""));
document.getElementById("btn-quiz-replay").addEventListener("click", () => {
  playQuizPrompt(quiz.order[quiz.index], false);  // replays never restart the clock
  qel.answer.focus();
});

// Accent keys insert at the cursor. Cancelling pointerdown keeps focus in
// the field, so a phone's own keyboard stays open.
document.querySelectorAll(".accent-key").forEach((key) => {
  key.addEventListener("pointerdown", (e) => e.preventDefault());
  key.addEventListener("click", () => {
    const input = qel.answer;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    input.setRangeText(key.dataset.char, start, end, "end");
    input.focus();
  });
});
els.quizCopy.addEventListener("click", () => copyQuizResult(quiz.result, els.quizCopy));
document.getElementById("btn-quiz-download").addEventListener("click", () => downloadQuizResult(quiz.result));

// ── INIT ─────────────────────────────────────────────────
(function init() {
  updateContinueBtn();
  applyCC();
  applySpeed();

  if (DEBUG) {
    document.getElementById("debug-panel").classList.add("debug-on");
    document.body.classList.add("debug-active");
    dbg("🚀 BUILD", BUILD);
    dbg("mediaSession", ("mediaSession" in navigator) ? "supported" : "NOT SUPPORTED");
    dbg("secure context", String(window.isSecureContext));
    dbgState();
  }
})();
