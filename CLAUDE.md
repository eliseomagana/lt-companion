# LT Companion — project context

Decisions here are load-bearing and easy to undo by accident. Each invariant
records *why* it is the way it is.

**What it is:** an audio-first web companion to Language Transfer's Thinking
Method for Spanish. Coursework for Georgia Tech CS 6460 (Educational
Technology). Vanilla HTML/CSS/JS, no build step, no framework. Deployed as a
static site (GitHub Pages) and installable as a PWA.

**Who it's for:** English speakers learning beginner Spanish, hands-free —
commuting, chores, exercise, screen off, headphones in. That constraint
drives nearly every design decision below.

---

## Running it

Serve over HTTP, don't open `index.html` as a file. Live Server, or:

```
npx serve .          # or: python -m http.server 5500
```

Add `?debug=1` to the URL for a live panel showing phase, queue, timers, and
every media/input event as it fires. The panel prints a `BUILD` string —
if it doesn't match what you expect, the browser served a cached `app.js`.
Hard-refresh with Ctrl+Shift+R.

**Media Session needs a secure context.** `localhost` counts; a LAN IP like
`192.168.1.x` does not, and hardware buttons will silently do nothing. To
test on a phone, use VS Code's Ports panel to forward the port publicly over
HTTPS, or deploy.

---

## Files

| File | Role |
|---|---|
| `index.html` | Six screens: start, lesson, answer, modules, assessment, summary. Plus the debug panel. |
| `app.js` | Everything — lesson data, SM-2, audio engine, Media Session, input. |
| `style.css` | Light/dark via CSS custom properties, auto-switching on `prefers-color-scheme`. |
| `audio/*.mp3` | One clip per lesson item, Azure TTS speech (~11.2 min total). |
| `audio/answers/*.mp3` | One clip per `prompt`: the Spanish answer, in `es-MX-JorgeNeural`. Filename is the item id. |
| `audio/ui/cue_*.mp3` | Spoken interface cues ("How did you do?", "Got it.", "We'll come back to that.", plus the review's intro, "Let's go back over that." and "We'll pick this up next time."). |
| `audio/ui/wait_*.wav` | The soft wait sound for each response window, plus the silent `wait_gap` between teaching clips. Its length *is* the timeout. |
| `audio/quiz/*.mp3` | Spoken assessment prompts ("How would you say: …"), one per `QUIZ_ITEMS` id. |
| `generate-audio.mjs` | Generates the real audio from `LESSON_ITEMS` via Azure/OpenAI TTS, plus the cues. |
| `generate-sounds.mjs` | Synthesizes the wait sounds locally. No API. |
| `pronunciations.json` | Pronunciation dictionary: fixes a written fragment everywhere it's spoken. |
| `review.mjs` | Local review tool: listen, edit captions and the spoken script in separate boxes (marker chips, drag-and-drop, `/` menu), see the SSML, regenerate one clip. |
| `review-notes.json` | Per-item review status and notes, written by the review tool. |

---

## The data model

`LESSON_ITEMS` in `app.js` is an ordered array of 39 items across six
modules. Four types:

- **`concept`** — teaching audio. Has `caption`.
- **`vowel`** — like concept, plus `vowelLetter` shown large on screen.
- **`worked`** — a demonstrated example. Has `english`, `answer`, `caption`.
  Shows the answer; the learner is not tested.
- **`prompt`** — the learner produces the answer. Has `english`, `answer`,
  `hint`, and `rules`: the ids of the teaching items it depends on (the
  review replays them). This is the only type that is assessed.

Any `concept`, `vowel` or `worked` item may also have **`script`**: what
the voice says, when it differs from the on-screen `caption`. Without it,
the caption (markers and all) is the script. With it, `caption` is
plain on-screen text and `script` alone drives the audio (`scriptFor()` in
the generator; the TTS fallback in `app.js` also prefers it). The review
tool writes `script` only when the two genuinely differ and removes it once
they match again, so most items have just a `caption`.

Modules: 0 vowels · 1 `-tion→-ción` · 2 `-al` stress shift · 3 `-ic→-ico` ·
4 verb I-form · 5 chaining. Module membership is a hardcoded list in
`getModuleTag()` — **add an item and you must add its id there**, or it
falls through to "Module 5".

---

## Invariants

These are load-bearing. Each one was arrived at by hitting the problem.

### 1. Audio filenames must equal item ids

`playItem()` builds the path as `audio/{item.id}.mp3`. Rename an item and
you must rename its file. A missing file **falls back to TTS silently**, so
a broken path doesn't throw — it just quietly sounds wrong. After any id
change, cross-check:

```
node -e "const s=require('fs').readFileSync('app.js','utf8');const i=eval(s.match(/const LESSON_ITEMS = (\[[\s\S]*?\n\];)/)[1].slice(0,-1));const fs=require('fs');i.forEach(x=>{if(x.audioSrc&&!fs.existsSync(x.audioSrc))console.log('MISSING',x.audioSrc)});console.log('checked',i.length)"
```

### 2. Nothing may be asked that wasn't taught

Every element of a `prompt` answer must be derivable from an item that
appears **earlier in the array**. This is the Thinking Method's core premise
— nothing comes from nowhere — and it has already been violated and fixed
three times:

- `estación` was asked before the e-before-s rule existed (Spanish can't
  begin a word with S + consonant, so it prefixes an E).
- `typical → típico` sat in the `-ic` module, but *typical* ends in `-al`.
  A learner correctly applying Module 2 produces `ti-pi-KAL` and is marked
  wrong for using the rule they'd just been taught. Removed.
- `hablo` was asked when `hablar` had only been name-dropped in a list.

This isn't only a UX problem. A prompt requiring an untaught rule makes
"missed it" measure *sequencing* rather than recall, which corrupts the
self-report data the whole project rests on.

Each prompt's `rules` lists what it depends on, and the app checks on every
load that each rule exists and comes **before** the prompt, logging a
console error if not. A new prompt needs its `rules` filled in honestly: the
review replays exactly those items when a learner keeps missing it.

### 3. Timeouts are missing data, never a rating

If a learner doesn't respond, **do not call `sm2Update`** and **do not
record a latency**. The item keeps its existing interval and is requeued
(capped at one return per session, so a fully hands-free learner can't
loop). Results carry an `outcome` field: `rated`, `rated_no_attempt`,
`no_attempt`, `no_report`.

Silence is ambiguous — ran out of time, got distracted, drew a blank — and
all three look identical. Imputing a rating asserts something that wasn't
observed. It would also wreck the latency analysis, since every timeout
would contribute the same ceiling value. Latency stats include only entries
where `typeof latencyMs === "number"`.

### 4. Both `play` and `pause` route through `handleTap()`

A single headset press is **one** gesture, but the OS sends either `play` or
`pause` depending on what it believes the playback state is. After a clip
ends it believes playback stopped, so it sends `play` — which must mean
"continue", not "replay". Splitting these back into separate handlers
reintroduces the bug where pressing the button after a clip ended replayed
it instead of advancing.

`handleTap()` is state-aware: playing → pause, paused → resume, ended →
advance, answer screen → count presses.

### 5. Multi-press is counted in-app, not by the OS

Apple EarPods on Windows (confirmed) only ever emit `play`/`pause` — the OS
never synthesizes `nexttrack`/`previoustrack` from double or triple clicks.
`registerPress()` counts actions arriving within 450ms and resolves once
pressing stops: 1 = got it, 2 = missed it, 3+ = replay.

This only applies on the answer screen. Advancing through lesson audio fires
instantly, because a 450ms delay on the frequent action feels broken.
`nexttrack`/`previoustrack` handlers are still registered for hardware that
does send them, and bypass the timer.

### 6. Lesson audio is a real `<audio>` element, never `speechSynthesis`

`speechSynthesis` does not register with the Media Session API, so no lock
screen controls appear and playback is suspended on screen lock — fatal for
a hands-free app. One persistent `lessonAudio` element is reused for every
clip, because iOS unlocks that element on first user gesture and subsequent
`src` swaps then play without a new gesture.

This applies to **everything** the learner hears, not just lessons. The
Spanish answer (`audio/answers/`), the spoken cues (`audio/ui/cue_*`) and
the wait sound all play through `lessonAudio`. Device TTS went silent on a
locked phone and, worse, any gap in playback let the OS drop the media
controls, leaving a hands-free learner unable to self-report at all.

The wait sound is the other half of that: a quiet pad with a soft chime
three seconds before time is up. It keeps the media session alive while the
app waits, tells the learner time is running out without a ticking-clock
pressure, and **its `ended` event is the timeout** (a `setTimeout` backstop
fires 1.5s later only if the track can't play). Background timers on a
locked phone can be delayed; audio events can't. So: **change
`PROMPT_TIMEOUT` or `REPORT_TIMEOUT` → rerun `node generate-sounds.mjs`**, or
the track and the timeout disagree. While it plays, `state.waiting` is true
and `isAudioPlaying()` reports false, so a press answers instead of pausing.

**No transition may wait on a timer with nothing playing.** A locked iPhone
suspends the page the instant audio stops, so a `setTimeout` between clips
doesn't fire until the phone is unlocked. That's why the 1.8s beat after a
teaching clip is `wait_gap.wav` (silent, `TEACHING_GAP` long) rather than a
timer: before it, Listen and Example items stalled on a locked phone while
back-to-back prompts flowed, because every prompt step already chained from
an `ended` event. Every next clip must start inside the previous clip's
`ended` handler (or a press). `TEACHING_GAP` also needs a rerun of
`generate-sounds.mjs` when it changes.

TTS remains only as a fallback when a file fails to load.

### 7. Audio carries the lesson; text is secondary

Screen text is a caption, not the content. CC is **off by default** and
persists in `localStorage`. Don't move lesson content into the DOM where it
can only be read.

### 8. Captions carry language markers

`{{es:...}}` and `{{en:...}}` force pronunciation language in the audio
generator; `{{ipa:shown|ipa}}` gives an exact Spanish sound and
`{{say:shown|spoken}}` speaks a substitute, each showing only `shown`.
`{{pause}}` (1s) or `{{pause:2s}}` / `{{pause:500ms}}` (max 5s) inserts a
silence and shows nothing. Write a pause after a word, with spaces on
both sides (`front. {{pause:2s}} Spanish`): stripping removes it together
with the space before it, so a pause inside or against a word joins words
in the caption. The review tool places pauses this way automatically.
`stripLangMarkers()` **must** run before any caption reaches the screen,
and must accept every marker form the generator's `OVERRIDE_RE` does.

The English voice mangles bare fragments: `"-ción"` came out as "cyan".
`pronunciations.json` fixes a fragment everywhere it appears (whole
fragments only, never inside a word), so prefer an entry there over
marking up each caption. `→`, `=`, `+` are entries too ("becomes", "is",
"plus").

Auto-tagging uses a glossary plus a `NEVER_AUTO` stoplist for words that
are also English (`no`, `total`, `normal`, `animal`, `metal`,
`hospital`…) — without it, "**no** accent mark is needed" gets read in
Spanish.

**Write captions for a listener.** The learner never sees the text, so
don't refer to accent marks, spelling, letters, or "when you see". Nine
captions that did ("the accent mark on the ó", "spelled exactly the
same", "when you see an H") were rewritten; `review-notes.json` records
the originals.

Isolated vowel sounds (`ah`, `eh`, `ee`, `oh`, `oo`, and `{{es:A}}`-style
letters) become exact Spanish IPA with a pause after them, so captions keep
readable spellings while the voice gets the real sound. Write Spanish words
in captions rather than phonetic respellings (`kee-EH-roh`), which the
English voice misreads. Respellings of the *English* form (`NOR-mal`) stay,
because they demonstrate the contrast.

---

## Generating audio

```
export AZURE_SPEECH_KEY=...  AZURE_SPEECH_REGION=westus2
node generate-audio.mjs --dry      # inspect SSML, calls nothing
node generate-audio.mjs            # generate changed items only
node generate-audio.mjs --force    # regenerate everything
node generate-audio.mjs --only vowel_a
node generate-audio.mjs --answers  # answer clips only
node generate-sounds.mjs           # wait sounds; rerun after changing a timeout
node --env-file=.env review.mjs    # review tool at http://127.0.0.1:5500
```

The review tool edits `caption`/`script`/`english`/`answer`/`hint` in
`app.js` by replacing one field in one item, re-parsing, and restoring the
file if the value doesn't round-trip. Regeneration runs the real generator,
so the manifest stays authoritative.

Its editor shows two boxes. **On screen** is the plain caption a learner
reads. **Spoken** is what the voice says, with markers highlighted in
color. While the two match, editing Spoken updates On screen. Editing On
screen separately splits them (saved as `caption` + `script`), with a
warning and a "Match the spoken words" button to join them again. Markers
never need typing:
- select words and click a voice chip (Spanish, English, Exact sound, Say
  instead) to wrap them;
- click or drag a pause chip (0.25s–5s); a voice chip dropped on a word
  wraps that word;
- type `/` for a filtered menu (`/2` gives a 2-second pause, `/sp`
  Spanish).

Pauses snap to the end of the nearest word, never inside a word or marker.
Ctrl+S saves; Ctrl+Enter saves and regenerates. Below the editor, "What
the voice is sent" renders the exact SSML. Restart the tool after pulling
changes to `review.mjs`: it serves its page from memory.

The Azure resource is F0 tier in **westus2** — East US is blocked by the
Azure for Students region policy, so don't "fix" the region back. Keys can
also live in a gitignored `.env`, loaded with `node --env-file=.env …`
(Node 20.6+).

Reads `LESSON_ITEMS` directly, so filenames always match. Hashes each script
into `.audio-manifest.json` and skips unchanged items.

Azure is preferred over OpenAI TTS because 34 of 38 items embed Spanish
inside English sentences, and only SSML `<lang>` gives per-word phonetic
control. An English voice saying "hablar" with an aspirated H actively
teaches the opposite of Module 0.

**Do not change `TTS_EN_VOICE` / `TTS_ES_VOICE` once pilot data collection
begins.** A voice change mid-study is a confound, and the manifest hash
includes voice names, so changing one regenerates every clip. The same goes
for `TTS_RATE` (`-15%`, slowed because `-8%` was too fast for Andrew).

---

## Current state

Working: full lesson flow, SM-2 scheduling in `localStorage`, light/dark
theme, CC toggle, Media Session with hardware buttons, in-app multi-press,
auto-advance, timeout handling with requeue, debug panel. Modules screen
(collapsible modules and items; start from any module or item; the session
runs on from there). "Continue" resumes from `lt_position`, the furthest
new item reached, reset when a session finishes. Speed button steps lesson
clips through 0.8–1.25× (`lt_speed`); answers, cues and the wait sound
always play at 1×, and every result records `speed`.

Skipping ahead in the modules list can break invariant 2 for that learner:
a later prompt may need a rule they skipped. The screen says so. For pilot
data, `startLesson()` logs where a session began (debug panel only so far).

Audio: all 39 clips are Azure speech — `en-US-AndrewMultilingualNeural`
with `<lang xml:lang="es-MX">` spans (no nested `<voice>`; Azure rejects
it). Answers use `es-MX-JorgeNeural`.

Deployed: https://eliseomagana.github.io/lt-companion/ from `main` / root
(repo github.com/eliseomagana/lt-companion, public). Push to `main` redeploys.

Review: built (see "Review"). Pre/post assessment: built (see "Assessment"). Not done: no PWA icons (manifest references
`icon-192.png` / `icon-512.png`, which don't exist), "Almost" rating is
unreachable by headphone (3 presses is taken by replay). Three orphan
sine-tone clips (`prompt_typical`, `prompt_communication`,
`prompt_need_to_communicate`) match no item.

Known issue: on a **one-button** headset (EarPods on a phone) the OS turns a
double press into `nexttrack`, which the answer screen records as "got it",
the opposite of the in-app meaning (2 presses = missed). Headsets with
dedicated next/back buttons behave as intended.

---

## Lesson design decisions

Milestone 2 feedback: name the course concept behind each design choice
and the alternative that was turned down. The assessment has its own
table below; this one covers the lesson.

| Decision | Course concept | Rejected alternative |
|---|---|---|
| The lesson is carried by audio, hands-free, screen off | Modality principle (Mayer & Moreno 2002): spoken explanation leaves the eyes free, which is what a commute or a chore needs. Accessibility for eyes-busy contexts | A text-first app with audio as an extra |
| Every sound plays from a real `<audio>` element (invariant 6) | Accessibility: hardware buttons and lock-screen controls only work through the Media Session, which is what makes hands-free use possible | The browser's built-in voice (`speechSynthesis`): silent on a locked phone, and it drops the media controls |
| Captions off by default, one tap to turn on, remembered | Redundancy principle (Mayer & Moreno 2003): on-screen text that repeats the narration competes with it for attention. Accessibility: captions stay available to deaf or hard-of-hearing learners, or anyone who wants them | Captions on by default, which turns a listening lesson into a reading one |
| Captions written for a listener (no accent marks, spelling, "when you see") | Transfer-appropriate processing (Morris, Bransford & Franks 1977): a listener learns from what they hear, so cues they can only see don't transfer | Leaving captions written for a reader |
| Prompt first, answer revealed after | Retrieval practice and desirable difficulties (Roediger & Karpicke 2006; Bjork & Bjork 2011): recalling builds memory more than re-hearing | Playing the answer straight after the prompt, which makes it re-listening |
| Self-report after the reveal, plus response time | Judgments of learning (Koriat & Bjork 2005): self-reports run overconfident, so response time is kept as an objective check beside them | Self-report alone |
| Silence is missing data, never a rating (invariant 3) | Construct validity (Messick 1989): silence could mean distracted, ran out of time, or blank, so scoring it would assert something not observed | Treating silence as "missed it" |
| Nothing is asked that wasn't taught (invariant 2) | Construct validity: otherwise "missed it" measures the order of the lesson, not recall | Prompts that need a rule from later in the lesson |
| Missed items come back sooner (SM-2) | Spacing (Cepeda et al. 2006) | A fixed linear replay of every item |
| A soft wait sound with a chime 3 s before time is up | Cognitive load (Sweller 1988): visible or audible time pressure adds load that doesn't serve learning, and rushing pushes learners into overconfident guesses (judgments of learning). It also keeps the media controls alive | A silent timeout (no signal, and the phone drops the controls); a ticking clock (pressure) |
| Speed button, lesson clips only, recorded with every result | Accessibility and learner control over pacing (Mayer & Moreno 2003, learner-paced segments). The Spanish answer stays at 1× because it's the model to imitate; speed is logged so its effect can be analyzed rather than guessed at | A fixed rate for everyone; changing the speed of answers too |
| Modules screen: start anywhere, with a warning | Learner control, for returning learners and graders, set against the lesson's sequencing (invariant 2). The warning names the tradeoff, and the session records where it began | A strictly linear course, which makes a returning learner or a grader replay everything |
| Voices and rate frozen for the pilot | Experimental control: a voice change mid-study is a confound | Switching to a more realistic voice or professional recordings now (a Milestone 2 question; the right future investment, but not mid-study) |
| Presses are counted in the app (1 / 2 / 3) | Accessibility: works with a one-button headset, where the OS never sends next/previous | Relying on the OS to send next/previous, which many headsets never do |
| At the reveal, the track title (lock screen, notification, car display) becomes the Spanish answer | Accessibility for eyes-busy contexts and the modality principle: a glance confirms what was heard, without unlocking. During the prompt it shows only the English, so recall isn't spoiled (retrieval practice) | Showing the answer from the start of the prompt (spoils recall); never showing it (the learner must unlock to read it) |
| A review after the lesson, weak items weighted, copies dealt in shuffled rounds | Retrieval practice (Roediger & Karpicke 2006) and spacing (Cepeda et al. 2006): repeats spread across the review, never back to back; interleaving modules is a desirable difficulty (Bjork & Bjork 2011) | Replaying the lesson; repeating a missed item immediately (echo, not recall) |
| Missed items loop at most three times, with the teaching replayed on the second miss, then handed to SM-2 | Judgments of learning (Koriat & Bjork 2005): a loop that only ends on "got it" collects presses to escape, not judgments. Accessibility: a hands-free learner can't get out of an endless loop | Repeating until the learner says "got it" |
| SM-2 moves a card at most once a day, except on a miss | Spacing: an interval should reflect recall after a delay, not three answers in ten minutes | Feeding every review rating to SM-2, which pushes an item out two weeks after one sitting |

Mayer & Moreno 2003 ("Nine ways to reduce cognitive load in multimedia
learning") isn't in the proposal's reference list yet; add it to the
report alongside the 2002 paper.

---

## Review

Runs straight after a lesson that reaches its end, and from **Review what
I've practiced** on the start screen (shown once any prompt has an
outcome). Code is the `REVIEW` section of `app.js`. It reuses the lesson's
queue, screens and audio chain (`state.mode === "review"`), so every step
still starts from the previous clip's `ended` event (invariant 6).

- **After the lesson:** the cue "Now let's review. Press one time to skip."
  then the silent gap, then the review. A single press during the intro
  skips to the summary; a hardware *next* starts the review at once.
- **What it covers:** after a lesson, the prompts met in that session; from
  the menu, every prompt in `lt_last` (most recent outcome per prompt:
  `got | almost | missed | none`, written on every rating and every
  no-report, lesson or review).
- **Deck:** missed 3×, almost 2×, no report 2×, got it 1×, dealt in rounds
  (all once, then weight ≥ 2, then weight 3), each round shuffled, never
  the same prompt twice in a row.
- **In the review:** missed once → asked again two prompts later (a copy
  already that close counts). Missed twice → cue "Let's go back over
  that.", the prompt's `rules` replay ("Listen again"), one other prompt,
  then a retry. Missed three times → cue "We'll pick this up next time.",
  remaining copies dropped, left to SM-2. Almost → asked again once. No
  report → returns once, never rated (invariant 3).
- **SM-2:** `sm2Apply()` lets a card move at most once per calendar day
  unless the rating is a miss (stored as `card.day`). Without it, "got it"
  in the lesson plus twice in the review would push an item from 1 day to
  15 in one sitting.
- **Data:** every result carries `phase: "lesson" | "review"`. A review
  answer is a second exposure to the same prompt, so analyze it apart from
  the lesson. The summary shows the two separately, plus lessons replayed
  and what's coming back next time.

**Pilot protocol:** the review adds practice on the trained items before
the post-test. Keep the order identical for everyone (lesson → review →
post-test) and expect trained items to gain more than transfer items;
that's what the split is for.

**iPhone storage:** Safari tabs and the home-screen app keep separate
`localStorage`, and Safari may clear a site's storage after about 7 days
without use unless it's on the home screen. Participants should add it to
the home screen and use only that, or "Review what I've practiced" finds no
history.

---

## Session data log

Every lesson and review result is appended to `lt_log` in `localStorage`
by `logResult()`, called from the same two places that push to
`state.sessionResults`: `skipReport()` and `rateAnswer()`. The entry is the
same object (`id, quality, latencyMs, outcome, speed, phase`) plus
`participant` (from `lt_participant`), `build` and `at` (ISO time).
`sessionResults` is in memory and dies with the session; `lt_log` is the
copy that survives. It is append-only: nothing in the app clears it.
`logResult()` swallows every storage error, so a full or blocked
`localStorage` can never interrupt a lesson. If `lt_log` holds something
unreadable, it is left alone rather than overwritten.

Export is on the summary screen: **Copy session data** (compact JSON) and
**Or download session data (.json)**, as `lt-session-{code}-{date}.json`,
shaped `{ participant, build, exportedAt, log: [...] }`. `analyze.mjs`
reads that as a lesson log. Both exports share `copyText()` and
`downloadJson()`. Exports are gitignored, like assessment files.

**Participants before and after this patch have different data.** Build
`2026-12-11 · session log` is the first that keeps lesson and review
results. Anyone who did their lessons on an earlier build has quiz files
only: no lesson latency, timeout rate, speed or phase. Every log entry
carries `build`, so it's always clear which build produced it. This is not
a mid-study confound the way a voice change would be. Nothing a learner
hears changes, and nothing changes during a lesson; the only visible
addition is the export card on the summary screen, after the session ends.

`participant` is whatever `lt_participant` held when the result was
logged. It is set when the learner first types a code for the assessment.
Have participants take the pre-test before the lesson, as the protocol
says, so every entry carries their code. Entries logged before a code was
entered have an empty `participant`.

---

## Assessment (pre/post)

An in-app screen, reached from **Take the assessment** on the start screen
so a grader never has to finish the lessons to reach it. Same 11 items pre
and post, shuffled per administration. Each prompt is **spoken** in
English ("How would you say: …", the lesson's own cue) and shown on screen;
learners **type** the Spanish, which is scored on **how it sounds**. Code
is the `ASSESSMENT` section of `app.js`: its own state (`quiz`), its own
screen and its own `quizAudio` element; it never touches the lesson queue,
the media session, or `lessonAudio`.

### Item set

| Type | Items | What it measures |
|---|---|---|
| transfer (5) | education→educación, celebration→celebración, spiritual→espiritual, fantastic→fantástico, I need to speak→necesito hablar | Rule taught, word never heard: did the pattern generalize? |
| trained (3) | station→estación, public→público, I want to speak→quiero hablar | Drilled verbatim (lesson 13, 24, 36): memorized? |
| control (3) | university→universidad, exactly→exactamente, famous→famoso | Real patterns never taught: any gain is test-retest artifact |

**No item may be spelled the same in both languages.** Typing the English
prompt back would score as correct, on the pre-test too.

Every transfer item was checked against `LESSON_ITEMS` order (invariant
2): -ción is taught at 8–11, e-before-s at 12, -al at 14–19, -ico at 22–25,
necesito 28–29, hablar 31, chaining 33. Items from the first draft that
the check changed:

- **special → espiritual.** `concept_e_before_s` says "especial for special"
  outright, so it was heard, not derived: neither transfer nor trained.
- **moment → exactamente.** `concept_ic_intro` teaches "just add an o", so a
  learner over-applying a taught rule produces "momento". A control must be
  unreachable from the lesson, or its gain isn't test-retest.
- **capital, animal → removed.** Spelled the same in both languages, so
  typing can't fail and the item measures nothing. What Module 2 teaches,
  moving the stress to the end, is pronunciation, which a typed answer
  can't capture. They were briefly kept as an attention check, then
  dropped: a check that everyone passes adds length without information.

"I need to speak" is spoken in `concept_chaining` as an English example,
but its Spanish is never given or asked, so it stays transfer.

### Decisions, the concept each rests on, and what was turned down

| Decision | Course concept | Rejected alternative |
|---|---|---|
| Assessment is a screen inside the app | Ethics / privacy: the data never leaves the device unless the learner sends it; and the assessment is part of the experience a grader enters | Google Forms: reads as bolted on, and sends responses to a third party by default |
| Learners produce the Spanish, not pick it | Transfer-appropriate processing (Morris, Bransford & Franks 1977): test the processing the lesson trains, which is production. Construct validity (Messick 1989) | Multiple choice: tests recognition, a different construct from the one taught |
| The prompt is **spoken**, in English, as in the lesson, with replay | Transfer-appropriate processing: the lesson cues with a spoken English prompt, so the test does too | Text-only prompt (first version): a visual cue for an aural skill |
| The answer is **typed** | Practicality and ethics: typing needs no recording, so no voice data | Spoken answers via speech recognition: the browser recognizer sends audio to Google (breaks the privacy commitment), Azure would expose the key in the page, and both are unreliable on beginner accents. Recorded spoken answers scored by a person: closest match, but voice recordings need explicit consent; deferred to future work |
| Scored on **sound** (`soundCorrect` is the headline) | Construct validity and invariant 2: learners mostly *heard* these words, and Spanish spelling of c/s/z, b/v, silent h, qu/k is never taught, so "nesesito ablar" has learned the word | Spelling-exact scoring (first version), which failed nearly every item for spelling alone |
| Optional accent keys (á é í ó ú ü ñ) below the field | Accessibility: not every keyboard or learner can produce these; and lower extraneous cognitive load (Sweller 1988) than hunting for long-press menus | Relying on each device's hidden accent input; requiring accents |
| Between items: neutral progress only (1 / 13), no right/wrong | Testing effect (Roediger & Karpicke 2006): per-item feedback teaches mid-test and changes later answers | Right/wrong after each item |
| Transfer / trained / control split | Construct validity: high trained + low transfer means memorization, not generalization; controls give a within-person baseline | Transfer items only: can't tell memorizing from generalizing, and no baseline for retest gain |
| Identical form pre and post, order shuffled | Testing effect (Roediger & Karpicke 2006) is absorbed by the control items; shuffling removes order effects | Parallel A/B forms: with 13 items their difficulty can't be matched, which adds a form confound |
| **No feedback on the pre-test**, not even a score | Testing effect / retrieval practice (Roediger & Karpicke 2006): feedback turns measurement into instruction, and invites looking words up | Showing the score or corrections after the pre-test |
| Post-test shows the sound score (total and by category) and a review of every answer | Nothing remains to protect once the post-test is done, so feedback can serve the learner (and lets a grader see it by choosing "After the lessons") | Hiding all results after the post-test too |
| Accent-insensitive scoring; `accentCorrect` recorded **separately and reported descriptively only** | Construct validity and invariant 2: the lesson is audio and never teaches where a written accent goes (all accent-mark references were removed), so accents can't be a learning outcome | Exact-match scoring, which fails a learner for something never taught |
| Per-item `latencyMs`, timed from the end of the spoken prompt as in lesson prompts | Judgments of learning (Koriat & Bjork 2005): latency is an objective fluency signal beside the accuracy score | Accuracy only |
| Participant code, typed once, stored in `lt_participant`, in every export | Ethics (data minimization): a code pairs pre with post without identifying anyone | Names or emails (identifying); fully anonymous (pre and post can't be paired) |
| Export is "Copy my results" (compact JSON) plus a `.json` download; no backend | Ethics / privacy, as committed in the proposal: the learner decides when data leaves the device | A server or analytics endpoint collecting results automatically |
| Sent by the learner's own email: copy, then a `mailto:` with the subject filled in; the learner pastes | Ethics / privacy: the only third party is a mail provider the learner already uses and chooses, the content is a participant code and answers, and pasting lets them see exactly what they send | A form or upload endpoint (a third party receives data by default); results pre-filled in the link (unseen by the learner, and long links get cut off) |
| Revised items (above) | Construct validity and invariant 2: an item must measure the category it's in | Keeping "special" and "moment" |
| capital and animal removed (11 items, not 13) | Construct validity: an item no one can fail carries no information, and Module 2's stress shift isn't observable in typing | Scoring them normally (free points inflating every score); keeping them as an attention check (everyone passes, so it checks nothing) |

### Export shape

```
{ participant, phase: "pre"|"post", build, startedAt, finishedAt,
  items: [{ id, type, prompt, expected, given, soundCorrect,
            correct, accentCorrect, latencyMs }],
  score: { transfer, trained,
           control: { n, soundCorrect, correct, accentCorrect } } }
```

Three nested levels: `soundCorrect` (any Spanish spelling of the right
sounds), `correct` (spelled right, accents ignored), `accentCorrect`
(also accented right). `soundKey()` maps both answer and expected word
through the same Mexican-Spanish rules (h silent, b=v, c/z before e/i=s,
hard c/qu=k, ge/gi=je/ji, ll=y=i, x=ks, doubled letters single except rr),
so it only has to be consistent. English-style spellings ("ee", "oo")
are not Spanish spellings and don't count. Matching ignores case, spacing
and punctuation. A prompt answered before its audio finished records
`latencyMs: 0`. An empty Enter does
nothing; "I don't know" records `given: ""`. Every finished
administration is also kept in `lt_quiz_results`, so "1. Copy / 2. Email"
works again from the intro. Leaving midway saves nothing.

**Sending:** two numbered steps on the results screen, *1. Copy my
results* then *2. Email my results*. Email is a `mailto:` to
`RESEARCHER_EMAIL` (emagana6+cs6460@gatech.edu, `+` sent as `%2B` because
some handlers read a bare `+` as a space) with the subject
`LT Companion results: {participant}, before|after the lessons` and a body
that says to paste below. The results are **not** put in the link: the
learner pastes them, so they see what they send, and nothing depends on
mailto length limits. Email becomes the main button only after a
successful copy; if copy fails, the status says to download the file and
attach it. The address is also shown as text, for devices with no mail app.

### Known limits

- **Modality mismatch, now on the output side only.** Prompts are spoken
  like the lesson's, but answers are typed while the lesson trains
  speaking. Modality principle (Mayer & Moreno 2002). Sound-based scoring
  removes the spelling penalty but not the mismatch itself. Named future
  work: recorded spoken answers scored by a person, with consent.
- **Not measured by typing:** the -al stress shift (Module 2 is
  pronunciation), the vowels (Module 0), negation (37–38).
- **`latencyMs` includes typing time**, so it isn't directly comparable
  with lesson-prompt latency, which ends at a single press.
- Autocorrect, autocapitalize and spellcheck are off on the answer field,
  so a phone can't "fix" Spanish into English.

---

## Open design question

Self-report is now effectively optional — a learner who never presses
anything completes the lesson producing only latency data and timeout
counts, no ratings. That's the honest consequence of treating silence as
missing data, and it makes the timeout rate a real measure of whether
hands-free use works rather than an assumption.

The unresolved part: with only three gestures available, "Almost" has no
home. The argument for dropping it to a binary scale is that "Almost" is
what a learner picks when they got it slowly — and response latency already
measures that, more objectively than self-report can.

---

## Course context

Deliverables: Milestone 1, 2, 3, then a final report and a recorded
walkthrough. Scope is the first ten exercises of LT Complete Spanish.
Evaluation is a small-N pilot (2–5 participants) with pre/post quizzes,
latency logs, and an exit survey.

Proposal feedback still to address in revisions:

1. **References** — the submitted draft cited one source, the product's own
   guide. Needs grounding in the literature. Claims already in the paper map
   onto: retrieval practice and desirable difficulties (Roediger & Karpicke
   2006; Bjork & Bjork 2011), judgments of learning and the illusion of
   competence (Koriat & Bjork 2005), spacing (Cepeda et al. 2006), cognitive
   load and the modality principle (Sweller 1988; Mayer & Moreno 2002), and
   construct validity / transfer-appropriate processing (Messick 1989;
   Morris, Bransford & Franks 1977).
2. **Learning experience lacks an "after"** — the section ends when the
   lesson does. The scheduler implies a return visit that's never described:
   review items surfacing before new material, the review/new ratio shifting
   across a week, what happens to a learner who returns after three weeks.
3. **Course vocabulary, not LT's** — the argument leans on Thinking Method
   terminology. Accessibility and ethics lenses are unused, and the CC
   toggle is an accessibility response that's never argued for.
4. **Name the concepts** — the overconfidence discussion is judgments of
   learning; the quiz worry ("accurately model the concepts thought
   processes") is construct validity.
5. **Timeline** — Milestones 1, 2, 3 are missing from the table.

Invariants 2 and 3 above are both construct validity arguments and are worth
writing into the revision directly.
