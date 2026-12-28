export const portrait = "/art/templates/maren.webp";
const form = "/art/templates/form.webp";
const optic = "/art/templates/optic.webp";
const watch = "/art/templates/watch.webp";
const chair = "/art/templates/seat.webp";
const cover = "/art/templates/cover.webp";
const meadow = "/art/templates/meadow.webp";
const glass = "/art/templates/glass.webp";
const mono = "/art/templates/mono.webp";
const outline = "/art/templates/outline.webp";
const press = "/art/templates/press.webp";
const desk = "/art/templates/desk.webp";
const board = "/art/templates/board.webp";
const paper = "/art/templates/paper.webp";
const sun = "/art/templates/sun.webp";
const ink = "/art/templates/ink.webp";
const echo = "/art/templates/echo.webp";
const quiet = "/art/templates/quiet.webp";
const metal = "/art/templates/metal.webp";

export const projects = [
  {
    slug: "relay", name: "Relay Works", service: "Identity & website", year: "2026", images: [form, press, board],
    description: "A brighter launch for a pocket-sized tool that keeps a crew connected.",
    problem: "Relay built its first device for field technicians. On the original site, people read a long list of specifications before finding out who would actually use it.",
    approach: "I spent two mornings following an engineer on a callout. A single yellow control kept coming up in every conversation. It became the starting point for the mark, the instructions and the product page.",
    outcome: "The product team now demonstrates the device in three short steps. The same illustrations appear on the box, on the web and in the field handbook.",
  },
  {
    slug: "aura", name: "Aura Instruments", service: "Website", year: "2026", images: [glass, optic, outline],
    description: "A lens catalogue built around what photographers want to capture.",
    problem: "Seven lenses shared nearly identical names. Buyers were opening multiple tabs to work out which one suited their next shoot.",
    approach: "We grouped the range by situations, from a small studio to a night on the street. Each lens has a consistent scale photograph, a sample frame and a compact spec sheet.",
    outcome: "The sales team uses the comparison view during appointments. Every sample and specification can be updated directly by the people who test the kit.",
  },
  {
    slug: "tempo", name: "Tempo", service: "Product identity", year: "2025", images: [watch, metal, mono],
    description: "A quieter visual language for a watch designed around rest.",
    problem: "The product was meant to help people wind down. Its bright badges and achievement charts kept suggesting another workout.",
    approach: "A dial with a single soft edge replaced the progress rings. I paired it with a night palette, a small set of tactile symbols and much shorter daily summaries.",
    outcome: "The release shipped with one visual system across the device, companion app, packaging and launch campaign.",
  },
  {
    slug: "hum", name: "Hum Audio", service: "Brand & store", year: "2025", images: [metal, echo, quiet],
    description: "An online listening room for a small hi-fi company in Margate.",
    problem: "The storefront made a small range of carefully tuned headphones feel like a warehouse of spare parts. Most orders started with a support email.",
    approach: "I worked with the founder to describe how each model feels, then added a two-question finder. The new art direction puts materials, fit and finish within touching distance.",
    outcome: "The store now takes visitors from a listening habit to a recommendation, complete with the correct cables and a plain-language care guide.",
  },
  {
    slug: "kanso", name: "Kanso House", service: "Website", year: "2025", images: [chair, sun, outline],
    description: "A shoppable archive of furniture made in small editions.",
    problem: "Every time a chair sold out, its drawings and the story behind it disappeared from the shop. The studio was losing its best portfolio.",
    approach: "I designed a permanent home for each object. Available pieces show the price and lead time. Past editions keep their photographs, drawings and an invitation to commission something new.",
    outcome: "Kanso can show a full body of work to architects while still making it clear which objects can be bought today.",
  },
  {
    slug: "kindred", name: "Kindred", service: "Packaging", year: "2024", images: [cover, meadow, desk],
    description: "A refillable packaging system that makes a daily ritual easy to repeat.",
    problem: "The first refill and the original product came in boxes that looked too similar on a busy shelf.",
    approach: "I drew a colour key for each blend and reserved an open circle for refills. Then I tested printed mock-ups at arm’s length in the shop.",
    outcome: "A two-colour print system covers the entire range. The team can order new sleeves in smaller batches as blends change with the seasons.",
  },
  {
    slug: "iris", name: "Iris Lab", service: "Art direction", year: "2024", images: [optic, glass, board],
    description: "A new identity for an independent colour grading suite.",
    problem: "The studio had a remarkable reel and a mark that was almost impossible to read in a film credit.",
    approach: "I took the geometry of a camera aperture and reduced it to four strokes. A set of iridescent crops opens the treatment decks, while the credit mark stays monochrome.",
    outcome: "The mark holds together at the end of a vertical clip and on the illuminated sign above the suite.",
  },
  {
    slug: "fold", name: "Fold Architects", service: "Identity & website", year: "2024", images: [mono, outline, sun],
    description: "A calm space to explore a decade of thoughtful public buildings.",
    problem: "A single chronological feed buried the practice’s earliest public projects, the very ones most relevant to new commissions.",
    approach: "I paired a photographic index with filters for use, material and location. Hand-drawn plans sit alongside finished buildings so the process is visible too.",
    outcome: "The archive now doubles as a proposal tool. Partners share a short selection of relevant buildings before the first meeting.",
  },
] as const;

export const packages = [
  ["Visual identity", "A mark, palette and type system that feel like they belong together.", "$3,800", press],
  ["Website design", "A fast site that shows what you do and gives people a clear next step.", "$5,600", board],
  ["Studio support", "A few days each month for launches, packaging and the things that pop up.", "$2,200", desk],
] as const;

export const reviews = [
  ["Maren spent a day with us in the field. The new site sounds like the people who use our tools.", "Daniel Moss", "Relay Works", "/art/templates/indigo.webp"],
  ["Our catalogue finally makes sense to someone buying their first lens. I send the comparison link every day.", "Ivy Park", "Aura Instruments", "/art/templates/teal.webp"],
  ["Every Friday we knew exactly what was ready to try on the watch. Even our engineers loved the process.", "Ada Green", "Tempo", "/art/templates/rose.webp"],
  ["We can explain the range in two questions. It used to take a twenty-minute call.", "Alex Cole", "Hum Audio", "/art/templates/portrait.webp"],
  ["I had a shoebox of samples and a hunch. Maren turned both into something we can keep printing for years.", "Eva Shore", "Kindred", "/art/templates/pearl.webp"],
  ["The site feels like our studio on a quiet morning. The plans and photographs can finally breathe.", "Sam West", "Fold", "/art/templates/steel.webp"],
] as const;

export const notes = [
  {
    slug: "first-brief", title: "What goes in a good design brief?", topic: "Planning", image: paper,
    intro: "A useful brief is short enough to keep open while you work. I like to start with three decisions and leave the rest for a conversation.",
    sections: [
      ["Name the change", "Write down what someone should be able to do when the project is finished. “A bakery owner can order our wholesale list on a phone” gives a designer more to work with than “make the site modern.” It gives us a real situation to test."],
      ["Bring one real example", "A sales email, a photo of a shelf or a recording of a support call can say more than a deck of references. Remove any private details first. Tell me where the conversation usually gets difficult."],
      ["Set the boundaries", "Share the budget range, who signs off, and which dates can’t move. If the packaging needs to reach the printer in August, the useful deadline is the day the artwork has to leave your desk."],
      ["Leave a question open", "The best briefs tell me where you’re unsure. We can use the first week to test that assumption together before we spend time polishing an answer."],
    ],
  },
  {
    slug: "website-budget", title: "Why two website quotes can look so different", topic: "Budget", image: ink,
    intro: "Before comparing the final figure, put the two proposals side by side and trace what happens to one page, from the first line of copy to the first update after launch.",
    sections: [
      ["Count layouts", "A shop with a hundred products might use one product layout. A five-page brochure might need five entirely different designs. Ask which unique layouts are included and which can reuse the same parts."],
      ["Find the content work", "Who edits the headlines, arranges the photography, checks image descriptions and migrates old posts? Give each job a name and a place on the schedule. Otherwise it tends to land on the founder in the last week."],
      ["Follow the site home", "A handover should explain how to publish, where the domain lives and what the recurring costs will be. Ask what happens when you find a broken link two weeks after launch."],
    ],
  },
  {
    slug: "keep-the-logo", title: "When it makes sense to keep your logo", topic: "Identity", image: desk,
    intro: "Sometimes the most valuable thing a designer can do is leave a familiar mark alone. Here’s how I decide where to spend a small identity budget.",
    sections: [
      ["Look for recognition", "Ask a few regular customers what they look for on the shelf or in their inbox. If they describe the shape of your mark without prompting, it already does an important job."],
      ["Check it at its smallest", "Print the mark on a receipt and try it in a browser tab. A simplified small version might solve the problem with far less disruption than a complete redraw."],
      ["Build the rest of the kit", "Collect a proposal, a product label and a recent post. Cover the logo on each. If they suddenly look unrelated, invest first in a reliable type scale, palette and photographic direction."],
    ],
  },
  {
    slug: "review", title: "Feedback a designer can act on", topic: "Process", image: press,
    intro: "A good review connects the detail on screen to the person using it. You can give excellent feedback without knowing the name of a single typeface.",
    sections: [
      ["Start with the task", "Tell me what you were trying to do and where you hesitated. “I couldn’t tell whether delivery was included” gives us a useful problem to solve."],
      ["Separate taste from evidence", "A personal reaction is worth sharing. Just tell me whether the reaction is yours or something you’ve heard from a customer. We can test both with a small prototype."],
      ["Send one clear list", "Gather the team’s notes in one place. Resolve conflicting requests before sending them and mark the one or two changes that matter most."],
    ],
  },
] as const;

export const faqs = [
  ["What does a project cost?", "An identity starts at $3,800 and a website starts at $5,600. After our first conversation I send a fixed quote with the deliverables and two rounds of changes."],
  ["How long will it take?", "Allow three to five weeks for an identity and six to eight for a website. I reserve time for feedback and testing before we agree on a date."],
  ["Do you work with teams overseas?", "Yes. I work from Brighton and keep afternoons open for calls across time zones. You’ll get a written update every Friday."],
  ["Can you build the site too?", "I build small marketing sites. For a larger shop or custom application I’ll introduce a development partner and include their estimate separately."],
  ["What do I own at the end?", "After the final payment you receive the approved designs, working files and a practical guide. Any third-party type or photography is licensed separately in your name."],
] as const;
