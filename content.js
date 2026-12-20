/* ================================================================
   EDIT THIS FILE.  Every personal word on the site lives here.

   Anything still written inside [square brackets] is a placeholder.
   Placeholders show up on the page in grey italic so they are easy
   to spot. Replace the whole thing, brackets included, with your
   own words, then redeploy.

   Nothing here is invented about you two: the dates come from the
   photo file names, "Yabangan Brew" is written on the mirror, and
   the lines in quotes are ones you already gave me.
   ================================================================ */

window.CONTENT = {

  /* 01 — the opening screen */
  opening: {
    hello: "Hello there,",          // echoes the words on the Yabangan Brew mirror
    name: "Kikay",
    line: "something made for you, by hand"
  },

  /* 02 — the first photograph (the mirror at Yabangan Brew) */
  first: {
    big: "Hello",
    hand: "there.",
    place: "Yabangan Brew",
    date: "25 May 2026",
    note: "the mirror said it first."
  },

  /* 03 — the garden. One flower per thing you want to say. */
  garden: {
    title: "The Garden",
    intro: "Seven flowers, each kept for one thing. Tap one to read it.",
    flowers: [
      { id: "rose",       name: "Rose",           latin: "Rosa",                  prompt: "what I love about you",
        message: "Who you are. Your heart, your ways, the way you treat the people around you, and the way you treat me. Out of everything, that is what I love most." },
      { id: "tulip",      name: "Tulip",          latin: "Tulipa",                prompt: "the first thing I noticed",
        message: "Your smile, and then your laugh. I noticed them first, and I still notice them every time." },
      { id: "daisy",      name: "Daisy",          latin: "Bellis perennis",       prompt: "the days we're apart",
        message: "Whenever we're not together, a part of me is always a little worried about you. I think that is just what caring about someone this much feels like." },
      { id: "lily",       name: "Lily",           latin: "Lilium",                prompt: "something I'm thankful for",
        message: "Thank you for the way you take care of me, so gently and so completely, every single time. You never forget to let me know how you are, and through every hard time you have stayed right beside me. I am more thankful for you than I know how to say." },
      { id: "sampaguita", name: "Sampaguita",     latin: "Jasminum sambac",       prompt: "a promise",
        message: "This one is a secret, hehe." },
      { id: "cosmos",     name: "Cosmos",         latin: "Cosmos bipinnatus",     prompt: "what I hope for us",
        message: "∞" },
      { id: "breath",     name: "Baby's breath",  latin: "Gypsophila paniculata", prompt: "the small things",
        message: "Your crazy laugh. That one is my favourite sound in the world." }
    ]
  },

  /* 04 — the letter */
  letter: {
    salutation: "Dear Kikay,",
    paragraphs: [
      "I made this for you because some things are easier for me to show than to say. So I wrote them down, and added some flowers that will never wilt.",
      "You take care of me with so much care, and I don't always say thank you enough. You never forget to update me. And through every hard time, you were right there with me. I notice all of it, even the small things.",
      "I love who you are. Your smile, your laugh, especially the crazy one, and the way you are with me. When we're apart, I worry about you more than I show. I think that's just what loving you feels like.",
      "So this is a small thank you, for everything so far, and for everything after this."
    ],
    closing: "Always,",
    signature: "Felimonyo",
    sketchCaption: ""
  },

  /* 05 — our memories */
  memories: {
    theme: "Some things are too special to be expressed in just one photograph.",
    sheet: {
      date: "27 May 2026",
      span: "1:29 – 1:37 pm",
      note: "six frames, eight minutes.",
      mark: "this one."
    },
    prints: [
      { img: "ceiling",  date: "16 Sep 2026", caption: "" },
      { img: "branches", date: "4 Oct 2026",  caption: "" },
      { img: "beige",    date: "2 Dec 2026",  caption: "" }
    ],
    portraits: [
      { img: "kikay-wink", date: "12 Nov 2026", caption: "" },
      { img: "kikay-bear", date: "6 Dec 2026",  caption: "" }
    ]
  },

  /* 06 — one morning: 59 photographs from 20 December 2026.
     The times come straight from the photo files. Each caption below
     is optional: leave it "" and only the time is shown, or write a
     short line of your own for that photograph. */
  morning: {
    title: "One morning",
    date: "20 December 2026",
    span: "8:18 – 11:54 am",
    flip: "eighteen photographs, nineteen seconds",
    roll: "The whole roll",
    captions: {
      "0818-kikay": "",
      "0828-us": "",
      "1022-us-bench": "",
      "1020-us-standing": "",
      "1022-kikay-laughing": "",
      "1101-stairs": "",
      "1102-us-stairs": "",
      "1121-kikay-hands": "",
      "1149-boardwalk": "",
      "1154-us-bamboo": "",
      "1154-us-bamboo-calm": ""
    }
  },

  /* 07 — the last page (sunset, 4 Jul 2026) */
  final: {
    date: "4 Jul 2026",
    lines: [
      "For you, always. ∞"
    ],
    sign: "for Kikay",
    coda: "flowers that never wilt."
  }
};
