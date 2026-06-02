const POSITIONS = {
  standing: { label: "Standing", short: "Standing" },
  bottom_guard: { label: "Bottom Guard", short: "Bottom Guard" },
  top_guard: { label: "Top Guard", short: "Top Guard" },
  bottom_half_guard: { label: "Bottom Half Guard", short: "Bottom Half" },
  top_half_guard: { label: "Top Half Guard", short: "Top Half" },
  side_control: { label: "Side Control", short: "Side Control" },
  opponent_side_control: { label: "Under Side Control", short: "Bad Side" },
  knee_on_belly: { label: "Knee on Belly", short: "Knee Belly" },
  mount: { label: "Mount", short: "Mount" },
  opponent_mount: { label: "Mounted", short: "Mounted" },
  back_control: { label: "Back Control", short: "Back" },
  opponent_back_control: { label: "Back Taken", short: "Back Taken" },
};

const CARD_POOL = [
  {
    id: "single_leg",
    name: "Single Leg Takedown",
    type: "Takedown",
    valid: ["standing"],
    cost: 2,
    chance: 70,
    text: "+2 Score, move to Top Half Guard",
    tags: ["takedown"],
    counters: ["takedown"],
    apply: (game) => {
      scorePlayer(game, 2);
      setPosition(game, "top_half_guard");
    },
  },
  {
    id: "double_leg",
    name: "Double Leg Takedown",
    type: "Takedown",
    valid: ["standing"],
    cost: 3,
    chance: 60,
    text: "+2 Score, move to Top Guard",
    tags: ["takedown"],
    counters: ["takedown"],
    apply: (game) => {
      scorePlayer(game, 2);
      setPosition(game, "top_guard");
    },
  },
  {
    id: "blast_double_leg",
    name: "Blast Double Leg",
    type: "Takedown",
    valid: ["standing"],
    cost: 3,
    chance: 55,
    text: "+2 Score, move to Top Guard, opp loses 1 Stamina",
    tags: ["takedown", "spazzy"],
    counters: ["takedown"],
    apply: (game) => {
      scorePlayer(game, 2);
      setPosition(game, "top_guard");
      game.roll.opponentStamina = clamp(game.roll.opponentStamina - 1, 0, game.roll.opponentMaxStamina);
    },
  },
  {
    id: "pull_guard",
    name: "Pull Guard",
    type: "Guard",
    valid: ["standing"],
    cost: 1,
    chance: 90,
    text: "Move to Bottom Guard, gain +1 Control",
    tags: ["guard"],
    counters: [],
    apply: (game) => {
      setPosition(game, "bottom_guard");
      changeControl(game, 1);
    },
  },
  {
    id: "sprawl",
    name: "Sprawl",
    type: "Defense",
    valid: ["standing"],
    cost: 1,
    chance: 85,
    text: "Stop a takedown, opponent loses 2 Stamina",
    tags: ["defense"],
    counters: ["takedown"],
    apply: (game) => {
      game.roll.opponentStamina = clamp(game.roll.opponentStamina - 2, 0, 12);
      setPosition(game, "standing");
    },
  },
  {
    id: "hip_bump",
    name: "Hip Bump Sweep",
    type: "Sweep",
    valid: ["bottom_guard"],
    cost: 2,
    chance: 70,
    text: "+2 Score, move to Top Guard",
    tags: ["sweep"],
    counters: ["pass"],
    apply: (game) => {
      scorePlayer(game, 2);
      setPosition(game, "top_guard");
    },
  },
  {
    id: "scissor_sweep",
    name: "Scissor Sweep",
    type: "Sweep",
    valid: ["bottom_guard"],
    cost: 2,
    chance: 65,
    text: "+2 Score, move to Top Half Guard",
    tags: ["sweep"],
    counters: ["pass"],
    apply: (game) => {
      scorePlayer(game, 2);
      setPosition(game, "top_half_guard");
    },
  },
  {
    id: "triangle_choke",
    name: "Triangle Choke",
    type: "Submission",
    valid: ["bottom_guard"],
    cost: 3,
    chance: 60,
    text: "Gain +3 Threat",
    tags: ["submission", "choke"],
    counters: ["submission"],
    apply: (game, card) => addPlayerThreat(game, rewardThreatBonus(game, card, 3)),
  },
  {
    id: "armbar_guard",
    name: "Armbar from Guard",
    type: "Submission",
    valid: ["bottom_guard"],
    cost: 3,
    chance: 55,
    text: "Gain +3 Threat, lose 1 Control",
    tags: ["submission", "joint"],
    counters: ["pass"],
    apply: (game, card) => {
      addPlayerThreat(game, rewardThreatBonus(game, card, 3));
      changeControl(game, -1);
    },
  },
  {
    id: "collar_choke_guard",
    name: "Collar Choke",
    type: "Submission",
    valid: ["bottom_guard"],
    cost: 2,
    chance: 65,
    text: "Gain +2 Threat from guard",
    tags: ["submission", "choke"],
    counters: ["pass"],
    apply: (game, card) => addPlayerThreat(game, rewardThreatBonus(game, card, 2)),
  },
  {
    id: "guillotine",
    name: "Guillotine",
    type: "Submission",
    valid: ["standing", "bottom_guard"],
    cost: 2,
    chance: 55,
    text: "Gain +2 Threat, counters takedowns",
    tags: ["submission", "choke"],
    counters: ["takedown"],
    apply: (game, card) => addPlayerThreat(game, rewardThreatBonus(game, card, 2)),
  },
  {
    id: "knee_cut",
    name: "Knee Cut Pass",
    type: "Pass",
    valid: ["top_guard", "top_half_guard"],
    cost: 2,
    chance: 70,
    text: "+3 Score, move to Side Control",
    tags: ["pass", "pressure"],
    counters: ["sweep", "recover"],
    apply: (game) => {
      scorePlayer(game, 3);
      setPosition(game, "side_control");
      applyHeavyHips(game);
    },
  },
  {
    id: "pressure_pass",
    name: "Pressure Pass",
    type: "Pass",
    valid: ["top_guard"],
    cost: 3,
    chance: 65,
    text: "+3 Score, move to Side Control, gain +1 Control",
    tags: ["pass", "pressure"],
    counters: ["sweep", "recover"],
    apply: (game) => {
      scorePlayer(game, 3);
      setPosition(game, "side_control");
      changeControl(game, 1);
      applyHeavyHips(game);
    },
  },
  {
    id: "toreando_pass",
    name: "Toreando Pass",
    type: "Pass",
    valid: ["top_guard"],
    cost: 2,
    chance: 75,
    text: "+3 Score, move to Side Control",
    tags: ["pass", "speed"],
    counters: ["recover"],
    apply: (game) => {
      scorePlayer(game, 3);
      setPosition(game, "side_control");
      applyHeavyHips(game);
    },
  },
  {
    id: "over_under_pass",
    name: "Over Under Pass",
    type: "Pass",
    valid: ["top_guard", "top_half_guard"],
    cost: 3,
    chance: 65,
    text: "+3 Score, move to Side Control, gain +1 Control",
    tags: ["pass", "pressure"],
    counters: ["sweep", "recover"],
    apply: (game) => {
      scorePlayer(game, 3);
      setPosition(game, "side_control");
      changeControl(game, 1);
      applyHeavyHips(game);
    },
  },
  {
    id: "leg_drag",
    name: "Leg Drag",
    type: "Pass",
    valid: ["top_guard", "top_half_guard"],
    cost: 2,
    chance: 60,
    text: "+3 Score, move to Side Control, gain +1 Control",
    tags: ["pass", "speed"],
    counters: ["recover"],
    apply: (game) => {
      scorePlayer(game, 3);
      setPosition(game, "side_control");
      changeControl(game, 1);
      applyHeavyHips(game);
    },
  },
  {
    id: "stack_pass",
    name: "Stack Pass",
    type: "Pass",
    valid: ["top_guard"],
    cost: 3,
    chance: 65,
    text: "+3 Score, opponent loses 1 Stamina",
    tags: ["pass", "pressure"],
    counters: ["submission", "recover"],
    apply: (game) => {
      scorePlayer(game, 3);
      setPosition(game, "side_control");
      game.roll.opponentStamina = clamp(game.roll.opponentStamina - 1, 0, game.roll.opponentMaxStamina);
      applyHeavyHips(game);
    },
  },
  {
    id: "crossface",
    name: "Crossface Control",
    type: "Control",
    valid: ["side_control"],
    cost: 1,
    chance: 90,
    text: "Gain +2 Control",
    tags: ["control"],
    counters: ["recover"],
    apply: (game) => changeControl(game, 2),
  },
  {
    id: "americana",
    name: "Americana",
    type: "Submission",
    valid: ["side_control", "knee_on_belly"],
    cost: 2,
    chance: 65,
    text: "Gain +2 Threat from top control",
    tags: ["submission", "joint", "top"],
    counters: ["recover"],
    apply: (game) => addPlayerThreat(game, 2),
  },
  {
    id: "kimura_trap",
    name: "Kimura Trap",
    type: "Submission",
    valid: ["bottom_guard", "top_half_guard", "side_control"],
    cost: 2,
    chance: 60,
    text: "Gain +2 Threat and +1 Control",
    tags: ["submission", "joint"],
    counters: ["recover"],
    apply: (game) => {
      addPlayerThreat(game, 2);
      changeControl(game, 1);
    },
  },
  {
    id: "paper_cutter",
    name: "Paper Cutter Choke",
    type: "Submission",
    valid: ["side_control", "knee_on_belly"],
    cost: 3,
    chance: 60,
    text: "Gain +3 Threat from side control",
    tags: ["submission", "choke", "top"],
    counters: ["recover"],
    apply: (game, card) => addPlayerThreat(game, rewardThreatBonus(game, card, 3)),
  },
  {
    id: "knee_belly",
    name: "Knee on Belly",
    type: "Control",
    valid: ["side_control"],
    cost: 2,
    chance: 75,
    text: "+2 Score, move to Knee on Belly",
    tags: ["control", "advance"],
    counters: ["recover"],
    apply: (game) => {
      scorePlayer(game, 2);
      setPosition(game, "knee_on_belly");
    },
  },
  {
    id: "mount_climb",
    name: "Mount Climb",
    type: "Advance",
    valid: ["side_control", "knee_on_belly"],
    cost: 2,
    chance: 70,
    text: "+4 Score, move to Mount",
    tags: ["advance"],
    counters: ["recover"],
    apply: (game) => {
      scorePlayer(game, 4);
      setPosition(game, "mount");
      changeControl(game, 1);
    },
  },
  {
    id: "back_take",
    name: "Back Take",
    type: "Advance",
    valid: ["mount", "top_half_guard"],
    cost: 3,
    chance: 60,
    text: "+4 Score, move to Back Control",
    tags: ["advance"],
    counters: ["recover"],
    apply: (game) => {
      scorePlayer(game, 4);
      setPosition(game, "back_control");
      changeControl(game, 1);
    },
  },
  {
    id: "mount_armbar",
    name: "Armbar from Mount",
    type: "Submission",
    valid: ["mount"],
    cost: 3,
    chance: 65,
    text: "Gain +3 Threat",
    tags: ["submission", "joint", "top"],
    counters: ["recover"],
    apply: (game) => addPlayerThreat(game, 3),
  },
  {
    id: "ezekiel_choke",
    name: "Ezekiel Choke",
    type: "Submission",
    valid: ["mount"],
    cost: 2,
    chance: 65,
    text: "Gain +3 Threat from Mount",
    tags: ["submission", "choke", "top"],
    counters: ["recover"],
    apply: (game, card) => addPlayerThreat(game, rewardThreatBonus(game, card, 3)),
  },
  {
    id: "rear_naked",
    name: "Rear Naked Choke",
    type: "Submission",
    valid: ["back_control"],
    cost: 3,
    chance: 75,
    text: "Gain +4 Threat",
    tags: ["submission", "choke"],
    counters: ["recover"],
    apply: (game, card) => addPlayerThreat(game, rewardThreatBonus(game, card, 4)),
  },
  {
    id: "bow_arrow",
    name: "Bow and Arrow Choke",
    type: "Submission",
    valid: ["back_control"],
    cost: 3,
    chance: 70,
    text: "Gain +4 Threat from Back Control",
    tags: ["submission", "choke"],
    counters: ["recover"],
    apply: (game, card) => addPlayerThreat(game, rewardThreatBonus(game, card, 4)),
  },
  {
    id: "bridge_escape",
    name: "Bridge Escape",
    type: "Escape",
    valid: ["opponent_mount", "opponent_back_control"],
    cost: 2,
    chance: 70,
    text: "Move to Bottom Half Guard",
    tags: ["escape"],
    counters: ["submission", "control"],
    apply: (game) => {
      setPosition(game, "bottom_half_guard");
      game.roll.opponentThreat = Math.max(0, game.roll.opponentThreat - 1);
    },
  },
  {
    id: "panic_bridge",
    name: "Panic Bridge",
    type: "Escape",
    valid: ["opponent_mount", "opponent_back_control"],
    cost: 1,
    chance: 80,
    text: "Explode to Bottom Guard, lose 1 Control",
    tags: ["escape", "spazzy"],
    counters: ["submission", "control"],
    apply: (game) => {
      setPosition(game, "bottom_guard");
      changeControl(game, -1);
      game.roll.opponentThreat = Math.max(0, game.roll.opponentThreat - 1);
    },
  },
  {
    id: "recover_guard",
    name: "Recover Guard",
    type: "Escape",
    valid: ["bottom_half_guard", "opponent_side_control", "opponent_mount", "opponent_back_control"],
    cost: 2,
    chance: 75,
    text: "Move to Bottom Guard",
    tags: ["escape", "guard"],
    counters: ["control", "submission"],
    apply: (game) => {
      setPosition(game, "bottom_guard");
      game.roll.opponentThreat = Math.max(0, game.roll.opponentThreat - 1);
    },
  },
  {
    id: "wild_scramble",
    name: "Wild Scramble",
    type: "Escape",
    valid: ["bottom_guard", "bottom_half_guard", "opponent_side_control", "opponent_mount", "opponent_back_control"],
    cost: 1,
    chance: 75,
    text: "Scramble to Standing, gain +1 Stamina",
    tags: ["escape", "spazzy"],
    counters: ["control", "submission", "pass"],
    apply: (game) => {
      setPosition(game, "standing");
      changeControl(game, -1);
      game.roll.playerStamina = clamp(game.roll.playerStamina + 1, 0, game.roll.playerMaxStamina);
    },
  },
  {
    id: "breathe",
    name: "Breathe",
    type: "Recovery",
    valid: ["any"],
    cost: 0,
    chance: 100,
    text: "Gain +3 Stamina, opponent gains tempo",
    tags: ["recovery"],
    counters: [],
    apply: (game) => {
      const bonus = hasReward(game, "calm_breathing") ? 4 : 3;
      game.roll.playerStamina = clamp(game.roll.playerStamina + bonus, 0, game.roll.playerMaxStamina);
      game.roll.opponentTempo = true;
    },
  },
];

const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((card) => [card.id, card]));

const OPPONENTS = [
  {
    name: "Scrappy White Belt",
    intro: "Unpredictable, energetic, and easy to bait.",
    defense: 0,
    trait: "Reckless Pace",
    intentBias: { takedown: 1.4, submission: 1.15, pass: 0.9, control: 0.75, recover: 0.7, sweep: 1.1, slow: 0.4 },
  },
  {
    name: "Pressure Passer",
    intro: "Wants top position and heavy control.",
    defense: 5,
    trait: "Heavy Top Game",
    intentBias: { takedown: 1.0, submission: 0.65, pass: 1.55, control: 1.35, recover: 1.0, sweep: 0.85, slow: 0.7 },
  },
  {
    name: "Calm Competitor",
    intro: "Patient, defensive, and dangerous on points.",
    defense: 10,
    trait: "Composed Defense",
    intentBias: { takedown: 0.9, submission: 0.85, pass: 1.05, control: 1.2, recover: 1.15, sweep: 0.9, slow: 1.35 },
  },
];

const REWARDS = [
  { id: "better_frames", name: "Better Frames", effect: "Escape cards cost 1 less Stamina." },
  { id: "heavy_hips", name: "Heavy Hips", effect: "Gain +1 Control when reaching Side Control." },
  { id: "sharp_chokes", name: "Sharp Chokes", effect: "Choke submissions gain +1 Threat." },
  { id: "pressure_game", name: "Pressure Game", effect: "Passing cards gain +10% chance." },
  { id: "calm_breathing", name: "Calm Breathing", effect: "Breathe restores +1 extra Stamina." },
  { id: "chain_wrestling", name: "Chain Wrestling", effect: "Failed takedowns draw 1 extra card next turn." },
  { id: "guard_retention", name: "Guard Retention", effect: "First pass attempt against you each Roll has -20% chance." },
  { id: "submission_chain", name: "Submission Chain", effect: "Failed submissions keep +1 Threat." },
  { id: "mat_awareness", name: "Mat Awareness", effect: "Start each Roll with +1 Control." },
  { id: "competition_pace", name: "Competition Pace", effect: "Start each Roll with +2 Stamina." },
];

const BALANCED_DECK = [
  "single_leg",
  "double_leg",
  "pull_guard",
  "sprawl",
  "hip_bump",
  "scissor_sweep",
  "triangle_choke",
  "armbar_guard",
  "collar_choke_guard",
  "guillotine",
  "knee_cut",
  "pressure_pass",
  "toreando_pass",
  "over_under_pass",
  "leg_drag",
  "stack_pass",
  "crossface",
  "americana",
  "kimura_trap",
  "paper_cutter",
  "knee_belly",
  "mount_climb",
  "back_take",
  "mount_armbar",
  "ezekiel_choke",
  "rear_naked",
  "bow_arrow",
  "bridge_escape",
  "recover_guard",
  "breathe",
];

const SPAZZY_WHITE_BELT_DECK = [
  "blast_double_leg",
  "double_leg",
  "sprawl",
  "guillotine",
  "collar_choke_guard",
  "kimura_trap",
  "stack_pass",
  "over_under_pass",
  "americana",
  "wild_scramble",
  "panic_bridge",
  "recover_guard",
  "breathe",
];

const PLAYABLE_STYLES = [
  {
    id: "balanced_blue_belt",
    name: "Balanced Blue Belt",
    badge: "Playable",
    description: "A well-rounded grappler with solid takedowns, guard work, and passing.",
    passiveName: "Well Rounded",
    passiveText: "The first technique each Roll costs 1 less Stamina.",
    deck: BALANCED_DECK,
  },
  {
    id: "spazzy_white_belt",
    name: "Spazzy White Belt",
    badge: "New",
    description: "Explosive, chaotic, and somehow always in a scramble.",
    passiveName: "Spazzy Pace",
    passiveText: "Start each Roll with +3 Stamina. Takedowns, escapes, and submissions gain +8% chance. Failed techniques burn 1 extra Stamina, but draw 1 extra option next turn.",
    deck: SPAZZY_WHITE_BELT_DECK,
  },
];

const UNLOCKED_PREVIEW = ["Guard Player", "Pressure Passer", "Submission Hunter"];

let game = createFreshGame();

function createFreshGame() {
  return {
    screen: "start",
    showHowTo: false,
    selectedStyle: null,
    deck: [],
    rewards: [],
    currentRollIndex: 0,
    rollsWon: 0,
    rollsLost: 0,
    totalPoints: 0,
    submissions: 0,
    favoritePositions: {},
    finalReason: "",
    rollSummary: null,
    rewardChoices: [],
    roll: null,
  };
}

function startRun() {
  game = createFreshGame();
  game.screen = "style";
  render();
}

function chooseStyle(styleId = "balanced_blue_belt") {
  const style = getPlayableStyle(styleId);
  game.selectedStyle = style.id;
  game.deck = [...style.deck];
  game.currentRollIndex = 0;
  game.screen = "rollIntro";
  render();
}

function startRoll() {
  const hasPace = hasReward(game, "competition_pace");
  const style = getCurrentStyle();
  const styleStaminaBonus = style.id === "spazzy_white_belt" ? 3 : 0;
  const playerMaxStamina = 10 + (hasPace ? 2 : 0) + styleStaminaBonus;
  game.roll = {
    turn: 1,
    maxTurns: 10,
    playerScore: 0,
    opponentScore: 0,
    playerMaxStamina,
    opponentMaxStamina: 10,
    playerStamina: playerMaxStamina,
    opponentStamina: 10,
    playerThreat: 0,
    opponentThreat: 0,
    control: hasReward(game, "mat_awareness") ? 1 : 0,
    position: "standing",
    intent: null,
    hand: [],
    log: "Touch a technique to start the roll.",
    firstTechniqueUsed: false,
    guardRetentionUsed: false,
    opponentTempo: false,
    nextHandBonus: 0,
    ended: false,
  };
  nextTurnSetup();
  game.screen = "combat";
  render();
}

function getPlayableStyle(id) {
  return PLAYABLE_STYLES.find((style) => style.id === id) || PLAYABLE_STYLES[0];
}

function getCurrentStyle() {
  return getPlayableStyle(game.selectedStyle);
}

function nextTurnSetup() {
  if (!game.roll || game.roll.ended) return;
  game.roll.intent = generateIntent(game);
  game.roll.hand = drawHand(game);
}

function endRoll(result, reason) {
  game.roll.ended = true;
  game.finalReason = reason;
  game.rollSummary = {
    result,
    reason,
    playerScore: game.roll.playerScore,
    opponentScore: game.roll.opponentScore,
    playerThreat: game.roll.playerThreat,
    opponentThreat: game.roll.opponentThreat,
    position: game.roll.position,
    rollNumber: game.currentRollIndex + 1,
  };
  if (result === "win") {
    game.rollsWon += 1;
    if (reason.includes("Submission")) {
      game.submissions += 1;
    }
    if (game.currentRollIndex < 2) {
      setupRewards();
    }
    return;
  }

  game.rollsLost += 1;
}

function continueAfterRollSummary() {
  if (!game.rollSummary) return;
  const summary = game.rollSummary;
  game.rollSummary = null;

  if (game.rollsLost >= 2 || game.currentRollIndex >= 2) {
    game.screen = "result";
    render();
    return;
  }

  if (summary.result === "win" && game.currentRollIndex < 2) {
    game.screen = "reward";
    render();
    return;
  }

  game.currentRollIndex += 1;
  game.screen = "rollIntro";
  render();
}

function setupRewards() {
  const available = REWARDS.filter((reward) => !game.rewards.includes(reward.id));
  game.rewardChoices = sample(available, 3);
}

function chooseReward(id) {
  game.rewards.push(id);
  game.currentRollIndex += 1;
  game.screen = "rollIntro";
  render();
}

function playCard(id) {
  if (!game.roll || game.roll.ended) return;
  const card = CARD_BY_ID[id];
  if (!card) return;
  const cost = getCardCost(game, card);
  if (game.roll.playerStamina < cost) {
    game.roll.log = "Not enough Stamina.";
    render();
    return;
  }

  game.roll.playerStamina = clamp(game.roll.playerStamina - cost, 0, game.roll.playerMaxStamina);
  const finalChance = getCardChance(game, card);
  const success = rollPercent(finalChance);
  const countered = success && card.counters.includes(game.roll.intent.category);
  let message = "";

  if (success) {
    card.apply(game, card);
    message = successMessage(card);
    if (game.roll.playerThreat >= 6) {
      game.roll.log = "Submission Finish!";
      endRoll("win", "You Win by Submission");
      render();
      return;
    }
  } else {
    message = `Failed. ${card.name} does not land.`;
    if (getCurrentStyle().id === "spazzy_white_belt" && card.id !== "breathe") {
      game.roll.playerStamina = clamp(game.roll.playerStamina - 1, 0, game.roll.playerMaxStamina);
      game.roll.nextHandBonus = Math.max(game.roll.nextHandBonus, 1);
      game.roll.opponentTempo = true;
      message += " Spazzy scramble burns 1 Stamina and opens another option.";
    }
    if (hasReward(game, "chain_wrestling") && card.tags.includes("takedown")) {
      game.roll.nextHandBonus = 1;
      message += " Chain Wrestling gives an extra option next turn.";
    }
    if (hasReward(game, "submission_chain") && card.tags.includes("submission")) {
      addPlayerThreat(game, 1);
      message += " Submission Chain keeps +1 Threat.";
    }
  }

  game.roll.firstTechniqueUsed = true;

  if (!countered) {
    const opponentMessage = resolveOpponentIntent(game);
    if (opponentMessage) message += ` ${opponentMessage}`;
  } else {
    message += " You shut down the opponent's plan.";
  }

  if (game.roll.opponentThreat >= 6) {
    game.roll.log = "Opponent locks the finish.";
    endRoll("loss", "You Lost by Submission");
    render();
    return;
  }

  if (game.roll.turn >= game.roll.maxTurns) {
    game.roll.log = message;
    finishByDecision();
    render();
    return;
  }

  game.roll.turn += 1;
  recoverAfterTurn(game);
  game.roll.log = message;
  nextTurnSetup();
  render();
}

function finishByDecision() {
  const player = game.roll.playerScore;
  const opp = game.roll.opponentScore;
  if (player > opp) {
    endRoll("win", "You Win by Points");
    return;
  }
  if (opp > player) {
    endRoll("loss", "You Lost by Points");
    return;
  }
  if (game.roll.control > 0) {
    endRoll("win", "Referee Decision");
    return;
  }
  endRoll("loss", "Referee Decision");
}

function recoverAfterTurn(gameRef) {
  const roll = gameRef.roll;
  roll.playerStamina = clamp(roll.playerStamina + 1, 0, roll.playerMaxStamina);
  roll.opponentStamina = clamp(roll.opponentStamina + 1, 0, roll.opponentMaxStamina);
}

function drawHand(gameRef) {
  const roll = gameRef.roll;
  const validDeck = gameRef.deck
    .map((id) => CARD_BY_ID[id])
    .filter((card) => isCardValid(card, roll.position));

  const emergency = CARD_POOL.filter((card) => {
    if (!isCardValid(card, roll.position)) return false;
    if (validDeck.some((owned) => owned.id === card.id)) return false;
    return card.id === "breathe" || card.tags.includes("escape") || card.id === "sprawl";
  });

  const handSize = 3 + roll.nextHandBonus;
  roll.nextHandBonus = 0;
  const mixed = uniqueCards([...shuffle(validDeck), ...shuffle(emergency)]);
  const selected = mixed.slice(0, handSize);
  if (!selected.some((card) => card.id === "breathe")) {
    const breathe = CARD_BY_ID.breathe;
    if (selected.length < handSize) selected.push(breathe);
  }
  const validPasses = validDeck.filter((card) => card.tags.includes("pass"));
  if (validPasses.length && !selected.some((card) => card.tags.includes("pass"))) {
    const pass = shuffle(validPasses)[0];
    if (selected.length < handSize) {
      selected.push(pass);
    } else {
      const replaceIndex = selected.findIndex((card) => card.id !== "breathe" && !card.tags.includes("submission"));
      selected[replaceIndex >= 0 ? replaceIndex : selected.length - 1] = pass;
    }
  }
  const validSubmissions = validDeck.filter((card) => card.tags.includes("submission"));
  if (validSubmissions.length && !selected.some((card) => card.tags.includes("submission"))) {
    const submission = shuffle(validSubmissions)[0];
    if (selected.length < handSize) {
      selected.push(submission);
    } else {
      const replaceIndex = selected.findIndex((card) => card.id !== "breathe" && !card.tags.includes("pass") && !card.tags.includes("submission"));
      selected[replaceIndex >= 0 ? replaceIndex : selected.length - 1] = submission;
    }
  }
  const finalHand = uniqueCards(selected).slice(0, handSize);
  if (roll.playerStamina <= 2 || !finalHand.some((card) => getCardCost(gameRef, card) <= roll.playerStamina)) {
    ensureBreatheInHand(finalHand, handSize);
  }
  return finalHand;
}

function ensureBreatheInHand(hand, handSize) {
  const breathe = CARD_BY_ID.breathe;
  if (hand.some((card) => card.id === breathe.id)) return;
  if (hand.length < handSize) {
    hand.push(breathe);
    return;
  }
  const replaceIndex = hand.findIndex((card) => !card.tags.includes("pass") && !card.tags.includes("submission"));
  hand[replaceIndex >= 0 ? replaceIndex : hand.length - 1] = breathe;
}

function generateIntent(gameRef) {
  const position = gameRef.roll.position;
  const opponent = getCurrentOpponent();
  const base = getIntentOptionsForPosition(position);
  const weighted = base.map((intent) => ({
    ...intent,
    weight: intent.weight * (opponent.intentBias[intent.category] || 1),
  }));
  return weightedPick(weighted);
}

function getIntentOptionsForPosition(position) {
  const ahead = game.roll.opponentScore > game.roll.playerScore;
  if (position === "standing") {
    return [
      { category: "takedown", text: "Opponent is reaching for a takedown.", weight: 4 },
      { category: "slow", text: "Opponent is slowing the pace.", weight: ahead ? 2.5 : 0.8 },
    ];
  }
  if (position === "bottom_guard" || position === "bottom_half_guard") {
    return [
      { category: "pass", text: "Opponent is trying to pass.", weight: 4 },
      { category: "control", text: "Opponent is settling pressure.", weight: 2 },
      { category: "submission", text: "Opponent is hunting a submission.", weight: 1 },
    ];
  }
  if (position === "top_guard" || position === "top_half_guard") {
    return [
      { category: "sweep", text: "Opponent is looking for a sweep.", weight: 3 },
      { category: "submission", text: "Opponent is hunting a submission.", weight: 2 },
      { category: "recover", text: "Opponent is recovering guard.", weight: 1.5 },
    ];
  }
  if (["side_control", "knee_on_belly", "mount", "back_control"].includes(position)) {
    return [
      { category: "recover", text: "Opponent is recovering guard.", weight: 4 },
      { category: "slow", text: "Opponent is slowing the pace.", weight: 1.3 },
    ];
  }
  return [
    { category: "control", text: "Opponent is settling pressure.", weight: 3 },
    { category: "submission", text: "Opponent is hunting a submission.", weight: 3 },
    { category: "pass", text: "Opponent is trying to pass.", weight: 1 },
  ];
}

function resolveOpponentIntent(gameRef) {
  const roll = gameRef.roll;
  const opponent = getCurrentOpponent();
  let chance = 58 + opponent.defense;
  if (roll.opponentStamina <= 2) chance -= 18;
  if (roll.opponentTempo) chance += 12;
  roll.opponentTempo = false;

  if (hasReward(gameRef, "guard_retention") && !roll.guardRetentionUsed && roll.intent.category === "pass") {
    chance -= 20;
    roll.guardRetentionUsed = true;
  }

  if (!rollPercent(chance)) {
    roll.opponentStamina = clamp(roll.opponentStamina - 1, 0, roll.opponentMaxStamina);
    return "Opponent misses their timing.";
  }

  roll.opponentStamina = clamp(roll.opponentStamina - 1, 0, roll.opponentMaxStamina);

  switch (roll.intent.category) {
    case "takedown":
      scoreOpponent(gameRef, 2);
      setPosition(gameRef, "bottom_half_guard");
      return "Opponent scores a takedown.";
    case "pass":
      scoreOpponent(gameRef, 3);
      setPosition(gameRef, "opponent_side_control");
      changeControl(gameRef, -1);
      return "Opponent passes your guard.";
    case "control":
      changeControl(gameRef, -1);
      addOpponentThreat(gameRef, 1);
      return "Opponent settles heavy pressure.";
    case "submission":
      addOpponentThreat(gameRef, positionThreatValue(roll.position));
      return "Opponent builds submission danger.";
    case "recover":
      setPosition(gameRef, recoveryPositionFrom(roll.position));
      changeControl(gameRef, -1);
      return "Opponent recovers space.";
    case "sweep":
      scoreOpponent(gameRef, 2);
      setPosition(gameRef, "bottom_guard");
      return "Opponent sweeps to top.";
    case "slow":
      roll.opponentStamina = clamp(roll.opponentStamina + 2, 0, roll.opponentMaxStamina);
      return "Opponent slows the roll and breathes.";
    default:
      return "";
  }
}

function positionThreatValue(position) {
  if (position === "opponent_back_control") return 4;
  if (position === "opponent_mount") return 3;
  if (position === "bottom_guard") return 2;
  return 1;
}

function recoveryPositionFrom(position) {
  if (position === "back_control") return "mount";
  if (position === "mount") return "top_half_guard";
  if (position === "knee_on_belly") return "bottom_guard";
  if (position === "side_control") return "bottom_guard";
  if (position === "top_half_guard") return "bottom_guard";
  return "standing";
}

function getCardCost(gameRef, card) {
  let cost = card.cost;
  if (getCurrentStyle().id === "balanced_blue_belt" && !gameRef.roll.firstTechniqueUsed) cost -= 1;
  if (hasReward(gameRef, "better_frames") && card.tags.includes("escape")) cost -= 1;
  return Math.max(0, cost);
}

function getCardChance(gameRef, card) {
  if (card.id === "breathe") return 100;
  let chance = card.chance;
  const stamina = gameRef.roll.playerStamina;
  if (stamina >= 7) chance += 5;
  if (stamina <= 2) chance -= 20;
  if (getCurrentStyle().id === "spazzy_white_belt" && (card.tags.includes("takedown") || card.tags.includes("escape") || card.tags.includes("submission"))) chance += 8;
  if (hasReward(gameRef, "pressure_game") && card.tags.includes("pass")) chance += 10;
  if (getCurrentOpponent().name === "Calm Competitor" && card.tags.includes("submission")) chance -= 20;
  chance -= getCurrentOpponent().defense;
  return clamp(chance, 5, 95);
}

function isCardValid(card, position) {
  return card.valid.includes("any") || card.valid.includes(position);
}

function scorePlayer(gameRef, amount) {
  gameRef.roll.playerScore += amount;
  gameRef.totalPoints += amount;
}

function scoreOpponent(gameRef, amount) {
  gameRef.roll.opponentScore += amount;
}

function setPosition(gameRef, position) {
  gameRef.roll.position = position;
  gameRef.favoritePositions[position] = (gameRef.favoritePositions[position] || 0) + 1;
}

function changeControl(gameRef, amount) {
  gameRef.roll.control = clamp(gameRef.roll.control + amount, 0, 3);
}

function addPlayerThreat(gameRef, amount) {
  gameRef.roll.playerThreat = clamp(gameRef.roll.playerThreat + amount, 0, 6);
}

function addOpponentThreat(gameRef, amount) {
  gameRef.roll.opponentThreat = clamp(gameRef.roll.opponentThreat + amount, 0, 6);
}

function applyHeavyHips(gameRef) {
  if (hasReward(gameRef, "heavy_hips")) changeControl(gameRef, 1);
}

function rewardThreatBonus(gameRef, card, base) {
  if (hasReward(gameRef, "sharp_chokes") && card.tags.includes("choke")) return base + 1;
  return base;
}

function hasReward(gameRef, id) {
  return gameRef.rewards.includes(id);
}

function getCurrentOpponent() {
  return OPPONENTS[game.currentRollIndex] || OPPONENTS[OPPONENTS.length - 1];
}

function successMessage(card) {
  if (card.tags.includes("submission")) return `${card.name} builds Threat.`;
  if (card.tags.includes("recovery")) return "You reset your breathing.";
  return `Success! ${card.name} lands.`;
}

function getFavoritePosition() {
  const entries = Object.entries(game.favoritePositions);
  if (!entries.length) return "Standing";
  const [id] = entries.sort((a, b) => b[1] - a[1])[0];
  return POSITIONS[id]?.label || "Standing";
}

function getRunWon() {
  return game.rollsWon >= 2;
}

function render() {
  const app = document.querySelector("#app");
  if (!app) return;
  app.innerHTML = renderScreen();
}

function renderScreen() {
  if (game.screen === "start") return renderStart();
  if (game.screen === "style") return renderStyleSelect();
  if (game.screen === "rollIntro") return renderRollIntro();
  if (game.screen === "combat") return renderCombat();
  if (game.screen === "reward") return renderReward();
  if (game.screen === "result") return renderResult();
  return renderStart();
}

function renderSpriteScene(position = "standing") {
  const imagePath = getPositionImagePath(position);
  const label = POSITIONS[position]?.label || "Position";
  return `
    <figure class="position-photo-frame pos-${position}">
      <img class="position-photo" src="${imagePath}" alt="${label}" loading="eager" />
    </figure>
  `;
}

function getPositionImagePath(position) {
  const known = Object.prototype.hasOwnProperty.call(POSITIONS, position) ? position : "standing";
  return `./assets/positions/${known}.jpg`;
}

function renderPositionArt(position) {
  switch (position) {
    case "bottom_guard":
      return renderClosedGuard("player", "opponent");
    case "top_guard":
      return renderClosedGuard("opponent", "player");
    case "bottom_half_guard":
      return renderHalfGuard("player", "opponent");
    case "top_half_guard":
      return renderHalfGuard("opponent", "player");
    case "side_control":
      return renderSideControl("player", "opponent");
    case "opponent_side_control":
      return renderSideControl("opponent", "player");
    case "knee_on_belly":
      return renderKneeOnBelly("player", "opponent");
    case "mount":
      return renderMount("player", "opponent");
    case "opponent_mount":
      return renderMount("opponent", "player");
    case "back_control":
      return renderBackControl("player", "opponent");
    case "opponent_back_control":
      return renderBackControl("opponent", "player");
    case "standing":
    default:
      return `
        ${renderFigure("player", 64, 60, 90, 0.9, "standing")}
        ${renderFigure("opponent", 156, 60, -90, 0.9, "standing")}
      `;
  }
}

function renderClosedGuard(bottom, top) {
  const bottomColor = teamColor(bottom);
  return `
    ${renderFigure(bottom, 110, 75, 90, 0.92, "guard")}
    ${renderFigure(top, 110, 44, 0, 0.88, "kneeling")}
    ${renderHookPath(bottomColor, "M78 76 C92 48, 106 43, 112 48")}
    ${renderHookPath(bottomColor, "M142 76 C128 48, 114 43, 108 48")}
  `;
}

function renderHalfGuard(bottom, top) {
  const bottomColor = teamColor(bottom);
  return `
    ${renderFigure(bottom, 108, 75, 90, 0.9, "guard")}
    ${renderFigure(top, 116, 45, -10, 0.9, "kneeling")}
    ${renderHookPath(bottomColor, "M78 76 C96 54, 107 50, 121 54")}
  `;
}

function renderSideControl(top, bottom) {
  const topColor = teamColor(top);
  return `
    ${renderFigure(bottom, 110, 73, 90, 0.9, "flat")}
    ${renderFigure(top, 110, 46, 0, 0.92, "cross")}
    <rect class="pressure-band" x="69" y="49" width="82" height="17" rx="2" fill="${topColor}"></rect>
  `;
}

function renderKneeOnBelly(top, bottom) {
  const topColor = teamColor(top);
  return `
    ${renderFigure(bottom, 110, 74, 90, 0.9, "flat")}
    ${renderFigure(top, 97, 43, 24, 0.9, "kneeling")}
    <circle class="knee-marker" cx="112" cy="65" r="12" fill="${topColor}"></circle>
  `;
}

function renderMount(top, bottom) {
  const topColor = teamColor(top);
  return `
    ${renderFigure(bottom, 110, 74, 0, 0.9, "flat")}
    ${renderFigure(top, 110, 44, 0, 0.9, "mount")}
    ${renderHookPath(topColor, "M83 73 C89 52, 97 47, 106 51")}
    ${renderHookPath(topColor, "M137 73 C131 52, 123 47, 114 51")}
  `;
}

function renderBackControl(top, bottom) {
  const topColor = teamColor(top);
  return `
    ${renderFigure(top, 110, 43, 0, 0.9, "back")}
    ${renderFigure(bottom, 110, 65, 0, 0.86, "seated")}
    ${renderHookPath(topColor, "M82 76 C92 63, 98 60, 106 66")}
    ${renderHookPath(topColor, "M138 76 C128 63, 122 60, 114 66")}
    <path class="chest-strap" d="M92 48 C105 62, 115 62, 128 48" stroke="${topColor}"></path>
  `;
}

function renderFigure(team, x, y, rotation, scale, pose) {
  const belt = teamColor(team);
  const limbs = renderFigureLimbs(pose);
  return `
    <g class="art-figure ${team} pose-${pose}" transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">
      ${limbs}
      <rect class="figure-body" x="-15" y="-18" width="30" height="36" rx="6"></rect>
      <rect class="figure-belt" x="-17" y="2" width="34" height="7" rx="1" fill="${belt}"></rect>
      <circle class="figure-head" cx="0" cy="-32" r="10"></circle>
      <circle class="figure-eye" cx="-4" cy="-34" r="1.6"></circle>
      <circle class="figure-eye" cx="4" cy="-34" r="1.6"></circle>
    </g>
  `;
}

function renderFigureLimbs(pose) {
  const poses = {
    standing: [
      [-14, -10, -32, -4], [14, -10, 32, -4], [-9, 16, -18, 36], [9, 16, 18, 36],
    ],
    kneeling: [
      [-14, -8, -30, 8], [14, -8, 30, 8], [-8, 16, -23, 28], [8, 16, 23, 28],
    ],
    guard: [
      [-15, -8, -31, 3], [15, -8, 31, 3], [-9, 16, -31, 31], [9, 16, 31, 31],
    ],
    flat: [
      [-15, -8, -35, -2], [15, -8, 35, -2], [-9, 16, -24, 35], [9, 16, 24, 35],
    ],
    cross: [
      [-14, -8, -35, 9], [14, -8, 35, 9], [-8, 16, -20, 37], [8, 16, 20, 37],
    ],
    mount: [
      [-15, -10, -34, 2], [15, -10, 34, 2], [-10, 15, -30, 37], [10, 15, 30, 37],
    ],
    back: [
      [-13, -12, -28, 10], [13, -12, 28, 10], [-9, 16, -25, 39], [9, 16, 25, 39],
    ],
    seated: [
      [-14, -8, -26, 8], [14, -8, 26, 8], [-10, 16, -22, 31], [10, 16, 22, 31],
    ],
  };
  return (poses[pose] || poses.standing)
    .map(([x1, y1, x2, y2]) => renderLimb(x1, y1, x2, y2))
    .join("");
}

function renderLimb(x1, y1, x2, y2) {
  return `
    <line class="limb-outline" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>
    <line class="figure-limb" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"></line>
  `;
}

function renderHookPath(color, path) {
  return `
    <path class="hook-outline" d="${path}"></path>
    <path class="hook-path" d="${path}" stroke="${color}"></path>
  `;
}

function teamColor(team) {
  return team === "player" ? "var(--blue)" : "var(--red)";
}

function renderStart() {
  return `
    <section class="screen centered">
      <div class="hero-mat pixel-panel">
        <div class="title-lockup">
          <h1 class="game-title">Mat<br />Crawl</h1>
          <p class="tagline">A 5-minute Brazilian Jiu-Jitsu roguelike.</p>
        </div>
      </div>
      <div class="button-stack">
        <button class="primary-button" data-action="start">Start Run</button>
        <button class="secondary-button" data-action="how-to">How to Play</button>
        <button class="secondary-button ghost-button" data-action="settings">Settings</button>
      </div>
      ${game.showHowTo ? renderHowToModal() : ""}
    </section>
  `;
}

function renderHowToModal() {
  return `
    <div class="modal-backdrop">
      <section class="modal-card">
        <h2>How to Play</h2>
        <ul class="tutorial-list">
          <li>Win by points or submission.</li>
          <li>Better positions unlock stronger techniques.</li>
          <li>Watch the opponent intent before choosing a card.</li>
        </ul>
        <button class="primary-button" data-action="close-how-to">Got It</button>
      </section>
    </div>
  `;
}

function renderStyleSelect() {
  return `
    <section class="screen">
      <div class="top-row">
        <div>
          <p class="eyebrow">Run Setup</p>
          <h1 class="screen-title">Choose Your Style</h1>
        </div>
      </div>
      <div class="style-options">
        ${PLAYABLE_STYLES.map((style) => renderStyleCard(style)).join("")}
      </div>
      <div class="pixel-panel">
        <p class="eyebrow">Coming Soon</p>
        <div class="deck-list">
          ${UNLOCKED_PREVIEW.map((name) => `<div class="locked-style"><span>${name}</span><span>Locked</span></div>`).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderStyleCard(style) {
  return `
    <section class="pixel-panel style-card ${style.id === "spazzy_white_belt" ? "spazzy-card" : ""}">
      <span class="badge">${style.badge}</span>
      <h2 class="screen-title">${style.name}</h2>
      <p class="body-copy">${style.description}</p>
      <div>
        <p class="eyebrow">Passive</p>
        <p class="body-copy"><strong>${style.passiveName}:</strong> ${style.passiveText}</p>
      </div>
      <div>
        <p class="eyebrow">Starting Deck</p>
        <ul class="deck-list">
          ${style.deck.map((id) => `<li><span>${CARD_BY_ID[id].name}</span><span>${CARD_BY_ID[id].type}</span></li>`).join("")}
        </ul>
      </div>
      <button class="primary-button" data-action="choose-style" data-style="${style.id}">Choose ${style.name}</button>
    </section>
  `;
}

function renderRollIntro() {
  const opponent = getCurrentOpponent();
  const rollLabel = game.currentRollIndex === 2 ? "Final Roll" : `Roll ${game.currentRollIndex + 1}`;
  return `
    <section class="screen centered">
      <section class="pixel-panel style-card">
        <p class="eyebrow">${rollLabel}</p>
        <h1 class="screen-title">${opponent.name}</h1>
        <p class="body-copy">${opponent.intro}</p>
        <div class="mat-stage">
          ${renderSpriteScene("standing")}
        </div>
        <div class="mini-grid">
          <div class="pixel-panel">
            <p class="eyebrow">Run</p>
            <p class="body-copy">${game.rollsWon} Wins / ${game.rollsLost} Losses</p>
          </div>
          <div class="pixel-panel">
            <p class="eyebrow">Rewards</p>
            <p class="body-copy">${game.rewards.length || "None"}</p>
          </div>
        </div>
      </section>
      <button class="primary-button" data-action="start-roll">Step on the Mat</button>
    </section>
  `;
}

function renderCombat() {
  const roll = game.roll;
  const opponent = getCurrentOpponent();
  const position = POSITIONS[roll.position];
  return `
    <section class="screen combat-screen">
      ${renderScoreboard(roll)}
      <div class="combat-main">
        <section class="intent-panel">
          <strong>${opponent.name}</strong>
          <p>Intent: ${roll.intent.text.replace("Opponent is ", "")}</p>
        </section>
        <section class="position-panel">
          <strong>Current Position</strong>
          <p>${position.label}</p>
        </section>
        <section class="combat-stats-panel">
          <div>
            <span>Control</span>
            <strong>${roll.control}/3</strong>
          </div>
          <div>
            <span>Your Threat</span>
            <strong>${roll.playerThreat}/6</strong>
          </div>
          <div>
            <span>Opp Threat</span>
            <strong>${roll.opponentThreat}/6</strong>
          </div>
        </section>
        <div class="mat-stage ${roll.playerThreat >= 5 || roll.opponentThreat >= 5 ? "threat-high" : ""}">
          ${renderSpriteScene(roll.position)}
        </div>
        <section class="result-panel ${roll.log === "Touch a technique to start the roll." ? "idle" : "active"}">
          <strong>${roll.log === "Touch a technique to start the roll." ? "Ready" : "Last Exchange"}</strong>
          <p>${roll.log}</p>
        </section>
      </div>
      <section class="hand" aria-label="Technique cards">
        ${roll.hand.length ? roll.hand.map((card) => renderTechniqueCard(card)).join("") : `<div class="empty-note">No clean technique. Breathe and reset.</div>`}
      </section>
      ${game.rollSummary ? renderRollSummaryModal() : ""}
    </section>
  `;
}

function renderRollSummaryModal() {
  const summary = game.rollSummary;
  const won = summary.result === "win";
  const title = won ? "Roll Won" : "Roll Lost";
  const button = getRollSummaryButtonLabel();
  return `
    <div class="modal-backdrop">
      <section class="modal-card roll-summary-card ${won ? "won" : "lost"}">
        <p class="eyebrow">Roll ${summary.rollNumber}</p>
        <h2>${title}</h2>
        <p class="summary-reason">${summary.reason}</p>
        <div class="summary-score">
          <div><span>You</span><strong>${summary.playerScore}</strong></div>
          <div><span>Opp</span><strong>${summary.opponentScore}</strong></div>
        </div>
        <div class="summary-meta">
          <span>Threat ${summary.playerThreat} - ${summary.opponentThreat}</span>
          <span>${POSITIONS[summary.position]?.label || "Standing"}</span>
        </div>
        <button class="primary-button" data-action="continue-roll-summary">${button}</button>
      </section>
    </div>
  `;
}

function getRollSummaryButtonLabel() {
  if (game.rollsLost >= 2 || game.currentRollIndex >= 2) return "See Run Result";
  if (game.rollSummary?.result === "win") return "Choose Reward";
  return "Next Roll";
}

function renderScoreboard(roll) {
  return `
    <header class="scoreboard">
      <div class="score-side">
        <span class="score-name">You</span>
        <span class="score-number blue">${roll.playerScore}</span>
        ${renderPips(roll.playerStamina, roll.playerMaxStamina, "blue")}
      </div>
      <div class="turn-pill">Turn ${roll.turn}/${roll.maxTurns}</div>
      <div class="score-side right">
        <span class="score-name">Opp</span>
        <span class="score-number red">${roll.opponentScore}</span>
        ${renderPips(roll.opponentStamina, roll.opponentMaxStamina, "red")}
      </div>
    </header>
  `;
}

function renderPips(value, max, color) {
  const count = Math.min(max, 12);
  const pips = Array.from({ length: count }, (_, index) => `<span class="pip ${index < value ? `on ${color}` : ""}"></span>`).join("");
  return `<div class="meter-line"><span>STA ${value}</span><span class="pip-row">${pips}</span></div>`;
}

function renderTechniqueCard(card) {
  const cost = getCardCost(game, card);
  const disabled = game.roll.playerStamina < cost;
  const chance = getCardChance(game, card);
  return `
    <button class="card" data-card="${card.id}" ${disabled ? "disabled" : ""}>
      <div class="card-head">
        <span class="card-type type-${card.type.toLowerCase()}">${card.type}</span>
        <span class="card-title">${card.name}</span>
        <span class="card-cost">${cost}</span>
      </div>
      <div class="card-body">${card.text}<br />Chance ${chance}%</div>
    </button>
  `;
}

function renderReward() {
  return `
    <section class="screen">
      <div>
        <p class="eyebrow">${game.finalReason}</p>
        <h1 class="screen-title">Choose Your Reward</h1>
      </div>
      <section class="reward-grid">
        ${game.rewardChoices.map((reward) => `
          <button class="choice-card" data-reward="${reward.id}">
            <h3>${reward.name}</h3>
            <p><strong>Passive</strong></p>
            <p>${reward.effect}</p>
          </button>
        `).join("")}
      </section>
    </section>
  `;
}

function renderResult() {
  const won = getRunWon();
  const title = won ? "Run Complete" : "Run Over";
  const subtitle = won
    ? game.rollsWon === 3
      ? "Perfect Run. No rounds dropped."
      : "You survived the mats."
    : "You got caught. Reset, breathe, roll again.";
  return `
    <section class="screen centered">
      <section class="pixel-panel style-card">
        <p class="eyebrow">${game.finalReason}</p>
        <h1 class="screen-title">${title}</h1>
        <p class="body-copy">${subtitle}</p>
        <div class="mat-stage ${won ? "" : "threat-high"}">
          ${renderSpriteScene(game.roll?.position || "standing")}
        </div>
        <div class="run-stats">
          ${renderStat("Rolls Won", `${game.rollsWon}/3`)}
          ${renderStat("Submissions", game.submissions)}
          ${renderStat("Total Points Scored", game.totalPoints)}
          ${renderStat("Favorite Position", getFavoritePosition())}
          ${renderStat("Rewards", game.rewards.length)}
        </div>
      </section>
      <div class="button-stack">
        <button class="primary-button" data-action="start">Play Again</button>
        <button class="secondary-button" data-action="back-start">Back to Start</button>
      </div>
    </section>
  `;
}

function renderStat(label, value) {
  return `<div class="stat-item"><span>${label}</span><strong>${value}</strong></div>`;
}

document.addEventListener("click", (event) => {
  const actionEl = event.target.closest("[data-action]");
  const cardEl = event.target.closest("[data-card]");
  const rewardEl = event.target.closest("[data-reward]");

  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === "start") startRun();
    if (action === "back-start") {
      game = createFreshGame();
      render();
    }
    if (action === "choose-style") chooseStyle(actionEl.dataset.style);
    if (action === "start-roll") startRoll();
    if (action === "continue-roll-summary") continueAfterRollSummary();
    if (action === "how-to") {
      game.showHowTo = true;
      render();
    }
    if (action === "close-how-to") {
      game.showHowTo = false;
      render();
    }
    if (action === "settings") {
      game.showHowTo = true;
      render();
    }
    return;
  }

  if (cardEl && !cardEl.disabled) {
    playCard(cardEl.dataset.card);
    return;
  }

  if (rewardEl) {
    chooseReward(rewardEl.dataset.reward);
  }
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function rollPercent(chance) {
  return Math.random() * 100 < chance;
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function sample(items, count) {
  return shuffle(items).slice(0, count);
}

function uniqueCards(cards) {
  const seen = new Set();
  return cards.filter((card) => {
    if (!card || seen.has(card.id)) return false;
    seen.add(card.id);
    return true;
  });
}

function weightedPick(items) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return items[0];
}

render();
