/* LOOM-8 FM-1 Field Guide — the advanced jam: an IDM track built step by step.
   Every step was played on LOOM-8 0.34's own firmware (run headless), and the screen after it is the real one
   (assets/screens/idm{part}-{step}.png). Each step has the press (t), a plain-words reason (p) and the
   deeper idea for people who know synths (d). */
"use strict";

(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const W = (...n) => n.map((x) => "w" + x);

  const IDM = [
    { title: "Set the stage", goal: "A fast tempo, a wobbly groove and a crunchy drum kit.", items: [
      { t: "Press HOME and turn KNOB 1 until TEMPO reads 160.", hl: ["home", "k1"], ctx: "arrange",
        p: "Tempo is how fast the music goes. 160 is fast, like a running heartbeat. We'll make the drums busy and the tunes slow, so the track feels fast and calm at once.",
        d: "160 BPM is drill 'n' bass speed (Aphex Twin, Squarepusher, Venetian Snares). The breaks will run at full speed while the pad moves at half speed later, a classic IDM contrast." },
      { t: "Turn KNOB 2 to drunk, then KNOB 3 to about 30.", hl: ["k2", "k3"], ctx: "arrange",
        p: "This makes the drums a little sloppy on purpose, like a drummer who is slightly tipsy. Robots play perfectly in time; a bit of wobble makes it feel alive.",
        d: "KNOB 2 chooses the project's groove type (swing, lilt, drunk, jitter and more); drunk makes the timing wander. KNOB 3 sets how much of it the selected track gets, T1 here, so the drums wobble while the other tracks stay straight." },
      { t: "Press EDIT, press SEL, turn SELECT to the KIT row, turn ALGORITHM to Frayed and press SEL.", hl: ["edit", "sel", "select", "algorithm"], ctx: "notes",
        p: "A kit is a box of drum sounds. Frayed is a box of broken, crunchy ones, made to sound like old cheap machines that were dropped on the floor.",
        d: "T1 is always the kit in a new project. Frayed uses Sophie's bit crusher and digisophie's wavefolder on its keys, so the drums are already lo-fi before any effect. The SEL list loads the kit the moment you turn ALGORITHM; SEL closes the list." }] },

    { title: "A broken beat", goal: "Drums on T1 that stutter, flam and jump around.", items: [
      { t: "Press SEQ. Press black key 1 (kick), then white keys 1, 4 and 11.", hl: ["seq", "b1", ...W(1, 4, 11)], ctx: "drums",
        p: "The white keys are the 16 boxes of one bar. Each lit box is a moment when the kick drum (the deep boom) hits. Putting it on uneven boxes makes it feel like it trips forward.",
        d: "Kicks on 1, 4 and 11 instead of 1, 5, 9, 13: a broken, syncopated pattern in the tradition of breakbeat. The black key chooses which of the kit's 11 sounds the white keys write." },
      { t: "Press black key 2 (snare), then white keys 5, 8, 13 and 15.", hl: ["b2", ...W(5, 8, 13, 15)], ctx: "drums",
        p: "The snare is the sharp crack. 5 and 13 are where people clap along. 8 and 15 are extra hits we'll turn into tricks soon.",
        d: "The backbeat on 5 and 13 keeps it readable; 8 becomes a ghost note and 15 a roll in the next steps." },
      { t: "Press black key 3 (closed hat), tap white keys 1, 3, 5, 7, 9, 11, 13, 15 and 16, then press PLAY.", hl: ["b3", ...W(1, 3, 5, 7, 9, 11, 13, 15, 16), "play"], ctx: "drums",
        p: "The hat is the little 'tss' that keeps time. Now press PLAY and listen: the bright box moving along is where the music is right now.",
        d: "Eighth-note hats with an extra hit on 16 to push into the next bar. Everything after this is edited while it plays, which is how LOOM-8 wants you to work." },
      { t: "Black key 2 is still chosen. Hold white key 8, turn KNOB 1 to 50 (velocity) and KNOB 3 to 50% (chance).", hl: ["w8", "k1", "k3"], ctx: "steps",
        p: "Velocity is how hard a drum is hit; 50 is a soft tap. Chance is a coin toss: this snare now plays about half the time. The beat changes a little every bar by itself.",
        d: "A quiet ghost snare with a 50% chance: per-sound probability, since on a drum step each sound has its own velocity, chance and tricks. Random variation without writing variations." },
      { t: "Hold white key 15 and press ARP. Turn KNOB 1 to ratchet and KNOB 2 to 6, then KNOB 3 to bend.", hl: ["w15", "arp", "k1", "k2", "k3"], ctx: "steps",
        p: "A ratchet repeats the drum very fast inside one box, like a drum roll: 6 hits squeezed into one moment. The bend makes the whole drum kit slide down and up in pitch during it, like a tape being squeezed.",
        d: "Ratchet 6 on the snare is the drill 'n' bass roll. Trick 2 is bend (down-up by default). Note a bend bends the whole kit, while the ramp, random and glide tricks do nothing on a drum track because they change notes." },
      { t: "Press black key 1 (kick). Hold white key 11, press ARP and turn KNOB 1 to flam.", hl: ["b1", "w11", "arp", "k1"], ctx: "steps",
        p: "A flam is two hits very close together, a soft one just before the real one. It sounds like a drummer's stick bouncing: 'ba-dum' instead of 'dum'.",
        d: "Flam 4 puts the grace hit 4 32nds of a step early. Only the kick on step 11 flams; the hat on the same step still hits once, because every sound has its own tricks." },
      { t: "Press black key 3 (hat). Hold white key 9, press ARP, turn KNOB 1 to jump and KNOB 2 to random.", hl: ["b3", "w9", "arp", "k1", "k2"], ctx: "steps",
        p: "Jump makes the music skip to another box, like a scratched CD. Random means it picks a new place each time, so the beat chops itself up in a new way every bar.",
        d: "A random jump moves T1's playhead whenever that hat plays: an on-the-fly beat slicer, the core of the 'edited break' sound. Add a chance on the step to make it jump only some of the time." }] },

    { title: "A second clock", goal: "A second kit on T7 that loops at a different length, so the two drift against each other.", items: [
      { t: "Turn ALGORITHM to T7. Press EDIT, press SEL, turn ALGORITHM until ENGINE reads kit, press SEL.", hl: ["algorithm", "edit", "sel"], ctx: "notes",
        p: "Each track has an engine, the machine that makes its sound. We swap T7's machine for a second drum kit.",
        d: "A second kit with its own length is how you get polymeter without fighting T1's pattern. The engine changes when you press SEL on the ENGINE row." },
      { t: "Press SEL, go to the KIT row (it may already be there), turn ALGORITHM to Elastane and press SEL.", hl: ["sel", "select", "algorithm"], ctx: "notes",
        p: "Elastane is a box of rubbery, boingy, metallic drum sounds. They'll sound like little machines ticking in the background.",
        d: "Elastane uses the sophie drum models on every key: bouncing kick, crushed ticks, a latex snap and toms that boing. Metallic FM percussion is a big part of the Autechre and AFX palette." },
      { t: "Press SEQ. Black key 3, then white keys 1, 2 and 4. Black key 9, white key 3. Black key 8, white key 5.", hl: ["seq", "b3", "b9", "b8", ...W(1, 2, 3, 4, 5)], ctx: "drums",
        p: "Five little ticks: hats, a shaker and a conga. Only the first five boxes matter, because next we make this loop just five boxes long.",
        d: "Every factory kit has the same layout: 1 kick, 2 snare, 3 closed hat, 4 open hat, 5 clap, 6 low tom, 7 high tom, 8 conga, 9 shaker, 10 string, 11 fm." },
      { t: "With no step held, turn KNOB 2 to LENGTH 5 and KNOB 3 to SCALE 3.", hl: ["k2", "k3"], ctx: "steps",
        p: "Now this loop has 5 boxes, and each box lasts 3 ticks of the clock instead of 1. It goes around in 15 ticks while the main beat takes 16, so the two keep sliding past each other and only line up again after 15 bars.",
        d: "Length 5 × scale 3 = a 15-sixteenth cycle against T1's 16: a 15:16 polymeter that realigns every 240 sixteenths. Track scale is the step size in sixteenths (from 1/2 up to 16), so it also slows the track without changing the tempo." },
      { t: "Hold white key 4 (with black key 3 chosen) and turn KNOB 3 past 99% to 2:3.", hl: ["w4", "k3"], ctx: "steps",
        p: "2:3 means: play on the 2nd time around, out of every 3. So this tick comes and goes in a pattern you can feel but not easily count.",
        d: "A:B cycle conditions are deterministic, unlike the % chance: the step plays on the A-th of every B loops. On a 5-step loop against 16, it lands somewhere different each time it plays." }] },

    { title: "An acid line", goal: "A squelchy 303-style bass on T2 with accents, slides, a random note and filter moves.", items: [
      { t: "Turn ALGORITHM to T2. Press EDIT, press SEL, turn ALGORITHM until ENGINE reads acid, press SEL.", hl: ["algorithm", "edit", "sel"], ctx: "notes",
        p: "Acid is a copy of a famous little bass machine from the 1980s, the TB-303. It makes the 'squelchy, wet rubber band' sound that Aphex Twin loves.",
        d: "The acid engine is Open303 with the Devilfish's extra controls (X0X's 303). It has its own filter and envelopes, and accents and slides come from the steps, exactly like a real 303." },
      { t: "Press SEQ. Hold SEQ and play white key 3 (A), let go, then tap white keys 1, 3, 4, 7, 9, 12 and 14.", hl: ["seq", ...W(3, 1, 4, 7, 9, 12, 14)], ctx: "notes",
        p: "Holding SEQ and playing a key tells LOOM-8 which note to write. Then every box you tap gets that note, A. One note repeated is the backbone of the bass line.",
        d: "White keys only = A natural minor (the relative minor of C major), so every note we use fits the conductor's default key." },
      { t: "Write four more notes the same way: SEQ + key 5 (C) → box 6, SEQ + key 7 (E) → box 11, SEQ + key 10 (high A) → box 10, SEQ + key 2 (G) → box 16.", hl: ["seq", ...W(5, 6, 7, 11, 10, 2, 16)], ctx: "notes",
        p: "A few other notes make it a tune instead of one note going 'bom bom bom'. The jump up to the high A is the fun bit.",
        d: "Root, minor third, fifth, octave and the flat seventh: a minor-pentatonic line with an octave jump, the most 303 shape there is." },
      { t: "Hold white key 1, then also hold white key 9, and turn KNOB 1 to 112 before you let go.", hl: ["w1", "w9", "k1"], ctx: "steps",
        p: "Velocity 112 or more makes an acid note 'shout': louder and brighter. Holding two boxes changes both at once. Turn the knob before letting go, or LOOM-8 thinks you want to stretch box 1.",
        d: "On the acid engine, velocity ≥ 112 is the 303 accent: the filter opens harder with a faster decay (acc dec). Holding several steps edits them together; releasing without turning a knob would set step 1's length up to step 9 instead." },
      { t: "Hold white key 6 and tap white key 7 (box 6 now lasts two boxes). Then hold white key 10, press ARP and turn KNOB 1 to glide.", hl: ["w6", "w7", "w10", "arp", "k1"], ctx: "steps",
        p: "When one note is still playing as the next one starts, the sound slides from one to the other like a siren, instead of jumping. That slide is the most famous acid sound.",
        d: "A slide happens when a note overlaps the next (a long step) or when the next step has the glide trick, which slides in even after a short note. Here C slides down to A, and A slides up an octave on step 10." },
      { t: "Hold white key 14, press ARP and turn KNOB 1 to random.", hl: ["w14", "arp", "k1"], ctx: "steps",
        p: "This box now plays a surprise note from the scale each time, so the bass line is never exactly the same twice.",
        d: "The random trick picks a different note of the scale each time around, within the range KNOB 2 sets (such as 5 in 1 oct). Because it stays in the conductor's scale, it can't play a wrong note." },
      { t: "Hold white key 7, press ENV, turn SELECT to the Filter page and turn KNOB 1 up. Do the same on white key 12, a bit less.", hl: ["w7", "w12", "env", "select", "k1"], ctx: "steps",
        p: "The filter is like a hand over the speaker: closed is dull, open is bright. Now boxes 7 and 12 open it on their own, so those notes 'squeal'. A red dot marks them.",
        d: "Parameter locks: the step sets its own cutoff (up to 2.4 kHz on the acid engine) as it plays. Hold SEL and turn a knob to clear a lock." },
      { t: "Turn SELECT to the Feel page and turn KNOB 4 (SHAPE) up to about 88.", hl: ["select", "k4"], ctx: "steps",
        p: "Instead of jumping to the bright sound and back, the filter now glides between the locked boxes, like someone slowly twisting the knob for you.",
        d: "SHAPE makes the locked knob move from one value to the next along a curve instead of jumping. It's automation from two locks, the hands-off version of riding the cutoff." }] },

    { title: "Bells that write themselves", goal: "Glassy FM bells on T3 that invent their own melody from five notes.", items: [
      { t: "Turn ALGORITHM to T3. Press EDIT, press SEL, turn ALGORITHM until ENGINE reads rayon, press SEL. Turn PRESETS to glass bell.", hl: ["algorithm", "edit", "sel", "presets"], ctx: "notes",
        p: "Rayon makes clear, ringing sounds like a music box or tiny glass bells. They sit high above the bass and drums.",
        d: "Rayon is LOOM-8's FM engine: bright, ratio, edge and tine, with more on its Sub and Ops pages. FM bells with odd ratios are the 'Richard D. James Album' sound." },
      { t: "Press ARP and turn KNOB 1 to random.", hl: ["arp", "k1"], ctx: "notes",
        p: "The random player makes up notes by itself. You choose which notes it may use, and it plays with them like a child plinking on a toy piano.",
        d: "The random player generates each step's note from a pool. Its pages hold density, new note, new beat, late %, cycle length, vel %, gate % and octave range: a small generative sequencer per track." },
      { t: "Press SEQ. Hold white key 1 and press SEQ (the pool opens). Let go, tap white keys 3, 5, 6, 7 and 9, then press SEQ.", hl: ["seq", ...W(1, 3, 5, 6, 7, 9)], ctx: "notes",
        p: "These five notes (A, C, D, E, G) are the only ones the bells may play. They always sound nice together, so whatever it picks will sound good.",
        d: "A minor pentatonic as the pool. The pool is per pattern and holds pitch classes, so tapping two A keys would switch A off again. With no step set, every step is an active slot." },
      { t: "Press ARP. Turn KNOB 2 (density) to 70%. Turn SELECT to page 2: KNOB 1 late % to 20%, KNOB 2 length to 12.", hl: ["arp", "k2", "select", "k1"], ctx: "notes",
        p: "Density is how busy the bells are. Late makes some notes come a little late, like a sleepy player. Length 12 makes their tune repeat every 12 boxes, not 16, so it drifts against the drums.",
        d: "Density 70% = each step's chance to sound. Late % nudges steps up to half a step late. A 12-step cycle over a 16-step grid adds a third clock (3:4) to the two drum clocks." },
      { t: "Turn SELECT to page 3 and turn KNOB 2 (oct up) to 1.", hl: ["select", "k2"], ctx: "notes",
        p: "Now the bells may also jump up to a higher version of the same notes, like a bird going up to a high branch.",
        d: "oct up 1 lets generated notes stray one octave above the step's own; with oct down 0 they never go lower. New note 25% (the default) changes the phrase a quarter of the times a cycle ends." },
      { t: "Press LFO. Turn KNOB 1 to wave, KNOB 2 to 1/16 and KNOB 3 up to about +45. Turn SELECT to page 2, turn KNOB 2 (shape) to random.", hl: ["lfo", "k1", "k2", "k3", "select"], ctx: "notes",
        p: "An LFO is an invisible hand that keeps turning a knob for you. Here it jumps the brightness to a new random spot 16 times a bar, so the bells go 'blip-blop' like a computer thinking.",
        d: "A synced random LFO on the filter cutoff is a sample-and-hold, like the SH-101's: stepped bleeps. Here it moves the bells' filter cutoff, so the tone jumps while the notes stay put." }] },

    { title: "A tape-warped pad", goal: "Slow, wobbly choir chords on T8, like an old cassette.", items: [
      { t: "Turn ALGORITHM to T8. Press EDIT, press SEL, turn ALGORITHM until ENGINE reads voile, press SEL. Turn PRESETS to ooh choir.", hl: ["algorithm", "edit", "sel", "presets"], ctx: "notes",
        p: "Voile makes voice-like sounds. 'Ooh choir' is a soft cloud of voices that will float behind everything.",
        d: "Voile is the vocal engine from Mutable Instruments Braids (model, timbre, color, breath). A pad of voices is the 'Selected Ambient Works' side of AFX, the calm against the chaos." },
      { t: "Press SEQ. Hold SEQ and white keys 3, 5 and 7 together, let go, tap white key 1. Hold white key 1 and tap white key 8.", hl: ["seq", ...W(3, 5, 7, 1, 8)], ctx: "notes",
        p: "Three keys pressed together make a chord: A minor, a slightly sad sound. Stretching box 1 to box 8 makes it ring for half the bar.",
        d: "Am (A C E) written as one step, then lengthened by holding the step and tapping a later key. A line under the cells shows the length." },
      { t: "Hold SEQ and white keys 8, 10 and 12, let go, tap white key 9. Hold white key 9 and tap white key 16.", hl: ["seq", ...W(8, 10, 12, 9, 16)], ctx: "notes",
        p: "A second chord, F major, for the second half. Sad, then warm, then sad again: two chords are enough.",
        d: "Am to F is i to VI in A minor, the moody back-and-forth under a lot of ambient IDM. Writing the chord as one step keeps the pattern simple for the half-speed trick next." },
      { t: "With no step held, turn KNOB 3 to SCALE 2.", hl: ["k3"], ctx: "steps",
        p: "Each box now lasts twice as long, so the chords change half as often. The drums race and the choir takes its time.",
        d: "Track scale 2 = each step is two sixteenths: the pattern plays at half speed, a two-bar loop from a one-bar pattern. Half-time pads under full-time breaks." },
      { t: "Press FX, turn PRESETS to tape and turn KNOB 1 (amount) all the way up.", hl: ["fx", "presets", "k1"], ctx: "notes",
        p: "Tape makes it sound like a worn, stretched cassette: the pitch wobbles slowly and the top gets softer. Old and dreamy.",
        d: "Insert 1 = tape: saturation plus a pitch wow that deepens with amount, and a top-end roll-off on tone. On a synth track the wow bends every note together." }] },

    { title: "Slow change", goal: "Things that move by themselves over many bars.", items: [
      { t: "Press GLO and turn SELECT to the LFO page (the last one). KNOB 1 to saw up, KNOB 2 to 4 bars, KNOB 3 to about 40. Press black keys 3 and 8.", hl: ["glo", "select", "k1", "k2", "k3", "b3", "b8"], ctx: "notes",
        p: "Another invisible hand, but very slow: over 4 bars it slowly brightens the bells and the choir together, then starts again. The lit tracks are the ones it moves.",
        d: "The shared LFO: one per project, sent to the tracks whose black keys are lit (T3 and T8), on cutoff by default. It restarts on PLAY, so a 4-bar ramp lines up with the bars." },
      { t: "Press SEQ, turn ALGORITHM to MOD and press SEQ. Turn KNOB 1 to P1.", hl: ["seq", "algorithm", "k1"], ctx: "steps",
        p: "The MOD track is a robot that turns knobs while the song plays, following a drawing you make. P1 is its first drawing.",
        d: "MOD has eight patterns, each with up to eight lanes, its own length and its own scale. It has no sound and no notes, only lanes." },
      { t: "Press SEL. Turn ALGORITHM so TRACK reads T2, SELECT down and ALGORITHM to PAGE Filter, SELECT down to KNOB cutoff, SELECT down to ADD LANE, press SEL.", hl: ["sel", "algorithm", "select"], ctx: "steps",
        p: "We tell the robot which knob to turn: the acid bass's filter (its brightness).",
        d: "A lane is one knob with values on chosen steps. Instead of picking track, page and knob, you can choose LEARN and just turn the knob you mean on any page." },
      { t: "Turn KNOB 3 to SCALE 16 (a bar a step) and KNOB 2 to LENGTH 8.", hl: ["k3", "k2"], ctx: "steps",
        p: "Each box of the drawing is now a whole bar, and the drawing is 8 boxes long: 8 bars.",
        d: "At scale 16 a lane step is one bar, so an 8-step lane spans 8 bars. The lane length goes up to 256 steps; at a bar a step that's 256 bars." },
      { t: "Tap white key 1, hold it and turn KNOB 4 down to about 300 Hz. Tap white key 8, hold it and turn KNOB 4 up to 2.4 kHz.", hl: ["w1", "w8", "k4"], ctx: "steps",
        p: "Dark at the start, bright at the end. The robot slowly opens the acid's filter over 8 bars, so the bass builds up and up, then drops back to dark.",
        d: "Two values and the smooth shape give an S-curve sweep over 8 bars. On the Lanes page PRESETS steps the lane to its next shape (ramp, slow start, slow end, smooth, or a jump)." }] },

    { title: "Weave a glitch", goal: "Cross the beat with a shifted copy of itself, live.", items: [
      { t: "Turn ALGORITHM back to T1 (press SEQ first if you're on GLO). Press SEQ, press SEL and press SEL again on COPY TO EMPTY.", hl: ["algorithm", "seq", "sel"], ctx: "steps",
        p: "This makes a copy of the beat in a new slot, pattern 2, and switches to it at the end of the bar.",
        d: "COPY TO EMPTY copies the pattern into the first empty one (P2) and cues it, so you hear and edit the copy." },
      { t: "Press SEL, turn SELECT to ROTATE, turn ALGORITHM to R3 and press SEL.", hl: ["sel", "select", "algorithm"], ctx: "steps",
        p: "Rotate slides every hit 3 boxes to the right, like turning a wheel. Same beat, but it starts in a different place.",
        d: "ROTATE R3 moves every step of P2 three steps later, with its notes and locks, wrapping around the end." },
      { t: "Turn KNOB 1 back to pattern 1.", hl: ["k1"], ctx: "steps",
        p: "Back to the original beat. The shifted copy waits in pattern 2.",
        d: "While playing, a pattern change waits for the bar line, so the beat never trips." },
      { t: "Press ARP and turn SELECT to the Weave page. Press black key 1, then white key 2. Turn KNOB 3 to steps and KNOB 4 to on WEAVE.", hl: ["arp", "select", "b1", "w2", "k3", "k4"], ctx: "steps",
        p: "Weaving mixes two beats like two combs pushed together: one box from beat 1, the next from beat 2, and so on. The screen draws both and what comes out.",
        d: "T1 P2 woven into T1 P1 by steps: alternate steps from each. 'on WEAVE' means it only weaves while the WEAVE track's key 1 is on; with 'always' it would weave all the time. KEEP AS PATTERN in the SEL list prints a weave into a new pattern." },
      { t: "Turn ALGORITHM to WEAVE and press EDIT. Hold white key 1 for a bar or two, then let go.", hl: ["algorithm", "edit", "w1"], ctx: "weave",
        p: "While you hold the key, the beat turns into a chopped-up mix of itself. Let go and it's back to normal. It's like a glitch button.",
        d: "The WEAVE track's white keys 1 to 10 are T1 to T8, COND and THROW: hold one and that track weaves. Turn KNOB 1 (latch) on to tap a weave on and off instead. Record with REC and your weaves go onto the WEAVE track, so the song plays them back." }] },

    { title: "Dirt and space", goal: "Crush the drums and throw the bells into smeared echoes.", items: [
      { t: "Turn ALGORITHM to T1 (press SEQ first if needed). Press FX, turn PRESETS to crush and KNOB 1 (amount) to about 70%.", hl: ["algorithm", "fx", "presets", "k1"], ctx: "notes",
        p: "Crush makes sound blocky, like a video game from long ago or a phone call on a bad line. Drums get gritty and hard.",
        d: "Crush drops the bits and the sample rate; KNOB 2 (bits/rate) lowers the rate to the left, the bits to the right, both in the middle. A kit's inserts don't reach its sends, so the echoes and reverb still get clean hits." },
      { t: "Turn ALGORITHM to T3. Turn SELECT to the Sends page and turn KNOB 1 (fx I) to about 40%.", hl: ["algorithm", "select", "k1"], ctx: "notes",
        p: "A send is a pipe from the bells to a shared echo machine. Turning it up sends more of the bells into the echo.",
        d: "FX I and FX II are the two send effects, shared by all tracks. A new project starts with a delay on FX I and lush S on FX II." },
      { t: "Press SEL and press SEL again on FX I (it opens the delay). Turn KNOB 1 to 1/16D and KNOB 2 (repeats) to about 70.", hl: ["sel", "k1", "k2"], ctx: "mix",
        p: "The echo now repeats in a bouncy, off-beat rhythm, many times, so each bell note leaves a trail of little copies.",
        d: "Dotted-sixteenth delay: echoes fall between the grid. At 56 repeats you get about 8 echoes, and every 14 more doubles that, so 70 gives roughly 16." },
      { t: "Press SEL. Turn SELECT down to WOBBLE and turn ALGORITHM up. Then SELECT to SMEAR and turn ALGORITHM up. Press SEL.", hl: ["sel", "select", "algorithm"], ctx: "mix",
        p: "Wobble makes each echo a bit more out of tune, like an old tape machine. Smear blurs each echo more than the last, until they melt into a cloud.",
        d: "The delay's extra knobs live in the SEL list: fine, width, wobble (time drifting like tape, more with each repeat) and smear (each repeat blurred a little more than the last)." },
      { t: "Turn SELECT to the FX II page. Press SEL, turn SELECT to TYPE, turn ALGORITHM to PSX chaos echo, press SEL.", hl: ["select", "sel", "algorithm"], ctx: "mix",
        p: "This swaps the shared reverb (the 'big room' sound) for a strange old game-console echo that almost never stops ringing.",
        d: "Nine reverb types are the original PlayStation's: they run at 22 kHz with a soft, grainy top. PSX chaos echo almost never decays, so keep sends to it low or use it for washes." }] },

    { title: "Play it live", goal: "Glitch the track by hand while it plays.", items: [
      { t: "Press FX and turn SELECT three times, to the Throws page.", hl: ["fx", "select"], ctx: "throws",
        p: "Throws are buttons for quick special effects that only last while you hold them. Perfect for messing things up on purpose.",
        d: "The Throws page on any track has the same keys as the THROW track: lower octave on the drum group, upper octave on the melodic group." },
      { t: "Hold white key 2 for a moment (stutter on the drums), then let go.", hl: ["w2"], ctx: "throws",
        p: "The drums get stuck repeating a tiny piece, like a skipping record. Let go and they jump back exactly in time.",
        d: "Stutter is a loop throw. When you let go the track comes back in time, on the step it would have reached; set LOOP THROWS in GLO's SEL list to have it stay where the loop left it." },
      { t: "Hold white key 7 (jumble the drums) and black key 6 (warble on the bass, bells and choir) together.", hl: ["w7", "b6"], ctx: "throws",
        p: "Jumble throws the drums into a random fill. Warble makes the bass, bells and choir wobble in pitch. Both at once is pure chaos for a moment.",
        d: "Jumble is a random fill on the drum group. Black key 6 is the first black key of the upper octave, so it fires warble on the melodic group: vibrato on their notes. Throws can live on the THROW track's steps too." },
      { t: "Press GLO, turn SELECT to Master filter and turn KNOB 1 left until it reads LP 950 Hz or so. Turn it back to the middle (off) when you've heard it.", hl: ["glo", "select", "k1"], ctx: "mix",
        p: "This muffles only the drums, like hearing them through a wall, while the bass and bells stay clear. Turn it back and the drums burst in again.",
        d: "The master filter has three DJ filters: drums, melodic and the whole mix. Left of the middle is a low-pass (20 kHz down to 60 Hz), right is a high-pass; 62 to 66 is off. The drums' filter includes their sends." }] },

    { title: "Arrange the song", goal: "A fill, three scenes, a song with a riser, then save.", items: [
      { t: "Turn ALGORITHM to T1 (press SEQ first). Press SEQ, black key 2, tap white key 14, then hold white key 14 and turn KNOB 3 past the cycles to FILL.", hl: ["algorithm", "seq", "b2", "w14", "k3"], ctx: "steps",
        p: "This snare only plays in the bar just before the song changes to a new part, like a drummer's 'here it comes!' hit.",
        d: "FILL, LAST and NOT FILL are scene-change conditions past the A:B cycles. FILL plays only in the bar before a scene change; NOT FILL plays in every bar but that one, so a kick can drop out before the drop." },
      { t: "Press HOME and tap white key 2. When scene 2 plays, press black keys 1 and 7.", hl: ["home", "w2", "b1", "b7"], ctx: "arrange",
        p: "A scene is one part of the song. Scene 2 starts as a copy of scene 1; switching off black keys 1 and 7 silences both drum kits there. That's the quiet 'breakdown' part.",
        d: "Tapping an empty scene's key makes it a copy of the playing scene and cues it for the bar line. The black keys on Arrange mute a track's notes in this scene only." },
      { t: "Tap white key 3 (a copy of scene 2). Press black keys 1 and 7 again to bring the drums back, then turn KNOB 4 to T1 PAT 2.", hl: ["w3", "b1", "b7", "k4"], ctx: "arrange",
        p: "Scene 3 has the drums back, but playing the shifted copy of the beat from earlier. Same song, new feel.",
        d: "KNOB 4 sets the selected track's pattern in this scene, and ALGORITHM picks the track. This is the classic IDM move: same parts, re-sequenced." },
      { t: "Turn SELECT to the Song page. Tap white key 2, then 1 (turn KNOB 3 to 8 bars), then 3 (KNOB 3 to 4 bars), then 1 (KNOB 3 to 8 bars).", hl: ["select", "w2", "w1", "w3", "k3"], ctx: "arrange",
        p: "The song is the order of the parts: quiet start, full beat, shifted beat, full beat again, then it loops. Each part has a number of bars.",
        d: "Each white key adds that scene as a slot after the selected one, and KNOB 3 sets the slot's bars. Because T7 loops every 15 sixteenths, it lands differently in every slot, so the repeats never sound copied." },
      { t: "Turn KNOB 1 to slot 2. Press SEL, turn SELECT to RISER, turn ALGORITHM to 2 bars and press SEL.", hl: ["k1", "sel", "select", "algorithm"], ctx: "arrange",
        p: "A riser is a whooshing noise that gets higher and louder, like a plane taking off, right before the full beat comes in.",
        d: "A riser is noise rising in pitch and level into the slot's first beat, over 1, 2 or 4 bars, and it feeds FX II more and more as it rises. RISER TAIL sets how it ends after the change. A slot with a riser shows a small rising mark." },
      { t: "Press PLAY to stop. Turn KNOB 1 to slot 1 and press PLAY: the whole song plays.", hl: ["play", "k1"], ctx: "arrange",
        p: "Now the song plays from the beginning by itself, part after part. Sit back and listen to everything you made.",
        d: "PLAY on the Song page plays the song from the selected slot. To work on one change, select its slot, hold SEQ and press PLAY: LOOM-8 loops the change into it, so you can hear the fill and the riser again and again." },
      { t: "Press SAVE.", hl: ["save"], ctx: "notes",
        p: "Save it so it's still there next time. (LOOM-8 also saves by itself a few seconds after you stop.)",
        d: "Hold SAVE and press white 1–3 to save to another of the three project slots. Undo is HOME + REC, redo HOME + PLAY." }] }
  ];
  LOOM.IDM = IDM;

  const BTN = (s) => (LOOM.fmtButtons ? LOOM.fmtButtons(s) : s);
  function init() {
    const host = $("#idm-panel");
    if (!host || !LOOM.Panel) return;
    const panel = LOOM.Panel(host, { interactive: false });
    const stepsEl = $("#idm-steps"), card = $("#idm-card");
    let s = 0, i = 0;
    const done = new Set();
    IDM.forEach((st, n) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "Part " + (n + 1) + ": " + st.title);
      b.textContent = String(n + 1);
      b.addEventListener("click", () => { s = n; i = 0; render(); });
      stepsEl.appendChild(b);
    });
    function render() {
      const st = IDM[s], it = st.items[i];
      stepsEl.querySelectorAll("button").forEach((b, n) => { b.className = n === s ? "on" : done.has(n) ? "done" : ""; });
      card.innerHTML = `<div class="kicker">Part ${s + 1} of ${IDM.length}</div><h3>${esc(st.title)}</h3><p class="muted">${esc(st.goal)}</p>
        <ol>${st.items.map((x, n) => `<li data-n="${n}" class="${n === i ? "cur" : ""}">${BTN(esc(x.t))}</li>`).join("")}</ol>
        <div class="why why-plain"><b>In plain words</b><p>${BTN(esc(it.p))}</p></div>
        <div class="why why-deep"><b>For advanced users</b><p>${BTN(esc(it.d))}</p></div>
        <div class="tour-controls"><button class="btn" id="idm-prev">◀ Back</button><button class="btn primary" id="idm-next">${s === IDM.length - 1 && i === st.items.length - 1 ? "Done ✓" : "Next ▶"}</button>
        <button class="btn small-btn" data-emu-open>Do it on the live FM-1 ▶</button></div>
        <p class="small muted">Step ${i + 1} of ${st.items.length}. The little screen shows the real LOOM-8 0.34 screen after this step.</p>`;
      card.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => { i = +li.dataset.n; render(); }));
      $("#idm-prev").disabled = s === 0 && i === 0;
      $("#idm-prev").onclick = () => { if (i > 0) i--; else if (s > 0) { s--; i = IDM[s].items.length - 1; } render(); };
      $("#idm-next").onclick = () => {
        if (i < st.items.length - 1) i++;
        else { done.add(s); if (s < IDM.length - 1) { s++; i = 0; } }
        render();
      };
      panel.setContext(it.ctx);
      panel.highlight(it.hl);
      panel.setScreen({ img: `assets/screens/idm${s + 1}-${i + 1}.png` });
      if (LOOM.emuGuide) LOOM.emuGuide({
        goal: { title: "Advanced jam: " + st.title, steps: st.items }, step: { do: it.t, hl: it.hl }, n: i,
        first: s === 0 && i === 0, last: s === IDM.length - 1 && i === st.items.length - 1,
        prev: "idm-prev", next: "idm-next" }, "#idm-jam");
    }
    render();
  }
  LOOM.initIdm = init;
})();
