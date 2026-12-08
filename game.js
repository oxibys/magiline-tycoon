(() => {
  "use strict";

  const SAVE_KEY = "magiline_troyes_v5";
  const DEPARTMENTS = window.FR_DEPARTMENTS || [];

  const SEASONS = [
    { id: "spring", label: "🌸 Printemps", sky: "#38bdf8", grass: "#4ade80", demandMult: 1.2,  costMult: 1.0 },
    { id: "summer", label: "☀️ Été",       sky: "#0ea5e9", grass: "#22c55e", demandMult: 1.45, costMult: 1.05 },
    { id: "autumn", label: "🍂 Automne",   sky: "#60a5fa", grass: "#84cc16", demandMult: 1.0,  costMult: 1.0 },
    { id: "winter", label: "❄️ Hiver",     sky: "#94a3b8", grass: "#cbd5e1", demandMult: 0.75, costMult: 0.85 },
  ];

  // Gamme officielle : MagiClassic, MagiPrestige (iMAGI-X), MagiGuard (iMAGI-X)
  const POOL_MODELS = [
    {
      id: "classic",
      name: "MagiClassic",
      connected: false,
      badge: "Modulaire",
      reward: 4200,
      work: 120,
      partsYield: 3,
      unlockCash: 0,
      repReq: 1.0,
    },
    {
      id: "prestige",
      name: "MagiPrestige",
      connected: true,
      badge: "iMAGI-X",
      reward: 11500,
      work: 210,
      partsYield: 5,
      unlockCash: 32000,
      repReq: 1.5,
    },
    {
      id: "guard",
      name: "MagiGuard",
      connected: true,
      badge: "iMAGI-X + Sécurité",
      reward: 22000,
      work: 320,
      partsYield: 7,
      unlockCash: 95000,
      repReq: 4.2,
      distReq: 30,
    },
  ];

  // Personnel du siège à Troyes (pas de pose directe)
  const STAFF_DEFS = [
    {
      id: "usine",
      name: "Opérateurs Usine (Troyes)",
      desc: "Fabriquent en continu les structures modulaires et pièces détachées.",
      effectLabel: (lvl) => `+${(lvl * 8).toFixed(0)} prod./s | Salaire: -${lvl * 12} €/s`,
      baseCost: 4500,
      growth: 1.38,
      maxLevel: 50,
      salaryPerSec: 12,
    },
    {
      id: "formateurs",
      name: "Formateurs Réseau",
      desc: "Forment les distributeurs aux gammes et à iMAGI-X (+vitesse de pose).",
      effectLabel: (lvl) => `+${lvl * 15}% réseau | Salaire: -${lvl * 22} €/s`,
      baseCost: 7500,
      growth: 1.55,
      maxLevel: 10,
      salaryPerSec: 22,
    },
    {
      id: "commercial",
      name: "Service Commercial",
      desc: "Négocie les commandes réseau et accélère le rythme de vente des distributeurs.",
      effectLabel: (lvl) => `+${lvl * 8}% ventes | Salaire: -${lvl * 18} €/s`,
      baseCost: 6000,
      growth: 1.44,
      maxLevel: 15,
      salaryPerSec: 18,
    },
    {
      id: "marketing",
      name: "Service Marketing",
      desc: "Campagnes nationales & leads : booste la notoriété, les marges et les abonnements.",
      effectLabel: (lvl) => `+${lvl * 8}% valeur | Salaire: -${lvl * 24} €/s`,
      baseCost: 7500,
      growth: 1.5,
      maxLevel: 10,
      salaryPerSec: 24,
      highlight: "highlight-marketing",
    },
    {
      id: "sav",
      name: "Service Client (SAV)",
      desc: "Améliore la satisfaction client (SAV %) : indispensable pour monter la notoriété !",
      effectLabel: (lvl) => `SAV ${Math.min(100, 55 + lvl * 4)}% | Salaire: -${lvl * 16} €/s`,
      baseCost: 6500,
      growth: 1.46,
      maxLevel: 12,
      salaryPerSec: 16,
      highlight: "highlight-sav",
    },
    {
      id: "logistique",
      name: "Équipe Logistique (Siège)",
      desc: "Prérequis indispensable pour débloquer les améliorations Flotte, Entrepôt et Tournées.",
      effectLabel: (lvl) => `Débloque Log. niv.${lvl * 2} | Salaire: -${lvl * 20} €/s`,
      baseCost: 7000,
      growth: 1.48,
      maxLevel: 10,
      salaryPerSec: 20,
    },
    {
      id: "rd",
      name: "Pôle R&D & iMAGI-X",
      desc: "Optimise les brevets et réduit les coûts de recrutement/matériaux.",
      effectLabel: (lvl) => `-${Math.min(30, lvl * 3)}% coûts | Salaire: -${lvl * 28} €/s`,
      baseCost: 11000,
      growth: 1.55,
      maxLevel: 10,
      salaryPerSec: 28,
    },
    {
      id: "it",
      name: "Service Informatique (IT)",
      desc: "Gère l'infrastructure Cloud iMAGI-X, l'ERP de Troyes et la cybersécurité.",
      effectLabel: (lvl) => `+${lvl * 10}% revenus iMAGI-X & abos | Salaire: -${lvl * 26} €/s`,
      baseCost: 8500,
      growth: 1.5,
      maxLevel: 10,
      salaryPerSec: 26,
    },
  ];

  // Logistique & Transports (nécessite de recruter en Équipe Logistique au Siège)
  const LOGISTICS_DEFS = [
    {
      id: "trucks",
      name: "Flotte Camions Magiline",
      desc: "Augmente le débit d'expédition de kits depuis Troyes vers les départements.",
      effectLabel: (lvl) => `Débit ${(0.6 + lvl * 0.55).toFixed(2)} kits/s | Coût: -${lvl * 22} €/s`,
      baseCost: 5500,
      growth: 1.48,
      upkeepPerSec: 22,
      reqLog: (lvl) => Math.floor(lvl / 2) + 1,
    },
    {
      id: "warehouse",
      name: "Entrepôt Central Troyes",
      desc: "Augmente la capacité maximale de stockage de kits et de pièces.",
      effectLabel: (lvl) => `Max ${12 + lvl * 10} kits | Coût: -${lvl * 15} €/s`,
      baseCost: 5000,
      growth: 1.45,
      upkeepPerSec: 15,
      reqLog: (lvl) => Math.floor(lvl / 2) + 1,
    },
    {
      id: "routing",
      name: "Tournées & Affrètement",
      desc: "Réduit les délais de livraison et amortit les blocages transport.",
      effectLabel: (lvl) => `+${lvl * 10}% livraison | Coût: -${lvl * 18} €/s`,
      baseCost: 8500,
      growth: 1.52,
      upkeepPerSec: 18,
      reqLog: (lvl) => Math.floor(lvl / 2) + 1,
    },
  ];

  // Brevets R&D
  const UPGRADE_DEFS = [
    { id: "imagi_x",  name: "Technologie iMAGI-X", desc: "Débloque MagiPrestige, MagiGuard et Formules Up. Booste ta notoriété à 3,5/5 !", cost: 24000, multLabel: "10 dpts | ★2.5", distReq: 10, repReq: 2.5, boostRep: 3.5 },
    { id: "mod_pro",  name: "Moulage Haute Cadence", desc: "Fabrication manuelle à Troyes ×2.", cost: 14000, multLabel: "Clic ×2" },
    { id: "imagi_os", name: "iMAGI-X Cloud v2", desc: "Les piscines connectées rapportent +35% de revenus récurrents.", cost: 48000, multLabel: "iMAGI-X +35%", req: "imagi_x" },
    { id: "fx_pack",  name: "Pack Pièces Express", desc: "Chaque kit produit +50% de pièces détachées.", cost: 95000, multLabel: "Pièces +50%" },
    { id: "academy",    name: "Campus Formation Troyes", desc: "Toutes les formations distributeurs coûtent 30% moins cher.", cost: 180000, multLabel: "Form. -30%" },
    { id: "auto_train", name: "Formation Continue Auto", desc: "Forme automatiquement les distributeurs non formés dès que la trésorerie suit.", cost: 75000, multLabel: "Auto-Form.", distReq: 10, repReq: 2.0 },
    { id: "heatpump",   name: "Gamme 4 Saisons", desc: "Supprime le ralentissement hivernal des chantiers.", cost: 320000, multLabel: "Anti-Hiver" },
  ];

  // Mini-événements Bonus & Malus
  const MINI_EVENTS = [
    {
      id: "canicule",
      type: "bonus",
      text: "CANICULE — +45% valeur des ventes, mais pose -25% et usine -20%.",
      duration: 18,
      saleMult: 1.45,
      poseMult: 0.75,
      factoryMult: 0.8,
    },
    {
      id: "salon",
      type: "bonus",
      text: "BONUS — Salon Piscine Global : +45% valeur des ventes !",
      duration: 18,
      saleMult: 1.45,
    },
    {
      id: "campagne_tv",
      type: "bonus",
      text: "BONUS — Campagne TV Magiline : notoriété ×2 & ventes +25% !",
      duration: 18,
      saleMult: 1.25,
      repMult: 2.0,
    },
    {
      id: "portes_ouvertes",
      type: "bonus",
      text: "BONUS — Portes Ouvertes Réseau : pose distributeurs +35% !",
      duration: 16,
      poseMult: 1.35,
    },
    {
      id: "ferroutage",
      type: "bonus",
      text: "BONUS — Ferroutage Express : capacité transport +60% !",
      duration: 16,
      transportMult: 1.6,
    },
    {
      id: "audit_qualite",
      type: "bonus",
      text: "BONUS — Label Qualité France : gain notoriété +50% & SAV boosté !",
      duration: 18,
      repMult: 1.5,
    },
    {
      id: "subvention",
      type: "bonus",
      text: "BONUS — Prime Industrie Aube : cadence usine Troyes +55% !",
      duration: 16,
      factoryMult: 1.55,
    },
    {
      id: "greve_route",
      type: "malus",
      text: "MALUS — Blocage routier A5 : capacité de transport -45%.",
      duration: 15,
      transportMult: 0.55,
    },
    {
      id: "penurie",
      type: "malus",
      text: "MALUS — Tension fournisseurs PVC : cadence usine Troyes -35%.",
      duration: 15,
      factoryMult: 0.65,
    },
    {
      id: "orages",
      type: "malus",
      text: "MALUS — Intempéries nationales : pose distributeurs -30%.",
      duration: 15,
      poseMult: 0.7,
    },
  ];

  // Missions progressives affichées à gauche
  const MISSION_DEFS = [
    { id: "m1", title: "Premiers kits",       desc: "Fabriquer 5 kits à Troyes",          target: 5,  getVal: (s) => s.kitsCraftedTotal, rewardCash: 3500,   rewardRep: 0.1 },
    { id: "m2", title: "Premier partenaire",  desc: "Recruter 1 distributeur",            target: 1,  getVal: (s) => Object.keys(s.distributors).length, rewardCash: 4000,   rewardRep: 0.15 },
    { id: "m3", title: "Réseau Grand Est+",   desc: "Recruter 5 distributeurs",           target: 5,  getVal: (s) => Object.keys(s.distributors).length, rewardCash: 12000,  rewardRep: 0.25 },
    { id: "m4", title: "Cap iMAGI-X",         desc: "Recruter 10 distributeurs",          target: 10, getVal: (s) => Object.keys(s.distributors).length, rewardCash: 25000,  rewardRep: 0.35 },
    { id: "m5", title: "Ère connectée",       desc: "Débloquer Technologie iMAGI-X",      target: 1,  getVal: (s) => (s.upgrades.includes("imagi_x") ? 1 : 0), rewardCash: 30000, rewardRep: 0 },
    { id: "m6", title: "Parc iMAGI-X",        desc: "Atteindre 10 piscines connectées",   target: 10, getVal: (s) => s.connectedPools, rewardCash: 45000,  rewardRep: 0.3 },
    { id: "m7", title: "Formules Up",         desc: "Convertir 5 MagiClassic en iMAGI-X", target: 5,  getVal: (s) => s.formuleUpCount || 0, rewardCash: 55000, rewardRep: 0.35 },
    { id: "m8", title: "Abonnés iMAGI-X",     desc: "Atteindre 15 abonnements connectés", target: 15, getVal: (s) => s.subscriptions || 0, rewardCash: 75000, rewardRep: 0.4 },
    { id: "m9", title: "Cap MagiGuard",       desc: "Recruter 30 distributeurs",          target: 30, getVal: (s) => Object.keys(s.distributors).length, rewardCash: 120000, rewardRep: 0.4 },
  ];

  // Succès / Trophées
  const ACHIEVEMENT_DEFS = [
    { id: "a1",  name: "Premier Bain",        desc: "Poser votre 1ère piscine",                 check: (s) => (s.classicPools + s.connectedPools) >= 1 },
    { id: "a2",  name: "Ancrage Local",       desc: "Recruter 5 distributeurs",                 check: (s) => Object.keys(s.distributors).length >= 5 },
    { id: "a3",  name: "Roi de l'iMAGI-X",    desc: "Débloquer la Technologie iMAGI-X",         check: (s) => s.upgrades.includes("imagi_x") },
    { id: "a4",  name: "Zéro Dette",          desc: "Rembourser intégralement un prêt",         check: (s) => s.loansPaid >= 1 },
    { id: "a5",  name: "Formateur d'Élite",   desc: "Former 10 distributeurs à 3/3",            check: (s) => Object.values(s.distributors).filter((d) => d.trained >= 3).length >= 10 },
    { id: "a6",  name: "100% Satisfaction",   desc: "Atteindre 100% au Service Client (SAV)",   check: (s) => (55 + (s.staff.sav || 0) * 4) >= 100 },
    { id: "a7",  name: "Parc Connecté",       desc: "Atteindre 25 abonnements iMAGI-X",         check: (s) => (s.subscriptions || 0) >= 25 },
    { id: "a8",  name: "MagiGuard Déployé",   desc: "Débloquer la gamme MagiGuard",             check: (s) => s.unlockedModels.includes("guard") },
    { id: "a9",  name: "Millionnaire Troyes", desc: "Atteindre 1 000 000 € de CA cumulé",       check: (s) => (s.totalRevenue || 0) >= 1000000 },
    { id: "a10", name: "Nouvelle Génération", desc: "Effectuer 1 Prestige (Expansion Europe)",  check: (s) => (s.prestigePoints || 0) >= 1 },
  ];

  // Prêts bancaires pour financer le démarrage et l'expansion
  const LOAN_DEFS = [
    { id: "seed",     name: "Prêt Amorçage BPI / Aube", amount: 15000,  totalRepay: 16500,  ratePerSec: 160,  desc: "Idéal au démarrage pour embaucher à Troyes (+10% intérêts)." },
    { id: "network",  name: "Prêt Expansion Réseau",    amount: 45000,  totalRepay: 51750,  ratePerSec: 450,  desc: "Finance plusieurs distributeurs et camions (+15% intérêts)." },
    { id: "industry", name: "Prêt Industriel Usine",    amount: 120000, totalRepay: 144000, ratePerSec: 1100, desc: "Gros investissement R&D et flotte (+20% intérêts)." },
  ];

  function createDefaultState() {
    return {
      cash: 2500,
      rep: 1.0,
      kits: 0,
      parts: 0,
      kitsCraftedTotal: 0,
      freeDistributors: 1,
      classicPools: 0,
      connectedPools: 0,
      subscriptions: 0,
      formuleUpCount: 0,
      subProgress: 0,
      selectedModel: "classic",
      unlockedModels: ["classic"],
      buildProgress: 0,
      selectedDept: "10", // Aube (Troyes)
      // Démarrage : 0 distributeur, le 1er doit être recruté gratuitement après 2 kits fabriqués
      distributors: {},
      loans: [], // [{ id, remaining, ratePerSec }]
      staff: {
        usine: 1,
        formateurs: 0,
        commercial: 0,
        marketing: 0,
        sav: 0,
        logistique: 0,
        rd: 0,
        it: 0,
      },
      logistics: {
        trucks: 1,
        warehouse: 0,
        routing: 0,
      },
      upgrades: [],
      claimedMissions: [],
      achievements: [],
      prestigePoints: 0,
      loansPaid: 0,
      totalRevenue: 0,
      totalExpenses: 0,
      autoTrainOn: true,
      tutoStep: 0, // 0..4 = actif, 5 = terminé
      dayTime: 0, // 0..40s = Jour, 40..55s = Nuit
      recruitTask: null, // { type, id, label, remaining }
      seasonIdx: 0,
      seasonTimer: 0,
      activeEvent: null, // { id, remaining }
      eventCooldown: 20,
      soundOn: true,
      lastTick: Date.now(),
    };
  }

  let state = loadState();

  // Audio 8-bit
  let audioCtx = null;
  function playTone(freq, duration = 0.06, type = "square", vol = 0.035) {
    if (!state.soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {}
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        staff: { ...base.staff, ...(parsed.staff || {}) },
        logistics: { ...base.logistics, ...(parsed.logistics || {}) },
        distributors: parsed.distributors && typeof parsed.distributors === "object" ? parsed.distributors : {},
        loans: Array.isArray(parsed.loans) ? parsed.loans : [],
        upgrades: Array.isArray(parsed.upgrades) ? parsed.upgrades : [],
        unlockedModels: Array.isArray(parsed.unlockedModels) ? parsed.unlockedModels : ["classic"],
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  function saveState() {
    state.lastTick = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch (_) {}
  }

  function hasUpgrade(id) {
    return state.upgrades.includes(id);
  }

  function currentSeason() {
    return SEASONS[state.seasonIdx % SEASONS.length];
  }

  function getActiveEventDef() {
    if (!state.activeEvent) return null;
    return MINI_EVENTS.find((e) => e.id === state.activeEvent.id) || null;
  }

  function getRdDiscount() {
    return 1 - Math.min(0.35, (state.staff.rd || 0) * 0.03);
  }

  function getMaxKits() {
    return 12 + (state.logistics.warehouse || 0) * 10;
  }

  function getMaxParts() {
    return 60 + (state.logistics.warehouse || 0) * 40;
  }

  function getTransportCapacityPerSec() {
    const base = 0.6 + (state.logistics.trucks || 1) * 0.55;
    const routingMult = 1 + (state.logistics.routing || 0) * 0.1;
    const evt = getActiveEventDef();
    const evtMult = evt && evt.transportMult ? evt.transportMult : 1;
    return base * routingMult * evtMult;
  }

  function getFactorySpeedPerSec() {
    const base = (state.staff.usine || 1) * 8;
    const prestigeMult = 1 + (state.prestigePoints || 0) * 0.15;
    const evt = getActiveEventDef();
    const evtMult = evt && evt.factoryMult ? evt.factoryMult : 1;
    return base * prestigeMult * evtMult;
  }

  function getSatisfactionPct() {
    const sav = 55 + (state.staff.sav || 0) * 4;
    return Math.min(100, Math.round(sav));
  }

  function getConnectedRecurringPerSec() {
    const baseMaint = state.connectedPools * 6;
    const subRevenue = (state.subscriptions || 0) * 20;
    const imagiMult = hasUpgrade("imagi_os") ? 1.35 : 1;
    const itMult = 1 + (state.staff.it || 0) * 0.1;
    const savMult = 1 + (state.staff.sav || 0) * 0.05;
    const prestigeMult = 1 + (state.prestigePoints || 0) * 0.25;
    return (baseMaint + subRevenue) * imagiMult * itMult * savMult * prestigeMult;
  }

  function getTotalPayrollPerSec() {
    let total = 0;
    for (const def of STAFF_DEFS) {
      total += (state.staff[def.id] || 0) * (def.salaryPerSec || 0);
    }
    return total;
  }

  function getTotalLogisticsUpkeepPerSec() {
    let total = 0;
    for (const def of LOGISTICS_DEFS) {
      total += (state.logistics[def.id] || 0) * (def.upkeepPerSec || 0);
    }
    return total;
  }

  function getSaleValue(model) {
    const mkt = 1 + (state.staff.marketing || 0) * 0.08;
    const sav = 1 + (state.staff.sav || 0) * 0.05;
    const rep = 1 + (state.rep - 1) * 0.07;
    const prestigeMult = 1 + (state.prestigePoints || 0) * 0.25;
    const evt = getActiveEventDef();
    const evtMult = evt && evt.saleMult ? evt.saleMult : 1;
    return Math.round(model.reward * mkt * sav * rep * prestigeMult * evtMult);
  }

  function getDeptCost(dept) {
    if (state.freeDistributors > 0) return 0;
    const tierBase = [12000, 14000, 26000, 52000, 95000][dept.tier] || 20000;
    const ownedCount = Object.keys(state.distributors).length;
    return Math.round(tierBase * (1 + ownedCount * 0.05) * getRdDiscount());
  }

  function canRecruitDept(dept) {
    if (state.distributors[dept.code]) return false;
    if (state.freeDistributors > 0) {
      return state.kitsCraftedTotal >= 2;
    }
    return state.cash >= getDeptCost(dept);
  }

  function getTrainingCost(deptState) {
    const base = 8000 * Math.pow(1.9, deptState.trained || 0);
    const academyMult = hasUpgrade("academy") ? 0.7 : 1;
    return Math.round(base * getRdDiscount() * academyMult);
  }

  function getItemCost(def, currentLvl) {
    return Math.round(def.baseCost * Math.pow(def.growth, currentLvl) * getRdDiscount() * currentSeason().costMult);
  }

  function getFormuleUpCost() {
    return { cash: Math.round(9500 * getRdDiscount()), parts: 6 };
  }

  function formatEuro(n) {
    return Math.round(n).toLocaleString("fr-FR") + " €";
  }

  function logEvent(msg, tag = "TROYES") {
    const el = document.getElementById("event-log");
    el.innerHTML = `<span class="log-tag">[${tag}]</span> ${msg}`;
  }

  function spawnFloat(text) {
    const layer = document.getElementById("floating-texts");
    const pop = document.createElement("div");
    pop.className = "float-pop";
    pop.textContent = text;
    pop.style.left = 30 + Math.random() * 40 + "%";
    pop.style.top = 30 + Math.random() * 25 + "%";
    layer.appendChild(pop);
    setTimeout(() => pop.remove(), 1100);
  }

  function finishFactoryKit(model) {
    state.buildProgress = 0;
    state.kitsCraftedTotal = (state.kitsCraftedTotal || 0) + 1;
    const maxKits = getMaxKits();
    const maxParts = getMaxParts();
    const partsGain = Math.round(model.partsYield * (hasUpgrade("fx_pack") ? 1.5 : 1));

    if (state.kits < maxKits) {
      state.kits = Math.min(maxKits, state.kits + 1);
      state.parts = Math.min(maxParts, state.parts + partsGain);
      spawnFloat(`+1 kit ${model.name}`);
      playTone(480, 0.05, "square", 0.035);
    } else {
      state.parts = Math.min(maxParts, state.parts + partsGain);
      logEvent("Stock de kits plein ! Agrandis l'entrepôt ou recrute des distributeurs.", "STOCK");
    }

    // Débloquer gammes (les gammes connectées exigent iMAGI-X, et MagiGuard exige 30 distrib + ★4.2)
    const distCount = Object.keys(state.distributors).length;
    for (const m of POOL_MODELS) {
      const imagiOk = !m.connected || hasUpgrade("imagi_x");
      const distOk = !m.distReq || distCount >= m.distReq;
      if (imagiOk && distOk && !state.unlockedModels.includes(m.id) && state.cash >= m.unlockCash * 0.7 && state.rep >= m.repReq) {
        state.unlockedModels.push(m.id);
        logEvent(`Nouvelle gamme usine débloquée : ${m.name} (${m.badge}) !`, "GAMME");
      }
    }
  }

  const DAY_DURATION = 40;
  const NIGHT_DURATION = 15;
  const RECRUIT_DELAY = 4.0;

  function isNight() {
    return (state.dayTime || 0) >= DAY_DURATION;
  }

  function manualProduce() {
    if (isNight()) return;
    const model = POOL_MODELS.find((m) => m.id === state.selectedModel) || POOL_MODELS[0];
    const step = model.work * (hasUpgrade("mod_pro") ? 0.24 : 0.12);
    state.buildProgress += step;
    playTone(320, 0.04, "triangle", 0.04);
    if (state.buildProgress >= model.work) {
      finishFactoryKit(model);
    }
    renderAll();
  }

  // Achats & Actions
  function buyStaff(id) {
    if (state.recruitTask) return;
    const def = STAFF_DEFS.find((s) => s.id === id);
    if (!def) return;
    const lvl = state.staff[id] || 0;
    if (def.maxLevel && lvl >= def.maxLevel) return;
    const cost = getItemCost(def, lvl);
    if (state.cash < cost) return;
    state.cash -= cost;
    state.recruitTask = { type: "staff", id, label: def.name, remaining: RECRUIT_DELAY };
    playTone(390, 0.05, "triangle", 0.04);
    logEvent(`Entretien en cours : ${def.name} (${RECRUIT_DELAY}s)...`, "RH");
    renderAll();
  }

  function buyLogistics(id) {
    const def = LOGISTICS_DEFS.find((l) => l.id === id);
    if (!def) return;
    const lvl = state.logistics[id] || 0;
    const reqLog = def.reqLog ? def.reqLog(lvl) : 0;
    if ((state.staff.logistique || 0) < reqLog) return;
    const cost = getItemCost(def, lvl);
    if (state.cash < cost) return;
    state.cash -= cost;
    state.logistics[id] = lvl + 1;
    playTone(520, 0.06, "square", 0.04);
    logEvent(`${def.name} amélioré (Nv. ${state.logistics[id]}).`, "TRANSPORT");
    renderAll();
  }

  function recruitDept(code) {
    if (state.recruitTask || state.distributors[code]) return;
    const dept = DEPARTMENTS.find((d) => d.code === code);
    if (!dept || !canRecruitDept(dept)) return;
    if (state.freeDistributors > 0) {
      state.freeDistributors -= 1;
    } else {
      state.cash -= getDeptCost(dept);
    }
    state.recruitTask = { type: "dept", id: code, label: `${dept.code} - ${dept.name}`, remaining: RECRUIT_DELAY };
    playTone(440, 0.06, "triangle", 0.04);
    logEvent(`Signature contrat distributeur ${dept.code} - ${dept.name} (${RECRUIT_DELAY}s)...`, "RÉSEAU");
    renderAll();
  }

  function recruitRandomDept() {
    const free = DEPARTMENTS.filter((d) => !state.distributors[d.code] && canRecruitDept(d));
    if (free.length === 0) return;
    const picked = free[Math.floor(Math.random() * free.length)];
    state.selectedDept = picked.code;
    recruitDept(picked.code);
  }

  function trainPriorityDept() {
    // Priorité absolue aux distributeurs pas encore formés (0/3 -> 1/3 -> 2/3)
    const candidates = Object.keys(state.distributors)
      .filter((code) => state.distributors[code].trained < 3)
      .sort((a, b) => state.distributors[a].trained - state.distributors[b].trained);
    if (candidates.length === 0) return;
    const targetCode = candidates[0];
    const ds = state.distributors[targetCode];
    if (state.cash < getTrainingCost(ds)) return;
    state.selectedDept = targetCode;
    trainDept(targetCode);
  }

  function claimMission(id) {
    state.claimedMissions = state.claimedMissions || [];
    if (state.claimedMissions.includes(id)) return;
    const m = MISSION_DEFS.find((x) => x.id === id);
    if (!m || m.getVal(state) < m.target) return;
    state.claimedMissions.push(id);
    state.cash += m.rewardCash;
    state.totalRevenue = (state.totalRevenue || 0) + m.rewardCash;
    if (m.rewardRep) state.rep = Math.min(5.0, +(state.rep + m.rewardRep).toFixed(2));
    playTone(820, 0.1, "square", 0.05);
    logEvent(`Mission accomplie : ${m.title} (+${formatEuro(m.rewardCash)}) !`, "MISSION");
    renderAll();
  }

  function takeLoan(id) {
    if (state.loans.some((l) => l.id === id)) return;
    const def = LOAN_DEFS.find((l) => l.id === id);
    if (!def) return;
    state.cash += def.amount;
    state.loans.push({ id: def.id, remaining: def.totalRepay, ratePerSec: def.ratePerSec });
    playTone(550, 0.08, "triangle", 0.05);
    logEvent(`Prêt accordé : +${formatEuro(def.amount)} (${def.name})`, "BANQUE");
    renderAll();
  }

  function repayLoanEarly(id) {
    const idx = state.loans.findIndex((l) => l.id === id);
    if (idx === -1) return;
    const loan = state.loans[idx];
    if (state.cash < loan.remaining) return;
    state.cash -= loan.remaining;
    state.totalExpenses = (state.totalExpenses || 0) + loan.remaining;
    state.loans.splice(idx, 1);
    state.loansPaid = (state.loansPaid || 0) + 1;
    playTone(720, 0.08, "square", 0.05);
    logEvent("Prêt soldé par anticipation !", "BANQUE");
    renderAll();
  }

  function trainDept(code) {
    const ds = state.distributors[code];
    if (!ds || ds.trained >= 3) return;
    const cost = getTrainingCost(ds);
    if (state.cash < cost) return;
    state.cash -= cost;
    ds.trained += 1;
    state.rep = Math.min(5.0, +(state.rep + 0.06).toFixed(2));
    playTone(660, 0.08, "square", 0.045);
    logEvent(`Distributeur ${code} formé à Troyes (${ds.trained}/3, +★0.06) !`, "FORMATION");
    renderAll();
  }

  function applyFormuleUp() {
    if (!hasUpgrade("imagi_x") || state.classicPools < 1) return;
    const cost = getFormuleUpCost();
    if (state.cash < cost.cash || state.parts < cost.parts) return;
    state.cash -= cost.cash;
    state.parts -= cost.parts;
    state.classicPools -= 1;
    state.connectedPools += 1;
    state.formuleUpCount = (state.formuleUpCount || 0) + 1;
    state.rep = Math.min(5.0, +(state.rep + 0.08).toFixed(2));
    playTone(740, 0.09, "square", 0.05);
    logEvent("Formule Up appliquée : 1 MagiClassic évolue en piscine connectée iMAGI-X !", "FORMULE UP");
    renderAll();
  }

  function subscribePool() {
    if ((state.subscriptions || 0) >= state.connectedPools) return;
    const cost = 1500;
    if (state.cash < cost) return;
    state.cash -= cost;
    state.subscriptions = (state.subscriptions || 0) + 1;
    playTone(780, 0.08, "square", 0.045);
    logEvent(`Nouvel abonnement iMAGI-X souscrit (${state.subscriptions}/${state.connectedPools}) !`, "ABO");
    renderAll();
  }

  function buyUpgrade(id) {
    if (state.upgrades.includes(id)) return;
    const def = UPGRADE_DEFS.find((u) => u.id === id);
    if (!def || state.cash < def.cost) return;
    if (def.req && !hasUpgrade(def.req)) return;
    const distCount = Object.keys(state.distributors).length;
    if (def.distReq && distCount < def.distReq) return;
    if (def.repReq && state.rep < def.repReq) return;

    state.cash -= def.cost;
    state.upgrades.push(id);
    if (def.boostRep && state.rep < def.boostRep) {
      state.rep = def.boostRep;
    }
    playTone(698, 0.1, "square", 0.05);
    logEvent(`Brevet R&D débloqué : ${def.name} !${def.boostRep ? ` (Notoriété ★${state.rep.toFixed(1)})` : ""}`, "R&D");
    renderAll();
  }

  function selectModel(id) {
    if (!state.unlockedModels.includes(id)) {
      const m = POOL_MODELS.find((x) => x.id === id);
      const distCount = Object.keys(state.distributors).length;
      const imagiOk = m && (!m.connected || hasUpgrade("imagi_x"));
      const distOk = m && (!m.distReq || distCount >= m.distReq);
      if (m && imagiOk && distOk && state.cash >= m.unlockCash && state.rep >= m.repReq) {
        state.cash -= m.unlockCash;
        state.unlockedModels.push(id);
      } else {
        return;
      }
    }
    state.selectedModel = id;
    state.buildProgress = 0;
    renderAll();
  }

  // Rendu DOM
  function renderHUD() {
    const season = currentSeason();
    const model = POOL_MODELS.find((m) => m.id === state.selectedModel) || POOL_MODELS[0];
    const pct = Math.min(100, Math.round((state.buildProgress / model.work) * 100));
    const totalPools = state.classicPools + state.connectedPools;
    const distCount = Object.keys(state.distributors).length;

    const totalLoanRate = state.loans.reduce((sum, l) => sum + l.ratePerSec, 0);
    const totalCharges = getTotalPayrollPerSec() + getTotalLogisticsUpkeepPerSec() + totalLoanRate;
    const netIncome = getConnectedRecurringPerSec() - totalCharges;

    const night = isNight();
    const dnRem = night
      ? Math.ceil(DAY_DURATION + NIGHT_DURATION - (state.dayTime || 0))
      : Math.ceil(DAY_DURATION - (state.dayTime || 0));
    document.getElementById("daynight-badge").textContent = night ? `🌙 Nuit (${dnRem}s)` : `☀️ Jour (${dnRem}s)`;

    const workBtn = document.getElementById("btn-work");
    if (workBtn) {
      workBtn.disabled = night;
      workBtn.textContent = night ? "🌙 NUIT — Usine fermée" : "🔨 FABRIQUER KIT (+12%)";
    }

    const recBanner = document.getElementById("recruit-banner");
    if (recBanner) {
      if (state.recruitTask) {
        recBanner.className = "recruit-banner";
        recBanner.innerHTML = `<span>⏳ Recrutement en cours : <strong>${state.recruitTask.label}</strong></span><span>${state.recruitTask.remaining.toFixed(1)}s</span>`;
      } else {
        recBanner.className = "recruit-banner hidden";
      }
    }

    document.getElementById("season-badge").textContent = season.label;
    document.getElementById("hud-cash").textContent = formatEuro(state.cash);
    document.getElementById("hud-income").textContent = `${netIncome >= 0 ? "+" : ""}${formatEuro(netIncome)}/s (Ch: -${formatEuro(totalCharges)})`;
    document.getElementById("hud-stock").textContent = `${Math.floor(state.kits)}/${getMaxKits()} kits | ${Math.floor(state.parts)} pcs`;
    document.getElementById("hud-transport").textContent = `Transport: ${getTransportCapacityPerSec().toFixed(2)} kits/s`;
    document.getElementById("hud-rep").textContent = `★ ${state.rep.toFixed(2)}`;
    document.getElementById("hud-sat").textContent = `SAV ${getSatisfactionPct()}%`;
    document.getElementById("hud-dist").textContent = `${distCount} / ${DEPARTMENTS.length} dpts`;
    document.getElementById("hud-pools").textContent = `${totalPools} posées`;

    document.getElementById("current-model-label").textContent =
      `USINE TROYES (10) — Production : ${model.name} (${model.badge})`;
    document.getElementById("connected-label").textContent =
      `Parc iMAGI-X : ${state.connectedPools} (Abo: ${state.subscriptions || 0}) | MagiClassic : ${state.classicPools}`;
    document.getElementById("build-progress").style.width = `${pct}%`;
    document.getElementById("build-pct").textContent = `${pct}% — Fabrication kit & pièces`;
    document.getElementById("btn-sound").textContent = state.soundOn ? "🔊 SON: ON" : "🔇 SON: OFF";

    // Tutoriel interactif (5 étapes)
    renderTutorial();

    // Bannière événement
    const banner = document.getElementById("event-banner");
    const evt = getActiveEventDef();
    if (evt) {
      banner.className = `event-banner ${evt.type}`;
      document.getElementById("event-banner-text").textContent = evt.text;
      document.getElementById("event-banner-timer").textContent = `${Math.ceil(state.activeEvent.remaining)}s`;
    } else {
      banner.className = "event-banner hidden";
    }
  }

  function openTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const isTarget = b.dataset.tab === tabName;
      b.classList.toggle("active", isTarget);
      b.setAttribute("aria-selected", isTarget ? "true" : "false");
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `tab-${tabName}`);
    });
    renderTutorial();
  }

  let lastTutoSig = "";
  function getActiveTabName() {
    const active = document.querySelector(".tab-btn.active");
    return active ? active.dataset.tab : "map";
  }

  function renderTutorial() {
    const box = document.getElementById("tuto-box");
    const overlay = document.getElementById("tuto-overlay");
    const workBtn = document.getElementById("btn-work");
    const mapTab = document.querySelector('[data-tab="map"]');
    const bankTab = document.querySelector('[data-tab="bank"]');
    const staffTab = document.querySelector('[data-tab="staff"]');
    const rdTab = document.querySelector('[data-tab="rd"]');
    const deptDetail = document.getElementById("dept-detail");
    const franceMapBox = document.querySelector(".map-canvas-box");
    const bankGrid = document.getElementById("bank-grid");
    const staffGrid = document.getElementById("staff-grid");

    document.querySelectorAll(".tuto-highlight").forEach((el) => el.classList.remove("tuto-highlight"));

    // Progression automatique des étapes
    if (state.tutoStep === 0 && state.kitsCraftedTotal >= 2) {
      state.tutoStep = 1;
      playTone(620, 0.08, "square", 0.04);
    }
    if (state.tutoStep === 1 && Object.keys(state.distributors).length >= 1) {
      state.tutoStep = 2;
      playTone(660, 0.08, "square", 0.04);
    }
    if (state.tutoStep === 2 && (state.loans.length >= 1 || state.cash >= 6000)) {
      state.tutoStep = 3;
      playTone(700, 0.08, "square", 0.04);
    }
    const totalUpgrades =
      (state.staff.usine || 0) + (state.staff.formateurs || 0) + (state.staff.marketing || 0) +
      (state.staff.sav || 0) + (state.staff.rd || 0) +
      (state.logistics.trucks || 0) + (state.logistics.warehouse || 0) + (state.logistics.routing || 0);
    if (state.tutoStep === 3 && totalUpgrades > 3) {
      state.tutoStep = 4;
      playTone(740, 0.08, "square", 0.04);
    }

    if (state.tutoStep >= 5) {
      box.className = "tuto-box hidden";
      overlay.className = "tuto-overlay hidden";
      lastTutoSig = "done";
      return;
    }

    overlay.className = "tuto-overlay";
    box.className = "tuto-box";
    const activeTab = getActiveTabName();

    const steps = [
      {
        title: "ÉTAPE 1/5 — Usine de Troyes",
        text: `Bienvenue chez Magiline ! À Troyes, tu fabriques les kits et pièces (pas de pose directe). Clique sur <strong>FABRIQUER KIT</strong> pour produire 2 kits (${state.kitsCraftedTotal}/2).`,
        actionLabel: "🔨 Fabriquer un kit",
        onAction: () => manualProduce(),
        highlights: [workBtn],
      },
      {
        title: "ÉTAPE 2/5 — 1er Distributeur Gratuit",
        text: activeTab === "map"
          ? "Sélectionne un département sur la carte (ex : Aube 10) puis clique sur <strong>RECRUTER GRATUITEMENT (0 €)</strong>."
          : "Tes 2 kits sont prêts ! Ouvre l'onglet <strong>CARTE FRANCE (96)</strong> pour recruter gratuitement ton 1er distributeur.",
        actionLabel: "🗺️ Aller sur la Carte",
        onAction: () => openTab("map"),
        highlights: activeTab === "map" ? [franceMapBox, deptDetail] : [mapTab],
      },
      {
        title: "ÉTAPE 3/5 — Financement (Banque)",
        text: activeTab === "bank"
          ? "Contracte le <strong>Prêt Amorçage BPI / Aube</strong> (+15 000 €) pour accélérer ton démarrage dès maintenant !"
          : "Ton distributeur pose tes kits ! Ouvre l'onglet <strong>BANQUE & PRÊTS</strong> pour contracter un prêt de démarrage (ou attends 6 000 €).",
        actionLabel: "🏦 Ouvrir la Banque",
        onAction: () => openTab("bank"),
        highlights: activeTab === "bank" ? [bankGrid] : [bankTab],
      },
      {
        title: "ÉTAPE 4/5 — Siège & Logistique",
        text: activeTab === "staff"
          ? "Recrute un premier membre au Siège (Opérateur Usine, Formateur, Marketing ou SAV) pour développer ton entreprise."
          : "Renforce ton entreprise : ouvre l'onglet <strong>SIÈGE & PERSONNEL</strong> pour recruter.",
        actionLabel: "👥 Voir le Siège",
        onAction: () => openTab("staff"),
        highlights: activeTab === "staff" ? [staffGrid] : [staffTab],
      },
      {
        title: "ÉTAPE 5/5 — Cap sur iMAGI-X",
        text: "Bravo ! Ton prochain grand cap : débloquer <strong>Technologie iMAGI-X</strong> en R&D pour produire MagiPrestige, MagiGuard et lancer les Formules Up.",
        actionLabel: "🎁 Terminer le Tuto (+1 500 €)",
        onAction: () => {
          state.tutoStep = 5;
          state.cash += 1500;
          playTone(880, 0.12, "square", 0.05);
          logEvent("Tutoriel terminé ! Prime de lancement +1 500 €.", "TUTO");
          renderAll();
        },
        highlights: [rdTab],
      },
    ];

    const cur = steps[state.tutoStep];
    cur.highlights.forEach((el) => el && el.classList.add("tuto-highlight"));

    const sig = `${state.tutoStep}|${activeTab}|${state.kitsCraftedTotal}`;
    if (sig === lastTutoSig) return;
    lastTutoSig = sig;

    box.innerHTML = `
      <div class="tuto-header">
        <span class="tuto-step-badge">${cur.title}</span>
        <button type="button" id="btn-skip-tuto" class="pixel-btn btn-small">Passer le tuto</button>
      </div>
      <div>${cur.text}</div>
      <div class="tuto-actions">
        <button type="button" id="btn-tuto-action" class="pixel-btn btn-primary">${cur.actionLabel}</button>
      </div>
    `;
    document.getElementById("btn-tuto-action").addEventListener("click", cur.onAction);
    document.getElementById("btn-skip-tuto").addEventListener("click", () => {
      state.tutoStep = 5;
      renderTutorial();
      saveState();
    });
  }

  function renderModels() {
    const container = document.getElementById("model-selector");
    container.innerHTML = "";
    const distCount = Object.keys(state.distributors).length;
    for (const m of POOL_MODELS) {
      const unlocked = state.unlockedModels.includes(m.id);
      const active = state.selectedModel === m.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pixel-btn model-btn ${active ? "active" : ""}`;
      if (unlocked) {
        btn.innerHTML = `<div>${m.name} <span style="color:#22d3ee;font-size:11px;">[${m.badge}]</span></div><div style="color:#34d399;font-size:11px;">Vente réseau : ${formatEuro(getSaleValue(m))}</div>`;
      } else if (m.connected && !hasUpgrade("imagi_x")) {
        btn.disabled = true;
        btn.innerHTML = `<div>🔒 ${m.name} [${m.badge}]</div><div style="color:#fb7185;font-size:11px;">🔬 R&D iMAGI-X requise</div>`;
      } else {
        const distOk = !m.distReq || distCount >= m.distReq;
        const canUnlock = distOk && state.cash >= m.unlockCash && state.rep >= m.repReq;
        btn.disabled = !canUnlock;
        const reqText = m.distReq
          ? `${formatEuro(m.unlockCash)} | ★${m.repReq} | ${m.distReq} dpts`
          : `${formatEuro(m.unlockCash)} | ★${m.repReq}`;
        btn.innerHTML = `<div>🔒 ${m.name} [${m.badge}]</div><div style="color:#fbbf24;font-size:11px;">${reqText}</div>`;
      }
      btn.addEventListener("click", () => selectModel(m.id));
      container.appendChild(btn);
    }
  }

  function renderDeptDetailAndList() {
    const dept = DEPARTMENTS.find((d) => d.code === state.selectedDept) || DEPARTMENTS[0];
    const ds = state.distributors[dept.code];
    const detailEl = document.getElementById("dept-detail");

    if (ds) {
      const trainCost = getTrainingCost(ds);
      const canTrain = ds.trained < 3 && state.cash >= trainCost;
      detailEl.innerHTML = `
        <div class="card-top">
          <span class="card-title">${dept.code} — ${dept.name}</span>
          <span class="card-lvl">DISTRIBUTEUR ACTIF</span>
        </div>
        <div class="card-effect">Formation Troyes : ${ds.trained}/3 | Pose auto active</div>
        <div class="card-footer">
          <span style="color:#fbbf24;font-weight:bold;">${ds.trained >= 3 ? "Formation max ✓" : "Former : " + formatEuro(trainCost)}</span>
          <button type="button" id="btn-train-dept" class="pixel-btn btn-train" ${canTrain ? "" : "disabled"}>
            ${ds.trained >= 3 ? "FORMÉ MAX" : "🎓 FORMER +1"}
          </button>
        </div>
      `;
      if (ds.trained < 3) {
        document.getElementById("btn-train-dept").addEventListener("click", () => trainDept(dept.code));
      }
    } else {
      const cost = getDeptCost(dept);
      const isFree = state.freeDistributors > 0;
      const isBusy = !!state.recruitTask;
      const canBuy = !isBusy && canRecruitDept(dept);
      const btnLabel = isBusy
        ? "⏳ RECRUTEMENT..."
        : isFree
        ? (state.kitsCraftedTotal >= 2 ? "🎁 RECRUTER GRATUITEMENT (0 €)" : `🔒 FABRIQUE 2 KITS D'ABORD (${state.kitsCraftedTotal}/2)`)
        : "🤝 RECRUTER DISTRIBUTEUR";
      detailEl.innerHTML = `
        <div class="card-top">
          <span class="card-title">${dept.code} — ${dept.name}</span>
          <span class="card-lvl">NON COUVERT</span>
        </div>
        <div class="card-desc">${isFree ? "Ton 1er distributeur est offert par le siège une fois 2 kits fabriqués !" : "Recrute un distributeur exclusif pour ce département."}</div>
        <div class="card-footer">
          <span style="color:#fbbf24;font-weight:bold;">${isFree ? "GRATUIT (1er)" : formatEuro(cost)}</span>
          <button type="button" id="btn-recruit-dept" class="pixel-btn ${isFree ? "btn-primary" : "btn-buy"}" ${canBuy ? "" : "disabled"}>
            ${btnLabel}
          </button>
        </div>
      `;
      document.getElementById("btn-recruit-dept").addEventListener("click", () => recruitDept(dept.code));
    }

    // Liste filtrable
    const query = document.getElementById("dept-search").value.trim().toLowerCase();
    const filter = document.getElementById("dept-filter").value;
    const listEl = document.getElementById("dept-list");
    listEl.innerHTML = "";

    for (const d of DEPARTMENTS) {
      const owned = !!state.distributors[d.code];
      if (filter === "owned" && !owned) continue;
      if (filter === "free" && owned) continue;
      if (query && !d.code.toLowerCase().includes(query) && !d.name.toLowerCase().includes(query)) continue;

      const row = document.createElement("div");
      row.className = `dept-row ${d.code === state.selectedDept ? "selected" : ""}`;
      const status = owned
        ? `<span style="color:${state.distributors[d.code].trained > 0 ? "#fbbf24" : "#34d399"}">✓ Form.${state.distributors[d.code].trained}/3</span>`
        : `<span style="color:#94a3b8">${formatEuro(getDeptCost(d))}</span>`;
      row.innerHTML = `<span><strong>${d.code}</strong> ${d.name}</span>${status}`;
      row.addEventListener("click", () => {
        state.selectedDept = d.code;
        renderDeptDetailAndList();
      });
      listEl.appendChild(row);
    }
  }

  function renderStaff() {
    const grid = document.getElementById("staff-grid");
    grid.innerHTML = "";
    const isBusy = !!state.recruitTask;
    for (const def of STAFF_DEFS) {
      const lvl = state.staff[def.id] || 0;
      const isMax = def.maxLevel && lvl >= def.maxLevel;
      const cost = getItemCost(def, lvl);
      const card = document.createElement("article");
      card.className = `card ${def.highlight || ""}`;
      card.innerHTML = `
        <div>
          <div class="card-top">
            <span class="card-title">${def.name}</span>
            <span class="card-lvl">Nv. ${lvl}${def.maxLevel ? "/" + def.maxLevel : ""}</span>
          </div>
          <p class="card-desc">${def.desc}</p>
          <div class="card-effect">${def.effectLabel(lvl)}</div>
        </div>
        <div class="card-footer">
          <span style="color:#fbbf24;font-weight:bold;">${isMax ? "Plafond atteint ✓" : formatEuro(cost)}</span>
          <button type="button" class="pixel-btn btn-buy" ${isMax || isBusy || state.cash < cost ? "disabled" : ""}>${isMax ? "MAX ✓" : isBusy ? "⏳ EN COURS" : "RECRUTER +1"}</button>
        </div>
      `;
      if (!isMax && !isBusy) card.querySelector("button").addEventListener("click", () => buyStaff(def.id));
      grid.appendChild(card);
    }
  }

  function renderLogistics() {
    const distCount = Object.keys(state.distributors).length;
    const status = document.getElementById("logistics-status");
    status.innerHTML = `
      <span>📦 Stock Troyes : <strong>${Math.floor(state.kits)} / ${getMaxKits()} kits</strong></span>
      <span>🔩 Pièces détachées : <strong>${Math.floor(state.parts)} / ${getMaxParts()}</strong></span>
      <span>🚚 Débit expédition : <strong>${getTransportCapacityPerSec().toFixed(2)} kits/s</strong> (${distCount} dpts desservis)</span>
    `;

    const grid = document.getElementById("logistics-grid");
    grid.innerHTML = "";
    const logStaffLvl = state.staff.logistique || 0;
    for (const def of LOGISTICS_DEFS) {
      const lvl = state.logistics[def.id] || 0;
      const reqLog = def.reqLog ? def.reqLog(lvl) : 0;
      const lockedByStaff = logStaffLvl < reqLog;
      const cost = getItemCost(def, lvl);
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div>
          <div class="card-top">
            <span class="card-title">${def.name}</span>
            <span class="card-lvl">Nv. ${lvl}</span>
          </div>
          <p class="card-desc">${def.desc}</p>
          <div class="card-effect">${def.effectLabel(lvl)}</div>
        </div>
        <div class="card-footer">
          <span style="color:${lockedByStaff ? "#fb7185" : "#fbbf24"};font-weight:bold;">${lockedByStaff ? `Requiert Éq. Logistique Nv.${reqLog}` : formatEuro(cost)}</span>
          <button type="button" class="pixel-btn btn-buy" ${lockedByStaff || state.cash < cost ? "disabled" : ""}>${lockedByStaff ? "VERROUILLÉ" : "AMÉLIORER"}</button>
        </div>
      `;
      if (!lockedByStaff) card.querySelector("button").addEventListener("click", () => buyLogistics(def.id));
      grid.appendChild(card);
    }
  }

  function renderRDAndFormuleUp() {
    const box = document.getElementById("formule-up-box");
    const cost = getFormuleUpCost();
    const imagiUnlocked = hasUpgrade("imagi_x");
    const canUp = imagiUnlocked && state.classicPools >= 1 && state.cash >= cost.cash && state.parts >= cost.parts;
    const canSub = (state.subscriptions || 0) < state.connectedPools && state.cash >= 1500;
    box.innerHTML = `
      <div style="flex:1 1 280px;">
        <div class="card-title">⚡ FORMULE UP : MagiClassic → iMAGI-X Connectée</div>
        <div class="card-desc">${imagiUnlocked
          ? `Transforme une MagiClassic déjà posée en piscine connectée. Parc éligible : <strong>${state.classicPools}</strong> (Converties : ${state.formuleUpCount || 0})`
          : `<span style="color:#fb7185;">Débloque d'abord le brevet <strong>Technologie iMAGI-X</strong> ci-dessous.</span>`}</div>
        <div style="margin-top:8px;padding-top:8px;border-top:1px dashed #2b4263;">
          <div class="card-title">📱 ABONNEMENT iMAGI-X (${state.subscriptions || 0}/${state.connectedPools})</div>
          <div class="card-desc">Chaque piscine connectée abonnée rapporte +20 €/s (souscription auto + campagne manuelle).</div>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end;">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="color:#fbbf24;font-weight:bold;">${formatEuro(cost.cash)} + ${cost.parts} pcs</span>
          <button type="button" id="btn-formule-up" class="pixel-btn btn-primary" ${canUp ? "" : "disabled"}>UPGRADER 1 PISCINE</button>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="color:#38bdf8;font-weight:bold;">1 500 €</span>
          <button type="button" id="btn-subscribe-pool" class="pixel-btn btn-buy" ${canSub ? "" : "disabled"}>📱 SOUSCRIRE ABO (+1)</button>
        </div>
      </div>
    `;
    document.getElementById("btn-formule-up").addEventListener("click", applyFormuleUp);
    document.getElementById("btn-subscribe-pool").addEventListener("click", subscribePool);

    const grid = document.getElementById("upgrades-grid");
    grid.innerHTML = "";
    const distCount = Object.keys(state.distributors).length;
    for (const def of UPGRADE_DEFS) {
      const owned = hasUpgrade(def.id);
      const reqMissing = def.req && !hasUpgrade(def.req);
      const distMissing = def.distReq && distCount < def.distReq;
      const repMissing = def.repReq && state.rep < def.repReq;
      const locked = reqMissing || distMissing || repMissing;
      let statusLabel = formatEuro(def.cost);
      if (owned) statusLabel = "Acquis ✓";
      else if (reqMissing) statusLabel = "Requiert iMAGI-X";
      else if (distMissing || repMissing) statusLabel = `Req: ${def.distReq || 0} dpts & ★${def.repReq || 0}`;

      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div>
          <div class="card-top">
            <span class="card-title">${def.name}</span>
            <span class="card-lvl">${def.multLabel}</span>
          </div>
          <p class="card-desc">${def.desc}</p>
        </div>
        <div class="card-footer">
          <span style="color:${locked && !owned ? "#fb7185" : "#fbbf24"};font-weight:bold;">${statusLabel}</span>
          <button type="button" class="pixel-btn btn-buy" ${owned || locked || state.cash < def.cost ? "disabled" : ""}>
            ${owned ? "ACTIF" : locked ? "VERROUILLÉ" : "DÉBLOQUER"}
          </button>
        </div>
      `;
      if (!owned && !locked) card.querySelector("button").addEventListener("click", () => buyUpgrade(def.id));
      grid.appendChild(card);
    }
  }

  function renderBank() {
    const activeBox = document.getElementById("loan-active-box");
    const totalLeft = state.loans.reduce((sum, l) => sum + l.remaining, 0);
    const totalRate = state.loans.reduce((sum, l) => sum + l.ratePerSec, 0);
    activeBox.innerHTML = `
      <span>🏦 Prêts en cours : <strong>${state.loans.length}</strong></span>
      <span>💳 Reste à rembourser : <strong>${formatEuro(totalLeft)}</strong></span>
      <span>📉 Mensualité : <strong>-${formatEuro(totalRate)}/s</strong></span>
    `;

    const grid = document.getElementById("bank-grid");
    grid.innerHTML = "";
    for (const def of LOAN_DEFS) {
      const active = state.loans.find((l) => l.id === def.id);
      const card = document.createElement("article");
      card.className = "card";
      if (active) {
        const canRepay = state.cash >= active.remaining;
        card.innerHTML = `
          <div>
            <div class="card-top">
              <span class="card-title">${def.name}</span>
              <span class="card-lvl">EN COURS</span>
            </div>
            <p class="card-desc">Reste dû : <strong>${formatEuro(active.remaining)}</strong> (-${formatEuro(active.ratePerSec)}/s)</p>
          </div>
          <div class="card-footer">
            <span style="color:#fb7185;font-weight:bold;">Remboursement auto</span>
            <button type="button" class="pixel-btn btn-train" ${canRepay ? "" : "disabled"}>SOLDER (${formatEuro(active.remaining)})</button>
          </div>
        `;
        card.querySelector("button").addEventListener("click", () => repayLoanEarly(def.id));
      } else {
        card.innerHTML = `
          <div>
            <div class="card-top">
              <span class="card-title">${def.name}</span>
              <span class="card-lvl">+${formatEuro(def.amount)}</span>
            </div>
            <p class="card-desc">${def.desc}</p>
            <div class="card-effect">À rembourser : ${formatEuro(def.totalRepay)} (-${formatEuro(def.ratePerSec)}/s)</div>
          </div>
          <div class="card-footer">
            <span style="color:#34d399;font-weight:bold;">Cash immédiat</span>
            <button type="button" class="pixel-btn btn-primary">CONTRACTER</button>
          </div>
        `;
        card.querySelector("button").addEventListener("click", () => takeLoan(def.id));
      }
      grid.appendChild(card);
    }
  }

  function renderMissions() {
    const list = document.getElementById("missions-list");
    if (!list) return;
    list.innerHTML = "";
    const claimed = state.claimedMissions || [];
    for (const m of MISSION_DEFS) {
      const val = Math.min(m.target, m.getVal(state));
      const isDone = val >= m.target;
      const isClaimed = claimed.includes(m.id);
      const card = document.createElement("div");
      card.className = `mission-card ${isDone ? "done" : ""} ${isClaimed ? "claimed" : ""}`;
      card.innerHTML = `
        <div class="mission-head">
          <span>${m.title}</span>
          <span>${val}/${m.target}</span>
        </div>
        <div>${m.desc}</div>
        <div class="mission-reward">Récompense : +${formatEuro(m.rewardCash)}${m.rewardRep ? ` | +★${m.rewardRep}` : ""}</div>
        ${isClaimed ? `<div style="color:#34d399;font-weight:bold;">Validée ✓</div>` : `<button type="button" class="pixel-btn ${isDone ? "btn-primary" : "btn-small"}" ${isDone ? "" : "disabled"}>${isDone ? "🎁 RÉCLAMER" : "En cours..."}</button>`}
      `;
      if (isDone && !isClaimed) {
        card.querySelector("button").addEventListener("click", () => claimMission(m.id));
      }
      list.appendChild(card);
    }
  }

  function trainBatchDepts(maxCount = 5) {
    const candidates = Object.keys(state.distributors)
      .filter((code) => state.distributors[code].trained < 3)
      .sort((a, b) => state.distributors[a].trained - state.distributors[b].trained)
      .slice(0, maxCount);
    if (candidates.length === 0) return;

    let trainedCount = 0;
    let totalSpent = 0;
    for (const code of candidates) {
      const ds = state.distributors[code];
      const discountedCost = Math.round(getTrainingCost(ds) * 0.9);
      if (state.cash < discountedCost) break;
      state.cash -= discountedCost;
      state.totalExpenses = (state.totalExpenses || 0) + discountedCost;
      totalSpent += discountedCost;
      ds.trained += 1;
      trainedCount += 1;
      state.rep = Math.min(5.0, +(state.rep + 0.06).toFixed(2));
    }
    if (trainedCount > 0) {
      playTone(700, 0.1, "square", 0.05);
      logEvent(`Formation collective : ${trainedCount} distributeur(s) formé(s) pour ${formatEuro(totalSpent)} (-10%) !`, "FORMATION");
      renderAll();
    }
  }

  function renderStats() {
    const grid = document.getElementById("stats-grid");
    if (!grid) return;

    const rev = state.totalRevenue || 0;
    const exp = state.totalExpenses || 0;
    const margin = rev - exp;
    const payroll = getTotalPayrollPerSec();
    const logUpkeep = getTotalLogisticsUpkeepPerSec();
    const loansRate = state.loans.reduce((s, l) => s + l.ratePerSec, 0);
    const recurring = getConnectedRecurringPerSec();
    const net = recurring - payroll - logUpkeep - loansRate;

    const distKeys = Object.keys(state.distributors);
    const maxTrained = distKeys.filter((c) => state.distributors[c].trained >= 3).length;
    const subRatePct = state.connectedPools > 0
      ? Math.round(((state.subscriptions || 0) / state.connectedPools) * 100)
      : 0;
    const autoUnlocked = hasUpgrade("auto_train");

    grid.innerHTML = `
      <article class="card">
        <div>
          <div class="card-top"><span class="card-title">Bilan Financier Cumulé</span><span class="card-lvl">TOTAL</span></div>
          <div class="card-desc">Chiffre d'affaires : <strong style="color:#34d399;">${formatEuro(rev)}</strong></div>
          <div class="card-desc">Charges cumulées : <strong style="color:#fb7185;">-${formatEuro(exp)}</strong></div>
          <div class="card-effect">Marge nette cumulée : ${formatEuro(margin)}</div>
        </div>
      </article>
      <article class="card">
        <div>
          <div class="card-top"><span class="card-title">Flux Actuels (€/s)</span><span class="card-lvl">TEMPS RÉEL</span></div>
          <div class="card-desc">Revenus iMAGI-X : <strong style="color:#34d399;">+${formatEuro(recurring)}/s</strong></div>
          <div class="card-desc">Salaires : <strong>-${formatEuro(payroll)}/s</strong> | Logistique : <strong>-${formatEuro(logUpkeep)}/s</strong></div>
          <div class="card-desc">Remb. Prêts : <strong>-${formatEuro(loansRate)}/s</strong></div>
          <div class="card-effect">Solde net récurrent : ${net >= 0 ? "+" : ""}${formatEuro(net)}/s</div>
        </div>
      </article>
      <article class="card">
        <div>
          <div class="card-top"><span class="card-title">Production & Parc</span><span class="card-lvl">TROYES</span></div>
          <div class="card-desc">Kits fabriqués : <strong>${state.kitsCraftedTotal}</strong></div>
          <div class="card-desc">MagiClassic en parc : <strong>${state.classicPools}</strong></div>
          <div class="card-desc">Piscines iMAGI-X : <strong>${state.connectedPools}</strong> (Formules Up : ${state.formuleUpCount || 0})</div>
        </div>
      </article>
      <article class="card">
        <div>
          <div class="card-top"><span class="card-title">Abonnements iMAGI-X</span><span class="card-lvl">${subRatePct}%</span></div>
          <div class="card-desc">Abonnés actifs : <strong>${state.subscriptions || 0} / ${state.connectedPools}</strong></div>
          <div class="card-effect">SAV actuel : ${getSatisfactionPct()}% | Notoriété : ★${state.rep.toFixed(2)}</div>
        </div>
      </article>
      <article class="card">
        <div>
          <div class="card-top"><span class="card-title">Réseau Distributeurs</span><span class="card-lvl">${distKeys.length}/96</span></div>
          <div class="card-desc">Départements couverts : <strong>${distKeys.length}</strong></div>
          <div class="card-desc">Formés à 100% (3/3) : <strong>${maxTrained}</strong></div>
          <div class="card-effect">En cours de formation : ${distKeys.length - maxTrained}</div>
        </div>
      </article>
      <article class="card">
        <div>
          <div class="card-top"><span class="card-title">Auto-Formation Réseau</span><span class="card-lvl">${autoUnlocked ? (state.autoTrainOn ? "ON" : "OFF") : "VERROUILLÉ"}</span></div>
          <p class="card-desc">${autoUnlocked ? "Forme automatiquement les distributeurs dès que la caisse dépasse 1,5× le coût." : "Débloque le brevet « Formation Continue Auto » en R&D."}</p>
        </div>
        <div class="card-footer">
          <span style="color:#38bdf8;font-weight:bold;">R&D</span>
          <button type="button" id="btn-toggle-autotrain" class="pixel-btn ${state.autoTrainOn ? "btn-train" : "btn-buy"}" ${autoUnlocked ? "" : "disabled"}>
            ${autoUnlocked ? (state.autoTrainOn ? "DÉSACTIVER" : "ACTIVER") : "VERROUILLÉ"}
          </button>
        </div>
      </article>
    `;
    const toggleBtn = document.getElementById("btn-toggle-autotrain");
    if (toggleBtn && autoUnlocked) {
      toggleBtn.addEventListener("click", () => {
        state.autoTrainOn = !state.autoTrainOn;
        renderAll();
      });
    }

    // Prestige & Trophées
    const prestigeBox = document.getElementById("prestige-box");
    if (prestigeBox) {
      const distCount = distKeys.length;
      const canPrestige = distCount >= 30 && state.rep >= 4.5 && state.unlockedModels.includes("guard");
      const nextPoints = 1 + Math.floor((state.totalRevenue || 0) / 1500000);
      prestigeBox.innerHTML = `
        <div>
          <div class="card-title">🏆 PRESTIGE : Expansion Europe & Usine 2.0 (Actuel : ${state.prestigePoints || 0} pts)</div>
          <div class="card-desc">Bonus permanents actuels : <strong>+${(state.prestigePoints || 0) * 25}% revenus</strong> | <strong>+${(state.prestigePoints || 0) * 15}% usine</strong>. Requis : 30 dpts, ★4.5 et MagiGuard.</div>
        </div>
        <button type="button" id="btn-prestige" class="pixel-btn btn-primary" ${canPrestige ? "" : "disabled"}>
          🚀 NOUVELLE GÉNÉRATION (+${nextPoints} 🏆)
        </button>
      `;
      if (canPrestige) {
        document.getElementById("btn-prestige").addEventListener("click", triggerPrestige);
      }
    }

    const achGrid = document.getElementById("achievements-grid");
    if (achGrid) {
      achGrid.innerHTML = "";
      const unlockedList = state.achievements || [];
      for (const a of ACHIEVEMENT_DEFS) {
        const ok = unlockedList.includes(a.id);
        const card = document.createElement("article");
        card.className = "card";
        card.style.opacity = ok ? "1" : "0.55";
        card.innerHTML = `
          <div>
            <div class="card-top">
              <span class="card-title">${ok ? "🏆" : "🔒"} ${a.name}</span>
              <span class="card-lvl">${ok ? "DÉBLOQUÉ" : "VERROUILLÉ"}</span>
            </div>
            <p class="card-desc">${a.desc}</p>
          </div>
        `;
        achGrid.appendChild(card);
      }
    }
  }

  function showToast(msg) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    container.appendChild(t);
    setTimeout(() => t.remove(), 3800);
  }

  function checkAchievements() {
    state.achievements = state.achievements || [];
    let changed = false;
    for (const a of ACHIEVEMENT_DEFS) {
      if (!state.achievements.includes(a.id) && a.check(state)) {
        state.achievements.push(a.id);
        changed = true;
        showToast(`🏆 Succès débloqué : ${a.name} !`);
        playTone(880, 0.12, "square", 0.05);
        logEvent(`Succès débloqué : ${a.name} (${a.desc})`, "SUCCÈS");
      }
    }
    if (changed) saveState();
  }

  function triggerPrestige() {
    const distCount = Object.keys(state.distributors).length;
    if (distCount < 30 || state.rep < 4.5 || !state.unlockedModels.includes("guard")) return;
    const gain = 1 + Math.floor((state.totalRevenue || 0) / 1500000);
    if (!confirm(`Lancer l'Expansion Europe (Prestige) ? Tu redémarres avec +${gain} Point(s) Prestige permanents (+${gain * 25}% revenus, +${gain * 15}% usine).`)) return;
    const keepPrestige = (state.prestigePoints || 0) + gain;
    const keepAch = state.achievements || [];
    const keepSound = state.soundOn;
    state = createDefaultState();
    state.prestigePoints = keepPrestige;
    state.achievements = keepAch;
    state.soundOn = keepSound;
    state.tutoStep = 5;
    saveState();
    showToast(`🚀 Expansion Europe lancée ! Total : ${keepPrestige} 🏆`);
    renderAll();
  }

  function updateQuickNetworkButtons() {
    const btnRand = document.getElementById("btn-random-distrib");
    const btnTrain = document.getElementById("btn-auto-train");
    const btnBatch = document.getElementById("btn-batch-train");
    if (!btnRand || !btnTrain) return;

    const isBusy = !!state.recruitTask;
    const affordableFree = DEPARTMENTS.filter((d) => !state.distributors[d.code] && canRecruitDept(d));
    btnRand.disabled = isBusy || affordableFree.length === 0;
    if (state.freeDistributors > 0) {
      btnRand.textContent = state.kitsCraftedTotal >= 2
        ? "🎲 Recruter 1er Distrib (GRATUIT)"
        : `🎲 Recruter Distrib (2 kits: ${state.kitsCraftedTotal}/2)`;
    } else {
      btnRand.textContent = `🎲 Recruter Distrib Aléatoire (${affordableFree.length} disp.)`;
    }

    const trainable = Object.keys(state.distributors)
      .filter((c) => state.distributors[c].trained < 3)
      .sort((a, b) => state.distributors[a].trained - state.distributors[b].trained);
    if (trainable.length === 0) {
      btnTrain.disabled = true;
      btnTrain.textContent = "🎓 Former Distrib (Aucun / Max)";
      if (btnBatch) {
        btnBatch.disabled = true;
        btnBatch.textContent = "🎓 Formation Collective ×5 (-10%)";
      }
    } else {
      const nextDs = state.distributors[trainable[0]];
      const cost = getTrainingCost(nextDs);
      btnTrain.disabled = state.cash < cost;
      btnTrain.textContent = `🎓 Former ${trainable[0]} (${nextDs.trained}/3 — ${formatEuro(cost)})`;
      if (btnBatch) {
        const firstBatchCost = Math.round(cost * 0.9);
        btnBatch.disabled = state.cash < firstBatchCost;
        btnBatch.textContent = `🎓 Formation Collective ×${Math.min(5, trainable.length)} (-10%)`;
      }
    }
  }

  let lastUiSig = "";
  function getUiSignature() {
    const canStaff = STAFF_DEFS.map((d) => {
      const lvl = state.staff[d.id] || 0;
      return `${lvl}:${state.cash >= getItemCost(d, lvl) ? 1 : 0}`;
    }).join(",");
    const canLog = LOGISTICS_DEFS.map((d) => {
      const lvl = state.logistics[d.id] || 0;
      const req = d.reqLog ? d.reqLog(lvl) : 0;
      return `${lvl}:${(state.staff.logistique || 0) >= req ? 1 : 0}:${state.cash >= getItemCost(d, lvl) ? 1 : 0}`;
    }).join(",");
    const canUpg = UPGRADE_DEFS.map((u) => `${hasUpgrade(u.id) ? 1 : 0}:${state.cash >= u.cost ? 1 : 0}`).join(",");
    const canMissions = MISSION_DEFS.map((m) => `${(state.claimedMissions || []).includes(m.id) ? 2 : m.getVal(state) >= m.target ? 1 : 0}`).join(",");
    const deptCount = Object.keys(state.distributors).length;
    const selDs = state.distributors[state.selectedDept];
    const selCanAfford = selDs
      ? (selDs.trained < 3 && state.cash >= getTrainingCost(selDs) ? 1 : 0)
      : (canRecruitDept(DEPARTMENTS.find((d) => d.code === state.selectedDept) || DEPARTMENTS[0]) ? 1 : 0);
    return [
      state.selectedModel,
      state.unlockedModels.join("|"),
      state.selectedDept,
      deptCount,
      selCanAfford,
      state.recruitTask ? 1 : 0,
      isNight() ? 1 : 0,
      state.freeDistributors,
      state.kitsCraftedTotal >= 2 ? 1 : 0,
      state.classicPools,
      state.connectedPools,
      state.subscriptions || 0,
      state.formuleUpCount || 0,
      state.loans.map((l) => `${l.id}:${state.cash >= l.remaining ? 1 : 0}`).join(","),
      Math.floor(state.kits),
      Math.floor(state.parts),
      state.rep.toFixed(1),
      canStaff,
      canLog,
      canUpg,
      canMissions,
    ].join("#");
  }

  function renderAll() {
    lastUiSig = getUiSignature();
    renderHUD();
    renderMissions();
    updateQuickNetworkButtons();
    renderModels();
    renderDeptDetailAndList();
    renderStaff();
    renderLogistics();
    renderBank();
    renderRDAndFormuleUp();
    renderStats();
  }

  // Scène Usine de Troyes (320x110)
  const sceneCanvas = document.getElementById("pixel-scene");
  const sCtx = sceneCanvas.getContext("2d");
  let animTime = 0;

  function sRect(x, y, w, h, c) {
    sCtx.fillStyle = c;
    sCtx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function sGlow(x, y, r, color) {
    const g = sCtx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    sCtx.fillStyle = g;
    sCtx.fillRect(Math.round(x - r), Math.round(y - r), Math.round(r * 2), Math.round(r * 2));
  }

  function drawFactoryScene(dt) {
    animTime += dt;
    const season = currentSeason();
    const night = isNight();

    // Plan 0 : Ciel dégradé multi-bandes (Jour ou Nuit étoilée)
    if (night) {
      sRect(0, 0, 320, 16, "#030816");
      sRect(0, 16, 320, 16, "#071329");
      sRect(0, 32, 320, 16, "#0b1d3a");
      sRect(0, 48, 320, 14, "#11294f");
      // Étoiles scintillantes
      for (let st = 0; st < 16; st++) {
        if (Math.sin(animTime * 3 + st * 1.7) > -0.3) {
          sRect((st * 43 + 11) % 315, (st * 19 + 4) % 44, 1, 1, "#f8fafc");
        }
      }
      // Lune
      sGlow(288, 16, 26, "rgba(226,232,240,0.28)");
      sRect(281, 9, 14, 14, "#e2e8f0");
      sRect(285, 9, 10, 10, "#030816");
    } else {
      sRect(0, 0, 320, 14, season.sky);
      sRect(0, 14, 320, 16, season.id === "winter" ? "#94a3b8" : "#38bdf8");
      sRect(0, 30, 320, 16, season.id === "winter" ? "#cbd5e1" : "#7dd3fc");
      sRect(0, 46, 320, 16, season.id === "winter" ? "#e2e8f0" : "#bae6fd");
      sGlow(288, 16, 32, season.id === "winter" ? "rgba(241,245,249,0.45)" : "rgba(253,224,71,0.45)");
      sRect(280, 8, 16, 16, season.id === "winter" ? "#f1f5f9" : "#fde047");
      sRect(283, 11, 10, 10, season.id === "winter" ? "#ffffff" : "#fef9c3");
    }

    // Plan 1 : Collines lointaines de Champagne + brume atmosphérique
    sRect(0, 48, 320, 14, season.id === "winter" ? "#94a3b8" : "#1e5245");
    sRect(32, 43, 96, 6, season.id === "winter" ? "#94a3b8" : "#1e5245");
    sRect(188, 44, 112, 6, season.id === "winter" ? "#94a3b8" : "#1e5245");
    // Brume atmosphérique entre plan lointain et usine
    sRect(0, 54, 320, 8, "rgba(186,230,253,0.22)");

    // Plan 2 : Nuages parallaxe lente
    const c1 = ((animTime * 5) % 360) - 40;
    const c2 = ((animTime * 2.8 + 170) % 360) - 40;
    sRect(c1, 10, 28, 6, "#ffffff");
    sRect(c1 + 5, 6, 16, 4, "#ffffff");
    sRect(c1 + 2, 15, 24, 2, "#cbd5e1");
    sRect(c2, 20, 22, 5, "#f8fafc");

    // Plan 3 : Sol texturé & Route logistique Troyes / A5
    sRect(0, 62, 320, 20, season.grass);
    sRect(0, 62, 320, 2, "#14532d");
    for (let gx = 4; gx < 320; gx += 18) {
      sRect(gx, 66 + (gx % 5), 3, 2, "rgba(255,255,255,0.12)");
    }
    sRect(0, 82, 320, 22, "#1e293b");
    sRect(0, 82, 320, 2, "#475569");
    sRect(0, 102, 320, 2, "#0f172a");
    for (let dx = -((animTime * 20) % 24); dx < 320; dx += 24) {
      sRect(dx, 92, 12, 2, "#facc15");
    }
    sRect(0, 104, 320, 6, "#090f1d");

    // Ombre portée directionnelle de l'usine (soleil à droite)
    sRect(8, 28, 6, 46, "rgba(4,9,18,0.45)");
    sRect(14, 72, 152, 4, "rgba(4,9,18,0.45)");

    // Usine Magiline Troyes (bardage texturé + toit shed + panneaux solaires)
    sRect(14, 26, 152, 46, "#1e293b");
    for (let bx = 18; bx < 162; bx += 8) {
      sRect(bx, 28, 1, 42, "rgba(255,255,255,0.04)"); // Relief bardage
    }
    sRect(14, 26, 152, 2, "#64748b");
    for (let sx = 14; sx < 160; sx += 38) {
      sRect(sx, 17, 36, 9, "#0369a1");
      sRect(sx + 4, 19, 26, 4, "#38bdf8");
      sRect(sx + 6, 19, 6, 2, "#bae6fd"); // Reflet spéculaire verrière
    }

    // Enseigne MAGILINE avec léger bloom cyan
    sGlow(56, 35, 22, "rgba(34,211,238,0.22)");
    sRect(24, 30, 64, 11, "#090f1d");
    sRect(25, 31, 62, 9, "#06b6d4");
    sCtx.fillStyle = "#04121f";
    sCtx.font = "bold 8px monospace";
    sCtx.fillText("MAGILINE", 31, 38);

    // Fenêtres éclairées avec halo chaud
    for (let wx = 96; wx < 156; wx += 14) {
      sGlow(wx + 4, 35, 10, "rgba(253,224,71,0.25)");
      sRect(wx, 31, 9, 8, "#fef08a");
      sRect(wx + 1, 32, 3, 2, "#ffffff");
    }

    // Chaîne de fabrication + étincelles avec bloom
    sRect(22, 54, 136, 7, "#334155");
    sRect(22, 61, 136, 3, "#0f172a");
    const kitX = 26 + ((animTime * 26) % 116);
    sRect(kitX, 47, 15, 7, "#0284c7");
    sRect(kitX + 2, 49, 11, 3, "#67e8f9");
    if (Math.sin(animTime * 18) > 0.3) {
      sGlow(73, 43, 12, "rgba(251,146,60,0.55)");
      sRect(72, 42, 2, 2, "#fef08a");
      sRect(75, 44, 2, 2, "#fb923c");
    }

    // Quai de chargement + porte éclairée + chariot élévateur + gyrophare
    sRect(166, 52, 34, 20, "#334155");
    sGlow(175, 62, 16, "rgba(253,224,71,0.28)");
    sRect(169, 55, 13, 17, "#f59e0b"); // Porte de quai ouverte
    sRect(171, 57, 9, 15, "#fef08a");
    if (Math.sin(animTime * 8) > 0) {
      sGlow(170, 50, 14, "rgba(245,158,11,0.55)");
      sRect(168, 49, 4, 3, "#fbbf24");
    }
    const visiblePallets = Math.min(3, Math.floor(state.kits));
    for (let p = 0; p < visiblePallets; p++) {
      sRect(172 + p * 9, 45, 7, 7, "#0ea5e9");
      sRect(172 + p * 9, 45, 7, 2, "#7dd3fc");
      sRect(172 + p * 9, 51, 7, 2, "#92400e");
    }
    // Chariot élévateur animé sur le quai
    const forkX = 186 + Math.sin(animTime * 1.8) * 10;
    sRect(forkX, 65, 8, 5, "#f59e0b");
    sRect(forkX + 8, 60, 2, 10, "#475569");
    sRect(forkX + 10, 67, 4, 2, "#94a3b8");
    sRect(forkX + 1, 70, 3, 2, "#090d16");
    sRect(forkX + 5, 70, 3, 2, "#090d16");

    // Piscine d'exposition Magiline (reflets, caustiques et léger bloom turquoise)
    sGlow(239, 72, 28, "rgba(34,211,238,0.28)");
    sRect(208, 66, 62, 12, "#cbd5e1");
    sRect(208, 66, 62, 2, "#f8fafc");
    sRect(211, 68, 56, 8, "#0891b2");
    sRect(212, 69, 54, 6, "#06b6d4");
    const wave = Math.sin(animTime * 4) * 4;
    sRect(218 + wave, 70, 16, 2, "#67e8f9");
    sRect(242 - wave, 73, 14, 2, "#a5f3fc");

    // Fumée cheminée usine (3 bouffées)
    sRect(156, 10, 5, 8, "#475569");
    for (let s = 0; s < 3; s++) {
      const sy = (animTime * 10 + s * 5) % 15;
      const sx = 156 + Math.sin(animTime * 2.5 + s) * 2.5;
      sRect(sx, 7 - sy, 5 - s * 0.5, 4, `rgba(226,232,240,${0.6 - sy * 0.035})`);
    }

    // Arbre + ombre portée
    sRect(298, 64, 12, 3, "rgba(4,9,18,0.35)");
    sRect(302, 42, 5, 24, "#78350f");
    const leaf = season.id === "autumn" ? "#ea580c" : season.id === "winter" ? "#e2e8f0" : "#16a34a";
    sRect(294, 34, 21, 10, leaf);
    sRect(297, 29, 15, 6, leaf);
    sRect(299, 30, 8, 3, "rgba(255,255,255,0.22)");

    // Particules saisonnières
    const pColor = season.id === "winter" ? "#ffffff" : season.id === "autumn" ? "#fb923c" : season.id === "spring" ? "#fbcfe8" : "rgba(254,240,138,0.5)";
    for (let i = 0; i < 10; i++) {
      const px = (i * 37 + animTime * (season.id === "winter" ? 8 : 14)) % 320;
      const py = (i * 19 + animTime * (season.id === "summer" ? -6 : 12)) % 82;
      sRect(px, py < 0 ? py + 82 : py, 2, 2, pColor);
    }

    // Camions Magiline avec ombre portée et faisceau de phare
    const trucks = Math.min(4, Math.max(1, state.logistics.trucks || 1));
    for (let i = 0; i < trucks; i++) {
      const tx = ((160 + i * 82 + animTime * 34) % 370) - 45;
      sRect(tx + 2, 90, 40, 3, "rgba(0,0,0,0.45)");
      sGlow(tx + 44, 83, 12, "rgba(253,224,71,0.35)");
      sRect(tx, 72, 30, 14, "#0284c7");
      sRect(tx, 72, 30, 2, "#38bdf8");
      sRect(tx, 79, 30, 3, "#22d3ee");
      sRect(tx + 30, 75, 11, 11, "#e2e8f0");
      sRect(tx + 34, 77, 6, 5, "#38bdf8");
      sRect(tx + 41, 82, 2, 2, "#fde047");
      sRect(tx + 4, 86, 6, 5, "#090d16");
      sRect(tx + 22, 86, 6, 5, "#090d16");
      sRect(tx + 33, 86, 6, 5, "#090d16");
    }

    // Opérateurs / Techniciens Troyes avec ombres
    const workers = Math.min(4, Math.max(1, state.staff.usine || 1));
    for (let i = 0; i < workers; i++) {
      const wx = 208 + i * 21 + Math.sin(animTime * 2.3 + i * 1.3) * 4;
      sRect(wx - 1, 73, 8, 2, "rgba(0,0,0,0.35)");
      sRect(wx, 57, 6, 3, "#facc15");
      sRect(wx, 60, 6, 4, "#fed7aa");
      sRect(wx - 1, 64, 8, 6, "#0284c7");
      sRect(wx, 70, 2, 4, "#0f172a");
      sRect(wx + 4, 70, 2, 4, "#0f172a");
    }
  }

  // Carte de France Pixel Art (320x300)
  const mapCanvas = document.getElementById("france-map");
  const mCtx = mapCanvas.getContext("2d");

  const FRANCE_POLY = [
    [164, 16], [190, 26], [220, 48], [268, 68], [268, 108],
    [250, 132], [254, 168], [264, 198], [274, 224], [244, 248],
    [212, 246], [182, 256], [174, 276], [134, 270], [92, 262],
    [82, 232], [92, 184], [68, 134], [30, 104], [30, 86],
    [76, 82], [86, 62], [118, 62], [136, 44],
  ];

  function drawFranceMap() {
    // Fond mer + grille radar rétro
    mCtx.fillStyle = "#061121";
    mCtx.fillRect(0, 0, 320, 300);
    mCtx.strokeStyle = "rgba(30, 64, 110, 0.35)";
    mCtx.lineWidth = 1;
    for (let gx = 0; gx < 320; gx += 32) {
      mCtx.beginPath();
      mCtx.moveTo(gx, 0);
      mCtx.lineTo(gx, 300);
      mCtx.stroke();
    }
    for (let gy = 0; gy < 300; gy += 30) {
      mCtx.beginPath();
      mCtx.moveTo(0, gy);
      mCtx.lineTo(320, gy);
      mCtx.stroke();
    }

    // Ombre portée France
    mCtx.save();
    mCtx.translate(3, 4);
    mCtx.fillStyle = "#030914";
    mCtx.beginPath();
    FRANCE_POLY.forEach(([x, y], idx) => (idx === 0 ? mCtx.moveTo(x, y) : mCtx.lineTo(x, y)));
    mCtx.closePath();
    mCtx.fill();
    mCtx.restore();

    // Silhouette France avec dégradé terre et double contour côtier
    const landGrad = mCtx.createLinearGradient(40, 20, 270, 270);
    landGrad.addColorStop(0, "#163359");
    landGrad.addColorStop(1, "#0d213d");
    mCtx.fillStyle = landGrad;
    mCtx.strokeStyle = "#38bdf8";
    mCtx.lineWidth = 2;
    mCtx.beginPath();
    FRANCE_POLY.forEach(([x, y], idx) => (idx === 0 ? mCtx.moveTo(x, y) : mCtx.lineTo(x, y)));
    mCtx.closePath();
    mCtx.fill();
    mCtx.stroke();

    // Corse
    mCtx.fillRect(286, 242, 18, 42);
    mCtx.strokeRect(286, 242, 18, 42);

    // Vagues pixelisées en mer
    mCtx.fillStyle = "rgba(56, 189, 248, 0.25)";
    const wx = Math.sin(animTime * 2) * 4;
    mCtx.fillRect(Math.round(24 + wx), 160, 12, 2);
    mCtx.fillRect(Math.round(40 - wx), 210, 16, 2);
    mCtx.fillRect(Math.round(220 + wx), 278, 18, 2);

    // Repères grandes villes
    mCtx.fillStyle = "rgba(226, 232, 240, 0.65)";
    mCtx.font = "9px monospace";
    mCtx.fillText("TROYES", 198, 96);
    mCtx.fillText("PARIS", 142, 76);
    mCtx.fillText("LYON", 214, 174);
    mCtx.fillText("MARSEILLE", 218, 256);

    // Flux logistiques animés depuis Troyes (10) vers départements actifs
    const hq = DEPARTMENTS.find((d) => d.code === "10");
    if (hq) {
      const pulseT = (animTime * 0.45) % 1;
      for (const code of Object.keys(state.distributors)) {
        if (code === "10") continue;
        const d = DEPARTMENTS.find((x) => x.code === code);
        if (!d) continue;
        mCtx.strokeStyle = "rgba(34, 211, 238, 0.28)";
        mCtx.lineWidth = 1;
        mCtx.beginPath();
        mCtx.moveTo(hq.x, hq.y);
        mCtx.lineTo(d.x, d.y);
        mCtx.stroke();

        // Point lumineux de livraison en transit
        const px = hq.x + (d.x - hq.x) * pulseT;
        const py = hq.y + (d.y - hq.y) * pulseT;
        mCtx.fillStyle = "#67e8f9";
        mCtx.fillRect(Math.round(px - 1), Math.round(py - 1), 3, 3);
      }
    }

    // Points des 96 départements
    for (const d of DEPARTMENTS) {
      const ds = state.distributors[d.code];
      const isSelected = d.code === state.selectedDept;
      let color = "#475569";
      if (d.code === "10") color = "#f43f5e";
      else if (ds && ds.trained > 0) color = "#fbbf24";
      else if (ds) color = "#22d3ee";

      if (ds || d.code === "10") {
        mCtx.fillStyle = d.code === "10" ? "rgba(244,63,94,0.35)" : "rgba(34,211,238,0.22)";
        mCtx.fillRect(Math.round(d.x - 4), Math.round(d.y - 4), 8, 8);
      }

      const size = isSelected ? 7 : 5;
      mCtx.fillStyle = color;
      mCtx.fillRect(Math.round(d.x - size / 2), Math.round(d.y - size / 2), size, size);
      if (isSelected) {
        mCtx.strokeStyle = "#ffffff";
        mCtx.lineWidth = 1.5;
        mCtx.strokeRect(Math.round(d.x - 5), Math.round(d.y - 5), 10, 10);
      }
    }
  }

  function findDeptAtEvent(e) {
    const rect = mapCanvas.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width) * 320;
    const my = ((e.clientY - rect.top) / rect.height) * 300;
    let best = null;
    let bestDist = 9999;
    for (const d of DEPARTMENTS) {
      const dist = Math.hypot(d.x - mx, d.y - my);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    return bestDist < 18 ? best : null;
  }

  mapCanvas.addEventListener("mousemove", (e) => {
    const hoverEl = document.getElementById("map-hover-label");
    const d = findDeptAtEvent(e);
    if (!d) {
      hoverEl.textContent = "Survole ou clique un département";
      return;
    }
    const ds = state.distributors[d.code];
    const status = ds ? `Distributeur actif (Form. ${ds.trained}/3)` : `À recruter (${formatEuro(getDeptCost(d))})`;
    hoverEl.textContent = `${d.code} — ${d.name} : ${status}`;
  });

  mapCanvas.addEventListener("click", (e) => {
    const best = findDeptAtEvent(e);
    if (best) {
      state.selectedDept = best.code;
      renderDeptDetailAndList();
      drawFranceMap();
    }
  });

  // Boucle de simulation
  let gameStarted = false;
  let lastFrame = performance.now();
  let uiAccum = 0;
  let saveAccum = 0;

  function loop(now) {
    const dt = Math.min(0.2, (now - lastFrame) / 1000);
    lastFrame = now;

    if (!gameStarted) {
      drawFactoryScene(dt * 0.4);
      drawFranceMap();
      requestAnimationFrame(loop);
      return;
    }

    // 0. Cycle Jour / Nuit & Délai de recrutement
    state.dayTime = ((state.dayTime || 0) + dt) % (DAY_DURATION + NIGHT_DURATION);

    if (state.recruitTask) {
      state.recruitTask.remaining -= dt;
      if (state.recruitTask.remaining <= 0) {
        const task = state.recruitTask;
        state.recruitTask = null;
        if (task.type === "staff") {
          const def = STAFF_DEFS.find((s) => s.id === task.id);
          state.staff[task.id] = (state.staff[task.id] || 0) + 1;
          logEvent(`${task.label} recruté (Nv. ${state.staff[task.id]}${def && def.maxLevel ? "/" + def.maxLevel : ""}) !`, "SIÈGE");
        } else if (task.type === "dept") {
          state.distributors[task.id] = { level: 1, trained: 0, poseProgress: 0 };
          state.rep = Math.min(5.0, +(state.rep + 0.08).toFixed(2));
          logEvent(`Distributeur ${task.label} opérationnel (+★0.08) !`, "RÉSEAU");
        }
        playTone(620, 0.09, "square", 0.05);
        renderAll();
      }
    }

    // 1. Revenus récurrents iMAGI-X, souscriptions auto, salaires & logistique, prêts
    const recGain = getConnectedRecurringPerSec() * dt;
    state.cash += recGain;
    state.totalRevenue = (state.totalRevenue || 0) + recGain;
    const operatingCosts = (getTotalPayrollPerSec() + getTotalLogisticsUpkeepPerSec()) * dt;
    const actualPaid = Math.min(state.cash, operatingCosts);
    state.cash -= actualPaid;
    state.totalExpenses = (state.totalExpenses || 0) + actualPaid;

    if ((state.subscriptions || 0) < state.connectedPools) {
      const subRate = (0.04 + (state.staff.marketing || 0) * 0.025 + (state.staff.it || 0) * 0.015) * (getSatisfactionPct() / 100);
      state.subProgress = (state.subProgress || 0) + subRate * dt;
      if (state.subProgress >= 1) {
        state.subProgress = 0;
        state.subscriptions = (state.subscriptions || 0) + 1;
      }
    }

    for (let i = state.loans.length - 1; i >= 0; i--) {
      const loan = state.loans[i];
      const pay = Math.min(loan.remaining, loan.ratePerSec * dt);
      if (state.cash >= pay) {
        state.cash -= pay;
        state.totalExpenses = (state.totalExpenses || 0) + pay;
        loan.remaining -= pay;
        if (loan.remaining <= 0.5) {
          state.loans.splice(i, 1);
          state.loansPaid = (state.loansPaid || 0) + 1;
          logEvent("Un prêt bancaire est intégralement remboursé !", "BANQUE");
        }
      }
    }

    // Auto-formation réseau (si brevet R&D acquis et activé)
    if (hasUpgrade("auto_train") && state.autoTrainOn) {
      const candidates = Object.keys(state.distributors)
        .filter((c) => state.distributors[c].trained < 3)
        .sort((a, b) => state.distributors[a].trained - state.distributors[b].trained);
      if (candidates.length > 0) {
        const ds = state.distributors[candidates[0]];
        const cost = getTrainingCost(ds);
        if (state.cash >= cost * 1.5) {
          state.cash -= cost;
          state.totalExpenses = (state.totalExpenses || 0) + cost;
          ds.trained += 1;
          state.rep = Math.min(5.0, +(state.rep + 0.06).toFixed(2));
        }
      }
    }

    // 2. Production Usine de Troyes (uniquement de Jour)
    const model = POOL_MODELS.find((m) => m.id === state.selectedModel) || POOL_MODELS[0];
    if (!isNight()) {
      state.buildProgress += getFactorySpeedPerSec() * dt;
      if (state.buildProgress >= model.work) {
        finishFactoryKit(model);
      }
    }

    // 3. Livraison & Pose par les distributeurs départementaux (consomme kits + transport)
    const evt = getActiveEventDef();
    const poseEvtMult = evt && evt.poseMult ? evt.poseMult : 1;
    const seasonDemand = currentSeason().id === "winter" && hasUpgrade("heatpump") ? 1.0 : currentSeason().demandMult;
    const formateurMult = 1 + (state.staff.formateurs || 0) * 0.15;
    const commercialMult = 1 + (state.staff.commercial || 0) * 0.08;
    let transportBudget = getTransportCapacityPerSec() * dt;

    for (const code of Object.keys(state.distributors)) {
      const ds = state.distributors[code];
      const trainMult = 1 + (ds.trained || 0) * 0.35;
      ds.poseProgress += 0.085 * formateurMult * commercialMult * trainMult * seasonDemand * poseEvtMult * dt;

      if (ds.poseProgress >= 1) {
        if (state.kits >= 1 && transportBudget >= 0.01) {
          ds.poseProgress = 0;
          state.kits -= 1;
          transportBudget -= 0.01;
          const sale = getSaleValue(model);
          state.cash += sale;
          state.totalRevenue = (state.totalRevenue || 0) + sale;
          if (model.connected) state.connectedPools += 1;
          else state.classicPools += 1;
          // Gain de notoriété modulé par le % SAV, le Marketing et les événements
          const savFactor = 0.4 + 0.6 * (getSatisfactionPct() / 100);
          const evtRepMult = evt && evt.repMult ? evt.repMult : 1;
          const repGain = (0.025 + (state.staff.marketing || 0) * 0.008) * savFactor * evtRepMult;
          state.rep = Math.min(5.0, +(state.rep + repGain).toFixed(2));
        } else {
          ds.poseProgress = 1; // En attente de kit/transport depuis Troyes
        }
      }
    }

    // 4. Saisons & Mini-événements Bonus/Malus
    state.seasonTimer += dt;
    if (state.seasonTimer >= 45) {
      state.seasonTimer = 0;
      state.seasonIdx = (state.seasonIdx + 1) % SEASONS.length;
      logEvent(`Nouvelle saison : ${currentSeason().label}`, "SAISON");
    }

    if (state.activeEvent) {
      state.activeEvent.remaining -= dt;
      if (state.activeEvent.remaining <= 0) {
        state.activeEvent = null;
        state.eventCooldown = 22 + Math.random() * 15;
      }
    } else {
      state.eventCooldown -= dt;
      if (state.eventCooldown <= 0) {
        const picked = MINI_EVENTS[Math.floor(Math.random() * MINI_EVENTS.length)];
        state.activeEvent = { id: picked.id, remaining: picked.duration };
        logEvent(picked.text, picked.type.toUpperCase());
        playTone(picked.type === "bonus" ? 660 : 220, 0.1, "square", 0.04);
      }
    }

    drawFactoryScene(dt);
    drawFranceMap();

    uiAccum += dt;
    if (uiAccum >= 0.25) {
      uiAccum = 0;
      checkAchievements();
      renderHUD();
      updateQuickNetworkButtons();
      if (document.getElementById("tab-stats").classList.contains("active")) {
        renderStats();
      }
      const sig = getUiSignature();
      if (sig !== lastUiSig) {
        renderAll();
      }
    }

    saveAccum += dt;
    if (saveAccum >= 5) {
      saveAccum = 0;
      saveState();
    }

    requestAnimationFrame(loop);
  }

  // Onglets & filtres
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
      renderTutorial();
    });
  });

  document.getElementById("dept-search").addEventListener("input", renderDeptDetailAndList);
  document.getElementById("dept-filter").addEventListener("change", renderDeptDetailAndList);
  document.getElementById("btn-work").addEventListener("click", manualProduce);
  document.getElementById("btn-random-distrib").addEventListener("click", recruitRandomDept);
  document.getElementById("btn-auto-train").addEventListener("click", trainPriorityDept);
  document.getElementById("btn-batch-train").addEventListener("click", () => trainBatchDepts(5));

  document.getElementById("btn-sound").addEventListener("click", () => {
    state.soundOn = !state.soundOn;
    renderHUD();
    saveState();
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    if (confirm("Réinitialiser ta partie Magiline Troyes ?")) {
      state = createDefaultState();
      saveState();
      renderAll();
      logEvent("Nouvelle partie lancée depuis l'usine de Troyes !", "RESET");
    }
  });

  // Gains hors-ligne (iMAGI-X connecté)
  const elapsedSec = Math.min(7200, Math.max(0, (Date.now() - state.lastTick) / 1000));
  const passive = getConnectedRecurringPerSec();
  if (elapsedSec > 15 && passive > 0) {
    const gain = Math.round(elapsedSec * passive * 0.7);
    state.cash += gain;
    const dlg = document.getElementById("offline-dialog");
    document.getElementById("offline-summary").textContent =
      `Absence de ${Math.round(elapsedSec / 60)} min : ton parc connecté iMAGI-X a généré ${formatEuro(gain)} !`;
    document.getElementById("btn-close-offline").onclick = () => dlg.close();
    if (typeof dlg.showModal === "function") dlg.showModal();
  }

  // Écran Titre v1.0
  const titleScreen = document.getElementById("title-screen");
  const btnContinue = document.getElementById("btn-continue-game");
  const btnNewGame = document.getElementById("btn-new-game");
  const hasExistingSave = !!localStorage.getItem(SAVE_KEY);
  if (hasExistingSave) {
    btnContinue.classList.remove("hidden");
  }

  btnContinue.addEventListener("click", () => {
    titleScreen.classList.add("hidden");
    gameStarted = true;
    renderAll();
  });

  btnNewGame.addEventListener("click", () => {
    if (hasExistingSave && !confirm("Commencer une nouvelle partie ? La sauvegarde actuelle sera remplacée.")) return;
    state = createDefaultState();
    saveState();
    titleScreen.classList.add("hidden");
    gameStarted = true;
    renderAll();
  });

  // Export / Import Sauvegarde
  document.getElementById("btn-export-save").addEventListener("click", () => {
    saveState();
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(encoded).then(
        () => showToast("📋 Sauvegarde copiée dans le presse-papier !"),
        () => prompt("Copie ta sauvegarde :", encoded)
      );
    } else {
      prompt("Copie ta sauvegarde :", encoded);
    }
  });

  document.getElementById("btn-import-save").addEventListener("click", () => {
    const input = prompt("Colle ta sauvegarde exportée :");
    if (!input) return;
    try {
      const json = decodeURIComponent(escape(atob(input.trim())));
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed.cash !== "number") throw new Error("Format invalide");
      localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
      state = loadState();
      renderAll();
      showToast("📥 Sauvegarde importée avec succès !");
    } catch (_) {
      alert("Sauvegarde invalide ou corrompue.");
    }
  });

  // Raccourcis clavier (Espace = fabriquer kit, 1..6 = onglets)
  const TAB_KEYS = ["map", "staff", "logistics", "bank", "rd", "stats"];
  window.addEventListener("keydown", (e) => {
    if (!gameStarted) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.code === "Space") {
      e.preventDefault();
      manualProduce();
    } else if (e.key >= "1" && e.key <= "6") {
      const idx = parseInt(e.key, 10) - 1;
      if (TAB_KEYS[idx]) openTab(TAB_KEYS[idx]);
    }
  });

  window.addEventListener("beforeunload", saveState);

  renderAll();
  requestAnimationFrame(loop);
})();
