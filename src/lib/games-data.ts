export interface SeedGame {
  id: number;
  slug: string;
  name: string;
  zone: string;
  description: string;
  howToPlay: string;
  winningCondition: string;
  estimatedDuration: string;
  requiredEquipment: string;
  bannerImage: string;
  isFeatured: boolean;
  scoringType: "single_winner" | "skill_based";
  maxRawPoints: number;
  scoringNotes: string;
}

export const ALL_16_GAMES: SeedGame[] = [
  {
    id: 1,
    slug: "diamond-hunt",
    name: "Diamond Hunt (QR Code Housie)",
    zone: "The Overworld",
    description:
      "Participants receive individual Housie tickets containing numbers. QR codes placed around the venue reveal two numbers each when scanned. Participants mark matching numbers on their tickets.",
    howToPlay:
      "Collect your personal Housie ticket at the station desk. Explore the venue to locate QR codes, scan them with your phone to reveal two numbers per code (watch out for dummy codes), and mark matching numbers on your ticket.",
    winningCondition: "Complete a Full House first.",
    estimatedDuration: "5–10 minutes",
    requiredEquipment: "Housie tickets, QR codes, phones, printed number cards",
    bannerImage: "/images/games/coastal-strip.png",
    isFeatured: true,
    scoringType: "single_winner",
    maxRawPoints: 20,
    scoringNotes: "Single-winner station: 1st Full House = 20 pts, 2nd = 15 pts, 3rd = 10 pts, Participation/Line = 5 pts.",
  },
  {
    id: 2,
    slug: "build-battle-memory-edition",
    name: "Build Battle: Memory Edition (Memory Cups Stack)",
    zone: "The Crafting Station",
    description:
      "Participants observe a pre-arranged cup structure for a few seconds. The structure is then hidden, and participants must recreate it accurately.",
    howToPlay:
      "Study the sample cup stack for the brief observation window. Once the screen blocks the sample, race against the timer to rebuild the exact cup arrangement using your stack.",
    winningCondition: "Recreate the original structure accurately within the time limit.",
    estimatedDuration: "1–2 minutes",
    requiredEquipment: "Paper cups, sample structure, timer",
    bannerImage: "/images/games/boardwalk-pier.png",
    isFeatured: true,
    scoringType: "skill_based",
    maxRawPoints: 10,
    scoringNotes: "Award up to 10 raw points for cup placement accuracy and speed; normalized to 20.",
  },
  {
    id: 3,
    slug: "whos-that-mob",
    name: "Who's That Mob? (Guess Who?)",
    zone: "The Overworld",
    description:
      "Participants identify characters, objects or references using visual or written clues. These can include Minecraft mobs, brand logos, memes, famous personalities, movies and everyday objects.",
    howToPlay:
      "Listen to or view each clue card presented by the station host and lock in your answer before the round buzzer.",
    winningCondition: "Identify the maximum number of correct answers within the given time.",
    estimatedDuration: "1–2 minutes",
    requiredEquipment: "Clue cards, pictures or printed prompts",
    bannerImage: "/images/games/neon-alley.png",
    isFeatured: true,
    scoringType: "skill_based",
    maxRawPoints: 10,
    scoringNotes: "1 raw point per correct identification (max 10 clues); normalized to 20.",
  },
  {
    id: 4,
    slug: "creeper-escape",
    name: "Creeper Escape (Balloon Balance)",
    zone: "The Survival Zone",
    description:
      "Participants balance a balloon while collecting and placing balls inside a designated area.",
    howToPlay:
      "Keep your balloon airborne at all times while picking up small balls from the arena floor and depositing them inside the marked perimeter.",
    winningCondition: "Complete the collection task without allowing the balloon to fall.",
    estimatedDuration: "1–2 minutes",
    requiredEquipment: "Balloons, small balls, tape, marked perimeter",
    bannerImage: "/images/games/marina-bay.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 10,
    scoringNotes: "Points based on balls collected while keeping balloon airborne (max 10); normalized to 20.",
  },
  {
    id: 5,
    slug: "x-marks-the-block",
    name: "X Marks the Block (Coordinate Game)",
    zone: "The Reflex Zone",
    description:
      "Participants observe displayed handprint patterns and reproduce the arrangement by placing their hands in the correct positions.",
    howToPlay:
      "Inspect the coordinate handprint card, then swiftly place your hands onto the matching positions on the coordinate grid.",
    winningCondition: "Match the displayed pattern accurately in the shortest time.",
    estimatedDuration: "1–3 minutes",
    requiredEquipment: "Handprint patterns, coordinate grid, printed cards",
    bannerImage: "/images/games/causeway-bridge.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 10,
    scoringNotes: "Points based on matched patterns and completion speed (max 10); normalized to 20.",
  },
  {
    id: 6,
    slug: "survival-mode",
    name: "Survival Mode (Dare to Conquer)",
    zone: "The Survival Zone",
    description:
      "Participants randomly select a challenge card containing a dare or mini-mission.",
    howToPlay:
      "Draw a mystery challenge card from the Survival deck and execute the assigned dare, puzzle, or coordination mission in front of the judge.",
    winningCondition: "Successfully complete the assigned challenge.",
    estimatedDuration: "1–2 minutes",
    requiredEquipment: "Dare cards, challenge props",
    bannerImage: "/images/games/rooftop-helipad.png",
    isFeatured: true,
    scoringType: "skill_based",
    maxRawPoints: 10,
    scoringNotes: "10 raw points for full completion, partial points for effort/sub-tasks; normalized to 20.",
  },
  {
    id: 7,
    slug: "microvision-the-blind-build",
    name: "Microvision: The Blind Build (Straw Challenge)",
    zone: "The Survival Zone",
    description:
      "Participants use a restricted field of vision through a chart-paper cone and guide a straw into a glass.",
    howToPlay:
      "Hold the chart-paper cone over one eye to narrow your field of view, then carefully navigate and drop the straw cleanly into the target glass.",
    winningCondition: "Successfully place the straw inside the glass within the time limit.",
    estimatedDuration: "1 minute",
    requiredEquipment: "Chart paper, straws, glasses",
    bannerImage: "/images/games/coastal-strip.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 5,
    scoringNotes: "Points based on successful placements within 1 minute (max 5); normalized to 20.",
  },
  {
    id: 8,
    slug: "unscramble-the-craft",
    name: "Unscramble the Craft (Word Scramble)",
    zone: "The Crafting Station",
    description:
      "Participants receive scrambled letters and rearrange them to form correct words.",
    howToPlay:
      "Read the jumbled letter cards on your sheet and write down as many unscrambled words as possible before the countdown expires.",
    winningCondition: "Solve the maximum number of words before time runs out.",
    estimatedDuration: "1–2 minutes",
    requiredEquipment: "Scrambled-word cards, answer sheets, pens",
    bannerImage: "/images/games/neon-alley.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 10,
    scoringNotes: "1 raw point per solved word (max 10); normalized to 20.",
  },
  {
    id: 9,
    slug: "craft-your-words",
    name: "Craft Your Words (Make the Word)",
    zone: "The Crafting Station",
    description:
      "One participant provides the first letter, while another provides the last letter. They must create a valid word beginning and ending with those letters.",
    howToPlay:
      "Receive the starting and ending letter prompts, then call out or write a valid English word matching both boundary letters before time runs out.",
    winningCondition: "Produce a valid word within the given time.",
    estimatedDuration: "30–60 seconds",
    requiredEquipment: "Letter cards or verbal prompts, score sheet",
    bannerImage: "/images/games/boardwalk-pier.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 5,
    scoringNotes: "1 raw point per valid non-repeated word (max 5 rounds); normalized to 20.",
  },
  {
    id: 10,
    slug: "precision-crafting",
    name: "Precision Crafting (Straw Transfer)",
    zone: "The Precision Zone",
    description:
      "Two participants use straws and a phone camera as a visual guide to transfer a straw into a bottle.",
    howToPlay:
      "Rely solely on the live phone camera feed rather than direct line-of-sight to pick up a straw from the table and guide it into the bottle mouth.",
    winningCondition: "Successfully transfer the straw into the bottle.",
    estimatedDuration: "1–2 minutes",
    requiredEquipment: "Straws, bottles, phone camera, table",
    bannerImage: "/images/games/marina-bay.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 10,
    scoringNotes: "Award up to 10 raw points based on successful transfer and time remaining; normalized to 20.",
  },
  {
    id: 11,
    slug: "musical-blocks",
    name: "Musical Blocks (Musical Cups)",
    zone: "The Overworld",
    description:
      "Participants move around cups while music plays. When the music stops, everyone grabs a cup. Participants without cups are eliminated until one winner remains.",
    howToPlay:
      "Circle the table while the soundtrack plays. The instant the music cuts, grab a cup—anyone left empty-handed is eliminated until the final survivor claims victory.",
    winningCondition: "Be the last participant remaining.",
    estimatedDuration: "3–5 minutes",
    requiredEquipment: "Cups, music system, playing area",
    bannerImage: "/images/games/rooftop-helipad.png",
    isFeatured: false,
    scoringType: "single_winner",
    maxRawPoints: 20,
    scoringNotes: "Single-winner station: Last survivor = 20 pts, Runner-up = 15 pts, 3rd = 10 pts, Early rounds = 5 pts.",
  },
  {
    id: 12,
    slug: "target-the-creeper",
    name: "Target the Creeper (Target Shooting)",
    zone: "The Precision Zone",
    description:
      "Participants use a toy shooting gun to aim at designated targets. Each player receives a fixed number of attempts.",
    howToPlay:
      "Stand behind the marked safety line, take aim with the toy blaster, and fire your allotted shots at the target zones for maximum accuracy points.",
    winningCondition: "Achieve the highest target score.",
    estimatedDuration: "1 minute",
    requiredEquipment: "Toy shooting gun, targets, ammunition, safety line",
    bannerImage: "/images/games/causeway-bridge.png",
    isFeatured: true,
    scoringType: "skill_based",
    maxRawPoints: 50,
    scoringNotes: "Sum of target ring points across fixed attempts (max 50); normalized to 20.",
  },
  {
    id: 13,
    slug: "rubber-band-sniper",
    name: "Rubber Band Sniper",
    zone: "The Precision Zone",
    description:
      "Participants stand behind a marked line and use up to ten rubber bands to knock five paper cups off a desk.",
    howToPlay:
      "Stand behind the tape line and fire up to 10 rubber bands to knock all 5 paper cups completely off the far edge of the desk within 30 seconds.",
    winningCondition: "Knock all five cups off the desk within 30 seconds.",
    estimatedDuration: "30 seconds",
    requiredEquipment: "5 paper cups, 10 rubber bands, tape",
    bannerImage: "/images/games/coastal-strip.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 5,
    scoringNotes: "1 raw point per cup knocked completely off the desk (max 5); normalized to 20.",
  },
  {
    id: 14,
    slug: "blind-10-00s-stop",
    name: "Blind 10.00s Stop",
    zone: "The Reflex Zone",
    description:
      "Participants start a stopwatch. After three seconds, the screen is hidden. They must estimate the remaining time and stop the timer at exactly ten seconds.",
    howToPlay:
      "Tap start on the digital stopwatch. At 3.00s the screen is hidden from view—count mentally and tap stop as close to 10.00s as possible.",
    winningCondition: "Stop between 9.80 and 10.20 seconds.",
    estimatedDuration: "15 seconds",
    requiredEquipment: "Laptop or phone stopwatch",
    bannerImage: "/images/games/neon-alley.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 20,
    scoringNotes: "20 pts for 9.80–10.20s bullseye; scaled accuracy points for near misses; normalized to 20.",
  },
  {
    id: 15,
    slug: "the-falling-stick-reflex-trap",
    name: "The Falling Stick Reflex Trap",
    zone: "The Reflex Zone",
    description:
      "Participants stand underneath six to eight suspended lightweight sticks. A volunteer releases them individually in random order.",
    howToPlay:
      "Position yourself under the overhead rod. React instantly as the volunteer drops sticks one by one in random order and catch them mid-air.",
    winningCondition: "Catch at least four sticks before they touch the floor.",
    estimatedDuration: "15 seconds",
    requiredEquipment: "6–8 lightweight sticks, horizontal rod or PVC pipe",
    bannerImage: "/images/games/rooftop-helipad.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 6,
    scoringNotes: "1 raw point per stick caught mid-air (max 6); normalized to 20.",
  },
  {
    id: 16,
    slug: "subway-surfers-no-coin-challenge",
    name: "Subway Surfers: No-Coin Challenge",
    zone: "The Arcade Corner",
    description:
      "Participants play Subway Surfers and attempt to survive for 30 seconds while avoiding every coin.",
    howToPlay:
      "Take one run on the mirrored smartphone. Dodge trains, barriers, and every single coin on the track for 30 full seconds—collecting one coin ends the run immediately.",
    winningCondition: "Survive the full 30 seconds without collecting a single coin.",
    estimatedDuration: "30 seconds",
    requiredEquipment: "Smartphone, projector, screen mirroring",
    bannerImage: "/images/games/boardwalk-pier.png",
    isFeatured: false,
    scoringType: "skill_based",
    maxRawPoints: 30,
    scoringNotes: "1 raw point per second survived without collecting a coin (max 30); normalized to 20.",
  },
];
