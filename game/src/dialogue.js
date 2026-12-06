// Every line of dialogue in Emberwick. The cat, Miso, is the one character
// who talks back — and what she says depends on what the player has already
// done, so she remembers the story so far.
export const INTRO = {
  speaker: 'Wren',
  text: 'Midnight, and the clock still hasn\u2019t chimed. Grandmother\u2019s letter says: wind it before the last star fades \u2014 or the shop sleeps forever.',
};

export const LINES = {
  window: {
    speaker: 'Wren',
    text: 'Rain on the glass, and the stars going out one by one. The letter wasn\u2019t joking about the sky.',
  },
  telescope: {
    speaker: 'Wren',
    text: 'Grandmother\u2019s brass telescope. Through it, the North Star blinks like a tired eye. It must be the clock \u2014 it always kept the stars wound.',
  },
  portrait: {
    speaker: 'Wren',
    text: 'Grandmother Elowen, painted the winter she built this shop. "A key is only a question," she used to say, "until it finds its lock."',
  },
  bookshelf: {
    speaker: 'Wren',
    text: 'Repair logs, star charts, a jar of spare gears. One note, in her hand: "The crank sleeps in the desk. The desk sleeps behind the key."',
  },
  drawerLocked: {
    speaker: 'Wren',
    text: 'Locked. The keyhole is shaped like a little star \u2014 and something heavy rattles inside when I shake it.',
  },
  drawerUnlocked: {
    speaker: 'Wren',
    text: 'The brass key turns! Inside: a clock crank, oiled and waiting, wrapped in Grandmother\u2019s handkerchief.',
  },
  drawerEmpty: {
    speaker: 'Wren',
    text: 'The drawer stands open and empty now, except for the smell of lavender and machine oil.',
  },
  clockStopped: {
    speaker: 'Wren',
    text: 'The hands are stuck at midnight and the pendulum hangs still. It needs its crank \u2014 the winding square is right there on its face.',
  },
  clockWound: {
    speaker: 'Wren',
    text: 'The crank turns, the gears catch \u2014 and the clock CHIMES! A hidden drawer springs open: a star chart, glowing faintly.',
  },
  clockDone: {
    speaker: 'Wren',
    text: 'The clock ticks on, steady as a heartbeat, and the stars outside burn a little brighter.',
  },
  letterRead: {
    speaker: 'Wren',
    text: '"My dearest Wren \u2014 the shop keeps the stars lit, and the clock keeps the shop. Wind it, and the sky remembers us. \u2014 Elowen."',
  },
  keyLook: {
    speaker: 'Wren',
    text: 'A small brass key, warm from my pocket. The bow is shaped like a star.',
  },
  crankLook: {
    speaker: 'Wren',
    text: 'A clock crank, heavy and oiled. It fits the winding square on the clock\u2019s face.',
  },
  chartLook: {
    speaker: 'Wren',
    text: 'The star chart shows tonight\u2019s sky \u2014 and every star is lit again, in Grandmother\u2019s own ink.',
  },
  wrongItem: {
    speaker: 'Wren',
    text: 'That doesn\u2019t fit here. Grandmother always said: the right tool, the right moment.',
  },
  ending: {
    speaker: 'Wren',
    text: 'The last star flares bright, the rain stops, and the whole shop hums. I did it. Grandmother \u2014 the sky remembers us.',
  },
};

/** What Miso the cat says. She remembers every step of the story. */
export function catLine(state) {
  if (state.endingShown) {
    return { speaker: 'Miso', text: 'Mrrp. (She curls around your ankles, purring like a small engine. The shop is awake, and so is she.)' };
  }
  if (state.chartFound) {
    return { speaker: 'Miso', text: 'Mrrp! (She bats at the glowing star chart, then looks at you with enormous pride. You did it, human.)' };
  }
  if (state.clockWound) {
    return { speaker: 'Miso', text: 'Mrrp? (She stares at the ticking clock, ears up. The sound is new. The sound is good.)' };
  }
  if (state.drawerUnlocked) {
    return { speaker: 'Miso', text: 'Mrrp. (She sniffs the crank, sneezes at the machine oil, and headbutts your hand. The clock is waiting, human.)' };
  }
  if (state.talkCount > 1) {
    return { speaker: 'Miso', text: 'Mrrp. (She flicks her tail toward the desk drawer, then toward your pocket. Key. Drawer. She has told you twice now.)' };
  }
  return { speaker: 'Miso', text: 'Mrrp. (She blinks slowly at you, then at the desk drawer, then at the brass key in your pocket. Cats notice everything.)' };
}
