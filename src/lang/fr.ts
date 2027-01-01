/* All game texts in French, same structure as de.ts. Apostrophes are typographic (’), and the spaces that French
   puts before : ; ! ? % € and inside « » are non-breaking. tests/check.ts reports normal ones. */
import type { Texts } from './de.ts';

const fr: Texts = {
  name: 'Français',
  locale: 'fr-FR',
  money: (n) => n + ' €',
  date: { day: '2-digit', month: '2-digit', year: 'numeric' },
  percent: (n) => n + ' %',
  thousands: (n) => n + ' k',
  millions: (n) => n + '\u00a0M',

  changelog: {
    today: 'Aujourd’hui',
    yesterday: 'Hier',
    unread: 'Non lu',
    page: (n, all) => `Page ${n}\u00a0sur\u00a0${all}`,
    count: (n) => `${n} non lues`,
  },

  ui: {
    back: 'Retour',
    clockIn: 'Pointer',
    dailyShift: 'Service du jour',
    changelog: 'Quoi de neuf ?',
    newerVersions: 'Versions plus récentes',
    olderVersions: 'Versions plus anciennes',
    newVersion: 'Nouvelle version disponible',
    reload: 'Recharger',
    settings: 'Paramètres',
    on: 'Oui',
    off: 'Non',
    sound: 'Son',
    music: 'Musique',
    sounds: 'Effets sonores',
    background: 'Musique en arrière-plan',
    backgroundHint: 'Non : le son se met en pause quand le jeu n’est pas au premier plan.',
    quieter: 'Moins fort',
    louder: 'Plus fort',
    fullscreen: 'Plein écran',
    resolution: 'Résolution',
    camera: 'Caméra',
    cameraFar: 'Loin',
    cameraMedium: 'Moyenne',
    cameraNear: 'Proche',
    cameraHint:
      'Loin : tu vois la plus grande partie du bureau. Proche : tout est plus grand, mais tu repères les ennemis plus tard.',
    effects: 'Effets',
    effectsLow: 'Réduits',
    effectsFull: 'Complets',
    effectsHint: 'Réduits : sans lumières, halos ni ralenti. Utile si le jeu saccade.',
    shake: 'Tremblement de l’écran',
    quips: 'Répliques des personnages',
    dpad: 'Croix directionnelle',
    dpadHint: 'En bas à gauche de l’écran. À côté, tu peux toujours glisser le doigt.',
    copyResult: 'Copier le résultat',
    shareLabel: 'Résultat à partager',
    languageLabel: 'Langue',
    soundLabel: 'Activer ou couper le son',
    pauseLabel: 'Pause',
    bonuses: 'Bonus actuels',
    stats: 'Valeurs actuelles',
    progressLabel: 'Progression jusqu’aux prochains boss',
    intro:
      'Huit heures de bureau en huit minutes. Tiens bon jusqu’à 17:00, ensuite le Patron veut te dire deux mots.',
    controls: 'Commandes',
    move: 'Marcher',
    moveHow: 'ZQSD, flèches, manette ou glisser le doigt',
    moveKeys: ['Z', 'Q', 'S', 'D'],
    attack: 'Attaquer',
    attackHow: 'se fait tout seul',
    dodge: 'Esquiver',
    dodgeHow: 'barre d’espace, A sur la manette ou le bouton en bas à droite',
    spaceKey: 'Espace',
    ability: 'Capacité',
    abilityHow: 'E, X sur la manette ou le bouton du haut à droite.',
    bestDay: 'Meilleure journée',
    today: 'Aujourd’hui',
    office: 'Service RH',
    tabTeam: 'Équipe',
    tabLook: 'Apparence',
    tabDay: 'Journée',
    tabShop: 'Boutique',
    tabAchievements: 'Succès',
    whoWorks: 'Qui travaille aujourd’hui ?',
    whereWork: 'Où travaille-t-on ?',
    whichDay: 'Quel genre de journée ce sera ?',
    outfitTitle: 'Que vas-tu porter ?',
    looksHint:
      'Va à tout le monde et ne change que l’apparence. Certaines tenues s’obtiennent uniquement avec des succès.',
    companionTitle: 'Qui t’accompagne ?',
    companionHint:
      'Te suit partout et ne fait rien d’autre. Les compagnons s’obtiennent uniquement avec des succès.',
    chairTitle: 'Sur quoi roules-tu ?',
    chairHint:
      'Ton siège pour la roulade. Ne change que l’apparence. Les sièges spéciaux s’obtiennent uniquement avec des succès.',
    gildingTitle: 'Ton arme doit-elle briller ?',
    gildingHint:
      'Ne se voit que sur l’arme de départ au rang 3, donc pas pendant le service du jour. L’or s’obtient uniquement avec des succès.',
    titleTitle: 'Quel titre portes-tu ?',
    titleHint:
      'Il figure sur ton badge sous ton nom et ne change rien d’autre. Les titres s’obtiennent uniquement avec des succès.',
    floorHint:
      'À acheter une fois, à poser à n’importe quel étage. Ne change que l’apparence. Certains sols s’obtiennent uniquement avec des succès.',
    stress: 'Stress',
    lessStress: 'Moins de stress',
    moreStress: 'Plus de stress',
    stressHint:
      'Chaque niveau renforce autant les ennemis. Certains apportent en plus un effet spécial qui reste. Une victoire ouvre le suivant, séparément à chaque étage.',
    goalTitle: 'Objectif de performance',
    packing: 'Liste de bagages',
    choosePacking: 'Choisir les armes',
    stakeLabel: 'Mise',
    shop: 'Boutique du bureau',
    statistics: 'Statistiques',
    statisticsDetails: 'Où et avec qui tu gagnes',
    foesDetails: 'Qui tu croises et où',
    foesHint:
      'Tant que tu n’as jamais vaincu un ennemi, tu n’en vois que l’ombre. Les valeurs sont celles de 09:00 lors d’une journée normale sans stress, et les ennemis normaux deviennent plus coriaces chaque heure. Une vitesse de 100 % correspond à la vitesse de base de ton personnage.',
    marathon: 'Marathon des boss',
    marathonIntro:
      'Vingt-neuf boss à la suite, et personne d’autre. L’ascenseur t’emmène d’étage en étage. Tes achats comptent. Journée et objectif de performance ne s’appliquent pas ici, et le stress se règle à part.',
    week: 'Semaine de travail',
    weekIntro:
      'Cinq journées courtes à la suite, du lundi au vendredi. Tu gardes tes armes, ton niveau et ta santé, et chaque jour à 17:00 un boss débarque. Ensuite, tu choisis l’étage du lendemain. Tes achats comptent. Journée, stress et objectif de performance ne s’appliquent pas ici.',
    ranking: 'Classement',
    rankingHint:
      'Choisis un nom, et chaque service du jour que tu commences à partir de maintenant compte. Tout le monde peut voir ton nom et ton meilleur résultat du jour.',
    transfer: 'Emporter ta partie',
    transferGive:
      'Copie ce code et colle-le ici sur l’autre appareil. Garde-le pour toi : il contient aussi ton nom au classement. Sur iPhone et iPad, l’application de l’écran d’accueil a sa propre partie, séparée de Safari.',
    transferTake: 'Tu as un code d’un autre appareil ? Colle-le ici.',
    ownCode: 'Ton code',
    pastedCode: 'Coller un code',
    takeCode: 'Utiliser ce code',
    playerName: 'Ton nom',
    rename: 'Changer de nom',
    legal: 'Confidentialité et mentions légales',
    imprint: 'Mentions légales',
    dailyIntro:
      'Aujourd’hui, le service est le même pour tout le monde. Les achats ne comptent pas, mais toutes les armes sont disponibles. À partir de 17:00, seuls les boss et une victoire rapide rapportent des points.',
    decline: 'Refuser',
    accept: 'Accepter',
    callFrom: 'Au téléphone\u00a0: le patron',
    callTask: 'Mission',
    callReward: 'Récompense',
    pauseTitle: 'Pause café',
    pauseText: 'Les dossiers attendent patiemment.',
    resume: 'Reprendre le travail',
    quit: 'Abandonner la journée',
    watchCredits: 'Voir le générique',
    skipCredits: 'Touche ou écran : passer',
    overtime: 'Faire des heures sup',
  },

  settings: {
    resolution: (width, height) =>
      width + ' × ' + height + ' pixels. Moins, c’est plus flou, mais plus fluide.',
    fullscreenFailed:
      'Le navigateur n’autorise le plein écran qu’avec la souris, le doigt ou le clavier.',
  },
  title: {
    office: (money) => 'Service RH (' + money + ')',
    noBest: 'aucune pour l’instant',
    best: (won, clock, kills) => (won ? 'terminée, ' : clock + ', ') + kills + ' traités',
  },
  hud: {
    level: (level) => 'Niveau ' + level,
    kills: (kills) => kills + ' traités',
    weapons: 'Armes',
    gear: 'Équipement',
    extras: 'Petits bonus',
    /* Stamp on a super weapon, short */
    promoted: 'Promue',
  },
  /* Sidebar when picking and pausing */
  equipment: {
    none: 'Aucun pour l’instant. Ils viennent de l’équipement, de la boutique et de ton personnage.',
    title: (name, level) => name + ', ' + level,
    promoted: 'Promotion obtenue',
    damage: (n) => 'Dégâts par coup : ' + n,
    damagePerSecond: (n) => 'Dégâts par seconde : ' + n,
    count: (n) => 'Nombre : ' + n,
    promotion: (gear) => 'Promotion possible après le niveau 5 avec « ' + gear + ' ».',
    perLevel: (text) => 'Par niveau : ' + text,
    /* how often a small bonus was picked */
    times: (n) => n + '×',
    eachTime: (text) => 'À chaque fois : ' + text,
  },
  messages: {
    find: (name) =>
      'Matériel à proximité : ' + name + ' ! Place-toi dans le cercle pour le ramasser.',
    achievement: (name, reward) => 'Succès « ' + name + ' » : ' + reward,
    unlocked: (weapon) => 'Nouvelle arme disponible : ' + weapon + ' !',
    look: (name, money) => 'Nouveau : ' + name + ', et une prime de ' + money + ' !',
    title: (name, money) => 'titre « ' + name + ' », et une prime de ' + money + ' !',
    memento: (name, money) => 'souvenir « ' + name + ' », et une prime de ' + money + ' !',
    bonus: (money) => 'Prime de ' + money + ' !',
    evolved: (name, evolved) => 'Promotion ! ' + name + ' → ' + evolved,
    sicknote: 'Arrêt maladie déposé. On continue !',
    overtime: (clock) => 'Heures sup : ' + clock + '. Personne ne te dira merci.',
    newCharacter: (name) => 'Dans l’équipe désormais : ' + name + ' !',
  },
  offers: {
    levelUp: (level) => 'Niveau ' + level + ' : fais ton choix',
    flextime: 'Horaires flexibles : choisis en avance',
    parcel: 'Courrier interne pour toi',
    newWeapon: 'Nouvelle arme',
    newGear: 'Nouvel équipement',
    /* stamp on the card of something new */
    fresh: 'Nouveau',
    level: (n) => 'Niveau ' + n,
    evolution: 'Promotion !',
    instant: 'Immédiat',
    extra: 'Petit bonus',
    sandwich: 'Sandwich',
    sandwichText: (n) => 'Rend ' + n + ' points de vie.',
    neededFor: (weapon) => 'Nécessaire à la promotion de « ' + weapon + ' ».',
    /* names: the weapons that benefit, or the one that causes the status */
    causes: {
      stuck: (names) => 'Les ennemis collés subissent 25 % de dégâts en plus de : ' + names + '.',
      scalded: (names) =>
        'Ébouillante les ennemis. Ils subissent alors 25 % de dégâts en plus de : ' + names + '.',
      confused: (names) =>
        'Embrouille les ennemis. Ils subissent alors 25 % de dégâts en plus de : ' + names + '.',
      dazzled: (names) =>
        'Les ennemis éblouis subissent 25 % de dégâts en plus de : ' + names + '.',
      wet: (names) =>
        'Mouille les ennemis. Ils glissent alors plus loin quand on les pousse et subissent 25 % de dégâts en plus de : ' +
        names +
        '.',
      stunned: (names) =>
        'Étourdit brièvement les ennemis. Ils subissent alors 25 % de dégâts en plus de : ' +
        names +
        '.',
      marked: (names) =>
        'Marque les ennemis. Les coups critiques sont alors plus probables et ils subissent 25 % de dégâts en plus de : ' +
        names +
        '.',
      drowsy: (names) =>
        'Endort à moitié les ennemis. Ils te blessent alors moins et subissent 25 % de dégâts en plus de : ' +
        names +
        '.',
    },
    benefits: {
      stuck: (names) => '25 % de dégâts en plus aux ennemis collés (' + names + ').',
      scalded: (names) => '25 % de dégâts en plus aux ennemis ébouillantés (' + names + ').',
      confused: (names) => '25 % de dégâts en plus aux ennemis embrouillés (' + names + ').',
      dazzled: (names) => '25 % de dégâts en plus aux ennemis éblouis (' + names + ').',
      wet: (names) => '25 % de dégâts en plus aux ennemis mouillés (' + names + ').',
      stunned: (names) => '25 % de dégâts en plus aux ennemis étourdis (' + names + ').',
      marked: (names) => '25 % de dégâts en plus aux ennemis marqués (' + names + ').',
      drowsy: (names) => '25 % de dégâts en plus aux ennemis somnolents (' + names + ').',
    },
    reroll: (n) => 'Mélanger (reste ' + n + ')',
    veto: (n) => 'Écarter (reste ' + n + ')',
    cancelVeto: 'Ne rien écarter',
    strike: 'Que ne veux-tu plus voir aujourd’hui ?',
  },
  /* Small bonuses for when there is nothing else left */
  extras: {
    praise: {
      name: 'Bon point',
      text: (n) => n + ' % de dégâts en plus.',
      total: (n) => 'Au total, ' + n + ' %.',
    },
    shortcut: {
      name: 'Raccourci',
      text: (n) => 'Tu marches ' + n + ' % plus vite.',
      total: (n) => 'Au total, ' + n + ' %.',
    },
    cookie: {
      name: 'Cookie réconfortant',
      text: (n) => n + ' points de vie en plus.',
      total: (n) => 'Au total, ' + n + '.',
    },
    powerbar: {
      name: 'Barre énergétique',
      text: (n) => 'Les armes rechargent ' + n + ' % plus vite.',
      total: (n) => 'Au total, ' + n + ' %.',
    },
    clover: {
      name: 'Trèfle à quatre feuilles',
      text: (n) => n + ' % de chances en plus de coup critique.',
      total: (n) => 'Au total, ' + n + ' %.',
    },
    breeze: {
      name: 'Bol d’air',
      text: (n) => 'Rend ' + n + ' point de vie par seconde.',
      total: (n) => 'Au total, ' + n + '.',
    },
    priority: {
      name: 'Priorité absolue',
      text: (n) => n + ' % de dégâts en plus aux boss.',
      total: (n) => 'Au total, ' + n + ' %.',
    },
  },
  office: {
    /* where long words in the names of the characters may break on the small tiles */
    breaks: 'Informati|cienne Techni|cienne Dévelop|peur',
    today: (choice) => 'Aujourd’hui : ' + choice,
    /* what has been achieved with a character */
    progress: { stress: 'Stress', days: 'Journées', tier: 'Rang de l’arme', seminars: 'Stages' },
    /* highest stress level that can be chosen, on the card of a floor */
    stressUnlocked: 'Stress débloqué',
    progressHint:
      'Le stress et les journées ne comptent pas le service du jour. Ils se débloquent pour tous les personnages à la fois.',
    locked: 'Verrouillé',
    onDuty: 'En poste aujourd’hui',
    choose: 'Choisir',
    needsAchievement: (name) => 'Obtiens d’abord le succès « ' + name + ' ».',
    tasks: {
      promote: (weapon) => 'Obtiens la promotion de « ' + weapon + ' ».',
      win: (weapon) => 'Obtiens la promotion de « ' + weapon + ' » et survis à la journée.',
    },
    surviveDay: (day) => 'Survis d’abord à « ' + day + ' ».',
    dayReward: (day, money) => 'journée « ' + day + ' » et ' + money,
    normalPay: 'Salaire normal',
    morePay: (n) => n + ' % de salaire en plus',
    perLevel: ' par niveau',
    total: (now, next) => 'Actuellement ' + now + (next ? ', puis ' + next : ''),
    levelOf: (n, max) => 'Niveau ' + n + ' sur ' + max,
    buy: (name) => 'Acheter : ' + name,
    full: 'Au maximum',
    achievements: (n, max) => 'Succès (' + n + ' sur ' + max + ')',
    done: 'Obtenu : ',
    reward: 'Récompense : ',
    weaponWithGear: (weapon, gear) => weapon + ' avec ' + gear,
  },
  /* Seminars of the characters, see src/game/seminars.ts */
  seminars: {
    title: 'Stages',
    recharge: (n) => 'Se recharge en ' + n + ' secondes',
    level: (n) => 'Niveau ' + n,
    faster: (now, before) => 'Se recharge en ' + now + ' secondes au lieu de ' + before + '.',
    longer: (now, before) => 'Dure ' + now + ' secondes au lieu de ' + before + '.',
    hint: 'Les stages améliorent la capacité spéciale de ce personnage. Ils ne comptent pas dans le service du jour.',
    booked: 'Terminé',
    locked: 'Seulement après une victoire avec ce personnage',
    better: {
      barista: (now, before) => now + ' flaques au lieu de ' + before + '.',
      developer: (now, before) =>
        'Ensuite, tu es invulnérable ' + now + ' secondes au lieu de ' + before + '.',
      intern: (now, _before) =>
        'Les trombones attirés rapportent ' + now + ' % d’expérience en plus.',
      it: (now, _before) =>
        'Ensuite, toutes les armes se rechargent deux fois plus vite pendant ' + now + ' secondes.',
      apprentice: (now, before) => now + ' roulades d’affilée au lieu de ' + before + '.',
      designer: (now, _before) => 'Le passage est ' + now + ' % plus large.',
      doctor: (now, before) => 'Soigne ' + now + ' % de ta vie au lieu de ' + before + ' %.',
    },
    special: {
      hero: 'Tu ne marches plus au ralenti.',
      barista: 'Dans tes propres flaques, tu guéris lentement.',
      janitor: 'Les ennemis immobilisés subissent 30 % de dégâts en plus.',
      developer: 'Une copie reste un instant là où tu étais et attire les ennemis.',
      receptionist:
        'À la fermeture de la salle d’attente, tous ceux qui y sont encore assis subissent des dégâts.',
      retiree: 'Les ennemis qui se cognent entre eux pendant ce temps subissent des dégâts.',
      intern: 'Pendant 5 secondes de plus, les nouveaux trombones volent aussi vers toi.',
      accountant: (n) =>
        'Les ennemis vaincus près de toi pendant ce temps comptent double pour ton salaire, jusqu’à ' +
        n +
        ' par service.',
      it: 'Les projectiles disparus frappent ceux qui les ont lancés.',
      lead: 'Les ennemis vaincus par d’autres rapportent 50 % d’expérience en plus.',
      apprentice: 'Chaque roulade pousse les ennemis sur le côté.',
      gardener: 'Les lianes empoisonnent ceux qu’elles retiennent.',
      student: 'Chaque ennemi vaincu prolonge un peu l’effet, de 3 secondes au plus.',
      projectlead: 'Quand la cible tombe, tous les ennemis à côté subissent des dégâts.',
      technician:
        'Les ennemis gelés éclatent quand ils sont vaincus, ce qui blesse et ralentit leurs voisins.',
      designer: 'Le passage reste 5 secondes et ralentit ceux qui le traversent.',
      cleaner: 'Les ennemis qui glissent contre un meuble subissent des dégâts.',
      doctor: 'Le surplus de soin te protège des dégâts pendant 8 secondes.',
      guard: 'Les ennemis éblouis laissent parfois tomber un trombone de plus.',
      salesrep: 'Tu choisis entre deux armes au lieu d’en recevoir une au hasard.',
    },
  },
  /* Workshop: variants of the starting weapon */
  tiers: {
    title: (weapon) => 'Rang de l’arme : ' + weapon,
    hint: 'Le matériel renforce l’arme de départ de ce personnage, quelle que soit la variante. Cela ne compte pas dans le service du jour.',
    now: (n) => (n ? 'Maintenant : rang ' + n : 'Maintenant : aucun rang'),
    none: 'Pas encore renforcée.',
    next: (n) => 'Ensuite : rang ' + n,
    have: (have, need) => have + ' sur ' + need,
    buy: 'Améliorer',
    full: (n) => 'Rang maximal (' + n + ')',
    /* what the highest tier adds */
    effects: {
      stapler:
        'Une agrafe sur dix cloue un ennemi sur place pendant 1,5 seconde. Les boss subissent plutôt le double de dégâts.',
      mugs: 'Toutes les 8 secondes, les tasses s’écartent largement une fois.',
      punch: 'Un ennemi vaincu par les confettis éclate en six nouveaux morceaux.',
      spill: 'Un ennemi vaincu dans une flaque en laisse brièvement une petite.',
      chair: 'Chaque rebond ajoute 20 % de dégâts.',
      mail: 'Une vague sur cinq est suivie d’une seconde avec la moitié des dégâts.',
      laser: 'Toutes les 5 secondes, le rayon embrouille : un ennemi touché erre un instant.',
      rubberband: 'Le dernier saut inflige le triple de dégâts.',
      plant: 'Un ennemi dévoré sur dix rend 1 point de vie.',
      blaster: 'Une rafale sur quatre a deux fois plus de fléchettes.',
      briefcase: 'Chaque ennemi touché à l’aller ajoute 5 % de dégâts au retour, 60 % au maximum.',
      sticky: 'Quand un pense-bête élimine un ennemi, un nouveau s’envole vers un voisin.',
      fan: 'Une bourrasque sur quatre gèle brièvement les ennemis. La climatisation les gèle plus longtemps.',
      duck: 'Un couinement sur cinq porte presque deux fois plus loin.',
      pen: 'Une fois sur dix, la traînée inflige le triple de dégâts.',
      mop: 'Un coup sur quatre fait le tour complet. Le sol mouillé de la cireuse dure plus longtemps.',
      bell: 'Un lancer sur trois sonne et éclate une fois de plus.',
      syringe: 'Un tir sur six est un rappel : double dégâts et quatre fois plus de soins.',
      flashlight:
        'Un coup sur huit est en pleins phares : il porte bien plus loin et inflige le double de dégâts.',
      typewriter: 'Une ligne sur trois a son double au carbone : chaque lettre part deux fois.',
    },
  },
  storage: {
    title: 'Matériel',
    hint: 'Les boss en laissent derrière eux et, trois fois par jour, il en traîne quelque part : reste un instant dans le cercle. Tu le gardes même si tu perds. Il sert à renforcer tes armes de départ. Pas dans le service du jour ni dans le marathon des boss.',
    stamp: (one, two) => 'Boss finaux à partir de ' + one + ', deux à partir de ' + two,
    trader:
      'Le marchand de matériel te vend aussi ce que tu as déjà trouvé une fois. Chaque pièce double le prix de ce matériel, chaque service d’au moins trois minutes le divise à nouveau par deux. Il n’a pas de tampons en or.',
    buy: (name, price) => 'Acheter une pièce de ' + name + ' pour ' + price,
  },
  materials: {
    clips: 'Trombones',
    cable: 'Câble en cuivre',
    steel: 'Acier inoxydable',
    tape: 'Ruban adhésif',
    wax: 'Cire à cacheter',
    goldleaf: 'Feuilles d’or',
    oil: 'Huile moteur',
    goldstamp: 'Tampons en or',
  },
  packing: {
    hint: (n) =>
      (n === 1
        ? 'Une arme peut rester à la maison. Elle ne te sera pas proposée de la journée.'
        : 'Jusqu’à ' +
          n +
          ' armes peuvent rester à la maison. Elles ne te seront pas proposées de la journée.') +
      ' Ne compte pas dans le service du jour.',
    locked: (n) => 'S’ouvre dès que tu as débloqué ' + n + ' armes.',
    atHome: (names) => 'Reste à la maison : ' + names,
    none: 'Tout vient avec toi.',
    count: (n, max) => n + ' sur ' + max + ' à la maison',
    packed: 'Dans le sac',
    home: 'Reste à la maison',
    own: 'Ton arme de départ',
  },
  workshop: {
    title: (weapon) => 'Atelier : ' + weapon,
    hint: 'Chaque variante se joue autrement, mais reste à peu près aussi forte. Elle ne vaut que pour ta propre arme de départ, pas dans le service du jour.',
    locked: (character) =>
      'Ouvre dès que tu survis à une journée avec ce personnage : ' + character + '.',
    active: 'Prête à servir',
    closed: 'Fermé',
    share: (n, unit) => n + ' % ' + unit,
  },
  variants: {
    heavyduty: {
      name: 'Agrafeuse grande capacité',
      text: 'Lente, mais chaque agrafe traverse des rangées entières.',
    },
    plier: { name: 'Pince agrafeuse', text: 'Tire vite, mais les agrafes sont faibles.' },
    espresso: { name: 'Tasses à expresso', text: 'Tournent vite et tout près de toi.' },
    jumbo: { name: 'Mugs géants', text: 'Tournent lentement en large cercle et frappent fort.' },
    singlehole: {
      name: 'Perforatrice un trou',
      text: 'Un jet étroit de confettis qui va loin. Vise bien !',
    },
    confetti: {
      name: 'Canon à confettis',
      text: 'Projette des confettis dans toutes les directions.',
    },
    ristretto: { name: 'Ristretto', text: 'Petites flaques, mais très chaudes.' },
    filter: { name: 'Café filtre', text: 'Grandes flaques qui durent longtemps et brûlent peu.' },
    stool: { name: 'Tabouret à roulettes', text: 'Petit et agile, il rebondit sans arrêt.' },
    wing: { name: 'Fauteuil à oreilles', text: 'Grand et lent, il dégage toute une allée.' },
    urgent: { name: 'E-mail urgent', text: 'De petites ondes de choc coup sur coup.' },
    newsletter: { name: 'Newsletter', text: 'Rare, mais elle touche presque tout le monde.' },
    pointer: { name: 'Baguette de tableau', text: 'Un rayon court qui frappe fort.' },
    crossline: {
      name: 'Laser en croix',
      text: 'Deux fois plus de rayons, chacun un peu plus faible.',
    },
    canning: { name: 'Joint de bocal', text: 'Saute moins souvent, mais frappe fort.' },
    hairtie: { name: 'Chouchou', text: 'Traverse toute la foule, mais frappe moins fort.' },
    cactus: { name: 'Cactus', text: 'Pique tout ce qui se tient juste à côté.' },
    ivy: { name: 'Lierre', text: 'Va loin, mais mord moins d’ennemis à la fois.' },
    precision: {
      name: 'Blaster de précision',
      text: 'Vise tout seul l’ennemi le plus proche, par rafales plus courtes.',
    },
    bouncy: {
      name: 'Blaster rebondissant',
      text: 'Les fléchettes rebondissent longtemps entre les ennemis.',
    },
    hardshell: { name: 'Valise rigide', text: 'Grosse et lourde, mais elle ne vole pas loin.' },
    laptop: { name: 'Sacoche d’ordinateur', text: 'Légère, elle vole loin et souvent.' },
    flipchart: { name: 'Feuilles de paperboard', text: 'Rares, mais elles éclatent en grand.' },
    flags: { name: 'Marque-pages', text: 'Beaucoup de petits papiers qui éclatent plus vite.' },
    handheld: {
      name: 'Ventilateur de poche',
      text: 'Souffle faiblement, mais presque sans arrêt.',
    },
    windmachine: { name: 'Machine à vent', text: 'De rares rafales qui balaient toute la pièce.' },
    ducklings: { name: 'Canetons', text: 'Deux fois plus, mais encore tout petits.' },
    giantduck: { name: 'Canard géant', text: 'S’approche et couine rarement, mais très fort.' },
    fineliner: { name: 'Feutre fin', text: 'Un trait mince qui fait vraiment mal.' },
    broadbrush: { name: 'Pinceau large', text: 'Une large traînée qui sèche un peu plus vite.' },
    broom: { name: 'Balai', text: 'Porte plus loin et écarte les ennemis avec force.' },
    duster: { name: 'Plumeau', text: 'Deux fois plus rapide, mais il chatouille surtout.' },
    cowbell: { name: 'Cloche de vache', text: 'Sonne moins souvent, mais tout l’étage l’entend.' },
    bikebell: { name: 'Sonnette de vélo', text: 'Sonne brièvement et éclate plus tôt.' },
    insulinpen: {
      name: 'Stylo à insuline',
      text: 'Pique deux fois plus souvent, mais tout doucement.',
    },
    horsesyringe: {
      name: 'Seringue pour chevaux',
      text: 'Rare, énorme et traverse beaucoup d’ennemis.',
    },
    headlamp: {
      name: 'Lampe frontale',
      text: 'Éclaire largement ce qui est tout près devant toi.',
    },
    longtorch: { name: 'Lampe longue', text: 'Un faisceau étroit qui porte loin et brûle fort.' },
    portable: {
      name: 'Machine portative',
      text: 'Petite et légère. Tape presque deux fois plus vite, mais en douceur.',
    },
    golfball: {
      name: 'Machine à boule',
      text: 'Tape lentement, mais chaque lettre traverse et fait mouche.',
    },
  },
  /* Statistics about the runs played */
  statistics: {
    hint: (limit, clock) =>
      'Parties gagnées, enregistrées sur cet appareil uniquement, au maximum les ' +
      limit +
      ' dernières. Abandonner la journée compte comme une défaite, sauf avant ' +
      clock +
      '.',
    none: 'Aucune partie jouée pour l’instant. Le service du jour est compté à part.',
    total: (rounds, wins, share) =>
      (rounds === 1 ? '1 partie jouée' : rounds + ' parties jouées') +
      ', ' +
      wins +
      (wins === 0 || wins === 1 ? ' gagnée (' : ' gagnées (') +
      share +
      ').',
    wins: (wins, rounds, share) => wins + ' sur ' + rounds + ' (' + share + ')',
    upgrades: 'Améliorations achetées',
    upgradeLevels: (from, to) =>
      from === 0
        ? 'Aucune'
        : to
          ? 'De ' + from + ' à ' + to + ' niveaux'
          : from + ' niveaux ou plus',
    attempts: 'Toutes les tentatives',
  },
  /* Overview of enemies per floor */
  foeOverview: {
    title: (n, max) => 'Ennemis (' + n + ' sur ' + max + ' vaincus)',
    progress: (n, max) => n + ' sur ' + max,
    unknown: '???',
    unknownText: 'Encore jamais vaincu.',
    health: 'Vie',
    damage: 'Dégâts',
    speed: 'Vitesse',
    xp: 'Expérience',
    from: 'Dès',
    count: (n, number) => 'Vaincu ' + number + ' fois',
    notHere: 'Pas encore vaincu ici',
  },
  /* Outfits, floor coverings, companions, chairs and gilding */
  looks: {
    floorTitle: (place) => 'Quel sol poser ici ? (' + place + ')',
    active: {
      outfit: 'Porté',
      floor: 'Posé',
      companion: 'T’accompagne',
      chair: 'Choisi',
      gilding: 'Utilisé',
      title: 'Sur ton badge',
    },
    earn: (name) => 'Succès « ' + name + ' »',
    /* in the list of achievements */
    reward: {
      outfit: (name, money) => 'tenue « ' + name + ' » et ' + money,
      floor: (name, money) => 'sol « ' + name + ' » et ' + money,
      companion: (name, money) => 'compagnon « ' + name + ' » et ' + money,
      chair: (name, money) => 'siège « ' + name + ' » et ' + money,
      gilding: (name, money) => '« ' + name + ' » et ' + money,
      title: (name, money) => 'titre « ' + name + ' » et ' + money,
      memento: (name, money) => 'souvenir « ' + name + ' » et ' + money,
    },
    outfit: {
      none: 'Tenue de travail',
      headband: 'Cravate autour de la tête',
      partyhat: 'Chapeau de fête',
      shades: 'Lunettes de soleil',
      santahat: 'Bonnet de Noël',
      propeller: 'Casquette à hélice',
      cape: 'Cape de héros',
      wizardhat: 'Chapeau de magicien',
      crown: 'Couronne',
      mothwings: 'Ailes de mite',
      hardhat: 'Casque de chantier',
      cablescarf: 'Écharpe de câbles',
      golfcap: 'Casquette de golf',
      peakedcap: 'Casquette de gardien',
      flames: 'Cheveux en feu',
      mortarboard: 'Toque de diplômé',
    },
    floor: {
      none: 'D’origine',
      parquet: 'Parquet',
      chess: 'Damier',
      lawn: 'Gazon',
      playrug: 'Tapis de jeu',
      stars: 'Moquette de cinéma',
      confetti: 'Sol à confettis',
      tiles: 'Carrelage de la cantine',
      asphalt: 'Asphalte',
      redcarpet: 'Tapis rouge',
    },
    companion: {
      none: 'Personne',
      cat: 'Chat de bureau',
      pottedplant: 'Plante en pot à pattes',
      ghost: 'Fantôme de bureau',
    },
    chair: {
      none: 'Chaise de bureau',
      officestool: 'Tabouret de bureau',
      executivechair: 'Fauteuil de direction',
      shoppingcart: 'Caddie',
      flamechair: 'Chaise de bureau enflammée',
    },
    gilding: {
      none: 'Sans or',
      goldweapon: 'Arme en or',
      goldshots: 'Arme et projectiles en or',
    },
    title: {
      none: 'Aucun titre',
      healthy: 'Santé de fer',
      fireproof: 'À l’épreuve du feu',
      teamplayer: 'Esprit d’équipe',
      onfumes: 'Au bout du rouleau',
      selfmade: 'À la force du poignet',
      frugal: 'Minimaliste',
      unshaken: 'Résistance au stress',
      fixture: 'Fidèle au poste',
      versatile: 'Mouton à cinq pattes',
    },
    /* on the shelf of the start screen */
    mementos: (n, all) => 'Souvenirs : ' + n + ' sur ' + all,
    memento: {
      paperball: 'Page froissée',
      coffeepot: 'Cafetière',
      topmarks: 'Mention très bien encadrée',
      plug: 'Prise électrique',
      can: 'Canette',
      capsule: 'Capsule du pneumatique',
      handwheel: 'Volant du rayonnage',
      padlock: 'Cadenas',
      shreds: 'Bocal de lamelles',
      flipchart: 'Petit paperboard',
      coinstack: 'Pile de pièces',
      towhook: 'Crochet de dépannage',
    },
  },
  /* Performance target: stake on a target before the workday */
  goal: {
    hint: 'Mise de l’argent sur un objectif pour ta prochaine journée. Si tu l’atteins et survis à la journée, tu récupères le double. Sinon la mise est perdue, même si tu abandonnes ou fermes la page.',
    tooPoor: (money) => 'Il te faut au moins ' + money + ' pour ça.',
    none: 'Pas d’objectif',
    noneText: 'Travailler, tout simplement.',
    stake: 'Mise',
    choice: (name, money) => 'objectif « ' + name + ' » pour ' + money,
    started: (name, text) => 'Objectif « ' + name + ' » : ' + text,
    failed: (name) => 'Objectif « ' + name + ' » manqué.',
    current: (name, text) => 'Objectif « ' + name + ' » : ' + text,
    progress: (n, limit) => 'Pour l’instant, ' + n + ' sur ' + limit + '.',
    quitHint: (money) => 'Si tu abandonnes, tu perds ' + money + '.',
    result: (done, money) => (done ? 'atteint, ' : 'manqué, ') + money,
  },
  goals: {
    weapons: {
      name: 'Voyager léger',
      text: (n, gear) =>
        n === 1
          ? 'Au maximum une arme.'
          : 'Au maximum ' + n + ' armes, choisir un équipement ' + gear + ' fois au maximum.',
    },
    gear: {
      name: 'Coupes budgétaires',
      text: (n) => 'Choisir un équipement ' + n + ' fois au maximum.',
    },
    health: {
      name: 'Rester en forme',
      text: (n) => 'Ne jamais descendre sous ' + n + ' points de vie.',
    },
    early: {
      name: 'Partir à l’heure',
      text: (clock) => 'Vaincre le dernier boss avant ' + clock + '.',
    },
    promotions: {
      name: 'Vague de promotions',
      text: (n) => 'Obtenir la promotion de ' + n + ' armes.',
    },
  },
  daily: {
    date: 'Date',
    character: 'Personnage',
    traits: 'Particularités',
    place: 'Lieu de travail',
    day: 'Journée',
    best: 'Ton record du jour',
    points: (n) => n + ' points',
    noBest: 'aucun pour l’instant',
    start: 'Prendre son service',
    retry: 'Réessayer',
    copied: 'Copié',
    copyFailed: 'Le texte est sélectionné, copie-le toi-même',
  },
  /* Leaderboard of the daily shift */
  ranking: {
    join: 'Participer',
    save: 'Enregistrer',
    playingAs: (name) => 'Tu joues sous le nom de ' + name + '.',
    leave: 'Me supprimer',
    leaveSure: 'Vraiment tout supprimer ?',
    loading: 'Chargement…',
    sending: 'envoi en cours…',
    notCounted: 'non compté',
    notSent: 'non compté, pas de connexion',
    place: (rank, total) => 'Place ' + rank + ' sur ' + total,
    total: (n, total) => total + (n === 1 ? ' participant' : ' participants') + ' pour l’instant.',
    empty: 'Personne ne participe encore aujourd’hui.',
    suggestion: (n) => 'Collègue ' + n,
    errors: {
      name: 'De 2 à 16 caractères, s’il te plaît : lettres, chiffres, espaces, points et tirets.',
      limit: 'Trop de demandes d’un coup. Réessaie dans quelques minutes.',
      offline: 'Le classement est injoignable pour le moment.',
    },
  },
  /* Keep in step with what server/ really stores, see planning/phase-007-leaderboard.md */
  transfer: {
    copy: 'Copier le code',
    copied: 'Copié',
    wrong: 'Ce code est faux ou incomplet. Copie-le encore une fois en entier.',
    replace:
      'Il y a déjà une carrière sur cet appareil. Elle sera perdue si tu utilises le code. L’utiliser quand même ?',
  },
  move: {
    title: 'Ton bureau a déménagé',
    text: 'Le jeu a maintenant sa propre adresse. Ta carrière, tes réglages et ta place au classement te suivent.',
    moved: 'Tu as déjà déménagé. Le jeu continue à la nouvelle adresse.',
    fresh: 'Le jeu a maintenant sa propre adresse.',
    go: 'Faire les cartons et déménager',
    plain: 'Vers le jeu',
    again: 'Emporter encore une fois cette partie',
    app: 'Tu as installé le jeu comme application ? Installe-le de nouveau à la nouvelle adresse, puis supprime l’ancienne application. Sur iPhone et iPad, la carrière n’arrive que dans Safari. Fais-la passer dans l’application avec « Emporter ta partie » dans les paramètres.',
    replace: 'Il y a déjà une carrière ici. Faut-il la remplacer par celle de l’ancienne adresse ?',
    imprint: 'Mentions légales',
    privacy: 'Confidentialité',
  },
  legal: {
    missing: 'Les informations sont injoignables pour le moment.',
    privacy: [
      {
        title: 'En bref',
        text: 'Ta sauvegarde reste dans ton navigateur. Ton nom et tes résultats ne sont enregistrés sur un serveur que si tu participes au classement. Il n’y a ni cookies, ni publicité, ni suivi. La personne responsable figure dans les mentions légales.',
      },
      {
        title: 'À l’ouverture du jeu',
        text: 'La page se trouve sur un serveur de Hetzner Online GmbH en Finlande. Ton navigateur transmet des données techniques comme ton adresse IP pour que la page puisse s’afficher. Aucun journal d’accès n’est conservé. À l’ancienne adresse enr-beck.github.io, c’est GitHub Pages, un service de GitHub Inc. aux États-Unis, qui traite ces données. La base est l’intérêt légitime à un fonctionnement sûr (art. 6, par. 1, point f du RGPD).',
      },
      {
        title: 'Dans ton navigateur',
        text: 'La sauvegarde, les réglages, la langue et la clé du classement se trouvent dans le stockage de ton navigateur. Le jeu en a besoin pour fonctionner. Si tu effaces les données de cette page dans le navigateur, elles disparaissent. Quand tu déménages depuis l’ancienne adresse, elles se trouvent dans une partie du lien que ton navigateur n’envoie à aucun serveur.',
      },
      {
        title: 'Classement',
        text: 'La participation est volontaire et repose sur ton consentement (art. 6, par. 1, point a du RGPD). Sont enregistrés ton nom, une empreinte irréversible de ta clé et, pour chaque service, le temps, les ennemis, la victoire, les points et le moment. Le nom, les points, le temps, les ennemis et la victoire sont publics. Le serveur est exploité par Hetzner Online GmbH en Finlande. Ton adresse IP ne reste que peu de temps en mémoire, pour bloquer les demandes trop nombreuses.',
      },
      {
        title: 'Pendant combien de temps',
        text: 'Les résultats sont supprimés après 90 jours, les noms sans résultats aussi. Avec « Me supprimer » dans le classement, tu supprimes tout immédiatement et retires ton consentement. Les données disparaissent des sauvegardes quotidiennes du serveur au bout d’une semaine environ, et de leurs copies chiffrées sur un ordinateur de l’exploitant après 14 jours.',
      },
      {
        title: 'Tes droits',
        text: 'Tu peux demander l’accès à tes données, leur rectification, leur suppression, leur limitation et leur transfert, et t’opposer au traitement. Écris à l’adresse des mentions légales. Tu peux aussi déposer une réclamation auprès d’une autorité de protection des données.',
      },
    ],
  },
  /* Boss marathon */
  marathon: {
    floor: (name) => 'Prochain arrêt : ' + name + '.',
    won: 'Toute la direction, réglée !',
    wonText: 'Vingt-neuf boss d’affilée. Il ne reste plus personne pour te donner du travail.',
    lost: (n, max) => 'Burn-out au boss ' + n + ' sur ' + max,
    record: 'Nouveau record personnel !',
    bosses: 'Boss vaincus',
    progress: (n, max) => n + ' sur ' + max,
    time: 'Temps',
    best: 'Ton meilleur marathon',
    noBest: 'aucun pour l’instant',
    all: (time) => 'tous en ' + time,
    start: 'Lancer le marathon',
    locked: 'Bats d’abord tous les boss.',
  },
  /* Work week */
  week: {
    days: ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'],
    short: ['Lu', 'Ma', 'Me', 'Je', 'Ve'],
    begins: (day, place) => day + ', 09:00. Aujourd’hui : ' + place + '.',
    boss: '17:00. Presque fini, mais quelqu’un veut encore quelque chose.',
    done: (day) => day + ', c’est fait !',
    evening: (pay, health, day) =>
      'Tu as gagné ' +
      pay +
      ' jusqu’ici et ta santé est à ' +
      health +
      '. Où travailles-tu ' +
      day.toLowerCase() +
      ' ?',
    at: (boss) => '17:00 : ' + boss,
    won: 'Bon week-end !',
    wonText: 'Cinq jours, cinq boss. Plus personne ne peut te joindre avant lundi.',
    lost: (day) => 'Burn-out ' + day.toLowerCase(),
    record: 'Nouveau record personnel !',
    survived: 'Jours survécus',
    progress: (n, max) => n + ' sur ' + max,
    result: (days, pay) => days + ' jours, ' + pay,
    route: 'Étages',
    first: 'Lundi commence ici',
    best: 'Ta meilleure semaine',
    noBest: 'aucune pour l’instant',
    start: 'Lancer la semaine',
  },
  credits: {
    starring: 'Dans le rôle principal',
    bosses: 'Que sont-ils devenus ?',
    colleagues: 'Avec tes collègues',
    run: 'Ta dernière journée de travail',
    career: 'Ta carrière',
    defeated: 'Ennemis vaincus',
    achievements: 'Succès',
    phone: 'Le téléphone sonne encore. Demain non plus, personne ne décrochera.',
    staplers: 'Aucune agrafeuse n’a été maltraitée pendant la création de ce jeu.',
    last: 'Bonne soirée !',
    /* What became of the bosses */
    fates: {
      printer: 'Fait de l’art, désormais. Tout en rayures.',
      coffeemaker: 'Détartrée et heureuse dans un petit bar.',
      meeting: 'Dure encore. Personne ne sait de quoi il s’agit.',
      appraisal: 'A raté ses propres objectifs. Reste très content de lui.',
      manager: 'A écrit un livre sur le management. Douze chapitres sur lui-même.',
      cabinet: 'Chauffe aujourd’hui une piscine en plein air.',
      tangle: 'Repose démêlé dans un tiroir. Pour cinq minutes.',
      hacker: 'A enfin retrouvé son propre mot de passe.',
      update: 'À 99 pour cent. Depuis ce jour-là.',
      dishwasher: 'Ne lave plus qu’à la main.',
      vending: 'Travaille à la piscine et ne se bloque plus que le dimanche.',
      queue: 'Attend maintenant ailleurs.',
      cook: 'Tient un snack. Il n’y a que du pot-au-feu.',
      tube: 'Envoie des bises, souvent au mauvais étage.',
      forklift: 'Empile des citrouilles dans une ferme.',
      dog: 'A été adopté et garde désormais un canapé.',
      sorter: 'Trie des coquillages à la plage. Par code postal.',
      rollshelf: 'Glisse désormais sur une piste de roller disco.',
      moth: 'Tourne, heureuse, autour d’un réverbère.',
      privacy: 'Désolés, nous n’avons pas le droit d’en parler.',
      archivist: 'A été retrouvé. Il lui reste 31 ans de congés.',
      shredder: 'Fait des confettis pour les mariages.',
      consultancy: 'Conseille désormais des moutons. Il y en a de moins en moins.',
      golfcart: 'Cherche toujours la balle.',
      ceo: 'S’est voté un parachute doré. À l’unanimité.',
      paystation: 'Accepte enfin les billets, mais seulement bien lisses.',
      wrecker: 'Tire les enfants en luge jusqu’en haut de la colline en hiver.',
      attendant: 'Écrit des lettres d’amour et les glisse sous les essuie-glaces.',
      companycar: 'Sert de poulailler. Avec sièges en cuir.',
    },
  },
  result: {
    quote: (line) => `«\u00a0${line}\u00a0»`,
    forgotCard: 'Badge oublié, faire des heures sup',
    won: 'Enfin la fin de journée !',
    lostLate: 'Burn-out après l’heure',
    lost: (clock) => 'Burn-out à ' + clock,
    stressUnlocked: (level) => ' Nouveau choix : ' + level + '.',
    dayUnlocked: (day) => ' Nouvelle journée disponible : ' + day + '.',
    comfort: [
      'Les RH te souhaitent un prompt rétablissement.',
      'Ta plante verte assure l’intérim.',
      'L’imprimante a gagné. Comme toujours.',
    ],
    pay: 'Salaire',
    unused: 'Dont offres non utilisées',
    material: 'Matériel',
    day: 'Journée',
    time: 'Heure',
    clock: (clock) => clock,
    kills: 'Dossiers traités',
    level: 'Niveau',
    achievements: 'Nouveaux succès',
    characters: 'Dans l’équipe désormais',
    newDay: 'Nouvelle journée',
    points: 'Points',
    dailyBest: 'Record du jour',
    share: (r) =>
      `Feierabend: Cubicle Survivors
Service du jour, ${r.date}
${r.character}, ${r.place}, ${r.day}
${r.marks}
${r.won ? 'Fin de journée' : 'Burn-out'} à ${r.clock}, ${r.kills} traités
${r.points} points, tentative ${r.attempt}`,
  },

  hours: [
    'Bonjour ! Plus que huit heures.',
    'Tu as 214 e-mails non lus.',
    'Les classeurs sont vivants.',
    'À table ! L’imprimante fait un bourrage papier.',
    'Coup de barre d’après repas. Le téléphone sonne quand même.',
    'Ce rendez-vous en entraîne d’autres.',
    'Cette réunion aurait pu être un e-mail.',
    '« Tu peux me finir ça vite fait ? »',
    '17:00. « Tu as une minute ? »',
  ],
  /* instead of the message for the hour, when this boss comes */
  arrivals: {
    coffeemaker: 'À table ! La machine à café réclame un détartrage.',
    tangle: 'À table ! Quelque chose s’emmêle derrière les baies.',
    vending: 'À table ! Le distributeur rend la monnaie. À toute vitesse.',
    forklift: 'À table ! Ça bipe, et ce n’est pas une marche arrière.',
    appraisal: '15:00. « Tu as une minute ? Ça ne prendra que deux heures. »',
    moth: 'À table ! Qui a grignoté la lumière ?',
    consultancy: 'À table ! Quelqu’un veut optimiser ta pause. Son manteau est étrangement long.',
    wrecker: 'À table ! Tu es en stationnement interdit. Quelqu’un l’a déjà signalé.',
  },
  places: {
    office: {
      name: 'Open space',
      text: 'Des bureaux, des plantes et, à cinq heures, le Patron.',
      won: 'Le Patron reste sans voix et te voilà libre. À demain, neuf heures.',
    },
    server: {
      name: 'Salle des serveurs',
      text: 'Des allées étroites, des câbles sous tension et, à cinq heures, la mise à jour forcée.',
      locked: 'Bats d’abord le Patron.',
      won: 'La mise à jour est annulée et te voilà libre. À demain, neuf heures.',
      hours: {
        0: 'Bienvenue dans la salle des serveurs. Attention aux câbles !',
        1: 'Tu as 214 messages d’erreur non lus.',
        2: 'Les disques durs tournent. Et foncent sur toi.',
        3: 'À table ! La baie de serveurs surchauffe.',
        4: 'Coup de barre d’après repas. Le routeur clignote quand même.',
        5: 'Ce pop-up ouvre d’autres pop-ups.',
        6: 'Quelqu’un d’autre est connecté ici. Et ce n’est pas un collègue.',
        8: '17:00. « Installation de la mise à jour. Ne pas éteindre ! »',
      },
    },
    canteen: {
      name: 'Cantine',
      text: 'De la soupe glissante, des plateaux roulants et, à cinq heures, la cheffe de cuisine.',
      locked: 'Gagne d’abord dans la salle des serveurs.',
      won: 'La cuisine est fermée et te voilà libre. À demain, neuf heures.',
      hours: {
        0: 'Bienvenue à la cantine. Attention, ça glisse !',
        1: 'Quelqu’un a laissé la fenêtre ouverte. Des mouches !',
        2: 'Voilà les soupières. Et elles débordent.',
        3: 'À table ! Le lave-vaisselle est en ébullition.',
        4: 'Coup de barre d’après repas. Ici, c’est à prendre au pied de la lettre.',
        5: 'Il y a du gâteau. Il t’a vu en premier.',
        6: 'La file d’attente a faim. Et tu es sur son chemin.',
        8: '17:00. « Personne ne sort avant d’avoir fini son assiette ! »',
      },
    },
    mailroom: {
      name: 'Service courrier',
      text: 'Des tapis roulants, des colis qui tombent et, à cinq heures, la trieuse de colis.',
      locked: 'Gagne d’abord à la cantine.',
      won: 'Le courrier est parti, et toi aussi. À demain, neuf heures.',
      hours: {
        0: 'Bienvenue au service courrier. Les tapis roulants t’emportent !',
        1: 'Attention aux ombres. Des colis tombent des goulottes !',
        2: 'Les classeurs sont vivants. Ici, ils arrivent par colis.',
        3: 'À table ! Quelque chose cliquette dans le tube pneumatique.',
        4: 'Coup de barre d’après repas. La sonnette s’acharne quand même.',
        5: 'Le prochain sac postal est là. Il est à ton nom.',
        6: 'Attention, chien méchant ! Il a une dent contre le courrier.',
        8: '17:00. « Veuillez vous ranger dans la bonne case ! »',
      },
    },
    archive: {
      name: 'Archives',
      text: 'Des allées étroites, peu de lumière et, à cinq heures, l’archiviste oublié.',
      locked: 'Gagne d’abord au service courrier.',
      won: 'Dossier classé, et te revoilà à la lumière du jour. À demain, neuf heures.',
      hours: {
        0: 'Bienvenue aux archives. Les lampes s’allument là où quelqu’un bouge !',
        1: 'Une lampe s’allume au loin ? C’est que quelqu’un d’important arrive.',
        2: 'Les classeurs sont vivants. Ils sont là depuis 1987.',
        3: 'À table ! Quelque chose de lourd roule dans les allées.',
        4: 'Coup de barre d’après repas. Les chauves-souris, elles, se réveillent à peine.',
        5: 'Le fax marche encore. Personne ne sait qui envoie.',
        6: 'La protection des données est là. Dans ce dossier, tu ne devrais même pas exister.',
        8: '17:00. « Enfin de la visite ! Vous avez une fiche de prêt ? »',
      },
    },
    executive: {
      name: 'Étage de la direction',
      text: 'Du marbre poli, des portes tambour et, à cinq heures, tout le directoire.',
      locked: 'Gagne d’abord aux archives.',
      won: 'Le directoire est révoqué et te voilà libre. À demain, neuf heures.',
      hours: {
        0: 'Bienvenue à l’étage de la direction. Sur le marbre, on va plus vite !',
        1: 'La porte tambour emporte tout le monde. Les cartes de visite aussi.',
        2: 'Voilà les coffres-forts. La combinaison est malheureusement secrète.',
        3: 'À table ! Le destructeur de documents a faim, lui aussi.',
        4: 'Coup de barre d’après repas. L’araignée de conférence se connecte quand même.',
        5: 'Le nouvel organigramme est là. Tu es tout en bas.',
        6: 'Le conseil de surveillance arrive tout droit du golf. En voiturette.',
        8: '17:00. « Le directoire a encore une question. Ou trois. »',
      },
    },
    carpark: {
      name: 'Parking souterrain',
      text: 'Des voitures qui roulent, des barrières et, à cinq heures, le Patron en voiture de fonction.',
      locked: 'Gagne d’abord à l’étage de la direction.',
      won: 'La sortie est libre et tu rentres vraiment chez toi. Le téléphone sonne. Personne ne décroche.',
      hours: {
        0: 'Bienvenue au parking. Les voitures n’attendent que si la barrière est baissée !',
        1: 'Lumière jaune : la barrière va s’ouvrir. Tes ennemis ne le savent pas.',
        2: 'Ta voiture est quelque part ici. Niveau 2, ou était-ce le 3 ?',
        3: 'À table ! « Merci de payer avant de manger. »',
        4: 'Coup de barre d’après repas. La fouine grignote déjà les câbles.',
        5: 'Ton ticket de parking expire bientôt.',
        6: 'Vous, là ! C’est votre voiture ?',
        8: '17:00. « Vous partez déjà ? C’est que vous me bloquez. »',
      },
    },
  },
  /* Calls of the boss, see src/data/requests.ts. t: seconds, n: percent */
  requests: {
    call: 'Appel du patron',
    offer: 'Récompense du patron\u00a0: fais ton choix',
    refused: 'Tu as refusé. Le patron en prend note.',
    note: 'Une note adhésive au choix',
    lunch: 'Déjeuner aux frais de l’entreprise\u00a0: santé au maximum',
    done: (name) => '«\u00a0' + name + '\u00a0», c’est fait. Le patron accepte les félicitations.',
    failed: (name) => '«\u00a0' + name + '\u00a0» a mal tourné. Le patron n’en a jamais rien su.',
    status: (name, t) => 'Mission «\u00a0' + name + '\u00a0»\u00a0: encore ' + t + ' secondes.',
    pay: (money) => 'Prime exceptionnelle\u00a0: ' + money,
    shuffles: (n, veto) => 'Mélanger ' + n + ' fois de plus, écarter ' + veto + ' fois de plus',
    list: {
      rush: {
        name: 'Ruée de clients',
        quote:
          '«\u00a0J’ai lancé une petite promotion. Vous êtes encore là, n’est-ce pas\u00a0?\u00a0»',
        task: (t, n) => 'Survis ' + t + ' secondes avec deux fois plus d’ennemis.',
      },
      hurry: {
        name: 'Et que ça saute',
        quote: '«\u00a0Le directoire nous regarde. Que tout le monde ait l’air occupé.\u00a0»',
        task: (t, n) =>
          'Survis ' + t + ' secondes face à des ennemis ' + n + '\u00a0% plus rapides.',
      },
      austerity: {
        name: 'Mesures d’économie',
        quote: '«\u00a0Nous divisons les fournitures par deux. Personne ne le remarquera.\u00a0»',
        task: (t, n) =>
          'Survis ' + t + ' secondes avec des armes qui se rechargent deux fois moins vite.',
      },
      sitting: {
        name: 'Taxe sur les sièges',
        quote: '«\u00a0Votre chaise est à l’inventaire. Marcher est meilleur pour la santé.\u00a0»',
        task: (t, n) => 'Survis ' + t + ' secondes sans roulade.',
      },
      spotless: {
        name: 'Zéro défaut',
        quote: '«\u00a0J’ai promis au client que rien ne va jamais de travers chez nous.\u00a0»',
        task: (t, n) =>
          'Ne te fais pas toucher pendant ' +
          t +
          ' secondes. Le premier coup met fin à la mission et fait deux fois plus mal.',
      },
      client: {
        name: 'Client difficile',
        quote:
          '«\u00a0Quelqu’un va passer. Pas la personne la plus facile. Vous y arriverez.\u00a0»',
        task: (t, n) => 'Bats l’ennemi doré en ' + t + ' secondes.',
      },
    },
  },
  events: {
    fire: {
      name: 'Alarme incendie',
      text: 'Alarme incendie ! Tout le monde court dans tous les sens.',
    },
    dark: { name: 'Coupure de courant', text: 'Coupure de courant. Guette les yeux !' },
    cake: {
      name: 'Gâteau d’anniversaire',
      text: 'Du gâteau dans la cuisine ! Hélas, ça s’est su.',
    },
  },
  days: [
    { name: 'Journée normale', text: 'La folie habituelle.' },
    { name: 'Lundi', text: 'Les ennemis sont plus coriaces et frappent plus fort.' },
    {
      name: 'Clôture trimestrielle',
      text: 'Des ennemis plus nombreux, plus coriaces et plus rapides.',
    },
    { name: 'Vendredi décontracté', text: 'Deux armes seulement, mais un meilleur salaire.' },
    { name: 'Portes ouvertes', text: 'Deux fois plus d’ennemis.' },
  ],
  stress: {
    none: 'Pas de stress',
    noneText: 'Comme d’habitude.',
    level: (n) => (n ? 'Stress ' + n : 'Pas de stress'),
    locked: (n) =>
      n === 1 ? 'Gagne d’abord à cet étage.' : 'Gagne d’abord ici avec stress ' + (n - 1) + '.',
    status: (n, drawbacks) => 'Stress ' + n + ' : ' + drawbacks,
    rise: (dm, hp) =>
      'Les ennemis infligent ' +
      dm +
      ' % de dégâts en plus et, sauf les boss, encaissent ' +
      hp +
      ' % de plus.',
    levels: {
      coffee: { name: 'Plus de café' },
      pressure: { name: 'Pression d’en haut' },
      chair: { name: 'Chaise coincée' },
      double: { name: 'Surréservation', text: (hours) => 'Deux boss à la fois (' + hours + ').' },
      crunch: { name: 'Haute saison' },
      overachiever: {
        name: 'Fayots',
        text: (n) =>
          'Toutes les ' +
          n +
          ' secondes arrive un ennemi coriace au contour doré. Il pousse les autres et laisse du matériel.',
      },
      vacation: { name: 'Congés refusés' },
      warning: {
        name: 'Dernier avertissement',
        text: (n) =>
          'Sous ' +
          n +
          ' % de vie, les boss envoient des licenciements dans toutes les directions.',
      },
      burnout: { name: 'Au bord du burn-out' },
      hectic: {
        name: 'Quelle journée',
        text: (n) => (n === 2 ? 'Deux' : n) + ' fois plus de vagues d’ennemis.',
      },
    },
  },

  bosses: {
    printer: 'L’imprimante (bourrage papier)',
    coffeemaker: 'La machine à café (détartrage)',
    meeting: 'La réunion',
    appraisal: 'L’entretien annuel',
    cabinet: 'La baie de serveurs (court-circuit)',
    tangle: 'Le sac de nœuds',
    hacker: 'Le hacker',
    update: 'La mise à jour forcée',
    dishwasher: 'Le lave-vaisselle',
    vending: 'Le distributeur de boissons',
    queue: 'La file d’attente',
    cook: 'La cheffe de cuisine',
    shredder: 'Le destructeur de documents',
    consultancy: 'Le cabinet de conseil',
    golfcart: 'Le conseil de surveillance',
    tube: 'Le tube pneumatique',
    forklift: 'Le chariot élévateur',
    dog: 'Le chien de garde',
    sorter: 'La trieuse de colis',
    rollshelf: 'Le rayonnage mobile',
    moth: 'La mite géante',
    privacy: 'La déléguée à la protection des données',
    archivist: 'L’archiviste oublié',
    ceo: 'Le directoire',
    cfo: 'Le directoire',
    chro: 'Le directoire',
    paystation: 'La caisse automatique',
    wrecker: 'La dépanneuse',
    attendant: 'Le gardien du parking',
    companycar: 'La voiture de fonction du Patron',
    manager: 'Le Patron',
  },
  /* Overview of enemies. Without a name here, the one from bosses applies, without a text the hint from foeIntros. */
  foes: {
    note: { name: 'Pense-bête', text: 'Colle à tout et aime venir en masse.' },
    mail: { name: 'E-mail', text: 'Arrive en voltigeant, même par-dessus les meubles.' },
    binder: { name: 'Classeur', text: 'Lent, mais épais. Encaisse beaucoup.' },
    phone: { name: 'Téléphone', text: 'Garde ses distances et te sonne dessus.' },
    cal: { name: 'Rendez-vous', text: 'Se divise en trois réunions de suivi.' },
    mini: { name: 'Réunion de suivi', text: 'Petite, rapide et jamais seule.' },
    xls: { name: 'Tableau Excel' },
    consultant: { name: 'Consultant' },
    chatterbox: { name: 'Collègue bavard' },
    thief: { name: 'Voleur de trombones' },
    copier: { name: 'Photocopieuse' },
    sneezer: { name: 'Collègue enrhumée' },
    micromanager: { name: 'Micromanageuse' },
    report: { name: 'Rapport de stage' },
    racer: { name: 'Pilote de chaise à roulettes' },
    auditor: { name: 'Contrôleur fiscal' },
    council: { name: 'Délégué du personnel' },
    birthday: { name: 'Collègue qui fête son anniversaire' },
    sysadmin: { name: 'Administrateur système' },
    queuejumper: { name: 'Resquilleur' },
    error: { name: 'Message d’erreur', text: 'Surgit sans arrêt et refuse de se fermer.' },
    packet: {
      name: 'Paquet de données',
      text: 'Arrive en zigzaguant, même par-dessus les baies de serveurs.',
    },
    drive: { name: 'Disque dur', text: 'Lent, mais robuste. Encaisse beaucoup.' },
    router: { name: 'Routeur', text: 'Garde ses distances et t’envoie des signaux.' },
    ad: { name: 'Fenêtre pop-up', text: 'Se divise en trois pop-ups plus petits.' },
    miniad: { name: 'Mini-pop-up', text: 'Petit, rapide et jamais seul.' },
    log: { name: 'Fichier journal' },
    octopus: { name: 'Pieuvre à données' },
    backup: { name: 'Disque de sauvegarde' },
    virus: { name: 'E-mail vérolé' },
    pea: { name: 'Petit pois', text: 'Seul, il est inoffensif. Il n’est jamais seul.' },
    fly: { name: 'Mouche', text: 'Arrive en bourdonnant, même par-dessus les tables.' },
    tureen: { name: 'Soupière' },
    microwave: { name: 'Micro-ondes', text: 'Garde ses distances et te bipe dessus.' },
    gateau: { name: 'Gâteau', text: 'Se divise en trois parts.' },
    slice: { name: 'Part de gâteau', text: 'Petite, rapide et jamais seule.' },
    menu: { name: 'Menu du jour' },
    cutlery: { name: 'Voleur de couverts' },
    waffle: { name: 'Gaufrier' },
    card: { name: 'Carte de visite', text: 'S’impose, et toujours en cent exemplaires.' },
    share: {
      name: 'Avion en papier',
      text: 'Arrive en planant, même par-dessus les tables de réunion.',
    },
    safe: { name: 'Coffre-fort', text: 'Lent, mais blindé. Encaisse beaucoup.' },
    spider: {
      name: 'Araignée de conférence',
      text: 'Garde ses distances et t’ajoute à l’appel.',
    },
    orgchart: { name: 'Organigramme', text: 'Se divise en trois services.' },
    orgbox: { name: 'Service', text: 'Petit, rapide et jamais seul.' },
    slides: { name: 'Présentation' },
    piggybank: { name: 'Tirelire' },
    autopen: { name: 'Machine à signer' },
    stamp: { name: 'Timbre-poste', text: 'Te colle et arrive par planches entières.' },
    airmail: { name: 'Lettre par avion', text: 'Vole en zigzag, même au-dessus des tapis.' },
    crate: { name: 'Colis', text: 'Lent, mais bien emballé. Encaisse beaucoup.' },
    doorbell: { name: 'Sonnette', text: 'Garde ses distances et sonne sans relâche.' },
    mailbag: { name: 'Sac postal', text: 'Se divise en trois lettres.' },
    letter: { name: 'Lettre', text: 'Petite, rapide et jamais seule.' },
    customs: { name: 'Formulaire de douane' },
    pigeon: { name: 'Pigeon voyageur' },
    franker: { name: 'Machine à affranchir' },
    indexcard: { name: 'Fiche', text: 'Veut être classée et arrive par tiroirs entiers.' },
    bat: { name: 'Chauve-souris', text: 'Arrive en voltigeant, même par-dessus les étagères.' },
    archivebox: { name: 'Boîte d’archives', text: 'Lente et pleine à craquer. Encaisse beaucoup.' },
    microfilm: { name: 'Lecteur de microfilms', text: 'Garde ses distances et te ronfle dessus.' },
    bundle: { name: 'Liasse de dossiers', text: 'Se divise en trois feuilles volantes.' },
    leaf: { name: 'Feuille volante', text: 'Petite, rapide et jamais seule.' },
    inventory: { name: 'Liste d’inventaire' },
    mouse: { name: 'Souris des archives' },
    fax: { name: 'Fax' },
    ticket: { name: 'Contravention', text: 'Colle à tout ce qui reste trop longtemps immobile.' },
    exhaust: {
      name: 'Nuage de gaz',
      text: 'Arrive en ondulant, même par-dessus les voitures garées.',
    },
    jerrycan: { name: 'Jerrican', text: 'Lent et plein à ras bord. Encaisse beaucoup.' },
    caralarm: {
      name: 'Alarme de voiture',
      text: 'Garde ses distances et te hurle dessus. Personne ne va jamais voir.',
    },
    tyrestack: { name: 'Pile de pneus', text: 'Se divise en trois pneus.' },
    tyre: { name: 'Pneu', text: 'Petit, rapide et jamais seul.' },
    satnav: { name: 'GPS' },
    marten: { name: 'Fouine' },
    charger: { name: 'Borne de recharge' },
    printer: { text: 'Projette du papier, tantôt sur toi, tantôt dans tous les sens.' },
    meeting: { text: 'Te charge et envoie sans cesse des invitations à d’autres réunions.' },
    appraisal: {
      text: 'Distribue des étoiles et pose des questions qui n’ont qu’une bonne réponse.',
    },
    moth: { text: 'Mange la lumière et fond sur toi depuis l’obscurité.' },
    update: { text: 'Tire des pop-ups et redémarre si tu infliges trop peu de dégâts.' },
    ceo: {
      name: 'La présidente',
      text: 'Lance des cours de bourse en zigzag à travers la pièce.',
    },
    cfo: {
      name: 'Le directeur financier',
      text: 'Te raye au stylo rouge et lance des pièces.',
    },
    chro: {
      name: 'La directrice des RH',
      text: 'Distribue des licenciements et fait changer tout le monde de place.',
    },
    manager: { text: 'Te charge et lance des mallettes.' },
  },
  foeIntros: {
    xls: 'Un tableau Excel ! Il éclate en cellules volantes.',
    consultant: 'Le consultant met la pression à tous. Élimine-le en premier !',
    coffeemaker:
      'La machine à café sème des flaques brûlantes. Fuis son jet de vapeur ou roule au travers !',
    appraisal:
      'Cours vers la case avec la réponse qu’on veut entendre. L’entretien annuel en restera sans voix !',
    cabinet: 'Si tous les câbles clignotent, tout va être sous tension !',
    tangle: 'Le sac de nœuds fouette le sol avec ses câbles et te retient. Une roulade te libère !',
    hacker:
      'Le hacker inverse tes commandes : la gauche devient la droite, le haut devient le bas !',
    dishwasher: 'Quand le lave-vaisselle siffle, fuis la vapeur !',
    vending:
      'Les canettes roulent et rebondissent partout. Et si le distributeur vacille, il va basculer !',
    queue: 'La file d’attente t’encercle. Chaque coup la raccourcit.',
    shredder: 'Le destructeur de documents aspire tout. Marche dans l’autre sens !',
    consultancy:
      'Le cabinet de conseil se divise à mi-vie. Traverse la ligne verte, sinon les deux se soignent !',
    golfcart:
      'Le conseil de surveillance écrase tout le monde. Ses balles de golf rebondissent sur le bord !',
    tube: 'Le tube pneumatique plonge dans le sol ! Il ressortira par une des ouvertures.',
    forklift:
      'Le chariot élévateur te barre la route avec des caisses, puis il fonce. Sors par un trou !',
    dog: 'Après trois bonds, le chien de garde est à bout de souffle. C’est le moment !',
    rollshelf: 'Les rayonnages arrivent ! Faufile-toi par le trou de chacun.',
    moth: 'La mite géante mange la lumière. Surveille ses yeux et les bandes au sol !',
    privacy:
      'Les barres noires font mal. Quand le délai d’effacement court, entre dans le cercle !',
    archivist:
      'Fuis les étagères qui tombent ! Ses fiches reviennent, et seule la vraie lanterne se balance.',
    sorter: 'Quitte ses tapis et évite les colis. Tu peux rouler à travers le rayon !',
    ceo: 'Les membres du directoire se protègent entre eux. Vise celui qui a la parole !',
    paystation:
      'Les barrières se ferment autour de toi ! Un côté reste ouvert, ou roule entre les bras.',
    wrecker:
      'Le crochet te traîne, une roulade te libère. Derrière les piliers et les voitures, il te rate !',
    attendant: 'Arrêt interdit ? Ne reste jamais immobile ! Et attention aux sabots.',
    companycar: 'Quand le moteur rugit, quitte la ligne ! Il y a de la place à côté des phares.',
    cook: 'Sors des cercles ! La vague de soupe a des trous.',
    chatterbox: 'Le collègue bavard te retarde. Fuis !',
    sneezer: 'La collègue est enrhumée. Sors du cercle avant qu’elle éternue !',
    micromanager:
      'Tant que la micromanageuse te regarde, tes armes rechargent plus lentement. Sors de sa vue !',
    report: 'Le rapport de stage devient plus petit et plus rapide à chaque coup !',
    racer: 'Un pilote de chaise à roulettes ! Quitte sa ligne, il rebondit sur les meubles.',
    auditor:
      'Le contrôleur fiscal s’abrite derrière des dossiers. Contourne-le et frappe dans le dos !',
    council: 'Près du délégué du personnel, le premier coup sur chaque ennemi rebondit !',
    birthday: 'Un collègue distribue du gâteau qui soigne les ennemis. Attrape-le avant eux !',
    sysadmin: 'L’administrateur système te barre la route. Contourne ou roule au travers !',
    queuejumper: 'Le resquilleur prend son élan et bouscule tout le monde. Écarte-toi !',
    thief: 'Un voleur pique de l’expérience ! Attrape-le pour en récupérer le double.',
    copier: 'La photocopieuse duplique les ennemis. Élimine-la en premier !',
    log: 'Un fichier journal ! Il éclate en lignes volantes.',
    octopus: 'La pieuvre à données pique de l’expérience ! Attrape-la pour en récupérer le double.',
    backup: 'Le disque de sauvegarde copie les ennemis. Élimine-le en premier !',
    tureen: 'Une soupière ! Si elle casse, le sol devient glissant.',
    menu: 'Un menu du jour ! Il éclate en étiquettes de prix volantes.',
    cutlery:
      'Un voleur de couverts pique de l’expérience ! Attrape-le pour en récupérer le double.',
    waffle: 'Le gaufrier cuit des copies des ennemis. Élimine-le en premier !',
    satnav: 'Un GPS ! Il éclate en flèches volantes.',
    marten: 'Une fouine grignote ton expérience ! Attrape-la pour en récupérer le double.',
    charger: 'La borne de recharge charge des ennemis en double. Élimine-la en premier !',
    inventory: 'Une liste d’inventaire ! Elle éclate en cotes volantes.',
    mouse:
      'Une souris des archives grignote ton expérience ! Attrape-la pour en récupérer le double.',
    fax: 'Le fax envoie les ennemis en double. Élimine-le en premier !',
    customs: 'Un formulaire de douane ! Il éclate en codes-barres volants.',
    pigeon: 'Un pigeon voyageur picore de l’expérience ! Attrape-le pour en récupérer le double.',
    franker: 'La machine à affranchir tamponne des ennemis en double. Élimine-la en premier !',
    slides: 'Une présentation ! Elle éclate en puces volantes.',
    piggybank: 'Une tirelire avale de l’expérience ! Attrape-la pour en récupérer le double.',
    autopen: 'La machine à signer valide les ennemis en double. Élimine-la en premier !',
    virus: 'Un e-mail vérolé ! Garde tes distances, sinon il explose.',
  },
  chatter: [
    'Alors, ce week-end…',
    'Devine qui j’ai croisé ?',
    'En parlant de vacances…',
    'Et là, il me dit…',
    'T’as deux secondes ? Bon…',
  ],
  theft: 'À moi !',
  sneeze: { warn: 'Aaa… aaa…', out: '…tchoum !' },
  micromanagerTalk: [
    'Je regarde juste un instant.',
    'Tu fais toujours comme ça ?',
    'Mets-moi en copie, stp.',
    'Il y en a encore pour longtemps ?',
  ],
  racerTalk: ['Chaud devant !', 'Vroum, vroum !', 'Freiner, c’est perdre !'],
  birthdayTalk: ['Du gâteau pour tous !', 'Servez-vous !', 'Encore une petite part ?'],
  sysadminTalk: ['Maintenance en cours !', 'Accès interdit !', 'Personnel autorisé !'],
  queuejumperTalk: ['Je peux passer ?', 'Juste une question !', 'Je suis pressé !'],
  managerTalk: [
    'Tu as une minute ?',
    'Juste un petit truc !',
    'Il me le faut pour hier.',
    'Ici, on est une famille.',
    'Tu es libre samedi ?',
    'Tu as pris ton après-midi ?',
  ],
  restart: 'Redémarrage !',
  steam: 'Pschhh !',
  coffeeTalk: { pour: 'Le café est prêt !', jet: 'On fait mousser le lait !' },
  appraisalTalk: { marks: 'Peut mieux faire !', speechless: 'Oh. Très bien.' },
  /* question, the answer the company wants to hear and the honest one */
  appraisal: [
    ['Où te vois-tu dans cinq ans ?', 'Ici même', 'À la plage'],
    ['Quel est ton plus grand défaut ?', 'Trop d’ambition', 'Les lundis'],
    ['Pourquoi devrions-nous te garder ?', 'J’adore Excel', 'Le préavis'],
    ['Aimes-tu les heures sup ?', 'Toujours', 'Payées ?'],
    ['Comment est l’ambiance au bureau ?', 'Une famille', 'Glaciale'],
    ['As-tu besoin d’une augmentation ?', 'Un bravo suffit', 'Oui, vite'],
    ['Comment trouves-tu ton chef ?', 'Visionnaire', 'Je l’évite'],
    ['Lis-tu tes mails en vacances ?', 'Bien sûr', 'Quels mails ?'],
  ],
  tangleTalk: { whip: 'Toi, tu restes ici !', star: 'Tout est lié !' },
  vendingTalk: 'Ne pas secouer !',
  forkliftTalk: 'Attention, chargement !',
  queueTalk: { push: 'J’étais là avant !', plates: 'Ça avance, devant ?' },
  cookTalk: { ladle: 'Du rab !', wave: 'Soupe du jour !', dumplings: 'Une boulette ?' },
  shredderTalk: 'Tout ça, à la poubelle !',
  consultancyTalk: {
    chart: 'Tout est en croissance !',
    split: 'Il faut restructurer !',
    link: 'Créons des synergies !',
    cut: 'Ce n’était pas à l’ordre du jour !',
  },
  golfTalk: 'Attention, balle !',
  tubeTalk: 'Zouf !',
  dogTalk: { bark: 'Ouaf ! Ouaf !', tired: 'Pff… pff…' },
  rollshelfTalk: 'Place !',
  mothTalk: 'Miam !',
  privacyTalk: { bars: 'Censuré !', deadline: 'Délai d’effacement !' },
  archivistTalk: { cards: 'Prêt en retard !', topple: 'Allez, on classe !' },
  paystationTalk: 'Payez d’abord !',
  wreckerTalk: {
    hook: 'À la fourrière !',
    cars: 'Attention, on déplace !',
    slam: 'Zone de chargement !',
  },
  attendantTalk: { clamp: 'Mal garé !', stop: 'Arrêt interdit !', tow: 'À la fourrière !' },
  companyCarTalk: {
    throttle: 'Dégagez !',
    flash: 'Mais avancez donc !',
    convoy: 'Le cortège, s’il vous plaît !',
    out: 'Bon, à pied alors !',
  },
  sorterTalk: {
    lanes: 'Tri en cours !',
    fragile: 'Attention, fragile !',
    scan: 'Ne bougez plus !',
  },
  boardTalk: {
    ceo: 'Le cours doit monter !',
    cfo: 'On supprime ça !',
    chro: 'On vous rappellera.',
    swap: 'On restructure !',
  },
  surge: 'Court-circuit !',
  hackerTalk: 'Je prends la main…',
  swap: { warn: 'Ça va s’inverser !', on: 'Commandes inversées !' },

  /* What the typewriter types, letter by letter */
  typed: 'Cordialement',
  /* text: what the weapon does, evolvedText: the same when promoted. units: what there is more of per level, singular and plural */
  weapons: {
    stapler: {
      name: 'Agrafeuse',
      evolved: 'Agrafeuse électrique',
      units: ['agrafe', 'agrafes'],
      text: 'Tire des agrafes sur l’ennemi le plus proche.',
      evolvedText: 'Tir continu. Les syndicats sont consternés.',
    },
    mugs: {
      name: 'Tasses à café',
      evolved: 'Thermos',
      units: ['tasse', 'tasses'],
      text: 'Deux tasses tournent autour de toi.',
      evolvedText: 'Des thermos pleins tiennent tout à distance.',
    },
    punch: {
      name: 'Perforatrice',
      evolved: 'Destructeur de documents',
      units: ['confetti', 'confettis'],
      text: 'Projette des confettis dans le sens de la marche.',
      evolvedText: 'Déchiquette dans toutes les directions.',
    },
    spill: {
      name: 'Café renversé',
      evolved: 'Machine à expresso',
      units: ['flaque', 'flaques'],
      text: 'Des flaques brûlantes pour quiconque marche dedans.',
      evolvedText: 'Inonde tout l’étage et ralentit tout le monde.',
    },
    chair: {
      name: 'Chaise de bureau',
      evolved: 'Fauteuil de direction',
      units: ['chaise', 'chaises'],
      text: 'Une chaise roule dans la foule et rebondit.',
      evolvedText: 'Cuir massif, impact massif.',
    },
    mail: {
      name: 'E-mail groupé',
      evolved: 'Répondre à tous',
      text: 'Une onde de choc repousse les ennemis.',
      evolvedText: 'Tout l’étage l’a lu.',
    },
    laser: {
      name: 'Pointeur laser',
      evolved: 'Vidéoprojecteur',
      units: ['rayon', 'rayons'],
      text: 'Un rayon tourne autour de toi et traverse tout.',
      evolvedText: 'Des rayons qui ne s’éteignent jamais. Diapo suivante, s’il vous plaît.',
    },
    rubberband: {
      name: 'Élastique',
      evolved: 'Gatling à élastiques',
      units: ['élastique', 'élastiques'],
      text: 'Saute d’ennemi en ennemi.',
      evolvedText: 'Quatre à la fois, presque sans pause. Aïe.',
    },
    plant: {
      name: 'Plante verte',
      evolved: 'Jungle de bureau',
      units: ['plante', 'plantes'],
      text: 'Gêne le passage et mord les ennemis.',
      evolvedText: 'Quatre plantes géantes. Qui les a arrosées ?',
    },
    blaster: {
      name: 'Blaster en mousse',
      evolved: 'Minigun en mousse',
      units: ['fléchette', 'fléchettes'],
      text: 'Tire des rafales dans le sens de la marche, les fléchettes rebondissent sur d’autres ennemis.',
      evolvedText:
        'Tir continu dans toutes les directions. Les fléchettes au sol ralentissent les ennemis.',
    },
    briefcase: {
      name: 'Mallette',
      evolved: 'Valise à roulettes',
      units: ['mallette', 'mallettes'],
      text: 'Vole vers l’ennemi le plus proche et revient. Frappe à l’aller et au retour.',
      evolvedText: 'Quatre grosses valises qui éloignent les ennemis de toi.',
    },
    sticky: {
      name: 'Pense-bêtes',
      evolved: 'Paperasserie',
      units: ['pense-bête', 'pense-bêtes'],
      text: 'Collent aux ennemis, les ralentissent et éclatent peu après.',
      evolvedText: 'Chaque pense-bête qui éclate en envoie d’autres aux voisins.',
    },
    fan: {
      name: 'Ventilateur',
      evolved: 'Climatisation',
      units: ['rafale', 'rafales'],
      text: 'Souffle au loin tout ce qui s’approche trop.',
      evolvedText:
        'Des rafales glaciales qui gèlent brièvement les ennemis. Qui a réglé ça sur 16 degrés ?',
    },
    duck: {
      name: 'Canard en plastique',
      evolved: 'Escadron de canards',
      units: ['canard', 'canards'],
      text: 'Se dandine tout seul vers les ennemis et leur couine dessus.',
      evolvedText: 'Tout un escadron au débogage. Chaque canard trouve son bug.',
    },
    pen: {
      name: 'Stylet graphique',
      evolved: 'Pot de peinture',
      text: 'Laisse en marchant une traînée de peinture collante qui freine et blesse les ennemis.',
      evolvedText:
        'Marche en cercle : si la traînée se referme, la zone se remplit et touche tous ceux qui s’y trouvent.',
    },
    mop: {
      name: 'Serpillière',
      evolved: 'Monobrosse',
      text: 'Balaie en demi-cercle tout ce qui se trouve juste devant toi.',
      evolvedText: 'Fait un tour complet. Sur le sol mouillé, personne n’avance vite.',
    },
    bell: {
      name: 'Sonnette de comptoir',
      evolved: 'Gong d’accueil',
      units: ['sonnette', 'sonnettes'],
      text: 'Sonne, attire les ennemis, puis éclate.',
      evolvedText: 'Sonne trois fois et s’entend encore plus loin. Au suivant !',
    },
    syringe: {
      name: 'Seringue',
      evolved: 'Pistolet à vaccins',
      units: ['seringue', 'seringues'],
      text: 'Touche les ennemis les plus proches. Chaque coup te soigne un peu.',
      evolvedText: 'Vaccine à la chaîne. Le vaccin éclabousse aussi les voisins.',
    },
    flashlight: {
      name: 'Lampe torche',
      evolved: 'Projecteur',
      units: ['faisceau', 'faisceaux'],
      text: 'Brûle et éblouit les ennemis dans le sens de ta marche. Éblouis, ils ralentissent et attaquent moins.',
      evolvedText: 'Éclaire devant et derrière toi. Plus personne ne s’approche en douce.',
    },
    typewriter: {
      name: 'Machine à écrire',
      evolved: 'Téléscripteur',
      units: ['machine à écrire', 'machines à écrire'],
      text: 'Reste en place et tire des lettres sur les ennemis proches. En fin de ligne, ding ! Le chariot repousse tout ce qui l’entoure.',
      evolvedText: 'Tape sans pause et crache une longue bande de papier qui ralentit les ennemis.',
    },
  },
  gear: {
    caffeine: { name: 'Comprimés de caféine', text: 'Les armes rechargent 8 % plus vite.' },
    tiepin: { name: 'Épingle à cravate', text: '12 % de dégâts en plus.' },
    sneakers: { name: 'Baskets', text: 'Tu marches 8 % plus vite.' },
    thickskin: {
      name: 'Peau dure',
      text: '20 points de vie en plus, 7 % de dégâts subis en moins.',
    },
    fruit: { name: 'Corbeille de fruits', text: 'Rend 0,5 point de vie par seconde.' },
    magnet: {
      name: 'Aimant',
      text: '30 % de portée de ramassage en plus, 6 % d’expérience en plus.',
    },
    battery: {
      name: 'Piles de rechange',
      text: 'Lasers, flaques et plantes durent 12 % plus longtemps.',
    },
    clipchain: {
      name: 'Chaîne de trombones',
      text: 'Un coup de plus pour les agrafes, élastiques et chaises.',
    },
    wateringcan: {
      name: 'Arrosoir',
      text: 'Les armes de zone portent 8 % plus loin, par exemple lasers, flaques et e-mails groupés.',
    },
    magazine: {
      name: 'Chargeur de rechange',
      text: 'Un tir de plus pour le blaster, aux niveaux 1, 3 et 5 aussi pour l’agrafeuse et l’élastique.',
    },
    filecart: {
      name: 'Chariot à dossiers',
      text: 'Mallettes, chaises, agrafes, fléchettes et confettis sont 10 % plus gros.',
    },
    highlighter: {
      name: 'Surligneur',
      text: '6 % de chances en plus de coup critique. Au niveau 5, aussi 25 % de dégâts critiques en plus.',
    },
    cord: {
      name: 'Rallonge',
      text: 'Toutes les armes repoussent les ennemis 15 % plus loin.',
    },
    energydrink: {
      name: 'Boisson énergisante',
      text: 'La roulade se recharge 7 % plus vite.',
    },
    approval: {
      name: 'Bon à tirer',
      text: 'Toutes les armes infligent 9 % de dégâts en plus aux boss.',
    },
    wetsign: {
      name: 'Panneau « Sol glissant »',
      text: 'Les ennemis proches sont 5 % plus lents.',
    },
    badge: {
      name: 'Badge visiteur',
      text: 'Après un coup, tu restes invulnérable 0,05 seconde de plus.',
    },
    firstaid: {
      name: 'Trousse de secours',
      text: 'Chaque nouveau niveau soigne 3 points de vie de plus.',
    },
    camera: {
      name: 'Caméra de surveillance',
      text: 'Toutes les armes infligent 20 % de dégâts en plus aux ennemis indemnes.',
    },
    correction: {
      name: 'Correcteur liquide',
      text: 'Toutes les armes infligent 16 % de dégâts en plus aux ennemis à moins de la moitié de leur vie.',
    },
  },

  characters: {
    hero: {
      name: 'Employé de bureau',
      text: 'Commence avec l’agrafeuse. Sait tout faire, un peu.',
    },
    intern: { name: 'Stagiaire', text: 'Commence avec les tasses à café. Veut être partout.' },
    accountant: { name: 'Comptable', text: 'Commence avec la perforatrice. Négocie dur.' },
    barista: { name: 'Barista', text: 'Commence avec le café renversé. Boit ce qui reste.' },
    janitor: { name: 'Concierge', text: 'Commence avec la chaise de bureau. Increvable.' },
    it: {
      name: 'Informaticienne',
      text: 'Commence avec l’e-mail groupé. A tout automatisé.',
    },
    lead: {
      name: 'Chef de service',
      text: 'Commence avec le pointeur laser. Sait déjà tout.',
    },
    apprentice: { name: 'Apprenti', text: 'Commence avec l’élastique. Veut partir à l’heure.' },
    gardener: {
      name: 'Jardinière',
      text: 'Commence avec la plante verte. Tout vient à point à qui sait attendre.',
    },
    student: {
      name: 'Étudiant salarié',
      text: 'Commence avec le blaster en mousse. A cours dans dix minutes.',
    },
    salesrep: {
      name: 'Commercial',
      text: 'Commence avec la mallette. A un échantillon de tout.',
    },
    projectlead: {
      name: 'Cheffe de projet',
      text: 'Commence avec les pense-bêtes. Tout est prioritaire.',
    },
    technician: {
      name: 'Technicienne du bâtiment',
      text: 'Commence avec le ventilateur. Personne d’autre ne touche au thermostat.',
    },
    developer: {
      name: 'Développeur',
      text: 'Commence avec le canard en plastique. Sur sa machine, ça marche.',
    },
    designer: {
      name: 'Graphiste',
      text: 'Commence avec le stylet graphique. Non, le logo ne sera pas plus gros.',
    },
    cleaner: {
      name: 'Agent d’entretien',
      text: 'Commence avec la serpillière. C’est encore mouillé, là !',
    },
    receptionist: {
      name: 'Hôtesse d’accueil',
      text: 'Commence avec la sonnette de comptoir. Personne ne passe sans rendez-vous.',
    },
    doctor: {
      name: 'Médecin du travail',
      text: 'Commence avec la seringue. Ça va piquer un petit peu.',
    },
    guard: { name: 'Vigile', text: 'Commence avec la lampe torche. Qui va là ?' },
    retiree: {
      name: 'Retraité',
      text: 'Commence avec la machine à écrire. À la retraite depuis trois ans, il vient quand même tous les jours.',
    },
  },
  /* What the characters say when a boss appears or is defeated, a weapon is promoted, their health runs low, they
     find cake and after a win, one of them at random */
  quips: {
    hero: {
      boss: [
        'C’était prévu dans mon agenda ?',
        'Vous n’êtes pas à l’ordre du jour.',
        'Un instant, je prends le classeur.',
      ],
      beaten: ['Je réglerai ça par e-mail.', 'Dossier clos.', 'À classer, merci.'],
      promoted: [
        'Il y a sûrement un formulaire pour ça.',
        'Me voilà presque important.',
        'Il faut une deuxième signature.',
      ],
      low: [
        'Je prendrais bien ma pause.',
        'Il faut déclarer cet accident.',
        'Il me faut un arrêt de travail.',
      ],
      cake: [
        'Du gâteau ? Je le note dans l’agenda.',
        'Juste une petite part. Ou trois.',
        'Bon appétit !',
      ],
      win: [
        'Pile à l’heure. Comme au contrat.',
        'Ordi éteint, cerveau aussi.',
        'Le reste attendra lundi.',
      ],
    },
    intern: {
      boss: [
        'Je le photocopie aussi ?',
        'Vous débutez aussi ?',
        'Je vous ai vu dans l’organigramme !',
      ],
      beaten: [
        'Ce sera dans mon rapport de stage ?',
        'J’ai bien fait, là ?',
        'Ça, je le poste tout à l’heure.',
      ],
      promoted: ['Je peux le garder ?', 'Je le mets sur mon CV ?', 'Et dès mon premier mois !'],
      low: [
        'Ce n’était pas dans l’annonce.',
        'Ça fait partie de la formation ?',
        'Mon contrat court jusqu’en mars !',
      ],
      cake: [
        'Enfin un salaire !',
        'C’est moi qui l’ai rapporté ce matin !',
        'Je peux en avoir aussi ?',
      ],
      win: [
        'Je peux revenir demain ?',
        'Alors, j’ai le poste ?',
        'J’ai tellement appris aujourd’hui !',
      ],
    },
    accountant: {
      boss: [
        'Vous n’êtes pas au budget.',
        'Vous avez un justificatif ?',
        'Vous m’avez l’air coûteux.',
      ],
      beaten: ['Amorti.', 'Compte soldé.', 'Et sans relance.'],
      promoted: ['Ça, c’est déductible.', 'Voilà un bon investissement.', 'Rendement : excellent.'],
      low: ['Je suis dans le rouge.', 'Mes réserves sont épuisées.', 'Le compte n’y est plus.'],
      cake: [
        'C’est un avantage en nature.',
        'À imputer à la caisse café.',
        'Un douzième chacun. Exactement.',
      ],
      win: [
        'Le bilan du jour est positif.',
        'La caisse est juste.',
        'Clôture du jour, c’est fait.',
      ],
    },
    barista: {
      boss: [
        'Sur place ou à emporter ?',
        'Quel nom sur le gobelet ?',
        'Vous, je vais vous passer au filtre.',
      ],
      beaten: ['C’était sûrement un déca.', 'Bien infusé.', 'Un boss, supplément mousse.'],
      promoted: [
        'Maintenant avec double dose.',
        'Fraîchement torréfié !',
        'C’est le grand format, maintenant.',
      ],
      low: [
        'Il me faudrait un double, à moi aussi.',
        'Il ne me reste que le marc.',
        'Je suis sur le point de déborder.',
      ],
      cake: [
        'Avec ça, un cappuccino.',
        'Enfin quelque chose à tremper.',
        'Un gâteau sans café ? Jamais.',
      ],
      win: [
        'La machine est déjà nettoyée !',
        'C’était la dernière tournée.',
        'À demain, dès sept heures.',
      ],
    },
    janitor: {
      boss: [
        'Qui l’a laissé entrer, celui-là ?',
        'Attention, peinture fraîche !',
        'Je vais chercher le gros marteau.',
      ],
      beaten: ['Voilà. Réparé.', 'Celui-là, c’est aux encombrants.', 'Comme neuf. Presque.'],
      promoted: [
        'Avec du scotch, ça tient toujours.',
        'Je l’ai vissé moi-même.',
        'Là, il y a de la pression.',
      ],
      low: ['Moi aussi, j’ai des fuites.', 'Je grince quand je marche.', 'Il me manque une vis.'],
      cake: [
        'Mais les miettes, c’est pour vous.',
        'Pause casse-croûte !',
        'Je le coupe à la scie.',
      ],
      win: [
        'Bon, je ferme.',
        'Qui est encore dedans y reste.',
        'Et on ne touche pas au chauffage !',
      ],
    },
    it: {
      boss: [
        'Vous avez ouvert un ticket ?',
        'Vous avez essayé de redémarrer ?',
        'Périphérique inconnu détecté.',
      ],
      beaten: ['Ticket fermé.', 'Processus terminé.', 'C’était l’utilisateur.'],
      promoted: [
        'Enfin une mise à jour utile.',
        'Avec les droits d’administrateur.',
        'Et sans redémarrage !',
      ],
      low: [
        'Je redémarre, un instant.',
        'Batterie à trois pour cent.',
        'Merci de brancher le chargeur.',
      ],
      cake: [
        'Cookies acceptés.',
        'Gâteau trouvé. L’installer ?',
        'Des miettes au clavier. Tant pis.',
      ],
      win: [
        'Je me déconnecte.',
        'Arrêt en cours. Ne pas déranger.',
        'La sauvegarde tourne, moi je file.',
      ],
    },
    lead: {
      boss: [
        'Il faut qu’on parle, vous et moi.',
        'Vous n’avez pas lu mes slides ?',
        'Soyez bref, j’ai des réunions.',
      ],
      beaten: [
        'C’était mon idée depuis le début.',
        'Ça ira dans ma présentation.',
        'Belle équipe. Surtout moi.',
      ],
      promoted: [
        'Une promotion ? La mienne, j’espère.',
        'Je l’ai toujours soutenu.',
        'Ça mérite une poignée de main.',
      ],
      low: [
        'Je préfère déléguer.',
        'Évitons de communiquer là-dessus.',
        'Qui est responsable de ça ?',
      ],
      cake: [
        'La première part, c’est pour le chef.',
        'Je déclare le buffet ouvert.',
        'Quelqu’un peut me le couper ?',
      ],
      win: [
        'J’en ai fait, des choses, aujourd’hui.',
        'J’ai énormément délégué aujourd’hui.',
        'Envoyez-moi ça en une slide.',
      ],
    },
    apprentice: {
      boss: [
        'C’est au programme, ça ?',
        'On n’a pas encore vu ça en cours.',
        'Je vais plutôt chercher mon tuteur.',
      ],
      beaten: ['C’est la pause, là ?', 'C’était au programme !', 'Trop facile.'],
      promoted: [
        'Et moi, je suis augmenté quand ?',
        'Waouh, c’est trop fort !',
        'Personne ne va me croire en classe.',
      ],
      low: ['J’ai cours, là. Promis.', 'Mais je viens de commencer !', 'Maman ?'],
      cake: [
        'C’est l’anniversaire de qui ?',
        'Je prends le coin !',
        'Pour ça, je fais des heures sup.',
      ],
      win: [
        'Salut, je suis déjà loin !',
        '17 heures pile. Allez, salut !',
        'Je lâche mon stylo et je cours.',
      ],
    },
    gardener: {
      boss: [
        'Je reconnais les mauvaises herbes.',
        'Vous, il faut vous tailler.',
        'Pas de nuisibles au bureau.',
      ],
      beaten: ['Ça fera un bon compost.', 'Arraché à la racine.', 'Lui, je ne le rempote pas.'],
      promoted: ['Regarde comme tu as grandi !', 'Tout est dans l’engrais.', 'Là, ça fleurit !'],
      low: ['Je commence à faner.', 'De l’eau, vite.', 'Je manque de lumière du jour.'],
      cake: [
        'À la rhubarbe, j’espère.',
        'Il a bien levé, celui-là.',
        'Les miettes, ça nourrit la terre.',
      ],
      win: [
        'J’arrose vite fait et j’y vais.',
        'Bonne nuit, mes petites plantes.',
        'Mon jardin m’attend.',
      ],
    },
    student: {
      boss: [
        'Ça tombe à l’examen ?',
        'Je ne suis là que vingt heures !',
        'La présence est obligatoire ?',
      ],
      beaten: ['Reçu !', 'Je veux des crédits pour ça.', 'Dix sur vingt, ça passe.'],
      promoted: [
        'Ça ira dans mon mémoire.',
        'Mieux que n’importe quel exposé.',
        'Ça compte comme stage.',
      ],
      low: [
        'Pire que les partiels.',
        'Il y a un rattrapage ?',
        'J’enchaîne déjà deux nuits blanches.',
      ],
      cake: ['Le dîner est réglé.', 'Mieux que le resto U.', 'J’emporte le reste. Pour la coloc.'],
      win: [
        'Bon, le cours est fini aussi.',
        'Plus que mon mémoire à finir.',
        'Les vacances, j’arrive !',
      ],
    },
    salesrep: {
      boss: [
        'Puis-je vous faire une offre ?',
        'Ravi de vous rencontrer enfin !',
        'Vous avez l’air d’un gros client.',
      ],
      beaten: ['Encore un contrat signé.', 'Merci de votre confiance.', 'Ni repris ni échangé.'],
      promoted: [
        'C’est notre modèle premium.',
        'Aujourd’hui seulement, et chez moi !',
        'J’en vends dix comme ça.',
      ],
      low: [
        'Ma dernière offre : une trêve.',
        'Je n’ai pas fait 300 km pour ça.',
        'Je vous perds, ça ne capte pas.',
      ],
      cake: [
        'Ça passe en note de frais ?',
        'Chez le client, juste des biscuits.',
        'Voilà comment on soigne un client.',
      ],
      win: [
        'Je finirai depuis la voiture.',
        'Fini. Et maintenant, les bouchons.',
        'Mon objectif est atteint.',
      ],
    },
    projectlead: {
      boss: [
        'Ce n’était pas dans le planning.',
        'On a une réunion pour ça ?',
        'Vous êtes un risque. Niveau rouge.',
      ],
      beaten: ['Jalon atteint.', 'D’à faire à terminé !', 'Celui-là, on le colle dans le vert.'],
      promoted: [
        'C’est maintenant la priorité zéro.',
        'Et même avant l’échéance !',
        'C’était le chemin critique.',
      ],
      low: ['État du projet : rouge foncé.', 'Mon budget fond.', 'Il faut réduire le périmètre.'],
      cake: [
        'Le gâteau est la priorité absolue.',
        'Découpons le gâteau en sprints.',
        'Enfin un résultat concret.',
      ],
      win: [
        'Fini ! Demain, la phase deux.',
        'Tout est affiché. Bonne soirée !',
        'Bref bilan : toujours en vie.',
      ],
    },
    technician: {
      boss: [
        'Il y a un courant d’air, là.',
        'Qui a touché au thermostat ?',
        'Vous allez manquer d’air.',
      ],
      beaten: [
        'Ce n’était que du vent.',
        'Autant en emporte le vent.',
        'La pression est retombée.',
      ],
      promoted: [
        'Le vent a tourné.',
        'Pleine puissance à tous les étages !',
        'Il faudra un plus gros fusible.',
      ],
      low: ['Je commence à manquer d’air.', 'Mon filtre est bouché.', 'Je suis en mode secours.'],
      cake: [
        'À conserver au frais.',
        'Qui a soufflé les bougies ?',
        'À 21 degrés, il est parfait.',
      ],
      win: [
        'Chauffage coupé, je rentre.',
        'Tout tourne. Moi, je rentre.',
        '21 degrés. Et on n’y touche plus.',
      ],
    },
    developer: {
      boss: [
        'Ce n’est pas un bug, c’est le boss.',
        'Je peux le reproduire ?',
        'Personne n’a documenté ça.',
      ],
      beaten: ['Bug corrigé.', 'Supprimé. Sans sauvegarde.', 'Tous les tests sont verts.'],
      promoted: [
        'La version 2.0 est sortie.',
        'Ce n’était qu’une ligne de code.',
        'Refactorisation terminée.',
      ],
      low: [
        'Sur ma machine, je suis en vie.',
        'Plus de mémoire. Ni de patience.',
        'Attention : vie presque null.',
      ],
      cake: [
        'Enfin une fonction que tous veulent.',
        'Le gâteau, mon format préféré.',
        'Une pause pendant que ça compile.',
      ],
      win: [
        'Commit, push, dodo.',
        'Ça marche. On ne touche plus à rien.',
        'Je corrigerai le reste demain.',
      ],
    },
    designer: {
      boss: [
        'Ces couleurs, c’est non.',
        'C’est du Comic Sans, ça ?',
        'Qui a fait votre mise en page ?',
      ],
      beaten: ['Le blanc, c’est plus élégant.', 'Détourage réussi.', 'Ctrl+X.'],
      promoted: [
        'On peut l’agrandir encore ?',
        'Là, ça ressort bien !',
        'Enfin en qualité d’impression.',
      ],
      low: [
        'Je m’efface petit à petit.',
        'Mes contours deviennent flous.',
        'Mon opacité est à dix pour cent.',
      ],
      cake: [
        'Le glaçage n’est pas centré.',
        'Joli dégradé dans la crème.',
        'La photo d’abord, on mange après.',
      ],
      win: [
        'fin_de_journee_v3_vraiment_finale.',
        'Calques masqués. Et moi aussi.',
        'Le logo reste comme il est.',
      ],
    },
    cleaner: {
      boss: ['On s’essuie les pieds !', 'Je viens de laver, là !', 'Vous laissez des taches.'],
      beaten: [
        'Et sans laisser de traces.',
        'Parti sans laisser de trace.',
        'C’était une tache tenace.',
      ],
      promoted: [
        'Là, ça brille.',
        'Avec ça, j’atteins chaque recoin.',
        'Deux fois plus propre, maintenant.',
      ],
      low: [
        'Je suis à essorer.',
        'Je suis à deux doigts de glisser.',
        'Aujourd’hui, la tache, c’est moi.',
      ],
      cake: [
        'Gare à qui fait des miettes.',
        'Des assiettes pour tout le monde !',
        'De la crème sur la moquette ? Gare !',
      ],
      win: [
        'Et demain, tout sera sale.',
        'Seau rangé, pieds en l’air.',
        'Ça n’a jamais été aussi propre.',
      ],
    },
    receptionist: {
      boss: [
        'Vous avez rendez-vous ?',
        'Qui dois-je annoncer ?',
        'Prenez un ticket, je vous prie.',
      ],
      beaten: [
        'Je transmettrai.',
        'Désolée, il a quitté les lieux.',
        'Au revoir et bonne journée.',
      ],
      promoted: [
        'Ça mérite un nouveau badge.',
        'Félicitations, veuillez sonner !',
        'Je préviens tout de suite en haut.',
      ],
      low: ['Je ne suis pas disponible.', 'Veuillez patienter en ligne.', 'Je vais raccrocher.'],
      cake: ['On l’a déposé pour moi.', 'Posez-le ici. Merci !', 'Je signe pour la livraison.'],
      win: [
        'Nous sommes fermés.',
        'Le répondeur prend le relais.',
        'L’accueil rouvre à neuf heures.',
      ],
    },
    doctor: {
      boss: ['Au suivant !', 'Ouvrez grand la bouche.', 'Vous avez ça depuis longtemps ?'],
      beaten: [
        'Bon rétablissement !',
        'Le patient est très calme, à présent.',
        'Patientez dehors, je vous prie.',
      ],
      promoted: [
        'Des effets secondaires sont possibles.',
        'On augmente la dose.',
        'Ça guérit presque tout seul.',
      ],
      low: [
        'Je me mets vite en arrêt maladie.',
        'Y a-t-il un médecin dans la salle ?',
        'Mon pouls ne me plaît pas du tout.',
      ],
      cake: [
        'Avis médical : encore une part.',
        'Une part, trois fois par jour.',
        'Du sucre ? Je ferme les yeux.',
      ],
      win: [
        'Je me prescris du canapé.',
        'Tous vivants. Bonne moyenne.',
        'Les consultations sont terminées.',
      ],
    },
    guard: {
      boss: [
        'Votre badge, s’il vous plaît.',
        'Halte ! On ne passe pas.',
        'Vous n’êtes pas sur ma liste.',
      ],
      beaten: ['Interdit de bâtiment.', 'Zone sécurisée.', 'Je vous raccompagne à la sortie.'],
      promoted: [
        'Je le note dans la main courante.',
        'Plus personne n’osera entrer.',
        'Maintenant, je vois tout.',
      ],
      low: ['J’ai besoin de renforts !', 'Alerte rouge !', 'Pour ça, il y a des chiens.'],
      cake: [
        'Ce gâteau est confisqué.',
        'Pâtisserie suspecte repérée.',
        'Je dois l’inspecter. À fond.',
      ],
      win: ['Bon, j’éteins la lumière.', 'Rien à signaler.', 'Porte fermée, service terminé.'],
    },
    retiree: {
      boss: [
        'Vous, c’est moi qui vous ai formé.',
        'Ce n’est pas comme ça qu’on fait.',
        'Avant, les boss avaient des manières.',
      ],
      beaten: [
        'Avant, on faisait ça au petit-déj.',
        'Lui, je l’ai déjà battu en 1987.',
        'Ça ne s’oublie pas.',
      ],
      promoted: [
        'C’est reparti pour quarante ans.',
        'Avant, c’était en métal.',
        'Et tout ça sans Internet.',
      ],
      low: ['Je n’ai pas pris ma retraite pour ça.', 'Mon dos !', 'J’aurais dû me mettre au golf.'],
      cake: [
        'J’ai eu le même à mon pot de départ.',
        'Avant, il y avait plus de crème.',
        'Une part ici, une pour la maison.',
      ],
      win: [
        'Bon, à demain !',
        'Juste à temps pour le journal.',
        'Personne ne m’a jamais viré d’ici.',
      ],
    },
  },
  /* Special abilities. n: seconds, for the apprentice rolls and for the doctor percent */
  abilities: {
    hero: {
      name: 'Grève du zèle',
      text: (n: string, full = false) =>
        'Pendant ' +
        n +
        ' secondes, tu ne subis aucun dégât' +
        (full ? '.' : ', mais tu marches plus lentement.'),
    },
    barista: {
      name: 'Tournée de café',
      text: (n: string) =>
        'Des flaques tout autour ébouillantent les ennemis et tu marches plus vite pendant ' +
        n +
        ' secondes.',
    },
    janitor: {
      name: 'On ferme',
      text: (n: string) =>
        'Pendant ' +
        n +
        ' secondes, aucun nouvel ennemi n’entre et ceux qui sont proches restent immobiles.',
    },
    developer: {
      name: 'Annuler',
      text: (n: string) => 'Retour à l’endroit et à la vie d’il y a ' + n + ' secondes.',
    },
    receptionist: {
      name: 'Prenez place',
      text: (n: string) => 'Une salle d’attente attire les ennemis pendant ' + n + ' secondes.',
    },
    retiree: {
      name: 'C’était mieux avant',
      text: (n: string) =>
        'Tous les ennemis sauf les boss marchent à reculons pendant ' + n + ' secondes.',
    },
    intern: {
      name: 'Je peux participer ?',
      text: (_n: string) => 'Tous les trombones qui traînent volent vers toi.',
    },
    accountant: {
      name: 'Contrôle de caisse',
      text: (n: string) =>
        'Pendant ' + n + ' secondes, les ennemis proches rapportent deux fois plus d’expérience.',
    },
    it: {
      name: 'Redémarrage',
      text: (_n: string) =>
        'Toutes les armes sont rechargées d’un coup et les projectiles ennemis disparaissent.',
    },
    lead: {
      name: 'Déléguer',
      text: (n: string) =>
        'Tous les ennemis sauf les boss s’en prennent les uns aux autres pendant ' +
        n +
        ' secondes.',
    },
    apprentice: {
      name: 'Sauve qui peut',
      text: (n: string) => n + ' roulades d’affilée. Ta roulade normale reste chargée.',
    },
    gardener: {
      name: 'Herbes folles',
      text: (n: string) => 'Des lianes retiennent les ennemis proches pendant ' + n + ' secondes.',
    },
    student: {
      name: 'Coup de caféine',
      text: (n: string) =>
        'Toutes les armes se rechargent trois fois plus vite pendant ' + n + ' secondes.',
    },
    projectlead: {
      name: 'Priorité absolue',
      text: (n: string) =>
        'L’ennemi le plus fort subit bien plus de dégâts pendant ' + n + ' secondes.',
    },
    technician: {
      name: 'Clim à fond',
      text: (n: string) => 'Les ennemis proches gèlent pendant ' + n + ' secondes.',
    },
    designer: {
      name: 'Gomme',
      text: (_n: string) =>
        'Dégage un large passage dans ta direction. Les boss subissent seulement des dégâts.',
    },
    cleaner: {
      name: 'Attention, sol mouillé',
      text: (n: string) =>
        'Sur le sol mouillé, les ennemis glissent loin de toi pendant ' + n + ' secondes.',
    },
    doctor: {
      name: 'Arrêt maladie',
      text: (n: string) => 'Soigne ' + n + ' % de ta vie et rend les ennemis proches somnolents.',
    },
    guard: {
      name: 'Contrôle des sacs',
      text: (n: string) => 'Éblouit tous les ennemis à l’écran pendant ' + n + ' secondes.',
    },
    salesrep: {
      name: 'Mallette d’échantillons',
      text: (n: string) => 'Tu reçois une autre arme au hasard pendant ' + n + ' secondes.',
    },
  },
  /* Bonuses and penalties, the value already comes with its sign */
  traits: {
    hp: (n) => n + ' points de vie',
    v: (n) => n + ' % de vitesse',
    dmg: (n) => n + ' % de dégâts',
    crit: (n) => n + ' % de chances de coup critique',
    critDmg: (n) => n + ' % de dégâts critiques',
    cd: (n) => n + ' % de temps de recharge',
    range: (n) => n + ' % de portée de zone',
    push: (n) => n + ' % de recul',
    bossDmg: (n) => n + ' % de dégâts aux boss',
    mag: (n) => n + ' % de portée de ramassage',
    xp: (n) => n + ' % d’expérience',
    pay: (n) => n + ' % de salaire',
    regen: (n) => n + ' point de vie par seconde',
    rolls: (n) => n + (n === '+1' ? ' mélange' : ' mélanges'),
    armor: (n) => n + ' % de dégâts subis',
    duration: (n) => n + ' % de durée d’effet',
    pierce: (n) => n + (n === '+1' ? ' coup' : ' coups') + ' par projectile',
    blasterShots: (n) => n + (n === '+1' ? ' tir' : ' tirs') + ' (blaster)',
    shots: (n) => n + (n === '+1' ? ' tir' : ' tirs') + ' (agrafeuse, élastique)',
    reach: (n) => n + ' % de portée',
    spin: (n) => n + ' % de vitesse de rotation',
    bounces: (n) => n + (/^.1$/.test(n) ? ' rebond' : ' rebonds'),
    jumps: (n) => n + (/^.1$/.test(n) ? ' saut' : ' sauts'),
    targets: (n) => n + (/^.1$/.test(n) ? ' ennemi' : ' ennemis') + ' par morsure',
    size: (n) => n + ' % de taille des projectiles',
    meal: (n) => n + ' % de soins par la nourriture',
    hitPause: (n) => n + ' s d’invulnérabilité après un coup',
    foeSlow: (n) => n + ' % de vitesse des ennemis proches',
    heal: (n) => n + ' % de soins par seringue',
    width: (n) => n + ' % de largeur du faisceau',
    levelHeal: (n) => n + ' de soins par nouveau niveau',
    fresh: (n) => n + ' % de dégâts aux ennemis indemnes',
    wounded: (n) => n + ' % de dégâts aux ennemis blessés',
    roll: (n) => n + ' % de recharge de la roulade',
    vetoes: (n) => n + (n === '+1' ? ' mise à l’écart' : ' mises à l’écart'),
    weapons: (n) => n + ' emplacement d’arme',
    gear: (n) => n + ' emplacement d’équipement',
    material: (n) => n + ' de matériel du boss de 12 h',
  },
  /* Values on the cards of the weapons when pausing */
  weaponStats: {
    count: 'Nombre',
    dmg: 'Dégâts',
    damagePerSecond: 'Dégâts/s',
    cd: 'Pause',
    pierce: 'Coups',
    bounces: 'Rebonds',
    jumps: 'Sauts',
    reach: 'Portée',
    duration: 'Durée',
    size: 'Taille',
    spin: 'Tours/s',
    targets: 'Cibles',
    push: 'Recul',
    heal: 'Soins',
    width: 'Angle',
  },
  /* Table of all values when pausing */
  stats: {
    groups: {
      survival: 'Survie',
      movement: 'Déplacement',
      attack: 'Attaque',
      growth: 'Progression et choix',
    },
    names: {
      hp: 'Vie',
      regen: 'Soins par seconde',
      meal: 'Soins par nourriture',
      armor: 'Dégâts subis',
      hitPause: 'Protection après un coup',
      levelHeal: 'Soins par niveau',
      foeSlow: 'Ennemis proches',
      v: 'Vitesse',
      roll: 'Recharge de la roulade',
      dmg: 'Dégâts',
      crit: 'Coups critiques',
      critDmg: 'Dégâts critiques',
      cd: 'Recharge des armes',
      range: 'Portée de zone',
      duration: 'Durée d’effet',
      size: 'Taille des projectiles',
      push: 'Recul',
      bossDmg: 'Dégâts aux boss',
      fresh: 'Dégâts aux indemnes',
      wounded: 'Dégâts aux blessés',
      pierce: 'Coups en plus',
      blasterShots: 'Fléchettes en plus',
      shots: 'Agrafes, élastiques en plus',
      mag: 'Portée de ramassage',
      xp: 'Expérience',
      pay: 'Salaire',
      rolls: 'Mélanges en plus',
      vetoes: 'Mises à l’écart en plus',
      material: 'Matériel en plus',
      weapons: 'Places d’armes',
      gear: 'Places d’équipement',
    },
    units: { percent: (n) => n + ' %', seconds: (n) => n + ' s' },
    ready: 'prête',
    base: 'Valeur de base',
    from: {
      character: (name) => 'Personnage : ' + name,
      shop: (name) => 'Boutique : ' + name,
      gear: (name) => 'Équipement : ' + name,
      extra: (name) => 'Bonus : ' + name,
    },
    unchanged: 'Rien ne modifie encore cette valeur.',
    multiplied: 'Personnage, boutique, équipement et bonus se multiplient entre eux.',
    notes: {
      critDmg: 'Les dégâts d’un coup critique par rapport à un coup normal.',
      hitPause: 'Pendant ce temps, rien ne te blesse après un coup.',
      shots: 'Vaut pour l’agrafeuse et l’élastique.',
    },
  },
  upgrades: {
    cushion: {
      name: 'Coussin',
      text: '4 points de vie en plus',
      total: (n) => n + ' points de vie',
    },
    insoles: {
      name: 'Semelles souples',
      text: 'Marcher 1 % plus vite',
      more: 'La roulade est aussi prête 2 % plus tôt',
      total: (n, roll) => n + ' % (roulade ' + roll + ' %)',
    },
    glasses: { name: 'Lunettes de lecture', text: '2 % de dégâts en plus', total: (n) => n + ' %' },
    council: {
      name: 'Comité d’entreprise',
      text: 'Mélanger une fois de plus',
      more: 'En cas de victoire, chaque mélange restant rapporte 10 €',
      total: (n) => n + ' fois',
    },
    raise: { name: 'Augmentation', text: '6 % de salaire en plus', total: (n) => n + ' %' },
    sicknote: { name: 'Arrêt maladie', text: 'Te sauve du burn-out une fois par jour' },
    veto: {
      name: 'Veto',
      text: 'Écarter une offre de plus par jour',
      more: 'En cas de victoire, chaque veto restant rapporte 10 €',
      total: (n) => n + ' fois',
    },
    thermos: {
      name: 'Bouteille thermos',
      text: 'Rend 0,05 point de vie par seconde',
      more: 'Le double sous 30 % de vie',
      total: (n) => n + ' par seconde',
    },
    nametag: {
      name: 'Badge aimanté',
      text: '5 % de portée de ramassage en plus',
      total: (n) => n + ' %',
    },
    regular: { name: 'Place attitrée', text: 'Ton arme de départ commence au niveau 2' },
    flextime: { name: 'Horaires flexibles', text: 'Un choix dès le début de la journée' },
    course: {
      name: 'Formation continue',
      text: '0,6 % d’expérience en plus',
      more: 'Dès le niveau 10, quatre cartes au choix tous les cinq niveaux',
      total: (n) => n + ' %',
    },
    protection: {
      name: 'Contrat en CDI',
      text: 'Invulnérable 0,01 seconde de plus après un coup',
      total: (n) => n + ' s',
    },
    vouchers: {
      name: 'Tickets-repas',
      text: 'Sandwichs et gâteau soignent 5 % de plus',
      total: (n) => n + ' %',
    },
    penny: {
      name: 'Pièce porte-bonheur',
      text: '0,3 % de chances de coup critique en plus',
      total: (n) => n + ' %',
    },
    emphasis: {
      name: 'Insistance',
      text: '2 % de dégâts critiques en plus',
      total: (n) => n + ' %',
    },
    rhetoric: {
      name: 'Cours d’éloquence',
      text: '1 % de dégâts en plus aux boss',
      total: (n) => n + ' %',
    },
    extension: {
      name: 'Délai supplémentaire',
      text: 'Laser, flaques, plantes et peinture durent 2 % de plus',
      total: (n) => n + ' %',
    },
    requisition: {
      name: 'Bon de matériel',
      text: 'Le boss de 12 h laisse une pièce de matériel de plus',
      total: (n) => n + (n === '1' ? ' pièce' : ' pièces'),
    },
    elbows: {
      name: 'Coups de coude',
      text: 'Les armes repoussent les ennemis 3 % plus loin',
      total: (n) => n + ' %',
    },
    floorplan: {
      name: 'Plan des locaux',
      text: 'Les armes de zone portent 0,5 % plus loin',
      total: (n) => n + ' %',
    },
    binder: {
      name: 'Chemise express',
      text: 'Les armes se rechargent 0,3 % plus vite',
      total: (n) => n + ' %',
    },
  },
  achievements: {
    noon: { name: 'Pause déjeuner', text: 'Tiens jusqu’à 12:00.' },
    crowd: { name: 'Traitement par lots', text: 'Élimine 300 ennemis en une partie.' },
    promoted: { name: 'Plan de carrière', text: 'Obtiens la promotion d’une arme.' },
    meeting: { name: 'Réunion ajournée', text: 'Bats la réunion dans l’open space.' },
    manager: { name: 'L’heure de partir', text: 'Bats le Patron.' },
    rush: {
      name: 'Heure de pointe',
      text: 'Après ta première victoire contre le Patron, élimine 500 ennemis en une minute.',
    },
    fit: {
      name: 'Santé de fer',
      text: 'Bats le Patron sans avoir besoin de l’arrêt maladie.',
    },
    geared: {
      name: 'Tout équipé',
      text: 'Après ta première victoire contre le Patron, amène 3 équipements au niveau 5 en une partie.',
    },
    paperjam: { name: 'Bourrage réglé', text: 'Bats l’imprimante dans l’open space.' },
    coffeemaker: { name: 'Détartrage', text: 'Bats la machine à café dans l’open space.' },
    appraisal: { name: 'Objectifs dépassés', text: 'Bats l’entretien annuel dans l’open space.' },
    greenthumb: { name: 'Main verte', text: 'Atteins le niveau 20 en une partie.' },
    smokebreak: {
      name: 'Pause non-fumeur',
      text: 'Survis à une alarme incendie sans subir de dégâts.',
    },
    cake: {
      name: 'Pas une miette',
      text: 'Mange 30 points de vie de gâteau avant qu’un ennemi y goûte.',
    },
    paperless: {
      name: 'Zéro papier',
      text: 'Bats le boss de 12:00 sans prendre de coup.',
    },
    cabinet: {
      name: 'Débranché',
      text: 'Bats la baie de serveurs dans la salle des serveurs.',
    },
    tangle: { name: 'Démêlé', text: 'Bats le sac de nœuds dans la salle des serveurs.' },
    hacker: { name: 'Mot de passe changé', text: 'Bats le hacker dans la salle des serveurs.' },
    update: {
      name: 'Me le rappeler demain',
      text: 'Bats la mise à jour forcée dans la salle des serveurs.',
    },
    dishwasher: { name: 'Nickel chrome', text: 'Bats le lave-vaisselle à la cantine.' },
    vending: { name: 'Consigne rendue', text: 'Bats le distributeur de boissons à la cantine.' },
    queue: { name: 'Au suivant', text: 'Bats la file d’attente à la cantine.' },
    canteen: { name: 'Assiette vide', text: 'Bats la cheffe de cuisine à la cantine.' },
    tube: { name: 'Tuyau débouché', text: 'Bats le tube pneumatique au service courrier.' },
    forklift: { name: 'Permis cariste', text: 'Bats le chariot élévateur au service courrier.' },
    dog: { name: 'Bon chien', text: 'Bats le chien de garde au service courrier.' },
    mailroom: {
      name: 'Retour à l’envoyeur',
      text: 'Bats la trieuse de colis au service courrier.',
    },
    rollshelf: { name: 'Bien rangé', text: 'Bats le rayonnage mobile aux archives.' },
    moth: { name: 'Lumière rallumée', text: 'Bats la mite géante aux archives.' },
    privacy: {
      name: 'Consentement retiré',
      text: 'Bats la déléguée à la protection des données aux archives.',
    },
    archive: { name: 'Affaire classée', text: 'Bats l’archiviste oublié aux archives.' },
    shredder: {
      name: 'Recollé au scotch',
      text: 'Bats le destructeur de documents à l’étage de la direction.',
    },
    consultancy: {
      name: 'Contrat résilié',
      text: 'Bats le cabinet de conseil à l’étage de la direction.',
    },
    golfcart: {
      name: 'Trou en un',
      text: 'Bats le conseil de surveillance à l’étage de la direction.',
    },
    executive: { name: 'Révocation', text: 'Bats le directoire à l’étage de la direction.' },
    paystation: { name: 'L’appoint', text: 'Bats la caisse automatique au parking.' },
    wrecker: { name: 'Décroché', text: 'Bats la dépanneuse au parking.' },
    attendant: { name: 'Stationnement gratuit', text: 'Bats le gardien du parking.' },
    carpark: {
      name: 'Rentre bien',
      text: 'Bats la voiture de fonction du Patron au parking.',
    },
    triple: { name: 'Copinage', text: 'Obtiens la promotion de trois armes en une partie.' },
    worktorule: {
      name: 'Grève du zèle',
      text: 'Bats le Patron avec deux armes au maximum.',
    },
    quarter: { name: 'Dans le vert', text: 'Survis à la clôture trimestrielle.' },
    team: {
      name: 'Esprit d’équipe',
      text: 'Bats le Patron avec l’employé de bureau, la stagiaire, le concierge et l’informaticienne.',
    },
    allstaff: { name: 'Sortie d’entreprise', text: 'Bats le Patron avec tous les personnages.' },
    finder: { name: 'Objets trouvés', text: 'Ramasse du matériel à un point de collecte.' },
    inventory: { name: 'Inventaire', text: 'Ramasse du matériel à chaque étage.' },
    sealed: { name: 'Cachet officiel', text: 'Obtiens ton premier tampon en or.' },
    upgraded: { name: 'Améliorée', text: 'Améliore une arme de départ au rang 1.' },
    masterpiece: { name: 'Chef-d’œuvre', text: 'Améliore une arme de départ au rang 3.' },
    armoury: { name: 'Arsenal de bureau', text: 'Améliore toutes les armes de départ au rang 3.' },
    marathon: {
      name: 'Coup de balai',
      text: 'Bats les vingt-neuf boss du marathon des boss.',
    },
    week: {
      name: 'Enfin vendredi',
      text: 'Survis à une semaine de travail entière.',
    },
    noroll: {
      name: 'Pas avec moi',
      text: 'Bats un boss final sans utiliser la roulade pendant le combat.',
    },
    closecall: { name: 'Sur les rotules', text: 'Gagne avec 10 points de vie au maximum.' },
    ownsteam: { name: 'À la force du poignet', text: 'Gagne sans aucune promotion d’arme.' },
    minimalist: { name: 'Minimaliste', text: 'Gagne sans aucun équipement.' },
    resilient: {
      name: 'Résistance au stress',
      text: 'Gagne avec stress 5 ou plus, à n’importe quel étage.',
    },
    burnout: {
      name: 'Burn-out ? Connais pas',
      text: 'Gagne avec stress 8, à n’importe quel étage.',
    },
    resume: { name: 'Beau CV', text: 'Obtiens au moins une fois la promotion de chaque arme.' },
    everyone: {
      name: 'Tour des bureaux',
      text: 'Bats au moins une fois chaque ennemi et chaque boss de la liste des ennemis.',
    },
    tinkerer: {
      name: 'Bricolage',
      text: 'Gagne avec les deux variantes d’atelier de la même arme de départ.',
    },
    dailyregular: { name: 'Fidèle au poste', text: 'Joue le service du jour 7 jours différents.' },
    ambitious: {
      name: 'Objectif atteint',
      text: 'Atteins un objectif avec la mise la plus élevée.',
    },
    overtime: { name: 'Compte épargne-temps', text: 'Tiens 5 heures sup après une victoire.' },
    yesboss: {
      name: 'Oui, chef\u00a0!',
      text: 'Accepte les trois appels du patron dans une partie et survis à la journée.',
    },
    speedy: { name: 'Départ express', text: 'Atteins 175 % de vitesse en une partie.' },
    doubled: { name: 'Double effet', text: 'Atteins 200 % de dégâts en une partie.' },
    softspot: {
      name: 'Point sensible',
      text: 'Atteins 45 % de chances de coup critique en une partie.',
    },
    indestructible: { name: 'Increvable', text: 'Atteins 250 points de vie en une partie.' },
    selfhealing: { name: 'Autoguérison', text: 'Atteins 3 soins par seconde en une partie.' },
    hoarder: { name: 'Tout pour moi', text: 'Atteins 350 % de portée de ramassage en une partie.' },
    piecework: {
      name: 'À la chaîne',
      text: 'Réduis la recharge des armes à 55 % ou moins en une partie.',
    },
    allrounder: {
      name: 'Mouton à cinq pattes',
      text: 'Atteins 3 de ces 7 valeurs élevées dans la même partie.',
    },
  },
};
export default fr;
