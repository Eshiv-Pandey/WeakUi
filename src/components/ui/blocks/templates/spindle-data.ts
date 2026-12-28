export const work = [
  {
    id: "afterglow", name: "Afterglow", year: "2026", field: "Beauty", color: "#b0e4d9",
    lead: "/art/templates/volt.webp", second: "/art/templates/violet.webp", third: "/art/templates/neon.webp",
    caption: "An electric portrait series for a new generation of colour cosmetics.",
    brief: "What happens to a shade of blush when the sun goes down? Afterglow wanted a launch that would feel as at home in the queue for a club as it did on a department store counter.",
    process: "We traded seamless paper for the light spilling out of shop windows. A pocket projector and two gels travelled around the city with us. Each portrait became a short loop on the shade finder.",
    result: "The first run was gone before the lights came back on.", numbers: ["8 shades", "3 cities", "46 portraits"],
  },
  {
    id: "kiln", name: "Kiln Objects", year: "2025", field: "Ceramics", color: "#c4caff",
    lead: "/art/templates/clay.webp", second: "/art/templates/slip.webp", third: "/art/templates/earth.webp",
    caption: "A family of small-batch vessels, photographed in the long light of a winter afternoon.",
    brief: "The shop grid made a bowl thrown by hand look just like its neighbour. Kiln asked us to make the irregular edges, flecks of iron and traces of the potter visible again.",
    process: "An oak plinth, a skylight and a single bounce card became our entire set. We paired close studies of the clay with a printed index that traces every piece back to its firing.",
    result: "Every vessel found a home. The printed index is now in its third run.", numbers: ["64 objects", "2 firings", "3 editions"],
  },
  {
    id: "rouge", name: "Rouge Sport", year: "2025", field: "Fashion", color: "#edb59f",
    lead: "/art/templates/red.webp", second: "/art/templates/ember.webp", third: "/art/templates/bloom.webp",
    caption: "One colour, fourteen looks and a launch film built around the movement of fabric.",
    brief: "With no runway on the calendar, a young label needed a front row everyone could get to. The entire collection was red, from the stitching to the soles.",
    process: "We used fabric wipes and match cuts to pass the frame from one model to the next. The campaign opened as a silent projection on the windows of three empty high street shops.",
    result: "For a week, the high street had a new catwalk.", numbers: ["14 looks", "3 windows", "7 nights"],
  },
  {
    id: "sorbet", name: "Sorbet Lab", year: "2024", field: "Skincare", color: "#305849",
    lead: "/art/templates/milk.webp", second: "/art/templates/peach.webp", third: "/art/templates/petal.webp",
    caption: "A skincare shop organised around the three moments in a daily routine.",
    brief: "Sorbet stocked nine products from four different makers. Customers knew which bottles they liked but kept asking what to use first.",
    process: "We grouped the products by time of day. Three still lifes, lit from sunrise to dusk, became the window displays, shelf cards and the first thing you see in the online shop.",
    result: "An easier way to find a routine, in the shop and online.", numbers: ["3 rituals", "9 products", "4 makers"],
  },
  {
    id: "diffusion", name: "Diffusion", year: "2024", field: "Culture", color: "#eed8a7",
    lead: "/art/templates/spectrum.webp", second: "/art/templates/haze.webp", third: "/art/templates/burst.webp",
    caption: "Posters that look like the last thing you remember from a very good gig.",
    brief: "A small festival of experimental performance wanted a visual identity that felt different on each night of its programme.",
    process: "We made portraits through moving glass and used the colours from each exposure to build the programme. The same shapes became a set of projections for the intervals.",
    result: "One identity gave fifteen very different performances a shared home.", numbers: ["15 acts", "4 rooms", "5 nights"],
  },
  {
    id: "side-b", name: "Side B", year: "2023", field: "Sound", color: "#acd8eb",
    lead: "/art/templates/metal.webp", second: "/art/templates/echo.webp", third: "/art/templates/quiet.webp",
    caption: "A quieter kind of product launch for a pair of beautifully simple headphones.",
    brief: "Side B had spent years refining the exact tension of a headband. They needed the digital launch to communicate how that decision felt.",
    process: "A series of tight crops traced the join between soft padding and brushed metal. A slow, scroll-led product tour opened those details into a full silhouette.",
    result: "The product tour became the centrepiece of every listening station.", numbers: ["17 details", "6 finishes", "12 stores"],
  },
] as const;

export const disciplines = [
  ["Identity", "A memorable shape, a distinct voice and a kit your team can actually use.", "Strategy", "Naming", "Art direction", "Guidelines"],
  ["Moving image", "From first scribble to final frame, for the cinema or a six-second loop.", "Treatments", "Direction", "Production", "Animation"],
  ["Digital design", "Fast, tactile places to explore a collection, buy a ticket or get in touch.", "UX research", "Prototypes", "Web development", "Commerce"],
  ["Campaigns", "One big idea, carried through every poster, launch event and tiny screen.", "Concepts", "Photography", "Print", "Rollout"],
] as const;

export const voices = [
  ["They turned a handful of colour samples into a whole night out. People came to the launch dressed like the photographs.", "Lea Park", "Founder, Afterglow", "/art/templates/portrait.webp"],
  ["I can see the difference between two glazes on a phone now. That took a remarkable eye and a lot of patience.", "Nico Yu", "Potter, Kiln Objects", "/art/templates/indigo.webp"],
  ["The first cut made the whole room go quiet. Then we watched it six more times.", "Rue Ellis", "Director, Rouge Sport", "/art/templates/teal.webp"],
  ["Three months later, people still walk in and ask for the little sunset bottle. That tells me everything.", "Mina Bell", "Co-founder, Sorbet Lab", "/art/templates/pearl.webp"],
  ["The posters disappeared overnight. We printed a second run just for people to take home.", "Ari Holt", "Curator, Diffusion", "/art/templates/steel.webp"],
] as const;

export const studioQuestions = [
  ["How early should we get in touch?", "Two to four weeks before you want to start is ideal. If you have a hard launch date, include it in the brief so we can plan backwards."],
  ["Can we bring our own team?", "Of course. We often work alongside an in-house designer, an existing development team or an independent producer."],
  ["Can you work across time zones?", "Yes. We agree on a short overlap for reviews and share recordings, notes and working files after each one."],
  ["What does the handover include?", "You get the approved source files, exports and a short walkthrough. We agree on usage rights for photography, talent and type before production."],
  ["Can you stay on after launch?", "We reserve time for ongoing clients each month. That can be anything from seasonal campaigns to looking after the shop."],
] as const;
