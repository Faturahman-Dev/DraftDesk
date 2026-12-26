export const SAMPLE_SCRIPT_FILENAME = 'sample-late-shift.fountain';

export const SAMPLE_FOUNTAIN_SCRIPT = `Title: LATE SHIFT AT PLATFORM 4 (SAMPLE)
Credit: Sample Screenplay by
Author: DraftDesk Sample Pack
Draft date: Sample Draft

INT. STATION DISPATCH BOOTH - NIGHT
[[BEAT: Maya checks the final departure board as a late rainstorm slows the regional line.]]
[[Keep the dispatch booth quiet except for the radio static and rain on glass.]]

Rain taps steadily against the wide glass overlooking Platform 4. A single desk lamp lights a paper timetable and a mug of black coffee.

MAYA (30s), dispatch officer in a creased navy jacket, leans over the radio console.

MAYA
(into handset)
Regional 408, confirm your signal at marker twelve.

RADIO VOICE (V.O.)
Copy, Platform 4. Holding two minutes for track clearance.

Maya marks a crisp check beside 23:40 on the clipboard. The door latch clicks behind her.

RAMA (40s), conductor carrying a folded raincoat, steps inside and shakes rain from his cap.

RAMA
Thought you already locked the booth.

MAYA
Not until 408 clears the junction. You missed the staff shuttle.

RAMA
I walked back. Somebody left a brown leather folio on car three.

Rama sets a worn leather screenplay folio on the steel counter.

EXT. PLATFORM 4 - CONTINUOUS
[[BEAT: Maya and Rama scan the nearly empty platform before the last train departs.]]
[[Shoot wide down the wet concrete platform to emphasize the emptiness.]]

Sodium lamps reflect across wet concrete. Distant thunder rolls over the railyard.

Maya walks out under the awning holding the folio under her arm. Only one passenger sits near the far bench, coat collar pulled high.

MAYA
(calling out)
Excuse me! Did you step off Regional 404?

The passenger turns slowly. It is NADIA (20s), holding a crumpled boarding ticket.

NADIA
I thought I lost it on the transfer.

INT. STATION DISPATCH BOOTH - LATER
[[BEAT: Nadia retrieves her manuscript pages and reveals why tonight's deadline matters.]]

Nadia opens the leather clasp on the counter. Dozens of numbered Courier pages sit dry inside a plastic sleeve.

NADIA
Six months of revisions. Production office closes at nine tomorrow morning.

RAMA
Good thing car three had a leaky window. I went back to mop the seat.

MAYA
(smiling)
Next southbound pulls in at midnight sharp. Platform two.

NADIA
Thank you both. Truly.

> CUT TO:

EXT. STATION FORECOURT - NIGHT
[[BEAT: Closing image of the last train pulling out through the rain.]]

Headlights sweep across the flooded tracks as the midnight local gathers speed.

Inside the warm dispatch booth above, Maya switches off the desk lamp.

> FADE OUT.
`;

import type { ScriptSidecarMeta } from '../types/screenplay';

export const SAMPLE_SIDECAR_META: ScriptSidecarMeta = {
  version: 1,
  scriptFile: SAMPLE_SCRIPT_FILENAME,
  sceneNotes: {
    'scene-1': {
      html: '<ol><li><p>Keep the dispatch booth quiet except for <strong>radio static</strong> and rain tapping on glass.</p></li><li><p>Ensure the <u>coffee mug</u> is half-empty before Rama opens the door.</p></li><li><p>Dialogue pace should feel <em>unhurried</em> until the folio hits the steel counter.</p></li></ol>',
      updatedAt: '2026-12-26T12:00:00Z',
    },
    'scene-2': {
      html: '<p>Shoot wide down the wet concrete platform to emphasize the emptiness before Maya spots <strong>Nadia</strong>.</p>',
      updatedAt: '2026-12-26T12:00:00Z',
    },
  },
  sceneBeats: {
    'scene-1': 'Maya checks the final departure board as a late rainstorm slows the regional line.',
    'scene-2': 'Maya and Rama scan the nearly empty platform before the last train departs.',
    'scene-3': "Nadia retrieves her manuscript pages and reveals why tonight's deadline matters.",
    'scene-4': 'Closing image of the last train pulling out through the rain.',
  },
  shotLists: {
    'scene-1': [
      {
        id: 'sample-shot-1a',
        sceneId: 'scene-1',
        shotNumber: '1A',
        description: 'Establishing booth interior through rain-streaked glass overlooking Platform 4.',
        shotSize: 'WS',
        angle: 'EYE_LEVEL',
        movement: 'STATIC',
        lens: '24mm',
        subject: 'MAYA',
        audio: 'Rain ambience + radio static',
        equipment: 'Tripod, warm practical desk lamp',
        durationSec: 6,
        status: 'PLANNED',
        notes: 'Hold 2 seconds before radio cue.',
        order: 0,
      },
      {
        id: 'sample-shot-1b',
        sceneId: 'scene-1',
        shotNumber: '1B',
        description: 'Close-up on Maya leaning into the radio handset and marking 23:40.',
        shotSize: 'MCU',
        angle: 'EYE_LEVEL',
        movement: 'DOLLY_IN',
        lens: '50mm',
        subject: 'MAYA',
        audio: 'Boom + handset playback',
        equipment: 'Slider',
        durationSec: 8,
        status: 'PLANNED',
        notes: 'Rack focus from clipboard to door latch when Rama enters.',
        order: 1,
      },
      {
        id: 'sample-shot-1c',
        sceneId: 'scene-1',
        shotNumber: '1C',
        description: 'Insert of the worn brown leather folio landing on the steel counter.',
        shotSize: 'INSERT',
        angle: 'HIGH',
        movement: 'STATIC',
        lens: '85mm',
        subject: 'Leather Folio',
        audio: 'Foley leather thud',
        equipment: 'Tripod',
        durationSec: 3,
        status: 'SETUP',
        order: 2,
      },
    ],
    'scene-2': [
      {
        id: 'sample-shot-2a',
        sceneId: 'scene-2',
        shotNumber: '2A',
        description: 'Long wet platform under sodium lamps; Maya steps out under awning.',
        shotSize: 'EWS',
        angle: 'EYE_LEVEL',
        movement: 'TRACKING',
        lens: '28mm',
        subject: 'MAYA',
        audio: 'Rain + distant thunder',
        equipment: 'Gimbal + rain cover',
        durationSec: 7,
        status: 'PLANNED',
        order: 0,
      },
      {
        id: 'sample-shot-2b',
        sceneId: 'scene-2',
        shotNumber: '2B',
        description: 'Over-the-shoulder on Nadia turning on the bench with crumpled ticket.',
        shotSize: 'OTS',
        angle: 'EYE_LEVEL',
        movement: 'HANDHELD',
        lens: '50mm',
        subject: 'NADIA',
        audio: 'Lav mic on Nadia',
        equipment: 'Handheld rig',
        durationSec: 5,
        status: 'PLANNED',
        order: 1,
      },
    ],
  },
  sceneBreakdowns: {
    'scene-1': {
      props: 'Radio console, paper timetable, black coffee mug, brown leather folio',
      cast: 'MAYA, RAMA',
      wardrobe: 'Creased navy dispatch jacket, wet conductor raincoat & cap',
      sfx: 'Rain on glass, radio static crackle, metal door latch click',
    },
    'scene-2': {
      props: 'Leather folio, crumpled boarding ticket',
      cast: 'MAYA, NADIA',
      wardrobe: 'Heavy coat with raised collar',
      sfx: 'Distant thunder, wet concrete footsteps',
    },
  },
  beatBoardCards: [
    {
      id: 'sample-beat-1',
      title: 'Opening Routine',
      body: 'Establish Maya on the late shift and the solitary rhythm of Platform 4.',
      act: 'act1',
      color: 'blue',
      sceneId: 'scene-1',
    },
    {
      id: 'sample-beat-2',
      title: 'The Lost Folio',
      body: 'Rama brings in a leather script folio left on Regional 404.',
      act: 'act2',
      color: 'amber',
      sceneId: 'scene-2',
    },
    {
      id: 'sample-beat-3',
      title: 'Midnight Return',
      body: 'Nadia recovers six months of work just in time for the southbound train.',
      act: 'act3',
      color: 'green',
      sceneId: 'scene-3',
    },
  ],
};

