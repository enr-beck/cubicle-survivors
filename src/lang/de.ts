/* All game texts in German. The other languages have the same structure: the type check fails if a text is missing
   there or has a different name. */

/* The result of a daily shift for copying, everything already as text */
interface SharedResult {
  date: string;
  character: string;
  place: string;
  day: string;
  marks: string;
  won: boolean;
  clock: string;
  kills: string;
  points: string;
  attempt: number;
}

const de = {
  name: 'Deutsch',
  locale: 'de-DE',
  money: (n: string) => n + '\u00a0€',
  date: { day: 'numeric', month: 'numeric', year: 'numeric' } as Intl.DateTimeFormatOptions,
  percent: (n: string | number) => n + ' %',
  thousands: (n: number) => n + ' Tsd.',
  millions: (n: string) => n + '\u00a0Mio.',

  /* Fixed labels, assigned in index.html via data-text and data-label */
  changelog: {
    today: 'Heute',
    yesterday: 'Gestern',
    unread: 'Ungelesen',
    page: (n: number, all: number) => `Seite ${n}\u00a0von\u00a0${all}`,
    count: (n: number) => `${n} ungelesen`,
  },

  ui: {
    back: 'Zurück',
    clockIn: 'Einstempeln',
    dailyShift: 'Tägliche Schicht',
    changelog: 'Was ist neu?',
    newerVersions: 'Neuere Versionen',
    olderVersions: 'Ältere Versionen',
    newVersion: 'Neue Version verfügbar',
    reload: 'Neu laden',
    settings: 'Einstellungen',
    on: 'An',
    off: 'Aus',
    sound: 'Ton',
    music: 'Musik',
    sounds: 'Geräusche',
    background: 'Musik im Hintergrund',
    backgroundHint: 'Aus: Der Ton pausiert, solange das Spiel nicht im Vordergrund ist.',
    quieter: 'Leiser',
    louder: 'Lauter',
    fullscreen: 'Vollbild',
    resolution: 'Auflösung',
    camera: 'Kamera',
    cameraFar: 'Weit',
    cameraMedium: 'Mittel',
    cameraNear: 'Nah',
    cameraHint:
      'Weit: Du siehst am meisten vom Büro. Nah: Alles ist größer, Gegner siehst du aber erst später.',
    effects: 'Effekte',
    effectsLow: 'Wenig',
    effectsFull: 'Voll',
    effectsHint: 'Wenig: ohne Licht, Leuchten und Zeitlupe. Hilft, wenn das Spiel ruckelt.',
    shake: 'Bildschirmwackeln',
    quips: 'Sprüche der Figuren',
    dpad: 'Steuerkreuz',
    dpadHint: 'Unten links im Bild. Ziehen mit dem Finger geht daneben weiterhin.',
    copyResult: 'Ergebnis kopieren',
    shareLabel: 'Ergebnis zum Teilen',
    languageLabel: 'Sprache',
    soundLabel: 'Ton an oder aus',
    pauseLabel: 'Pause',
    bonuses: 'Aktuelle Boni',
    stats: 'Aktuelle Werte',
    progressLabel: 'Fortschritt bis zu den nächsten Bossen',
    intro:
      'Acht Stunden Büro in acht Minuten. Halte bis 17:00 Uhr durch, dann will der Chef noch kurz mit dir reden.',
    controls: 'Steuerung',
    move: 'Laufen',
    moveHow: 'WASD, Pfeiltasten, Controller oder Finger ziehen',
    moveKeys: ['W', 'A', 'S', 'D'],
    attack: 'Angreifen',
    attackHow: 'passiert von selbst',
    dodge: 'Ausweichen',
    dodgeHow: 'Leertaste, A am Controller oder Knopf unten rechts',
    spaceKey: 'Leertaste',
    ability: 'Fähigkeit',
    abilityHow: 'E, X am Controller oder der obere Knopf rechts.',
    bestDay: 'Bester Arbeitstag',
    today: 'Heute',
    office: 'Personalbüro',
    tabTeam: 'Team',
    tabLook: 'Aussehen',
    tabDay: 'Arbeitstag',
    tabShop: 'Shop',
    tabAchievements: 'Erfolge',
    whoWorks: 'Wer arbeitet heute?',
    whereWork: 'Wo wird gearbeitet?',
    whichDay: 'Was für ein Tag wird das?',
    outfitTitle: 'Was ziehst du an?',
    looksHint:
      'Passt jeder Figur und ändert nur das Aussehen. Manche bekommst du nur durch Erfolge.',
    companionTitle: 'Wer läuft mit?',
    companionHint:
      'Läuft dir hinterher und tut sonst nichts. Begleiter bekommst du nur durch Erfolge.',
    chairTitle: 'Worauf rollst du?',
    chairHint:
      'Dein Sitz für die Ausweichrolle. Ändert nur das Aussehen. Besondere bekommst du nur durch Erfolge.',
    gildingTitle: 'Soll deine Waffe glänzen?',
    gildingHint:
      'Zeigt sich nur an der Startwaffe auf Stufe 3, also nicht in der täglichen Schicht. Gold bekommst du nur durch Erfolge.',
    titleTitle: 'Welchen Titel trägst du?',
    titleHint:
      'Steht auf dem Dienstausweis unter deinem Namen und ändert sonst nichts. Titel bekommst du nur durch Erfolge.',
    floorHint:
      'Einmal kaufen, in jedem Stockwerk verlegen. Ändert nur das Aussehen. Manche bekommst du nur durch Erfolge.',
    stress: 'Stress',
    lessStress: 'Weniger Stress',
    moreStress: 'Mehr Stress',
    stressHint:
      'Jede Stufe macht Gegner gleich viel stärker. Manche bringen noch etwas Besonderes, das bleibt. Ein Sieg öffnet die nächste, in jedem Stockwerk einzeln.',
    goalTitle: 'Zielvereinbarung',
    packing: 'Packliste',
    choosePacking: 'Waffen auswählen',
    stakeLabel: 'Einsatz',
    shop: 'Büro-Shop',
    statistics: 'Statistik',
    statisticsDetails: 'Wo und mit wem du gewinnst',
    foesDetails: 'Wer dir wo begegnet',
    foesHint:
      'Wen du noch nie besiegt hast, erkennst du nur am Schatten. Die Werte gelten um 09:00 Uhr an einem normalen Tag ohne Stress, normale Gegner werden mit jeder Stunde zäher. Tempo 100 % ist das Grundtempo deiner Figur.',
    marathon: 'Boss-Marathon',
    marathonIntro:
      'Neunundzwanzig Bosse, einer nach dem anderen, und sonst niemand. Der Aufzug bringt dich von Stockwerk zu Stockwerk. Deine Einkäufe zählen. Arbeitstag und Zielvereinbarung gelten hier nicht, Stress stellst du eigens dafür ein.',
    week: 'Arbeitswoche',
    weekIntro:
      'Fünf kurze Tage von Montag bis Freitag am Stück. Waffen, Level und Gesundheit nimmst du mit, und um 17:00 Uhr kommt jedes Mal ein Boss. Danach wählst du das Stockwerk für den nächsten Tag. Deine Einkäufe zählen. Arbeitstag, Stress und Zielvereinbarung gelten hier nicht.',
    ranking: 'Rangliste',
    rankingHint:
      'Wähle einen Namen, dann zählt jede tägliche Schicht, die du ab jetzt antrittst. Dein Name und dein bestes Ergebnis des Tages sind für alle sichtbar.',
    transfer: 'Spielstand mitnehmen',
    transferGive:
      'Kopiere diesen Code und füge ihn auf dem anderen Gerät hier ein. Behalte ihn für dich: Auch dein Name in der Rangliste steckt darin. Auf iPhone und iPad hat die App auf dem Home-Bildschirm einen eigenen Spielstand, getrennt von Safari.',
    transferTake: 'Hast du einen Code von einem anderen Gerät? Füge ihn hier ein.',
    ownCode: 'Dein Code',
    pastedCode: 'Code einfügen',
    takeCode: 'Übernehmen',
    playerName: 'Dein Name',
    rename: 'Name ändern',
    legal: 'Datenschutz und Impressum',
    imprint: 'Impressum',
    dailyIntro:
      'Heute ist die Schicht für alle gleich. Einkäufe zählen nicht, dafür stehen alle Waffen bereit. Ab 17:00 Uhr bringen nur noch Bosse und ein schneller Sieg Punkte.',
    decline: 'Ablehnen',
    accept: 'Annehmen',
    callFrom: 'Am Telefon: der Chef',
    callTask: 'Auftrag',
    callReward: 'Belohnung',
    pauseTitle: 'Kaffeepause',
    pauseText: 'Die Akten warten geduldig.',
    resume: 'Weiterarbeiten',
    quit: 'Tag abbrechen',
    watchCredits: 'Abspann ansehen',
    skipCredits: 'Taste oder Tippen: überspringen',
    overtime: 'Überstunden machen',
  },

  settings: {
    resolution: (width: number, height: number) =>
      width + ' × ' + height + ' Pixel. Weniger ist unschärfer, läuft aber flüssiger.',
    fullscreenFailed: 'Vollbild erlaubt der Browser nur mit Maus, Finger oder Tastatur.',
  },
  title: {
    office: (money: string) => 'Personalbüro (' + money + ')',
    noBest: 'noch keiner',
    best: (won: boolean, clock: string, kills: number) =>
      (won ? 'überstanden, ' : clock + ' Uhr, ') + kills + ' erledigt',
  },
  hud: {
    level: (level: number) => 'Level ' + level,
    kills: (kills: number) => kills + ' erledigt',
    weapons: 'Waffen',
    gear: 'Ausstattung',
    extras: 'Kleine Boni',
    /* Stamp on a super weapon, short */
    promoted: 'Befördert',
  },
  /* Sidebar when picking and pausing */
  equipment: {
    none: 'Noch keine. Sie kommen mit Ausstattung, Shop und Spielfigur.',
    title: (name: string, level: string) => name + ', ' + level,
    promoted: 'Befördert',
    damage: (n: string) => 'Schaden pro Treffer: ' + n,
    damagePerSecond: (n: string) => 'Schaden pro Sekunde: ' + n,
    count: (n: number) => 'Anzahl: ' + n,
    promotion: (gear: string) => 'Beförderbar nach Stufe 5 mit „' + gear + '“.',
    perLevel: (text: string) => 'Pro Stufe: ' + text,
    /* how often a small bonus was picked */
    times: (n: string) => n + '×',
    eachTime: (text: string) => 'Jedes Mal: ' + text,
  },
  messages: {
    find: (name: string) => name + ' in der Nähe! Stell dich zum Einsammeln in den Kreis.',
    achievement: (name: string, reward: string) => 'Erfolg „' + name + '“: ' + reward,
    unlocked: (weapon: string) => weapon + ' freigeschaltet!',
    look: (name: string, money: string) => name + ' freigeschaltet, dazu ' + money + ' Prämie!',
    title: (name: string, money: string) => 'Titel „' + name + '“, dazu ' + money + ' Prämie!',
    memento: (name: string, money: string) => 'Andenken „' + name + '“, dazu ' + money + ' Prämie!',
    bonus: (money: string) => money + ' Prämie!',
    evolved: (name: string, evolved: string) => name + ' wurde befördert: ' + evolved + '!',
    sicknote: 'Krankenschein eingereicht. Es geht weiter!',
    overtime: (clock: string) => 'Überstunden: ' + clock + ' Uhr. Niemand dankt es dir.',
    newCharacter: (name: string) => 'Neu im Team: ' + name + '!',
  },
  offers: {
    levelUp: (level: number) => 'Level ' + level + ': Such dir was aus',
    flextime: 'Gleitzeit: Such dir vorab was aus',
    parcel: 'Hauspost für dich',
    newWeapon: 'Neue Waffe',
    newGear: 'Neue Ausstattung',
    /* stamp on the card of something new */
    fresh: 'Neu',
    level: (n: number) => 'Stufe ' + n,
    evolution: 'Beförderung!',
    instant: 'Sofort',
    extra: 'Kleiner Bonus',
    sandwich: 'Butterbrot',
    sandwichText: (n: number) => 'Heilt ' + n + ' Leben.',
    neededFor: (weapon: string) => 'Nötig, um „' + weapon + '“ zu befördern.',
    /* names: the weapons that benefit, or the one that causes the status */
    causes: {
      stuck: (names: string) =>
        'Festgeklebte Gegner nehmen 25\u00a0% mehr Schaden von: ' + names + '.',
      scalded: (names: string) =>
        'Verbrüht Gegner. Sie nehmen dann 25\u00a0% mehr Schaden von: ' + names + '.',
      confused: (names: string) =>
        'Verwirrt Gegner. Sie nehmen dann 25\u00a0% mehr Schaden von: ' + names + '.',
      dazzled: (names: string) =>
        'Geblendete Gegner nehmen 25\u00a0% mehr Schaden von: ' + names + '.',
      wet: (names: string) =>
        'Macht Gegner nass. Sie rutschen dann bei Stößen weiter und nehmen 25\u00a0% mehr Schaden von: ' +
        names +
        '.',
      stunned: (names: string) =>
        'Betäubt Gegner kurz. Sie nehmen dann 25\u00a0% mehr Schaden von: ' + names + '.',
      marked: (names: string) =>
        'Markiert Gegner. Kritische Treffer sind dann wahrscheinlicher, und sie nehmen 25\u00a0% mehr Schaden von: ' +
        names +
        '.',
      drowsy: (names: string) =>
        'Macht Gegner schläfrig. Sie schaden dir dann weniger und nehmen 25\u00a0% mehr Schaden von: ' +
        names +
        '.',
    },
    benefits: {
      stuck: (names: string) => '25\u00a0% mehr Schaden an Festgeklebten (' + names + ').',
      scalded: (names: string) => '25\u00a0% mehr Schaden an Verbrühten (' + names + ').',
      confused: (names: string) => '25\u00a0% mehr Schaden an Verwirrten (' + names + ').',
      dazzled: (names: string) => '25\u00a0% mehr Schaden an Geblendeten (' + names + ').',
      wet: (names: string) => '25\u00a0% mehr Schaden an Nassen (' + names + ').',
      stunned: (names: string) => '25\u00a0% mehr Schaden an Betäubten (' + names + ').',
      marked: (names: string) => '25\u00a0% mehr Schaden an Markierten (' + names + ').',
      drowsy: (names: string) => '25\u00a0% mehr Schaden an Schläfrigen (' + names + ').',
    },
    reroll: (n: number) => 'Neu mischen (' + n + ' übrig)',
    veto: (n: number) => 'Streichen (' + n + ' übrig)',
    cancelVeto: 'Nichts streichen',
    strike: 'Was willst du heute nicht mehr sehen?',
  },
  /* Small bonuses for when there is nothing else left */
  extras: {
    praise: {
      name: 'Fleißsternchen',
      text: (n: string) => n + ' % mehr Schaden.',
      total: (n: string) => 'Zusammen dann ' + n + ' %.',
    },
    shortcut: {
      name: 'Kurzer Dienstweg',
      text: (n: string) => 'Du läufst ' + n + ' % schneller.',
      total: (n: string) => 'Zusammen dann ' + n + ' %.',
    },
    cookie: {
      name: 'Nervenkeks',
      text: (n: string) => n + ' mehr Leben.',
      total: (n: string) => 'Zusammen dann ' + n + '.',
    },
    powerbar: {
      name: 'Energieriegel',
      text: (n: string) => 'Waffen laden ' + n + ' % schneller.',
      total: (n: string) => 'Zusammen dann ' + n + ' %.',
    },
    clover: {
      name: 'Kleeblatt',
      text: (n: string) => n + ' % mehr Chance auf kritische Treffer.',
      total: (n: string) => 'Zusammen dann ' + n + ' %.',
    },
    breeze: {
      name: 'Frische Luft',
      text: (n: string) => 'Bringt ' + n + ' Leben pro Sekunde zurück.',
      total: (n: string) => 'Zusammen dann ' + n + '.',
    },
    priority: {
      name: 'Chefsache',
      text: (n: string) => n + ' % mehr Schaden an Bossen.',
      total: (n: string) => 'Zusammen dann ' + n + ' %.',
    },
  },
  office: {
    /* where long words in the names of the characters may break on the small tiles */
    breaks:
      'Sach|bearbeiter Buch|halterin Haus|meister Abteilungs|leiter Werk|student Außen|dienstler Projekt|leiterin Haus|technikerin Reinigungs|kraft Empfangs|dame Betriebs|arzt',
    today: (choice: string) => 'Heute: ' + choice,
    /* what has been achieved with a character */
    progress: { stress: 'Stress', days: 'Arbeitstage', tier: 'Waffenstufe', seminars: 'Lehrgänge' },
    /* highest stress level that can be chosen, on the card of a floor */
    stressUnlocked: 'Stress freigeschaltet',
    progressHint:
      'Stress und Arbeitstage zählen ohne die tägliche Schicht. Freigeschaltet werden sie für alle Figuren zusammen.',
    locked: 'Gesperrt',
    onDuty: 'Heute im Dienst',
    choose: 'Auswählen',
    needsAchievement: (name: string) => 'Schaffe zuerst den Erfolg „' + name + '“.',
    tasks: {
      promote: (weapon: string) => 'Befördere „' + weapon + '“.',
      win: (weapon: string) => 'Befördere „' + weapon + '“ und überstehe den Tag.',
    },
    surviveDay: (day: string) => 'Erst „' + day + '“ überstehen.',
    dayReward: (day: string, money: string) => 'Arbeitstag „' + day + '“ und ' + money,
    normalPay: 'Normales Gehalt',
    morePay: (n: number) => n + ' % mehr Gehalt',
    perLevel: ' pro Stufe',
    total: (now: string, next: string | false) => 'Jetzt ' + now + (next ? ', danach ' + next : ''),
    levelOf: (n: number, max: number) => 'Stufe ' + n + ' von ' + max,
    buy: (name: string) => name + ' kaufen',
    full: 'Voll',
    achievements: (n: number, max: number) => 'Erfolge (' + n + ' von ' + max + ')',
    done: 'Geschafft: ',
    reward: 'Belohnung: ',
    weaponWithGear: (weapon: string, gear: string) => weapon + ' mit ' + gear,
  },
  /* Seminars of the characters, see src/game/seminars.ts */
  seminars: {
    title: 'Lehrgänge',
    recharge: (n: string) => 'Lädt in ' + n + ' Sekunden',
    level: (n: number) => 'Stufe ' + n,
    faster: (now: string, before: string) => 'Lädt in ' + now + ' statt ' + before + ' Sekunden.',
    longer: (now: string, before: string) =>
      'Wirkt ' + now + ' statt ' + before + ' Sekunden lang.',
    hint: 'Lehrgänge verbessern die Spezialfähigkeit dieser Figur. In der täglichen Schicht zählen sie nicht.',
    booked: 'Absolviert',
    locked: 'Erst nach einem Sieg mit dieser Figur',
    better: {
      barista: (now: string, before: string) => now + ' statt ' + before + ' Pfützen.',
      developer: (now: string, before: string) =>
        'Danach bist du ' + now + ' statt ' + before + ' Sekunden unverwundbar.',
      intern: (now: string, _before: string) =>
        'Die angezogenen Büroklammern bringen ' + now + ' % mehr Erfahrung.',
      it: (now: string, _before: string) =>
        'Danach laden alle Waffen ' + now + ' Sekunden lang doppelt so schnell.',
      apprentice: (now: string, before: string) =>
        now + ' statt ' + before + ' Rollen hintereinander.',
      designer: (now: string, _before: string) => 'Der Weg wird ' + now + ' % breiter.',
      doctor: (now: string, before: string) =>
        'Heilt ' + now + ' statt ' + before + ' % deiner Leben.',
    },
    special: {
      hero: 'Du läufst dabei nicht mehr langsamer.',
      barista: 'In deinen eigenen Pfützen heilst du langsam.',
      janitor: 'Gegner, die dabei stehen bleiben, bekommen 30 % mehr Schaden.',
      developer: 'An der alten Stelle bleibt kurz eine Kopie, die Gegner anlockt.',
      receptionist: 'Schließt der Wartebereich, bekommen alle Schaden, die noch dort sitzen.',
      retiree: 'Wer dabei mit anderen zusammenstößt, bekommt Schaden.',
      intern: 'Auch neue Büroklammern fliegen noch 5 Sekunden lang zu dir.',
      accountant: (n: string) =>
        'Gegner, die du dabei in deiner Nähe besiegst, zählen doppelt fürs Gehalt, höchstens ' +
        n +
        ' pro Schicht.',
      it: 'Verschwundene Geschosse treffen ihre Absender.',
      lead: 'Gegner, die von anderen besiegt werden, bringen 50 % mehr Erfahrung.',
      apprentice: 'Jede Ausweichrolle stößt Gegner zur Seite.',
      gardener: 'Die Ranken vergiften alle, die sie festhalten.',
      student: 'Jeder besiegte Gegner verlängert den Schub etwas, um höchstens 3 Sekunden.',
      projectlead: 'Fällt das Ziel, bekommen alle Gegner daneben Schaden.',
      technician:
        'Besiegte gefrorene Gegner zerspringen und treffen und bremsen die Gegner daneben.',
      designer: 'Der Weg bleibt 5 Sekunden lang und bremst alle, die ihn überqueren.',
      cleaner: 'Gegner, die dabei gegen Möbel rutschen, bekommen Schaden.',
      doctor: 'Überschüssige Heilung schützt dich 8 Sekunden lang vor Schaden.',
      guard: 'Geblendete Gegner lassen ab und zu eine zusätzliche Büroklammer fallen.',
      salesrep: 'Du wählst aus zwei Waffen, statt eine zufällige zu bekommen.',
    },
  },
  /* Workshop: variants of the starting weapon */
  tiers: {
    title: (weapon: string) => 'Waffenstufe: ' + weapon,
    hint: 'Mit Material wird die Startwaffe dieser Figur stärker, mit jeder Variante. In der täglichen Schicht zählt das nicht.',
    now: (n: number) => (n ? 'Jetzt: Stufe ' + n : 'Jetzt: ohne Stufe'),
    none: 'Noch keine Verstärkung.',
    next: (n: number) => 'Danach: Stufe ' + n,
    have: (have: number, need: number) => have + ' von ' + need,
    buy: 'Aufwerten',
    full: (n: number) => 'Höchste Stufe (' + n + ')',
    /* what the highest tier adds */
    effects: {
      stapler:
        'Jede zehnte Klammer nagelt einen Gegner 1,5 Sekunden fest. Bosse treffen sie stattdessen mit doppeltem Schaden.',
      mugs: 'Alle 8 Sekunden schwingen die Tassen einmal weit aus.',
      punch: 'Wer am Konfetti scheitert, zerplatzt in sechs neue Schnipsel.',
      spill: 'Wer in einer Pfütze besiegt wird, hinterlässt kurz eine kleine.',
      chair: 'Jeder Abpraller bringt 20 % mehr Schaden.',
      mail: 'Auf jede fünfte Welle folgt eine zweite mit halbem Schaden.',
      laser: 'Alle 5 Sekunden verwirrt der Strahl: Wen er trifft, der irrt kurz umher.',
      rubberband: 'Der letzte Sprung macht dreifachen Schaden.',
      plant: 'Jeder zehnte gefressene Gegner heilt 1 Leben.',
      blaster: 'Jede vierte Salve hat doppelt so viele Pfeile.',
      briefcase:
        'Jeder Gegner auf dem Hinweg bringt 5 % mehr Schaden auf dem Rückweg, höchstens 60 %.',
      sticky: 'Besiegt ein Zettel jemanden, fliegt ein neuer zum Nachbarn weiter.',
      fan: 'Jeder vierte Windstoß friert Gegner kurz ein. Die Klimaanlage friert länger ein.',
      duck: 'Jedes fünfte Quietschen reicht fast doppelt so weit.',
      pen: 'Jeder zehnte Treffer der Farbspur macht dreifachen Schaden.',
      mop: 'Jeder vierte Wischer geht ganz herum. Der nasse Boden der Bohnermaschine bleibt länger liegen.',
      bell: 'Jeder dritte Wurf klingelt und platzt einmal öfter.',
      syringe: 'Jeder sechste Schub ist eine Auffrischung: doppelter Schaden, vierfache Heilung.',
      flashlight:
        'Jeder achte Treffer ist Fernlicht: Es reicht viel weiter und macht doppelten Schaden.',
      typewriter: 'Jede dritte Zeile hat einen Durchschlag: Jeder Buchstabe fliegt doppelt.',
    },
  },
  storage: {
    title: 'Material',
    hint: 'Bosse lassen welches zurück, und dreimal am Tag liegt etwas herum: Stell dich kurz in den Kreis. Du behältst es auch, wenn du verlierst. Damit verstärkst du deine Startwaffen. Nicht in der täglichen Schicht und im Boss-Marathon.',
    stamp: (one: string, two: string) => 'Endbosse ab ' + one + ', zwei ab ' + two,
    trader:
      'Was du schon einmal gefunden hast, verkauft dir auch der Materialhändler. Mit jedem Stück verdoppelt sich der Preis dieses Materials, mit jeder Schicht ab drei Minuten halbiert er sich wieder. Goldene Stempel hat er nicht.',
    buy: (name: string, price: string) => 'Ein Stück ' + name + ' für ' + price + ' kaufen',
  },
  materials: {
    clips: 'Büroklammern',
    cable: 'Kupferkabel',
    steel: 'Edelstahl',
    tape: 'Paketband',
    wax: 'Siegelwachs',
    goldleaf: 'Blattgold',
    oil: 'Motoröl',
    goldstamp: 'Goldene Stempel',
  },
  packing: {
    hint: (n: number) =>
      (n === 1
        ? 'Eine Waffe darf zu Hause bleiben. Sie wird dir dann den ganzen Tag nicht angeboten.'
        : 'Bis zu ' +
          n +
          ' Waffen dürfen zu Hause bleiben. Sie werden dir dann den ganzen Tag nicht angeboten.') +
      ' Gilt nicht in der täglichen Schicht.',
    locked: (n: number) => 'Öffnet, sobald du ' + n + ' Waffen freigeschaltet hast.',
    atHome: (names: string) => 'Bleibt zu Hause: ' + names,
    none: 'Alles kommt mit.',
    count: (n: number, max: number) => n + ' von ' + max + ' zu Hause',
    packed: 'Eingepackt',
    home: 'Bleibt zu Hause',
    own: 'Deine Startwaffe',
  },
  workshop: {
    title: (weapon: string) => 'Werkstatt: ' + weapon,
    hint: 'Jeder Umbau spielt sich anders, ist aber etwa gleich stark. Er gilt nur für die eigene Startwaffe, nicht in der täglichen Schicht.',
    locked: (character: string) =>
      'Öffnet, sobald du mit dieser Figur einen Tag überstehst: ' + character + '.',
    active: 'Einsatzbereit',
    closed: 'Noch zu',
    share: (n: string, unit: string) => n + ' % ' + unit,
  },
  variants: {
    heavyduty: {
      name: 'Blockhefter',
      text: 'Langsam, aber jede Klammer geht durch ganze Reihen.',
    },
    plier: { name: 'Klammeraffe', text: 'Schießt schnell, dafür mit schwachen Klammern.' },
    espresso: { name: 'Espressotassen', text: 'Kreisen schnell und dicht um dich herum.' },
    jumbo: { name: 'Literbecher', text: 'Kreisen langsam in weitem Bogen und treffen hart.' },
    singlehole: {
      name: 'Einzellocher',
      text: 'Schmaler Strahl aus Konfetti, der weit reicht. Gut zielen!',
    },
    confetti: { name: 'Konfettikanone', text: 'Streut Konfetti in alle Richtungen.' },
    ristretto: { name: 'Ristretto', text: 'Kleine Pfützen, aber sehr heiß.' },
    filter: { name: 'Filterkaffee', text: 'Große Pfützen, die lange bleiben und schwach brennen.' },
    stool: { name: 'Rollhocker', text: 'Klein und flink, prallt besonders oft ab.' },
    wing: { name: 'Ohrensessel', text: 'Groß und langsam, räumt eine ganze Schneise frei.' },
    urgent: { name: 'Eilmeldung', text: 'Kleine Druckwellen, schnell hintereinander.' },
    newsletter: { name: 'Newsletter', text: 'Kommt selten, erreicht dafür fast alle.' },
    pointer: { name: 'Zeigestock', text: 'Kurzer Strahl, der hart trifft.' },
    crossline: {
      name: 'Kreuzlinienlaser',
      text: 'Doppelt so viele Strahlen, jeder etwas schwächer.',
    },
    canning: { name: 'Einmachgummi', text: 'Springt seltener weiter, trifft dafür hart.' },
    hairtie: { name: 'Haargummi', text: 'Springt durch die ganze Menge, trifft aber schwächer.' },
    cactus: { name: 'Kaktus', text: 'Sticht alles, was direkt danebensteht.' },
    ivy: { name: 'Efeu', text: 'Reicht weit, schnappt aber nach weniger Gegnern zugleich.' },
    precision: {
      name: 'Präzisionsblaster',
      text: 'Zielt von selbst auf den nächsten Gegner, mit kürzeren Salven.',
    },
    bouncy: {
      name: 'Flummi-Blaster',
      text: 'Die Pfeile prallen lange zwischen den Gegnern hin und her.',
    },
    hardshell: { name: 'Hartschalenkoffer', text: 'Groß und schwer, fliegt aber nicht weit.' },
    laptop: { name: 'Laptoptasche', text: 'Leicht, fliegt weit und oft.' },
    flipchart: { name: 'Flipchart-Bögen', text: 'Selten, platzen dafür richtig groß.' },
    flags: { name: 'Seitenmarker', text: 'Viele kleine Zettel, die schneller platzen.' },
    handheld: { name: 'Handventilator', text: 'Pustet schwach, dafür fast ununterbrochen.' },
    windmachine: { name: 'Windmaschine', text: 'Seltene Böen, die den ganzen Raum leerfegen.' },
    ducklings: { name: 'Entenküken', text: 'Doppelt so viele, dafür noch ganz klein.' },
    giantduck: { name: 'Riesenente', text: 'Watschelt ran und quietscht selten, aber gewaltig.' },
    fineliner: { name: 'Fineliner', text: 'Dünner Strich, der kräftig wehtut.' },
    broadbrush: { name: 'Breitpinsel', text: 'Breite Spur, die etwas schneller trocknet.' },
    broom: { name: 'Besen', text: 'Kehrt weiter und fegt Gegner kräftig zur Seite.' },
    duster: { name: 'Staubwedel', text: 'Wedelt doppelt so oft, kitzelt aber eher.' },
    cowbell: { name: 'Kuhglocke', text: 'Seltener, dafür im ganzen Stockwerk zu hören.' },
    bikebell: { name: 'Fahrradklingel', text: 'Klingelt kurz und platzt schneller.' },
    insulinpen: { name: 'Insulinpen', text: 'Piekst doppelt so oft, aber nur ganz leicht.' },
    horsesyringe: {
      name: 'Pferdespritze',
      text: 'Selten, riesig und geht durch viele Gegner durch.',
    },
    headlamp: { name: 'Stirnlampe', text: 'Leuchtet breit aus, was nah vor dir steht.' },
    longtorch: {
      name: 'Stabtaschenlampe',
      text: 'Schmaler Strahl, der weit reicht und kräftig brennt.',
    },
    portable: {
      name: 'Reiseschreibmaschine',
      text: 'Klein und leicht. Tippt fast doppelt so schnell, aber nur sanft.',
    },
    golfball: {
      name: 'Kugelkopfmaschine',
      text: 'Tippt langsam, aber jeder Buchstabe geht durch und sitzt.',
    },
  },
  /* Statistics about the runs played */
  statistics: {
    hint: (limit: number, clock: string) =>
      'Gewonnene Runden, nur auf diesem Gerät gespeichert, höchstens die letzten ' +
      limit +
      '. Brichst du den Tag ab, gilt das als Niederlage, außer vor ' +
      clock +
      ' Uhr.',
    none: 'Noch keine Runde gespielt. Die tägliche Schicht zählt extra.',
    total: (rounds: number, wins: number, share: string) =>
      (rounds === 1 ? '1 Runde' : rounds + ' Runden') +
      ' gespielt, ' +
      wins +
      ' gewonnen (' +
      share +
      ').',
    wins: (wins: number, rounds: number, share: string) =>
      wins + ' von ' + rounds + ' (' + share + ')',
    upgrades: 'Gekaufte Upgrades',
    upgradeLevels: (from: number, to: number | undefined) =>
      from === 0 ? 'Keine' : to ? from + ' bis ' + to + ' Stufen' : 'Ab ' + from + ' Stufen',
    attempts: 'Alle Versuche',
  },
  /* Overview of enemies per floor */
  foeOverview: {
    title: (n: number, max: number) => 'Gegner (' + n + ' von ' + max + ' besiegt)',
    progress: (n: number, max: number) => n + ' von ' + max,
    unknown: '???',
    unknownText: 'Noch nie besiegt.',
    health: 'Leben',
    damage: 'Schaden',
    speed: 'Tempo',
    xp: 'Erfahrung',
    from: 'Ab',
    count: (n: number, number: string) => number + '-mal besiegt',
    notHere: 'Hier noch nicht besiegt',
  },
  /* Outfits, floor coverings, companions, chairs and gilding */
  looks: {
    floorTitle: (place: string) => 'Welcher Boden liegt hier? (' + place + ')',
    active: {
      outfit: 'Angezogen',
      floor: 'Verlegt',
      companion: 'Läuft mit',
      chair: 'Fährt mit',
      gilding: 'Im Einsatz',
      title: 'Steht auf dem Ausweis',
    },
    earn: (name: string) => 'Erfolg „' + name + '“',
    /* in the list of achievements */
    reward: {
      outfit: (name: string, money: string) => 'Outfit „' + name + '“ und ' + money,
      floor: (name: string, money: string) => 'Boden „' + name + '“ und ' + money,
      companion: (name: string, money: string) => 'Begleiter „' + name + '“ und ' + money,
      chair: (name: string, money: string) => 'Sitz „' + name + '“ und ' + money,
      gilding: (name: string, money: string) => '„' + name + '“ und ' + money,
      title: (name: string, money: string) => 'Titel „' + name + '“ und ' + money,
      memento: (name: string, money: string) => 'Andenken „' + name + '“ und ' + money,
    },
    outfit: {
      none: 'Dienstkleidung',
      headband: 'Krawatte um den Kopf',
      partyhat: 'Partyhut',
      shades: 'Sonnenbrille',
      santahat: 'Weihnachtsmütze',
      propeller: 'Propellermütze',
      cape: 'Heldenumhang',
      wizardhat: 'Zauberhut',
      crown: 'Krone',
      mothwings: 'Mottenflügel',
      hardhat: 'Bauhelm',
      cablescarf: 'Kabelschal',
      golfcap: 'Golfkappe',
      peakedcap: 'Parkwächtermütze',
      flames: 'Flammenfrisur',
      mortarboard: 'Doktorhut',
    },
    floor: {
      none: 'Wie geliefert',
      parquet: 'Parkett',
      chess: 'Schachbrett',
      lawn: 'Rasen',
      playrug: 'Spielteppich',
      stars: 'Kinoteppich',
      confetti: 'Konfettiboden',
      tiles: 'Kantinenfliesen',
      asphalt: 'Asphalt',
      redcarpet: 'Roter Teppich',
    },
    companion: {
      none: 'Niemand',
      cat: 'Bürokatze',
      pottedplant: 'Topfpflanze auf Beinen',
      ghost: 'Bürogeist',
    },
    chair: {
      none: 'Schreibtischstuhl',
      officestool: 'Bürohocker',
      executivechair: 'Chefsessel',
      shoppingcart: 'Einkaufswagen',
      flamechair: 'Schreibtischstuhl mit Flammen',
    },
    gilding: {
      none: 'Ohne Gold',
      goldweapon: 'Goldene Waffe',
      goldshots: 'Goldene Waffe und Geschosse',
    },
    title: {
      none: 'Kein Titel',
      healthy: 'Kerngesund',
      fireproof: 'Feuerfest',
      teamplayer: 'Teamfähig',
      onfumes: 'Auf dem Zahnfleisch',
      selfmade: 'Aus eigener Kraft',
      frugal: 'Wunschlos glücklich',
      unshaken: 'Belastbar',
      fixture: 'Stammgast',
      versatile: 'Kann einfach alles',
    },
    /* on the shelf of the start screen */
    mementos: (n: number, all: number) => 'Andenken: ' + n + ' von ' + all,
    memento: {
      paperball: 'Zerknüllte Seite',
      coffeepot: 'Kaffeekanne',
      topmarks: 'Gerahmte Bestnote',
      plug: 'Netzstecker',
      can: 'Getränkedose',
      capsule: 'Rohrpostbüchse',
      handwheel: 'Kurbel vom Rollregal',
      padlock: 'Vorhängeschloss',
      shreds: 'Glas voller Schnipsel',
      flipchart: 'Kleines Flipchart',
      coinstack: 'Münzstapel',
      towhook: 'Abschlepphaken',
    },
  },
  /* Performance target: stake on a target before the workday */
  goal: {
    hint: 'Setz Geld auf ein Ziel für den nächsten Tag. Schaffst du es und überstehst den Tag, bekommst du das Doppelte zurück. Sonst ist der Einsatz weg, auch wenn du abbrichst oder die Seite schließt.',
    tooPoor: (money: string) => 'Dafür brauchst du mindestens ' + money + '.',
    none: 'Kein Ziel',
    noneText: 'Einfach nur arbeiten.',
    stake: 'Einsatz',
    choice: (name: string, money: string) => 'Ziel „' + name + '“ für ' + money,
    started: (name: string, text: string) => 'Ziel „' + name + '“: ' + text,
    failed: (name: string) => 'Ziel „' + name + '“ verfehlt.',
    current: (name: string, text: string) => 'Ziel „' + name + '“: ' + text,
    progress: (n: number, limit: number) => 'Bisher ' + n + ' von ' + limit + '.',
    quitHint: (money: string) => 'Brichst du ab, sind ' + money + ' weg.',
    result: (done: boolean, money: string) => (done ? 'geschafft, ' : 'verfehlt, ') + money,
  },
  goals: {
    weapons: {
      name: 'Leichtes Gepäck',
      text: (n: string | number, gear: number | undefined) =>
        n === 1
          ? 'Höchstens eine Waffe.'
          : 'Höchstens ' + n + ' Waffen, höchstens ' + gear + '-mal Ausstattung wählen.',
    },
    gear: {
      name: 'Sparkurs',
      text: (n: string | number) =>
        'Höchstens ' + (n === 1 ? 'einmal' : n + '-mal') + ' Ausstattung wählen.',
    },
    health: {
      name: 'Gesund bleiben',
      text: (n: string | number) => 'Nie unter ' + n + ' Leben fallen.',
    },
    early: {
      name: 'Pünktlich raus',
      text: (clock: string | number) => 'Den letzten Boss vor ' + clock + ' Uhr besiegen.',
    },
    promotions: {
      name: 'Beförderungsrunde',
      text: (n: string | number) => n + ' Waffen befördern.',
    },
  },
  daily: {
    date: 'Datum',
    character: 'Figur',
    traits: 'Eigenheiten',
    place: 'Arbeitsplatz',
    day: 'Arbeitstag',
    best: 'Dein Bestwert heute',
    points: (n: string) => n + ' Punkte',
    noBest: 'noch keiner',
    start: 'Schicht antreten',
    retry: 'Noch ein Versuch',
    copied: 'Kopiert',
    copyFailed: 'Text ist markiert, bitte selbst kopieren',
  },
  /* Leaderboard of the daily shift */
  ranking: {
    join: 'Mitmachen',
    save: 'Name speichern',
    playingAs: (name: string) => 'Du spielst mit als ' + name + '.',
    leave: 'Mich löschen',
    leaveSure: 'Wirklich alles löschen?',
    loading: 'Wird geladen …',
    sending: 'wird übertragen …',
    notCounted: 'nicht gewertet',
    notSent: 'nicht gewertet, keine Verbindung',
    place: (rank: string, total: string) => 'Platz ' + rank + ' von ' + total,
    total: (n: number, total: string) =>
      (n === 1 ? 'Bisher ist ' : 'Bisher sind ') + total + ' dabei.',
    empty: 'Heute ist noch niemand dabei.',
    suggestion: (n: number) => 'Kollege ' + n,
    errors: {
      name: '2 bis 16 Zeichen, bitte: Buchstaben, Ziffern, Leerzeichen, Punkt, Strich.',
      limit: 'Das waren gerade zu viele Anfragen. Versuch es in ein paar Minuten noch einmal.',
      offline: 'Die Rangliste ist gerade nicht erreichbar.',
    },
  },
  /* Keep in step with what server/ really stores, see planning/phase-007-leaderboard.md */
  /* Screen for taking the save to another device, its fixed labels are in ui */
  transfer: {
    copy: 'Code kopieren',
    copied: 'Kopiert',
    wrong: 'Dieser Code ist falsch oder nicht vollständig. Kopiere ihn noch einmal ganz.',
    replace:
      'Auf diesem Gerät gibt es schon eine Karriere. Sie geht verloren, wenn du den Code übernimmst. Trotzdem übernehmen?',
  },
  /* The page at the old address, see src/move, and the question on arrival */
  move: {
    title: 'Dein Büro ist umgezogen',
    text: 'Das Spiel hat jetzt eine eigene Adresse. Deine Karriere, die Einstellungen und dein Platz in der Rangliste kommen mit.',
    moved: 'Du bist schon umgezogen. Am neuen Ort geht es weiter.',
    fresh: 'Das Spiel hat jetzt eine eigene Adresse.',
    go: 'Kisten packen und umziehen',
    plain: 'Zum Spiel',
    again: 'Diesen Stand noch einmal mitnehmen',
    app: 'Hast du das Spiel als App installiert? Dann installiere es am neuen Ort noch einmal und entferne die alte App. Auf iPhone und iPad kommt die Karriere dort nur in Safari an. In die App bringst du sie über Einstellungen und „Spielstand mitnehmen“.',
    replace: 'Hier gibt es schon eine Karriere. Soll die von der alten Adresse sie ersetzen?',
    imprint: 'Impressum',
    privacy: 'Datenschutz',
  },
  legal: {
    missing: 'Die Angaben sind gerade nicht erreichbar.',
    privacy: [
      {
        title: 'Kurz gesagt',
        text: 'Dein Spielstand bleibt in deinem Browser. Nur wenn du bei der Rangliste mitmachst, werden dein Name und deine Ergebnisse auf einem Server gespeichert. Es gibt keine Cookies, keine Werbung und keine Auswertung deines Verhaltens. Verantwortlich ist, wer im Impressum steht.',
      },
      {
        title: 'Aufruf des Spiels',
        text: 'Die Seite liegt auf einem Server der Hetzner Online GmbH in Finnland. Dein Browser überträgt dabei technische Daten wie deine IP-Adresse, damit die Seite ausgeliefert werden kann. Zugriffsprotokolle werden nicht gespeichert. Unter der alten Adresse enr-beck.github.io verarbeitet stattdessen GitHub Pages, ein Dienst der GitHub Inc. in den USA, diese Daten. Grundlage ist das berechtigte Interesse an einem sicheren Betrieb (Art. 6 Abs. 1 lit. f DSGVO).',
      },
      {
        title: 'In deinem Browser',
        text: 'Spielstand, Einstellungen, Sprache und der Schlüssel für die Rangliste liegen im Speicher deines Browsers. Sie sind nötig, damit das Spiel funktioniert. Löschst du die Daten der Seite im Browser, sind sie weg. Beim Umzug von der alten Adresse stehen sie in einem Teil des Links, den dein Browser an keinen Server sendet.',
      },
      {
        title: 'Rangliste',
        text: 'Das Mitmachen ist freiwillig und beruht auf deiner Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Gespeichert werden dein Name, ein nicht umkehrbarer Abdruck deines Schlüssels und je Schicht Zeit, Gegner, Sieg, Punkte und Zeitpunkt. Name, Punkte, Zeit, Gegner und Sieg sind öffentlich. Der Server steht bei der Hetzner Online GmbH in Finnland. Deine IP-Adresse steht nur kurz im Arbeitsspeicher, um zu viele Anfragen abzuwehren.',
      },
      {
        title: 'Wie lange',
        text: 'Ergebnisse werden nach 90 Tagen gelöscht, Namen ohne Ergebnisse ebenfalls. Mit „Mich löschen“ in der Rangliste löschst du alles sofort und widerrufst damit deine Einwilligung. Aus den täglichen Sicherungen auf dem Server verschwindet es nach etwa einer Woche, aus deren verschlüsselten Kopien auf einem Rechner des Betreibers nach 14 Tagen.',
      },
      {
        title: 'Deine Rechte',
        text: 'Du kannst Auskunft, Berichtigung, Löschung, Einschränkung und Übertragung deiner Daten verlangen und der Verarbeitung widersprechen. Schreib dafür an die Adresse im Impressum. Außerdem kannst du dich bei einer Datenschutzbehörde beschweren.',
      },
    ],
  },
  /* Boss marathon */
  marathon: {
    floor: (name: string) => 'Nächster Halt: ' + name + '.',
    won: 'Die ganze Führungsriege, erledigt!',
    wonText: 'Neunundzwanzig Bosse am Stück. Jetzt ist niemand mehr da, der dir Arbeit gibt.',
    lost: (n: number, max: number) => 'Burnout bei Boss ' + n + ' von ' + max,
    record: 'Neue persönliche Bestleistung!',
    bosses: 'Besiegte Bosse',
    progress: (n: number, max: number) => n + ' von ' + max,
    time: 'Zeit',
    best: 'Dein bester Marathon',
    noBest: 'noch keiner',
    all: (time: string) => 'alle in ' + time,
    start: 'Marathon starten',
    locked: 'Besiege zuerst alle Bosse.',
  },
  /* Work week */
  week: {
    days: ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'],
    short: ['Mo', 'Di', 'Mi', 'Do', 'Fr'],
    begins: (day: string, place: string) => day + ', 09:00 Uhr. Heute: ' + place + '.',
    boss: '17:00 Uhr. Fast geschafft, aber da will noch jemand was.',
    done: (day: string) => day + ' geschafft!',
    evening: (pay: string, health: string, day: string) =>
      'Verdient hast du bisher ' +
      pay +
      ', deine Gesundheit steht bei ' +
      health +
      '. Wo arbeitest du am ' +
      day +
      '?',
    at: (boss: string) => '17:00 Uhr: ' + boss,
    won: 'Schönes Wochenende!',
    wonText: 'Fünf Tage, fünf Bosse. Bis Montag erreicht dich niemand mehr.',
    lost: (day: string) => 'Burnout am ' + day,
    record: 'Neue persönliche Bestleistung!',
    survived: 'Überstandene Tage',
    progress: (n: number, max: number) => n + ' von ' + max,
    result: (days: string, pay: string) => days + ' Tagen, ' + pay,
    route: 'Einsatzorte',
    first: 'Start am Montag',
    best: 'Deine beste Woche',
    noBest: 'noch keine',
    start: 'Woche starten',
  },
  credits: {
    starring: 'In der Hauptrolle',
    bosses: 'Was aus ihnen wurde',
    colleagues: 'Mit dem Kollegium',
    run: 'Dein letzter Arbeitstag',
    career: 'Deine Laufbahn',
    defeated: 'Gegner besiegt',
    achievements: 'Erfolge',
    phone: 'Das Telefon klingelt noch. Morgen geht auch niemand ran.',
    staplers: 'Bei der Arbeit an diesem Spiel kam kein Tacker zu Schaden.',
    last: 'Schönen Feierabend!',
    /* What became of the bosses */
    fates: {
      printer: 'Macht jetzt Kunst. Alles in Streifen.',
      coffeemaker: 'Entkalkt und glücklich in einer kleinen Bar.',
      meeting: 'Läuft noch. Niemand weiß, worum es geht.',
      appraisal: 'Hat die eigenen Ziele verfehlt. Ist trotzdem zufrieden mit sich.',
      manager: 'Hat ein Buch über Führung geschrieben. Zwölf Kapitel über sich.',
      cabinet: 'Heizt heute ein Freibad.',
      tangle: 'Liegt entwirrt in einer Schublade. Für fünf Minuten.',
      hacker: 'Hat endlich das eigene Passwort gefunden.',
      update: 'Bei 99 Prozent. Seit damals.',
      dishwasher: 'Spült nur noch von Hand.',
      vending: 'Steht im Schwimmbad und klemmt nur noch sonntags.',
      queue: 'Steht jetzt woanders an.',
      cook: 'Hat einen Imbiss. Es gibt nur Eintopf.',
      tube: 'Verschickt Grüße, meistens in die falsche Etage.',
      forklift: 'Stapelt Kürbisse auf einem Bauernhof.',
      dog: 'Wurde adoptiert und bewacht jetzt ein Sofa.',
      sorter: 'Sortiert Muscheln am Strand. Nach Postleitzahl.',
      rollshelf: 'Rollt jetzt in der Rollschuhdisco.',
      moth: 'Umkreist glücklich eine Straßenlaterne.',
      privacy: 'Darüber dürfen wir leider nichts sagen.',
      archivist: 'Wurde gefunden und hat 31 Jahre Resturlaub.',
      shredder: 'Macht Konfetti für Hochzeiten.',
      consultancy: 'Berät jetzt Schafe. Es sind weniger geworden.',
      golfcart: 'Sucht noch immer den Ball.',
      ceo: 'Hat sich selbst eine Abfindung bewilligt. Einstimmig.',
      paystation: 'Nimmt jetzt auch Scheine, aber nur glatte.',
      wrecker: 'Zieht im Winter Kinder auf Schlitten den Berg hoch.',
      attendant: 'Schreibt Liebesbriefe und klemmt sie hinter Scheibenwischer.',
      companycar: 'Dient jetzt als Hühnerstall. Mit Ledersitzen.',
    },
  },
  result: {
    quote: (line: string) => `„${line}“`,
    forgotCard: 'Karte vergessen, Überstunden machen',
    won: 'Endlich Feierabend!',
    lostLate: 'Burnout nach Dienstschluss',
    lost: (clock: string) => 'Burnout um ' + clock + ' Uhr',
    stressUnlocked: (level: string) => ' Neu wählbar: ' + level + '.',
    dayUnlocked: (day: string) => ' Neu freigeschaltet: ' + day + '.',
    comfort: [
      'Die Personalabteilung wünscht gute Besserung.',
      'Deine Zimmerpflanze übernimmt vorerst.',
      'Der Drucker hat gewonnen. Wie immer.',
    ],
    pay: 'Gehalt',
    unused: 'Davon für ungenutzte Angebote',
    material: 'Material',
    day: 'Arbeitstag',
    time: 'Uhrzeit',
    clock: (clock: string) => clock + ' Uhr',
    kills: 'Erledigte Vorgänge',
    level: 'Level',
    achievements: 'Neue Erfolge',
    characters: 'Neu im Team',
    newDay: 'Neuer Arbeitstag',
    points: 'Punkte',
    dailyBest: 'Tagesbestwert',
    share: (r: SharedResult) =>
      `Feierabend: Cubicle Survivors
Tägliche Schicht ${r.date}
${r.character}, ${r.place}, ${r.day}
${r.marks}
${r.won ? 'Feierabend' : 'Burnout'} um ${r.clock} Uhr, ${r.kills} erledigt
${r.points} Punkte im ${r.attempt}. Versuch`,
  },

  hours: [
    'Guten Morgen! Nur noch acht Stunden.',
    'Du hast 214 ungelesene E-Mails.',
    'Die Ablage lebt.',
    'Mahlzeit! Der Drucker hat Papierstau.',
    'Suppenkoma. Das Telefon klingelt trotzdem.',
    'Dieser Termin zieht Folgetermine nach sich.',
    'Das Meeting hätte eine E-Mail sein können.',
    '„Kannst du das noch schnell fertig machen?“',
    '17:00 Uhr. „Hast du kurz Zeit?“',
  ],
  /* instead of the message for the hour, when this boss comes */
  arrivals: {
    coffeemaker: 'Mahlzeit! Die Kaffeemaschine will entkalkt werden.',
    tangle: 'Mahlzeit! Hinter den Racks verknotet sich etwas.',
    vending: 'Mahlzeit! Der Getränkeautomat nimmt kein Kleingeld. Er wirft damit.',
    forklift: 'Mahlzeit! Da piept etwas, und es fährt nicht rückwärts.',
    appraisal: '15:00 Uhr. „Haben Sie kurz Zeit? Es dauert nur zwei Stunden.“',
    moth: 'Mahlzeit! Wer hat das Licht angeknabbert?',
    consultancy:
      'Mahlzeit! Jemand möchte deine Mittagspause optimieren. Der Mantel ist auffällig lang.',
    wrecker: 'Mahlzeit! Du stehst im Halteverbot. Jemand hat das schon gemeldet.',
  },
  places: {
    office: {
      name: 'Großraumbüro',
      text: 'Schreibtische, Pflanzen und um fünf der Chef.',
      won: 'Der Chef ist sprachlos und du bist frei. Bis morgen, neun Uhr.',
    },
    server: {
      name: 'Serverraum',
      text: 'Enge Gänge, Kabel unter Strom und um fünf das Zwangs-Update.',
      locked: 'Erst den Chef besiegen.',
      won: 'Das Update ist abgebrochen und du bist frei. Bis morgen, neun Uhr.',
      hours: {
        0: 'Willkommen im Serverraum. Vorsicht, Kabel!',
        1: 'Du hast 214 ungelesene Fehlermeldungen.',
        2: 'Die Festplatten laufen. Leider auf dich zu.',
        3: 'Mahlzeit! Der Serverschrank läuft heiß.',
        4: 'Suppenkoma. Der Router blinkt trotzdem.',
        5: 'Dieses Pop-up öffnet weitere Pop-ups.',
        6: 'Hier ist noch jemand angemeldet. Vom Kollegium ist es niemand.',
        8: '17:00 Uhr. „Update wird installiert. Nicht ausschalten!“',
      },
    },
    canteen: {
      name: 'Kantine',
      text: 'Rutschige Suppe, rollende Tabletts und um fünf die Kantinenchefin.',
      locked: 'Erst im Serverraum gewinnen.',
      won: 'Die Küche ist geschlossen und du bist frei. Bis morgen, neun Uhr.',
      hours: {
        0: 'Willkommen in der Kantine. Vorsicht, rutschig!',
        1: 'Jemand hat das Fenster offen gelassen. Fliegen!',
        2: 'Die Suppenterrinen kommen. Und sie schwappen.',
        3: 'Mahlzeit! Die Spülmaschine kocht über.',
        4: 'Suppenkoma. In der Kantine ist das wörtlich gemeint.',
        5: 'Es gibt Torte. Sie hat dich zuerst gesehen.',
        6: 'Die Warteschlange hat Hunger. Und du stehst im Weg.',
        8: '17:00 Uhr. „Hier wird aufgegessen!“',
      },
    },
    mailroom: {
      name: 'Poststelle',
      text: 'Förderbänder, fallende Pakete und um fünf die Paketsortieranlage.',
      locked: 'Erst in der Kantine gewinnen.',
      won: 'Die Post ist raus und du auch. Bis morgen, neun Uhr.',
      hours: {
        0: 'Willkommen in der Poststelle. Die Förderbänder nehmen dich mit!',
        1: 'Achte auf Schatten. Aus den Schächten fallen Pakete!',
        2: 'Die Ablage lebt. Hier unten kommt sie per Paket.',
        3: 'Mahlzeit! In der Rohrpost klappert etwas.',
        4: 'Suppenkoma. Die Türklingel klingelt trotzdem Sturm.',
        5: 'Der nächste Postsack ist da. Adressiert an dich.',
        6: 'Vorsicht, bissiger Hund! Er hat etwas gegen die Post.',
        8: '17:00 Uhr. „Bitte ordnen Sie sich ins richtige Fach ein!“',
      },
    },
    archive: {
      name: 'Archiv',
      text: 'Enge Gänge, wenig Licht und um fünf der vergessene Archivar.',
      locked: 'Erst in der Poststelle gewinnen.',
      won: 'Die Akte ist geschlossen und du bist wieder am Tageslicht. Bis morgen, neun Uhr.',
      hours: {
        0: 'Willkommen im Archiv. Die Lampen gehen an, wo sich jemand bewegt!',
        1: 'Leuchtet in der Ferne eine Lampe, kommt jemand Wichtiges.',
        2: 'Die Ablage lebt. Sie liegt hier seit 1987.',
        3: 'Mahlzeit! Da rollt etwas Schweres durch die Gänge.',
        4: 'Suppenkoma. Die Fledermäuse werden gerade erst wach.',
        5: 'Das Faxgerät geht noch. Niemand weiß, wer da sendet.',
        6: 'Der Datenschutz ist da. In dieser Akte dürfte es dich gar nicht geben.',
        8: '17:00 Uhr. „Endlich Besuch! Haben Sie einen Leihschein?“',
      },
    },
    executive: {
      name: 'Chefetage',
      text: 'Blanker Marmor, Drehtüren und um fünf der ganze Vorstand.',
      locked: 'Erst im Archiv gewinnen.',
      won: 'Der Vorstand ist abgewählt und du bist frei. Bis morgen, neun Uhr.',
      hours: {
        0: 'Willkommen in der Chefetage. Auf Marmor geht es schneller!',
        1: 'Die Drehtür nimmt alle mit. Auch die Visitenkarten.',
        2: 'Die Tresore kommen. Die Kombination ist leider geheim.',
        3: 'Mahlzeit! Der Aktenvernichter hat heute auch Hunger.',
        4: 'Suppenkoma. Die Konferenzspinne wählt sich trotzdem ein.',
        5: 'Das neue Organigramm ist da. Du stehst ganz unten.',
        6: 'Der Aufsichtsrat kommt direkt vom Golfplatz. Mit dem Wagen.',
        8: '17:00 Uhr. „Der Vorstand hat noch eine Frage. Oder drei.“',
      },
    },
    carpark: {
      name: 'Tiefgarage',
      text: 'Fahrende Autos, Schranken und um fünf der Chef im Firmenwagen.',
      locked: 'Erst in der Chefetage gewinnen.',
      won: 'Die Ausfahrt ist frei und du fährst wirklich nach Hause. Das Telefon klingelt. Niemand geht ran.',
      hours: {
        0: 'Willkommen in der Tiefgarage. Autos warten nur, solange die Schranke unten ist!',
        1: 'Blinkt es gelb, geht die Schranke gleich auf. Deine Gegner wissen das nicht.',
        2: 'Dein Auto steht hier irgendwo. Ebene 2, oder war es 3?',
        3: 'Mahlzeit! „Bitte zahlen Sie vor dem Essen.“',
        4: 'Suppenkoma. Der Marder knabbert schon an den Kabeln.',
        5: 'Dein Parkschein läuft gleich ab.',
        6: 'Sie da! Ist das Ihr Wagen?',
        8: '17:00 Uhr. „Schon Feierabend? Sie stehen hinter mir.“',
      },
    },
  },
  /* Calls of the boss, see src/data/requests.ts. t: seconds, n: percent */
  requests: {
    call: 'Anruf vom Chef',
    offer: 'Belohnung vom Chef: Such dir was aus',
    refused: 'Du hast abgelehnt. Der Chef notiert sich das.',
    note: 'Eine Haftnotiz zum Aussuchen',
    lunch: 'Mittagessen auf Firmenkosten: volle Gesundheit',
    done: (name: string) => '„' + name + '“ erledigt. Der Chef nimmt das Lob entgegen.',
    failed: (name: string) => '„' + name + '“ ging schief. Der Chef hat davon nie etwas gewusst.',
    status: (name: string, t: number) => 'Auftrag „' + name + '“: noch ' + t + ' Sekunden.',
    pay: (money: string) => 'Sonderzahlung: ' + money,
    shuffles: (n: number, veto: number) => n + '-mal neu mischen, ' + veto + '-mal streichen',
    list: {
      rush: {
        name: 'Kundenandrang',
        quote: '„Ich habe da eine kleine Rabattaktion gestartet. Sie sind doch noch da?“',
        task: (t: number, n: number) =>
          'Übersteh ' + t + ' Sekunden mit doppelt so vielen Gegnern.',
      },
      hurry: {
        name: 'Hopp, hopp',
        quote: '„Der Vorstand schaut zu. Alle sollen bitte beschäftigt aussehen.“',
        task: (t: number, n: number) =>
          'Übersteh ' + t + ' Sekunden, in denen Gegner ' + n + '\u00a0% schneller sind.',
      },
      austerity: {
        name: 'Sparmaßnahme',
        quote: '„Wir halbieren das Büromaterial. Das merkt bestimmt niemand.“',
        task: (t: number, n: number) =>
          'Übersteh ' + t + ' Sekunden, in denen deine Waffen halb so schnell nachladen.',
      },
      sitting: {
        name: 'Stuhlinventur',
        quote: '„Ihr Stuhl ist in der Inventur. Laufen ist sowieso gesünder.“',
        task: (t: number, n: number) => 'Übersteh ' + t + ' Sekunden ohne Ausweichrolle.',
      },
      spotless: {
        name: 'Null Fehler',
        quote: '„Ich habe dem Kunden versprochen, dass bei uns nie etwas schiefgeht.“',
        task: (t: number, n: number) =>
          'Lass dich ' +
          t +
          ' Sekunden lang nicht treffen. Der erste Treffer beendet den Auftrag und tut doppelt weh.',
      },
      client: {
        name: 'Schwieriger Kunde',
        quote: '„Da kommt gleich jemand vorbei. Nicht ganz einfach. Sie machen das schon.“',
        task: (t: number, n: number) => 'Besiege den goldenen Gegner in ' + t + ' Sekunden.',
      },
    },
  },
  events: {
    fire: { name: 'Feueralarm', text: 'Feueralarm! Alle rennen durcheinander.' },
    dark: { name: 'Stromausfall', text: 'Stromausfall. Achte auf die Augen!' },
    cake: {
      name: 'Geburtstagskuchen',
      text: 'Kuchen in der Küche! Leider hat es sich herumgesprochen.',
    },
  },
  days: [
    { name: 'Normaler Tag', text: 'Der übliche Wahnsinn.' },
    { name: 'Montag', text: 'Gegner halten mehr aus und schlagen härter zu.' },
    { name: 'Quartalsabschluss', text: 'Mehr, zähere und schnellere Gegner.' },
    { name: 'Casual Friday', text: 'Nur zwei Waffen, dafür mehr Gehalt.' },
    { name: 'Tag der offenen Tür', text: 'Doppelt so viele Gegner.' },
  ],
  stress: {
    none: 'Kein Stress',
    noneText: 'So wie immer.',
    level: (n: number) => (n ? 'Stress ' + n : 'Kein Stress'),
    locked: (n: number) =>
      n === 1
        ? 'Gewinne zuerst in diesem Stockwerk.'
        : 'Gewinne hier zuerst mit Stress ' + (n - 1) + '.',
    status: (n: number, drawbacks: string) => 'Stress ' + n + ': ' + drawbacks,
    rise: (dm: number, hp: number) =>
      'Gegner machen ' + dm + ' % mehr Schaden, und außer Bossen halten sie ' + hp + ' % mehr aus.',
    levels: {
      coffee: { name: 'Kaffee ist alle' },
      pressure: { name: 'Druck von oben' },
      chair: { name: 'Stuhl klemmt' },
      double: {
        name: 'Doppelt besetzt',
        text: (hours: string | number) => 'Zwei Bosse auf einmal (' + hours + ').',
      },
      crunch: { name: 'Hochsaison' },
      overachiever: {
        name: 'Streber',
        text: (n: string | number) =>
          'Alle ' +
          n +
          ' Sekunden kommt ein zäher Gegner mit goldenem Rand. Er treibt andere an und hinterlässt Material.',
      },
      vacation: { name: 'Urlaubssperre' },
      warning: {
        name: 'Letzte Abmahnung',
        text: (n: string | number) =>
          'Unter ' + n + ' % Leben verschicken Bosse Kündigungen in alle Richtungen.',
      },
      burnout: { name: 'Kurz vorm Burnout' },
      hectic: {
        name: 'So ein Tag',
        text: (n: string | number) =>
          (n === 2 ? 'Doppelt' : n + '-mal') + ' so viele Gegnerwellen.',
      },
    },
  },

  bosses: {
    printer: 'Der Drucker (Papierstau)',
    coffeemaker: 'Die Kaffeemaschine (Entkalken)',
    meeting: 'Das Meeting',
    appraisal: 'Das Mitarbeitergespräch',
    cabinet: 'Der Serverschrank (Kurzschluss)',
    tangle: 'Der Kabelsalat',
    hacker: 'Der Hacker',
    update: 'Das Zwangs-Update',
    dishwasher: 'Die Spülmaschine',
    vending: 'Der Getränkeautomat',
    queue: 'Die Warteschlange',
    cook: 'Die Kantinenchefin',
    shredder: 'Der Aktenvernichter',
    consultancy: 'Die Unternehmensberatung',
    golfcart: 'Der Aufsichtsrat',
    tube: 'Die Rohrpost',
    forklift: 'Der Gabelstapler',
    dog: 'Der Wachhund',
    sorter: 'Die Paketsortieranlage',
    rollshelf: 'Das Rollregal',
    moth: 'Die Riesenmotte',
    privacy: 'Die Datenschutzbeauftragte',
    archivist: 'Der vergessene Archivar',
    ceo: 'Der Vorstand',
    cfo: 'Der Vorstand',
    chro: 'Der Vorstand',
    paystation: 'Der Kassenautomat',
    wrecker: 'Der Abschleppwagen',
    attendant: 'Der Parkwächter',
    companycar: 'Der Firmenwagen des Chefs',
    manager: 'Der Chef',
  },
  /* Overview of enemies. Without a name here, the one from bosses applies, without a text the hint from foeIntros. */
  foes: {
    note: { name: 'Haftnotiz', text: 'Klebt überall und kommt gern in Massen.' },
    mail: { name: 'E-Mail', text: 'Flattert in Kurven heran, auch über Möbel.' },
    binder: { name: 'Aktenordner', text: 'Langsam, aber dick. Hält viel aus.' },
    phone: { name: 'Telefon', text: 'Bleibt auf Abstand und klingelt dich an.' },
    cal: { name: 'Termin', text: 'Zerfällt in drei Folgetermine.' },
    mini: { name: 'Folgetermin', text: 'Klein, schnell und nie allein.' },
    xls: { name: 'Excel-Tabelle' },
    consultant: { name: 'Berater' },
    chatterbox: { name: 'Quasselkollege' },
    thief: { name: 'Büroklammerdieb' },
    copier: { name: 'Kopierer' },
    sneezer: { name: 'Erkältete Kollegin' },
    micromanager: { name: 'Mikromanagerin' },
    report: { name: 'Praktikumsbericht' },
    racer: { name: 'Drehstuhl-Raser' },
    auditor: { name: 'Steuerprüfer' },
    council: { name: 'Betriebsrat' },
    birthday: { name: 'Geburtstagskind' },
    sysadmin: { name: 'Systemadministrator' },
    queuejumper: { name: 'Vordrängler' },
    error: { name: 'Fehlermeldung', text: 'Taucht ständig auf und lässt sich nicht wegklicken.' },
    packet: { name: 'Datenpaket', text: 'Schwirrt in Kurven heran, auch über Serverschränke.' },
    drive: { name: 'Festplatte', text: 'Langsam, aber robust. Hält viel aus.' },
    router: { name: 'Router', text: 'Bleibt auf Abstand und funkt dich an.' },
    ad: { name: 'Pop-up-Fenster', text: 'Zerfällt in drei kleinere Pop-ups.' },
    miniad: { name: 'Mini-Pop-up', text: 'Klein, schnell und nie allein.' },
    log: { name: 'Logdatei' },
    octopus: { name: 'Datenkrake' },
    backup: { name: 'Backup-Laufwerk' },
    virus: { name: 'Virus-Mail' },
    pea: { name: 'Erbse', text: 'Eine allein ist harmlos. Es ist nie eine allein.' },
    fly: { name: 'Fliege', text: 'Schwirrt in Kurven heran, auch über Tische.' },
    tureen: { name: 'Suppenterrine' },
    microwave: { name: 'Mikrowelle', text: 'Bleibt auf Abstand und piept dich an.' },
    gateau: { name: 'Torte', text: 'Zerfällt in drei Stücke.' },
    slice: { name: 'Tortenstück', text: 'Klein, schnell und nie allein.' },
    menu: { name: 'Speiseplan' },
    cutlery: { name: 'Besteckdieb' },
    waffle: { name: 'Waffeleisen' },
    card: { name: 'Visitenkarte', text: 'Drängt sich auf und hat hundert Kopien dabei.' },
    share: { name: 'Aktienflieger', text: 'Segelt in Kurven heran, auch über Konferenztische.' },
    safe: { name: 'Tresor', text: 'Langsam, aber gepanzert. Hält viel aus.' },
    spider: { name: 'Konferenzspinne', text: 'Bleibt auf Abstand und wählt dich an.' },
    orgchart: { name: 'Organigramm', text: 'Zerfällt in drei Abteilungen.' },
    orgbox: { name: 'Abteilung', text: 'Klein, schnell und nie allein.' },
    slides: { name: 'Präsentation' },
    piggybank: { name: 'Sparschwein' },
    autopen: { name: 'Unterschriftenautomat' },
    stamp: { name: 'Briefmarke', text: 'Klebt an dir und kommt gleich bogenweise.' },
    airmail: { name: 'Luftpostbrief', text: 'Fliegt in Kurven heran, auch über die Bänder.' },
    crate: { name: 'Paket', text: 'Langsam, aber gut verpackt. Hält viel aus.' },
    doorbell: { name: 'Türklingel', text: 'Bleibt auf Abstand und klingelt Sturm.' },
    mailbag: { name: 'Postsack', text: 'Zerfällt in drei Briefe.' },
    letter: { name: 'Brief', text: 'Klein, schnell und nie allein.' },
    customs: { name: 'Zollformular' },
    pigeon: { name: 'Brieftaube' },
    franker: { name: 'Frankiermaschine' },
    indexcard: {
      name: 'Karteikarte',
      text: 'Will einsortiert werden und kommt gleich kastenweise.',
    },
    bat: { name: 'Fledermaus', text: 'Flattert in Kurven heran, auch über Regale.' },
    archivebox: { name: 'Archivkarton', text: 'Langsam und randvoll. Hält viel aus.' },
    microfilm: { name: 'Mikrofilm-Lesegerät', text: 'Bleibt auf Abstand und brummt dich an.' },
    bundle: { name: 'Aktenbündel', text: 'Zerfällt in drei lose Blätter.' },
    leaf: { name: 'Loses Blatt', text: 'Klein, schnell und nie allein.' },
    inventory: { name: 'Inventarliste' },
    mouse: { name: 'Archivmaus' },
    fax: { name: 'Faxgerät' },
    ticket: { name: 'Strafzettel', text: 'Klebt an allem, was zu lange steht.' },
    exhaust: { name: 'Abgaswolke', text: 'Wabert in Kurven heran, auch über parkende Autos.' },
    jerrycan: { name: 'Benzinkanister', text: 'Langsam und randvoll. Hält viel aus.' },
    caralarm: {
      name: 'Autoalarm',
      text: 'Bleibt auf Abstand und heult dich an. Nachsehen tut nie jemand.',
    },
    tyrestack: { name: 'Reifenstapel', text: 'Zerfällt in drei Reifen.' },
    tyre: { name: 'Reifen', text: 'Klein, schnell und nie allein.' },
    satnav: { name: 'Navi' },
    marten: { name: 'Marder' },
    charger: { name: 'Ladesäule' },
    printer: { text: 'Schleudert Papier, mal gezielt, mal in alle Richtungen.' },
    meeting: { text: 'Nimmt Anlauf und lädt laufend zu neuen Terminen ein.' },
    appraisal: {
      text: 'Verteilt Sterne und stellt Fragen, auf die es nur eine richtige Antwort gibt.',
    },
    moth: { text: 'Frisst das Licht und stürzt sich aus der Dunkelheit auf dich.' },
    update: { text: 'Verschießt Pop-ups und startet neu, wenn du zu wenig Schaden machst.' },
    ceo: { name: 'Die Vorstandsvorsitzende', text: 'Jagt Aktienkurse im Zickzack durch den Raum.' },
    cfo: {
      name: 'Der Finanzvorstand',
      text: 'Streicht dich mit dem Rotstift und wirft mit Münzen.',
    },
    chro: {
      name: 'Die Personalvorständin',
      text: 'Verteilt Kündigungen und lässt alle die Plätze tauschen.',
    },
    manager: { text: 'Nimmt Anlauf und wirft mit Aktenkoffern.' },
  },
  /* Hints when a special enemy appears for the first time */
  foeIntros: {
    xls: 'Excel-Tabelle! Sie zerfällt in fliegende Zellen.',
    consultant: 'Der Berater treibt alle an. Schalte ihn zuerst aus!',
    coffeemaker: 'Die Kaffeemaschine kleckert heiß. Weg von ihrem Dampfstrahl oder hindurchrollen!',
    appraisal:
      'Lauf in das Feld mit der Antwort, die man hier hören will. Dann ist das Mitarbeitergespräch sprachlos!',
    cabinet: 'Blinken alle Kabel, steht gleich alles unter Strom!',
    tangle: 'Der Kabelsalat peitscht über den Boden und hält dich fest. Eine Rolle befreit dich!',
    hacker: 'Der Hacker vertauscht deine Steuerung: Links ist dann rechts, oben ist unten!',
    dishwasher: 'Zischt die Spülmaschine, dann nichts wie weg vom Dampf!',
    vending:
      'Die Dosen rollen und prallen überall ab. Und wenn der Automat wackelt, kippt er gleich um!',
    queue: 'Die Schlange kreist dich ein. Mit jedem Schaden wird sie kürzer.',
    shredder: 'Der Aktenvernichter saugt alles ein. Lauf dagegen an!',
    consultancy:
      'Die Unternehmensberatung teilt sich bei halbem Leben. Lauf durch die grüne Linie, sonst heilen sich die beiden!',
    golfcart: 'Der Aufsichtsrat überfährt jeden. Seine Golfbälle prallen vom Rand ab!',
    tube: 'Die Rohrpost taucht in den Boden ab! Aus einer der Öffnungen kommt sie wieder heraus.',
    forklift: 'Der Gabelstapler stellt dir den Weg zu und rammt dann los. Raus durch eine Lücke!',
    dog: 'Nach drei Sprüngen ist der Wachhund außer Puste. Dann schlag zu!',
    rollshelf: 'Die Regalwände rollen an! Schlüpf bei jeder durch die Lücke.',
    moth: 'Die Riesenmotte frisst das Licht. Achte auf ihre Augen und die Streifen am Boden!',
    privacy: 'Schwarze Balken tun weh. Läuft die Löschfrist, musst du in den Kreis!',
    archivist:
      'Weg von fallenden Regalen! Seine Karten kommen zurück, und nur die echte Laterne schwankt.',
    sorter: 'Runter von ihren Bändern und weg von den Paketen. Durch den Strahl kannst du rollen!',
    ceo: 'Der Vorstand schützt sich gegenseitig. Triff den, der gerade das Wort hat!',
    paystation:
      'Die Schranken gehen um dich herum zu! Eine Seite bleibt offen, oder roll dich durch.',
    wrecker:
      'Der Haken zieht dich heran, eine Rolle befreit dich. Hinter Säulen und Autos erwischt er dich nicht!',
    attendant: 'Bei Halteverbot nie stehen bleiben! Und pass auf die Radkrallen auf.',
    companycar: 'Heult der Motor auf, runter von der Linie! Neben dem Scheinwerferlicht ist Platz.',
    cook: 'Weg von den Kreisen! In der Suppenwelle gibt es Lücken.',
    chatterbox: 'Der Quasselkollege hält dich auf. Bloß weg!',
    sneezer: 'Die Kollegin ist erkältet. Raus aus dem Kreis, bevor sie niest!',
    micromanager:
      'Schaut dir die Mikromanagerin zu, laden deine Waffen langsamer. Raus aus ihrem Blick!',
    report: 'Der Praktikumsbericht wird mit jedem Treffer kleiner und schneller!',
    racer: 'Ein Drehstuhl-Raser! Runter von seiner Linie, er prallt von Möbeln ab.',
    auditor: 'Der Steuerprüfer hält Akten vor sich. Lauf um ihn herum und triff ihn von hinten!',
    council: 'In der Nähe des Betriebsrats prallt der erste Treffer an jedem Gegner ab!',
    birthday: 'Das Geburtstagskind verteilt Kuchen, der Gegner heilt. Schnapp ihn dir vorher!',
    sysadmin: 'Der Systemadministrator sperrt dir den Weg ab. Lauf außen herum oder roll hindurch!',
    queuejumper: 'Der Vordrängler nimmt Anlauf und schiebt alle zur Seite. Geh ihm aus dem Weg!',
    thief: 'Ein Dieb klaut Erfahrung! Fang ihn und du bekommst sie doppelt.',
    copier: 'Der Kopierer kopiert Gegner. Schalte ihn zuerst aus!',
    log: 'Eine Logdatei! Sie zerfällt in fliegende Zeilen.',
    octopus: 'Die Datenkrake klaut Erfahrung! Fang sie und du bekommst sie doppelt.',
    backup: 'Das Backup-Laufwerk sichert Gegner doppelt. Schalte es zuerst aus!',
    tureen: 'Eine Suppenterrine! Zerbricht sie, wird es rutschig.',
    menu: 'Ein Speiseplan! Er zerfällt in fliegende Preisschilder.',
    cutlery: 'Ein Besteckdieb klaut Erfahrung! Fang ihn und du bekommst sie doppelt.',
    waffle: 'Das Waffeleisen backt Gegner nach. Schalte es zuerst aus!',
    satnav: 'Ein Navi! Es zerfällt in fliegende Abbiegepfeile.',
    marten: 'Ein Marder knabbert an deiner Erfahrung! Fang ihn und du bekommst sie doppelt.',
    charger: 'Die Ladesäule lädt Gegner doppelt auf. Schalte sie zuerst aus!',
    inventory: 'Eine Inventarliste! Sie zerfällt in fliegende Signaturen.',
    mouse: 'Eine Archivmaus knabbert an deiner Erfahrung! Fang sie und du bekommst sie doppelt.',
    fax: 'Das Faxgerät schickt Gegner doppelt. Schalte es zuerst aus!',
    customs: 'Ein Zollformular! Es zerfällt in fliegende Strichcodes.',
    pigeon: 'Eine Brieftaube pickt Erfahrung auf! Fang sie und du bekommst sie doppelt.',
    franker: 'Die Frankiermaschine stempelt Gegner doppelt. Schalte sie zuerst aus!',
    slides: 'Eine Präsentation! Sie zerfällt in fliegende Stichpunkte.',
    piggybank: 'Ein Sparschwein frisst Erfahrung! Fang es und du bekommst sie doppelt.',
    autopen: 'Der Unterschriftenautomat genehmigt Gegner doppelt. Schalte ihn zuerst aus!',
    virus: 'Virus-Mail! Komm ihr nicht zu nah, sonst geht sie hoch.',
  },
  chatter: [
    'Also, am Wochenende …',
    'Weißt du, wen ich traf?',
    'Apropos Urlaub …',
    'Und dann sagt der …',
    'Hast du kurz? Also …',
  ],
  theft: 'Meins!',
  sneeze: { warn: 'Ha… ha…', out: '…tschi!' },
  micromanagerTalk: [
    'Ich schaue nur kurz zu.',
    'Machst du das immer so?',
    'Setz mich bitte in Kopie.',
    'Wie lange dauert das noch?',
  ],
  racerTalk: ['Bahn frei!', 'Brumm, brumm!', 'Wer bremst, verliert!'],
  birthdayTalk: ['Kuchen für alle!', 'Greift zu!', 'Ein Stück geht noch!'],
  sysadminTalk: ['Hier wird gewartet!', 'Kein Zutritt!', 'Nur für Befugte!'],
  queuejumperTalk: ['Darf ich mal?', 'Nur eine Frage!', 'Ich hab es eilig!'],
  managerTalk: [
    'Hast du kurz Zeit?',
    'Nur eine Kleinigkeit!',
    'Das brauche ich bis gestern.',
    'Wir sind hier wie eine Familie.',
    'Kannst du Samstag?',
    'Halber Tag Urlaub heute?',
  ],
  restart: 'Neustart!',
  steam: 'Zischhh!',
  coffeeTalk: { pour: 'Kaffee ist fertig!', jet: 'Milch aufschäumen!' },
  appraisalTalk: { marks: 'Da ist noch Luft nach oben!', speechless: 'Oh. Sehr gut.' },
  /* question, the answer the company wants to hear and the honest one */
  appraisal: [
    ['Wo sehen Sie sich in fünf Jahren?', 'Genau hier', 'Am Strand'],
    ['Was ist Ihre größte Schwäche?', 'Zu viel Ehrgeiz', 'Montage'],
    ['Warum sollten wir Sie behalten?', 'Ich liebe Excel', 'Der Betriebsrat'],
    ['Machen Sie gern Überstunden?', 'Jederzeit', 'Bezahlt?'],
    ['Wie ist das Betriebsklima?', 'Wie in Familie', 'Zugig'],
    ['Brauchen Sie mehr Gehalt?', 'Lob reicht mir', 'Ja, dringend'],
    ['Wie finden Sie Ihren Chef?', 'Visionär', 'Meist gar nicht'],
    ['Lesen Sie Mails im Urlaub?', 'Natürlich', 'Welche Mails?'],
  ],
  tangleTalk: { whip: 'Hiergeblieben!', star: 'Alles hängt zusammen!' },
  vendingTalk: 'Bitte nicht rütteln!',
  forkliftTalk: 'Achtung, Ladung!',
  queueTalk: { push: 'Ich war zuerst da!', plates: 'Geht das da vorne mal weiter?' },
  cookTalk: { ladle: 'Nachschlag!', wave: 'Heute gibt es Suppe!', dumplings: 'Kloß gefällig?' },
  shredderTalk: 'Das muss alles weg!',
  consultancyTalk: {
    chart: 'Alles wächst!',
    split: 'Wir strukturieren um!',
    link: 'Synergien nutzen!',
    cut: 'Das war nicht abgesprochen!',
  },
  golfTalk: 'Achtung, Ball!',
  tubeTalk: 'Wusch!',
  dogTalk: { bark: 'Wuff! Wuff!', tired: 'Hechel … hechel …' },
  rollshelfTalk: 'Platz da!',
  mothTalk: 'Mampf!',
  privacyTalk: { bars: 'Geschwärzt!', deadline: 'Löschfrist läuft!' },
  archivistTalk: {
    cards: 'Leihfrist überschritten!',
    topple: 'Das wird abgelegt!',
  },
  paystationTalk: 'Bitte erst bezahlen!',
  wreckerTalk: {
    hook: 'An den Haken!',
    cars: 'Platz da, Umparkaktion!',
    slam: 'Aufgeladen wird hier!',
  },
  attendantTalk: { clamp: 'Falsch geparkt!', stop: 'Halteverbot!', tow: 'Abschleppen!' },
  companyCarTalk: {
    throttle: 'Aus dem Weg!',
    flash: 'Fahren Sie doch mal!',
    convoy: 'Die Kolonne, bitte!',
    out: 'Dann eben zu Fuß!',
  },
  sorterTalk: {
    lanes: 'Sortierung läuft!',
    fragile: 'Vorsicht, Glas!',
    scan: 'Bitte stillhalten!',
  },
  boardTalk: {
    ceo: 'Die Kurse müssen steigen!',
    cfo: 'Das streichen wir!',
    chro: 'Sie hören von uns.',
    swap: 'Wir strukturieren um!',
  },
  surge: 'Kurzschluss!',
  hackerTalk: 'Ich übernehme mal …',
  /* shown above the player during the attack */
  swap: { warn: 'Gleich verkehrt herum!', on: 'Steuerung vertauscht!' },

  /* What the typewriter types, letter by letter */
  typed: 'Mit freundlichen Grüßen',
  /* text: what the weapon does, evolvedText: the same when promoted. units: what there is more of per level, singular and plural */
  weapons: {
    stapler: {
      name: 'Tacker',
      evolved: 'Elektrotacker',
      units: ['Klammer', 'Klammern'],
      text: 'Schießt Klammern auf den nächsten Gegner.',
      evolvedText: 'Dauerfeuer. Der Betriebsrat ist entsetzt.',
    },
    mugs: {
      name: 'Kaffeetassen',
      evolved: 'Thermoskannen',
      units: ['Tasse', 'Tassen'],
      text: 'Zwei Tassen kreisen um dich.',
      evolvedText: 'Volle Kannen halten alles auf Abstand.',
    },
    punch: {
      name: 'Locher',
      evolved: 'Aktenvernichter',
      units: ['Schnipsel', 'Schnipsel'],
      text: 'Streut Konfetti in Laufrichtung.',
      evolvedText: 'Schreddert in alle Richtungen.',
    },
    spill: {
      name: 'Verschütteter Kaffee',
      evolved: 'Vollautomat',
      units: ['Pfütze', 'Pfützen'],
      text: 'Heiße Pfützen verbrennen, was hineinläuft.',
      evolvedText: 'Flutet das Großraumbüro und bremst alle aus.',
    },
    chair: {
      name: 'Bürostuhl',
      evolved: 'Chefsessel',
      units: ['Stuhl', 'Stühle'],
      text: 'Ein Stuhl rollt durch die Menge und prallt ab.',
      evolvedText: 'Massives Leder, massiver Aufprall.',
    },
    mail: {
      name: 'Rundmail',
      evolved: 'Antwort an alle',
      text: 'Eine Druckwelle stößt Gegner zurück.',
      evolvedText: 'Das ganze Stockwerk hat es gelesen.',
    },
    laser: {
      name: 'Laserpointer',
      evolved: 'Beamer',
      units: ['Strahl', 'Strahlen'],
      text: 'Ein Strahl dreht sich um dich und durchdringt alles.',
      evolvedText: 'Strahlen, die nie ausgehen. Nächste Folie, bitte.',
    },
    rubberband: {
      name: 'Gummiband',
      evolved: 'Gummiband-Gatling',
      units: ['Gummiband', 'Gummibänder'],
      text: 'Springt von Gegner zu Gegner.',
      evolvedText: 'Vier auf einmal, fast ohne Pause. Autsch.',
    },
    plant: {
      name: 'Zimmerpflanze',
      evolved: 'Dschungelbüro',
      units: ['Pflanze', 'Pflanzen'],
      text: 'Steht im Weg und schnappt nach Gegnern.',
      evolvedText: 'Vier Riesenpflanzen. Wer hat die gegossen?',
    },
    blaster: {
      name: 'Schaumstoffblaster',
      evolved: 'Schaumstoff-Minigun',
      units: ['Pfeil', 'Pfeile'],
      text: 'Feuert Salven in Laufrichtung, die Pfeile prallen auf andere Gegner ab.',
      evolvedText: 'Dauerfeuer in alle Richtungen. Liegende Pfeile bremsen Gegner.',
    },
    briefcase: {
      name: 'Aktenkoffer',
      evolved: 'Rollkoffer',
      units: ['Koffer', 'Koffer'],
      text: 'Fliegt zum nächsten Gegner und kommt zurück. Trifft auf beiden Wegen.',
      evolvedText: 'Vier große Koffer, die Gegner von dir wegziehen.',
    },
    sticky: {
      name: 'Haftnotizen',
      evolved: 'Zettelwirtschaft',
      units: ['Zettel', 'Zettel'],
      text: 'Kleben an Gegnern, bremsen sie und platzen kurz darauf.',
      evolvedText: 'Jeder Zettel, der platzt, schickt neue zu den Nachbarn.',
    },
    fan: {
      name: 'Ventilator',
      evolved: 'Klimaanlage',
      units: ['Windstoß', 'Windstöße'],
      text: 'Pustet weg, was dir zu nahe kommt.',
      evolvedText:
        'Eisige Windstöße, die Gegner kurz einfrieren. Wer hat hier 16 Grad eingestellt?',
    },
    duck: {
      name: 'Gummiente',
      evolved: 'Entenschwarm',
      units: ['Ente', 'Enten'],
      text: 'Watschelt selbst zu den Gegnern und quietscht sie an.',
      evolvedText: 'Ein ganzer Schwarm auf Fehlersuche. Jede Ente findet ihren Bug.',
    },
    pen: {
      name: 'Grafikstift',
      evolved: 'Füllwerkzeug',
      text: 'Zieht beim Laufen eine klebrige Farbspur, die Gegner bremst und ihnen schadet.',
      evolvedText:
        'Lauf im Kreis: Schließt sich die Spur, füllt sich die Fläche und trifft alle darin.',
    },
    mop: {
      name: 'Wischmopp',
      evolved: 'Bohnermaschine',
      text: 'Wischt im Halbkreis alles weg, was direkt vor dir steht.',
      evolvedText: 'Dreht sich einmal rundherum. Auf dem nassen Boden kommt niemand schnell voran.',
    },
    bell: {
      name: 'Tischklingel',
      evolved: 'Empfangsgong',
      units: ['Klingel', 'Klingeln'],
      text: 'Klingelt, lockt Gegner an und platzt dann.',
      evolvedText: 'Schlägt dreimal und ist noch weiter zu hören. Der Nächste, bitte!',
    },
    syringe: {
      name: 'Spritze',
      evolved: 'Impfpistole',
      units: ['Spritze', 'Spritzen'],
      text: 'Trifft die nächsten Gegner. Jeder Treffer heilt dich ein wenig.',
      evolvedText: 'Impft im Akkord. Der Impfstoff spritzt auch auf alle daneben.',
    },
    flashlight: {
      name: 'Taschenlampe',
      evolved: 'Flutlicht',
      units: ['Lichtkegel', 'Lichtkegel'],
      text: 'Verbrennt und blendet Gegner in Laufrichtung. Geblendete sind langsamer und greifen seltener an.',
      evolvedText: 'Leuchtet nach vorn und nach hinten. Hier schleicht sich niemand mehr an.',
    },
    typewriter: {
      name: 'Schreibmaschine',
      evolved: 'Fernschreiber',
      units: ['Schreibmaschine', 'Schreibmaschinen'],
      text: 'Steht da und schießt Buchstaben auf nahe Gegner. Am Ende der Zeile macht es Pling, und der Wagen stößt alles ringsum weg.',
      evolvedText:
        'Schreibt ohne Pause und spuckt einen langen Papierstreifen aus, der Gegner bremst.',
    },
  },
  gear: {
    caffeine: { name: 'Koffeintabletten', text: 'Waffen laden 8 % schneller.' },
    tiepin: { name: 'Krawattennadel', text: '12 % mehr Schaden.' },
    sneakers: { name: 'Turnschuhe', text: 'Du läufst 8 % schneller.' },
    thickskin: { name: 'Dickes Fell', text: '20 mehr Leben, 7 % weniger Schaden.' },
    fruit: { name: 'Obstkorb', text: 'Heilt 0,5 Leben pro Sekunde.' },
    magnet: { name: 'Magnet', text: '30 % größere Sammelweite, 6 % mehr Erfahrung.' },
    battery: {
      name: 'Ersatzbatterien',
      text: 'Laser, Pfützen und Pflanzen halten 12 % länger.',
    },
    clipchain: {
      name: 'Büroklammerkette',
      text: 'Ein Treffer mehr für Klammern, Gummis und Stühle.',
    },
    wateringcan: {
      name: 'Gießkanne',
      text: 'Waffen mit Flächenwirkung reichen 8 % weiter, zum Beispiel Laser, Pfützen und Rundmails.',
    },
    magazine: {
      name: 'Ersatzmagazin',
      text: 'Ein Schuss mehr für den Blaster, auf Stufe 1, 3 und 5 auch für Tacker und Gummiband.',
    },
    filecart: {
      name: 'Aktenwagen',
      text: 'Koffer, Stühle, Klammern, Pfeile und Konfetti werden 10 % größer.',
    },
    highlighter: {
      name: 'Textmarker',
      text: '6 % mehr Chance auf kritische Treffer. Auf Stufe 5 auch 25 % mehr kritischer Schaden.',
    },
    cord: {
      name: 'Verlängerungskabel',
      text: 'Alle Waffen stoßen Gegner 15 % weiter zurück.',
    },
    energydrink: {
      name: 'Energydrink',
      text: 'Die Ausweichrolle lädt 7 % schneller.',
    },
    approval: {
      name: 'Druckfreigabe',
      text: 'Alle Waffen machen 9 % mehr Schaden an Bossen.',
    },
    wetsign: {
      name: 'Warnschild „Rutschgefahr“',
      text: 'Gegner in deiner Nähe sind 5 % langsamer.',
    },
    badge: {
      name: 'Besucherausweis',
      text: 'Nach einem Treffer bist du 0,05 Sekunden länger unverwundbar.',
    },
    firstaid: { name: 'Erste-Hilfe-Kasten', text: 'Jeder Levelaufstieg heilt 3 Leben mehr.' },
    camera: {
      name: 'Überwachungskamera',
      text: 'Alle Waffen machen 20 % mehr Schaden an unverletzten Gegnern.',
    },
    correction: {
      name: 'Korrekturflüssigkeit',
      text: 'Alle Waffen machen 16 % mehr Schaden an Gegnern mit weniger als der Hälfte ihrer Leben.',
    },
  },

  characters: {
    hero: { name: 'Sachbearbeiter', text: 'Startet mit dem Tacker. Kann alles ein bisschen.' },
    intern: { name: 'Praktikantin', text: 'Startet mit Kaffeetassen. Will überall dabei sein.' },
    accountant: { name: 'Buchhalterin', text: 'Startet mit dem Locher. Verhandelt gut.' },
    barista: { name: 'Barista', text: 'Startet mit verschüttetem Kaffee. Trinkt den Rest selbst.' },
    janitor: { name: 'Hausmeister', text: 'Startet mit dem Bürostuhl. Kaum kleinzukriegen.' },
    it: { name: 'IT-Kollegin', text: 'Startet mit der Rundmail. Hat alles automatisiert.' },
    lead: { name: 'Abteilungsleiter', text: 'Startet mit dem Laserpointer. Weiß schon alles.' },
    apprentice: { name: 'Azubi', text: 'Startet mit dem Gummiband. Will pünktlich nach Hause.' },
    gardener: {
      name: 'Gärtnerin',
      text: 'Startet mit der Zimmerpflanze. Gut Ding will Weile haben.',
    },
    student: {
      name: 'Werkstudent',
      text: 'Startet mit dem Schaumstoffblaster. Muss gleich zur Vorlesung.',
    },
    salesrep: {
      name: 'Außendienstler',
      text: 'Startet mit dem Aktenkoffer. Hat für alles ein Muster dabei.',
    },
    projectlead: {
      name: 'Projektleiterin',
      text: 'Startet mit den Haftnotizen. Alles hat höchste Priorität.',
    },
    technician: {
      name: 'Haustechnikerin',
      text: 'Startet mit dem Ventilator. Ans Thermostat darf sonst niemand.',
    },
    developer: {
      name: 'Entwickler',
      text: 'Startet mit der Gummiente. Auf seinem Rechner läuft es.',
    },
    designer: {
      name: 'Grafikerin',
      text: 'Startet mit dem Grafikstift. Das Logo wird nicht größer.',
    },
    cleaner: {
      name: 'Reinigungskraft',
      text: 'Startet mit dem Wischmopp. Hier wurde gerade erst gewischt!',
    },
    receptionist: {
      name: 'Empfangsdame',
      text: 'Startet mit der Tischklingel. Ohne Termin kommt niemand durch.',
    },
    doctor: {
      name: 'Betriebsarzt',
      text: 'Startet mit der Spritze. Das piekst jetzt ein bisschen.',
    },
    guard: { name: 'Wachmann', text: 'Startet mit der Taschenlampe. Wer ist da?' },
    retiree: {
      name: 'Rentner',
      text: 'Startet mit der Schreibmaschine. Seit drei Jahren in Rente und trotzdem jeden Tag da.',
    },
  },
  /* What the characters say when a boss appears or is defeated, a weapon is promoted, their health runs low, they
     find cake and after a win, one of them at random */
  quips: {
    hero: {
      boss: [
        'Steht das so in meinem Kalender?',
        'Sie stehen nicht auf der Tagesordnung.',
        'Moment, ich hole kurz den Ordner.',
      ],
      beaten: ['Das kläre ich dann per Mail.', 'Vorgang abgeschlossen.', 'Bitte einmal abheften.'],
      promoted: [
        'Dafür gibt es bestimmt ein Formular.',
        'Jetzt bin ich fast wichtig.',
        'Das muss noch jemand gegenzeichnen.',
      ],
      low: [
        'Ich müsste mal kurz in die Pause.',
        'Das gibt eine Unfallmeldung.',
        'Ich brauche einen gelben Schein.',
      ],
      cake: [
        'Kuchen? Das trage ich als Termin ein.',
        'Nur ein kleines Stück. Oder drei.',
        'Mahlzeit!',
      ],
      win: [
        'Pünktlich Schluss. Wie im Vertrag.',
        'Rechner aus, Kopf aus.',
        'Den Rest macht Montag.',
      ],
    },
    intern: {
      boss: [
        'Soll ich den auch kopieren?',
        'Sind Sie auch neu hier?',
        'Den kenne ich aus dem Organigramm!',
      ],
      beaten: [
        'Kommt das in mein Zeugnis?',
        'Hab ich das jetzt richtig gemacht?',
        'Das poste ich nachher.',
      ],
      promoted: [
        'Darf ich das behalten?',
        'Steht das jetzt in meinem Lebenslauf?',
        'Und das im ersten Monat!',
      ],
      low: [
        'Das stand nicht in der Ausschreibung.',
        'Ist das noch Teil der Einarbeitung?',
        'Mein Vertrag geht noch bis März!',
      ],
      cake: [
        'Endlich werde ich bezahlt!',
        'Den hab ich heute früh geholt!',
        'Darf ich auch ein Stück?',
      ],
      win: [
        'Darf ich morgen wiederkommen?',
        'Hab ich jetzt den Job?',
        'Ich hab heute so viel gelernt!',
      ],
    },
    accountant: {
      boss: [
        'Sie stehen nicht im Budget.',
        'Haben Sie dafür einen Beleg?',
        'Sie kommen mir teuer vor.',
      ],
      beaten: ['Alles abgeschrieben.', 'Konto ausgeglichen.', 'Und das ohne Mahnung.'],
      promoted: [
        'Das setzen wir von der Steuer ab.',
        'Das ist mal eine gute Investition.',
        'Rendite: hervorragend.',
      ],
      low: [
        'Ich schreibe rote Zahlen.',
        'Meine Reserven sind aufgebraucht.',
        'Das rechnet sich nicht mehr.',
      ],
      cake: [
        'Das ist ein geldwerter Vorteil.',
        'Kostenstelle: Kaffeekasse.',
        'Ein Zwölftel für jeden. Genau.',
      ],
      win: ['Unterm Strich ein guter Tag.', 'Die Kasse stimmt.', 'Tagesabschluss gemacht.'],
    },
    barista: {
      boss: [
        'Zum Hiertrinken oder zum Mitnehmen?',
        'Name für den Becher?',
        'Dich brühe ich persönlich auf.',
      ],
      beaten: ['Der war wohl entkoffeiniert.', 'Schön durchgezogen.', 'Einmal Boss, aufgeschäumt.'],
      promoted: ['Jetzt mit extra Espresso.', 'Frisch geröstet!', 'Das ist jetzt die große Größe.'],
      low: [
        'Ich brauche selbst einen Doppelten.',
        'Bei mir ist nur noch Satz drin.',
        'Ich bin kurz vorm Überlaufen.',
      ],
      cake: [
        'Dazu passt ein Cappuccino.',
        'Endlich was zum Eintunken.',
        'Kuchen ohne Kaffee? Niemals.',
      ],
      win: [
        'Die Maschine ist schon gereinigt!',
        'Letzte Runde war gerade.',
        'Morgen wieder ab sieben.',
      ],
    },
    janitor: {
      boss: [
        'Wer hat den denn reingelassen?',
        'Vorsicht, frisch gestrichen!',
        'Moment, ich hol den großen Hammer.',
      ],
      beaten: ['So. Repariert.', 'Der kommt auf den Sperrmüll.', 'Passt, wackelt, hat Luft.'],
      promoted: [
        'Mit Klebeband hält das ewig.',
        'Das hab ich selbst zusammengeschraubt.',
        'Da ist jetzt ordentlich Druck drauf.',
      ],
      low: [
        'Ich bin auch nicht mehr ganz dicht.',
        'Ich quietsche schon beim Gehen.',
        'Mir fehlt eine Schraube.',
      ],
      cake: [
        'Aber die Krümel macht ihr selber weg.',
        'Frühstückspause!',
        'Den schneide ich mit der Säge.',
      ],
      win: [
        'Ich schließ dann ab.',
        'Wer jetzt noch drin ist, bleibt drin.',
        'Und keiner fasst die Heizung an!',
      ],
    },
    it: {
      boss: [
        'Haben Sie dafür ein Ticket?',
        'Haben Sie es mit Neustart versucht?',
        'Unbekanntes Gerät erkannt.',
      ],
      beaten: ['Ticket geschlossen.', 'Prozess beendet.', 'Lag am Anwender.'],
      promoted: [
        'Endlich mal ein sinnvolles Update.',
        'Jetzt mit Administratorrechten.',
        'Und das ohne Neustart!',
      ],
      low: [
        'Ich starte mich mal kurz neu.',
        'Akku bei drei Prozent.',
        'Bitte Ladekabel anschließen.',
      ],
      cake: [
        'Cookies akzeptiert.',
        'Kuchen gefunden. Installieren?',
        'Krümel in der Tastatur. Mir egal.',
      ],
      win: [
        'Ich bin dann offline.',
        'Herunterfahren und nicht stören.',
        'Backup läuft, ich lauf auch.',
      ],
    },
    lead: {
      boss: [
        'Wir zwei müssen mal reden.',
        'Haben Sie meine Folien nicht gelesen?',
        'Machen wir es kurz, ich habe Termine.',
      ],
      beaten: [
        'Das war von Anfang an meine Idee.',
        'Das nehme ich in meine Präsentation.',
        'Gutes Team. Vor allem ich.',
      ],
      promoted: [
        'Beförderung? Hoffentlich meine.',
        'Das habe ich immer gefördert.',
        'Dafür gibt es einen Händedruck.',
      ],
      low: [
        'Das delegiere ich lieber.',
        'Das kommunizieren wir besser nicht.',
        'Wer hat das hier zu verantworten?',
      ],
      cake: [
        'Das erste Stück ist Chefsache.',
        'Ich eröffne hiermit das Buffet.',
        'Schneidet mal jemand auf?',
      ],
      win: [
        'Toll, was ich heute geschafft habe.',
        'Ich habe heute sehr viel delegiert.',
        'Schicken Sie mir das als Folie.',
      ],
    },
    apprentice: {
      boss: [
        'Muss das ins Berichtsheft?',
        'Das hatten wir noch nicht.',
        'Ich hol mal lieber den Ausbilder.',
      ],
      beaten: ['Ist jetzt Pause?', 'Das war Prüfungsstoff!', 'Voll easy.'],
      promoted: [
        'Krieg ich auch mehr Gehalt?',
        'Boah, wie krass ist das denn?',
        'Das glaubt mir in der Klasse keiner.',
      ],
      low: [
        'Ich hab gleich Berufsschule. Echt.',
        'Mein Lehrjahr hat gerade erst begonnen!',
        'Mama?',
      ],
      cake: [
        'Wer hat eigentlich Geburtstag?',
        'Ich nehm das Eckstück!',
        'Dafür mach ich gern Überstunden.',
      ],
      win: [
        'Tschüss, ich bin schon weg!',
        '17 Uhr null null. Und tschüss!',
        'Stift fällt, Azubi rennt.',
      ],
    },
    gardener: {
      boss: [
        'Unkraut erkenne ich sofort.',
        'Du brauchst mal einen Rückschnitt.',
        'Schädlinge gehören nicht ins Büro.',
      ],
      beaten: [
        'Das gibt guten Kompost.',
        'Mit der Wurzel raus.',
        'Den topfe ich nicht wieder ein.',
      ],
      promoted: [
        'Schau mal, wie groß du geworden bist!',
        'Alles eine Frage des Düngers.',
        'Jetzt blüht hier was!',
      ],
      low: [
        'Ich lasse schon die Blätter hängen.',
        'Ich brauche dringend Wasser.',
        'Mir fehlt das Tageslicht.',
      ],
      cake: [
        'Hoffentlich mit Rhabarber.',
        'Der ist ja schön aufgegangen.',
        'Krümel sind auch Dünger.',
      ],
      win: [
        'Noch schnell gießen, dann ist Schluss.',
        'Gute Nacht, ihr Pflänzchen.',
        'Zu Hause wartet der Garten.',
      ],
    },
    student: {
      boss: [
        'Kommt das in der Klausur dran?',
        'Ich bin hier nur zwanzig Stunden!',
        'Gilt hier Anwesenheitspflicht?',
      ],
      beaten: [
        'Bestanden!',
        'Dafür will ich Leistungspunkte.',
        'Vier gewinnt. Bestanden ist bestanden.',
      ],
      promoted: [
        'Das kommt in die Bachelorarbeit.',
        'Besser als jede Hausarbeit.',
        'Das zählt als Praxissemester.',
      ],
      low: [
        'Schlimmer als jede Klausurphase.',
        'Kann ich das nachschreiben?',
        'Ich hab schon zwei Nächte durchgemacht.',
      ],
      cake: ['Abendessen gesichert.', 'Besser als Mensa.', 'Den Rest pack ich ein. Für die WG.'],
      win: [
        'Die Vorlesung ist jetzt auch vorbei.',
        'Jetzt noch schnell die Hausarbeit.',
        'Semesterferien, ich komme!',
      ],
    },
    salesrep: {
      boss: [
        'Darf ich Ihnen ein Angebot machen?',
        'Schön, dass wir uns mal kennenlernen!',
        'Sie sehen aus wie ein Großkunde.',
      ],
      beaten: [
        'Und wieder ein Abschluss.',
        'Vielen Dank für Ihr Vertrauen.',
        'Umtausch ausgeschlossen.',
      ],
      promoted: [
        'Das ist unser Premium-Modell.',
        'Nur heute, nur bei mir!',
        'Davon verkaufe ich zehn Stück.',
      ],
      low: [
        'Mein letztes Angebot: Waffenruhe.',
        'Dafür fahre ich nicht 300 Kilometer.',
        'Ich bin gerade im Funkloch.',
      ],
      cake: [
        'Geht das auf Spesen?',
        'Beim Kunden gab es nur Kekse.',
        'Das nenne ich Kundenpflege.',
      ],
      win: [
        'Den Rest mache ich vom Auto aus.',
        'Feierabend. Und jetzt der Stau.',
        'Meine Quote ist erfüllt.',
      ],
    },
    projectlead: {
      boss: [
        'Das stand nicht im Projektplan.',
        'Haben wir dafür ein Meeting?',
        'Sie sind ein Risiko. Stufe Rot.',
      ],
      beaten: ['Meilenstein erreicht.', 'Von To-do auf Erledigt!', 'Das kleben wir auf Grün.'],
      promoted: [
        'Das hat jetzt Priorität null.',
        'Sogar vor der Deadline!',
        'Das war der kritische Pfad.',
      ],
      low: [
        'Projektstatus: dunkelrot.',
        'Mir läuft das Budget davon.',
        'Wir müssen den Umfang kürzen.',
      ],
      cake: [
        'Kuchen hat höchste Priorität.',
        'Den Kuchen teilen wir in Sprints.',
        'Endlich ein Ergebnis zum Anfassen.',
      ],
      win: [
        'Fertig! Morgen dann Phase zwei.',
        'Alle Zettel hängen. Schönen Abend!',
        'Kurzes Fazit: Wir leben noch.',
      ],
    },
    technician: {
      boss: [
        'Hier zieht es plötzlich so.',
        'Wer hat hier am Regler gedreht?',
        'Gleich wird die Luft dünn für Sie.',
      ],
      beaten: ['Alles nur heiße Luft.', 'Einfach weggepustet.', 'Druck abgelassen.'],
      promoted: [
        'Jetzt weht hier ein anderer Wind.',
        'Volle Leistung auf allen Stufen!',
        'Da braucht es eine stärkere Sicherung.',
      ],
      low: [
        'Mir geht langsam die Puste aus.',
        'Bei mir ist der Filter dicht.',
        'Ich laufe schon auf Notbetrieb.',
      ],
      cake: [
        'Den bitte kühl lagern.',
        'Wer hat die Kerzen ausgepustet?',
        'Bei 21 Grad schmeckt er am besten.',
      ],
      win: [
        'Heizung aus, Fenster zu, Feierabend.',
        'Die Anlage läuft. Ich auch, nach Hause.',
        '21 Grad. Und so bleibt das.',
      ],
    },
    developer: {
      boss: [
        'Das ist kein Bug, das ist der Boss.',
        'Kann ich das reproduzieren?',
        'Den hat keiner dokumentiert.',
      ],
      beaten: ['Bug behoben.', 'Gelöscht. Ohne Backup.', 'Alle Tests grün.'],
      promoted: [
        'Version 2.0 ist da.',
        'Das war nur eine Zeile Code.',
        'Refactoring abgeschlossen.',
      ],
      low: [
        'Auf meinem Rechner lebe ich noch.',
        'Speicher fast voll. Nerven auch.',
        'Warnung: Leben ist fast null.',
      ],
      cake: [
        'Endlich ein Feature, das alle wollen.',
        'Kuchen ist mein Lieblingsformat.',
        'Pause, während es kompiliert.',
      ],
      win: [
        'Commit, Push, Feierabend.',
        'Läuft. Nicht mehr anfassen.',
        'Den Rest fixe ich morgen.',
      ],
    },
    designer: {
      boss: ['Farblich geht das gar nicht.', 'Ist das Comic Sans?', 'Wer hat dich denn layoutet?'],
      beaten: ['Weißraum wirkt einfach besser.', 'Einmal freigestellt.', 'Strg+X.'],
      promoted: [
        'Kann man das noch größer machen?',
        'Jetzt poppt es richtig!',
        'Endlich in Druckqualität.',
      ],
      low: [
        'Ich werde langsam transparent.',
        'Ich verblasse schon an den Rändern.',
        'Meine Deckkraft liegt bei zehn Prozent.',
      ],
      cake: [
        'Der Zuckerguss ist nicht zentriert.',
        'Schöner Farbverlauf in der Creme.',
        'Erst das Foto, dann essen.',
      ],
      win: [
        'Feierabend_final_v3_wirklich.',
        'Alles auf Unsichtbar. Ich auch.',
        'Das Logo bleibt, wie es ist.',
      ],
    },
    cleaner: {
      boss: ['Schuhe abputzen!', 'Hier ist frisch gewischt!', 'Sie hinterlassen da Flecken.'],
      beaten: ['Und das ganz ohne Streifen.', 'Restlos entfernt.', 'Das war hartnäckiger Schmutz.'],
      promoted: [
        'Das glänzt ja richtig.',
        'Damit komme ich in jede Ecke.',
        'Jetzt mit doppelter Reinigungskraft.',
      ],
      low: [
        'Ich bin völlig ausgewrungen.',
        'Ich bin kurz vorm Ausrutschen.',
        'Heute bleibt was an mir hängen.',
      ],
      cake: [
        'Wehe, hier krümelt jemand.',
        'Teller, bitte. Alle nehmen Teller!',
        'Sahne auf dem Teppich, und es knallt.',
      ],
      win: [
        'Und morgen ist alles wieder dreckig.',
        'Eimer weg, Füße hoch.',
        'So sauber war es noch nie.',
      ],
    },
    receptionist: {
      boss: ['Haben Sie einen Termin?', 'Wen darf ich melden?', 'Bitte ziehen Sie eine Nummer.'],
      beaten: ['Ich richte es aus.', 'Er ist leider außer Haus.', 'Auf Wiederhören.'],
      promoted: [
        'Dafür gibt es ein neues Namensschild.',
        'Herzlichen Glückwunsch, bitte klingeln!',
        'Das melde ich gleich nach oben.',
      ],
      low: [
        'Ich bin gerade nicht zu sprechen.',
        'Bitte bleiben Sie in der Leitung.',
        'Ich lege gleich auf.',
      ],
      cake: [
        'Der wurde für mich abgegeben.',
        'Bitte hier abstellen. Danke!',
        'Ich nehme die Lieferung an.',
      ],
      win: [
        'Wir haben jetzt geschlossen.',
        'Der Anrufbeantworter übernimmt.',
        'Der Empfang ist ab neun besetzt.',
      ],
    },
    doctor: {
      boss: ['Der Nächste, bitte!', 'Machen Sie mal den Mund auf.', 'Haben Sie das schon länger?'],
      beaten: [
        'Gute Besserung!',
        'Der Patient ist jetzt ganz ruhig.',
        'Bitte draußen Platz nehmen.',
      ],
      promoted: [
        'Nebenwirkungen sind zu erwarten.',
        'Die Dosis wird erhöht.',
        'Das heilt fast von allein.',
      ],
      low: [
        'Ich schreibe mich mal kurz krank.',
        'Ist zufällig ein Arzt anwesend?',
        'Mein Puls gefällt mir gar nicht.',
      ],
      cake: [
        'Ärztlicher Rat: noch ein Stück.',
        'Dreimal täglich ein Stück.',
        'Zucker? Heute drücke ich ein Auge zu.',
      ],
      win: [
        'Ich verordne mir Sofa.',
        'Alle überlebt. Guter Schnitt.',
        'Die Sprechstunde ist beendet.',
      ],
    },
    guard: {
      boss: [
        'Ihren Ausweis, bitte.',
        'Halt! Hier geht es nicht weiter.',
        'Sie stehen nicht auf meiner Liste.',
      ],
      beaten: ['Hausverbot.', 'Gebiet gesichert.', 'Ich begleite Sie zum Ausgang.'],
      promoted: [
        'Das kommt ins Wachbuch.',
        'Damit traut sich keiner mehr rein.',
        'Jetzt sehe ich alles.',
      ],
      low: ['Ich brauche hier Verstärkung!', 'Alarmstufe Rot!', 'Für so was gibt es Hunde.'],
      cake: [
        'Der Kuchen ist beschlagnahmt.',
        'Verdächtiges Gebäck entdeckt.',
        'Ich muss das prüfen. Gründlich.',
      ],
      win: [
        'Ich mach dann mal das Licht aus.',
        'Keine besonderen Vorkommnisse.',
        'Tür zu, Schicht um.',
      ],
    },
    retiree: {
      boss: [
        'Sie hab ich noch eingearbeitet.',
        'Junger Mann, so geht das nicht.',
        'Früher gab es Bosse mit Manieren.',
      ],
      beaten: [
        'Früher ging das vor dem Frühstück.',
        'Den hab ich schon 1987 besiegt.',
        'Gelernt ist gelernt.',
      ],
      promoted: [
        'So was hält noch vierzig Jahre.',
        'Früher war das aus Metall.',
        'Und ganz ohne Internet.',
      ],
      low: [
        'Dafür bin ich nicht in Rente gegangen.',
        'Mein Rücken!',
        'Ich hätte Golf spielen sollen.',
      ],
      cake: [
        'Den gab es zu meinem Abschied auch.',
        'Früher war mehr Buttercreme.',
        'Ein Stück für jetzt, eins für daheim.',
      ],
      win: ['Dann bis morgen!', 'Pünktlich zur Tagesschau.', 'Gekündigt hat mir hier noch keiner.'],
    },
  },
  /* Special abilities. n: seconds, for the apprentice rolls and for the doctor percent */
  abilities: {
    hero: {
      name: 'Dienst nach Vorschrift',
      text: (n: string, full = false) =>
        'Du nimmst ' +
        n +
        ' Sekunden lang keinen Schaden' +
        (full ? '.' : ', läufst aber langsamer.'),
    },
    barista: {
      name: 'Runde Kaffee',
      text: (n: string) =>
        'Pfützen ringsum verbrühen die Gegner, und du läufst ' + n + ' Sekunden lang schneller.',
    },
    janitor: {
      name: 'Hier wird abgeschlossen',
      text: (n: string) =>
        n + ' Sekunden lang kommen keine neuen Gegner, und die in deiner Nähe bleiben stehen.',
    },
    developer: {
      name: 'Rückgängig',
      text: (n: string) => 'Zurück zu dem Ort und den Leben von vor ' + n + ' Sekunden.',
    },
    receptionist: {
      name: 'Bitte Platz nehmen',
      text: (n: string) => 'Ein Wartebereich lockt die Gegner ' + n + ' Sekunden lang zu sich.',
    },
    retiree: {
      name: 'Früher war alles besser',
      text: (n: string) => 'Alle Gegner außer Bossen laufen ' + n + ' Sekunden lang rückwärts.',
    },
    intern: {
      name: 'Darf ich mitmachen?',
      text: (_n: string) => 'Alle Büroklammern, die herumliegen, fliegen zu dir.',
    },
    accountant: {
      name: 'Kassenprüfung',
      text: (n: string) =>
        n + ' Sekunden lang bringen Gegner in deiner Nähe doppelt so viel Erfahrung.',
    },
    it: {
      name: 'Neustart',
      text: (_n: string) =>
        'Alle Waffen sind sofort geladen, und Geschosse der Gegner verschwinden.',
    },
    lead: {
      name: 'Delegieren',
      text: (n: string) =>
        'Alle Gegner außer Bossen gehen ' + n + ' Sekunden lang aufeinander los.',
    },
    apprentice: {
      name: 'Nichts wie weg',
      text: (n: string) => n + ' Ausweichrollen hintereinander. Die normale Rolle bleibt geladen.',
    },
    gardener: {
      name: 'Wildwuchs',
      text: (n: string) => 'Ranken halten die Gegner in deiner Nähe ' + n + ' Sekunden lang fest.',
    },
    student: {
      name: 'Koffeinschub',
      text: (n: string) => 'Alle Waffen laden ' + n + ' Sekunden lang dreimal so schnell.',
    },
    projectlead: {
      name: 'Höchste Priorität',
      text: (n: string) => 'Der stärkste Gegner bekommt ' + n + ' Sekunden lang viel mehr Schaden.',
    },
    technician: {
      name: 'Klimaanlage auf Anschlag',
      text: (n: string) => 'Gegner in deiner Nähe frieren ' + n + ' Sekunden lang ein.',
    },
    designer: {
      name: 'Radiergummi',
      text: (_n: string) =>
        'Radiert in Laufrichtung einen breiten Weg frei. Bosse nehmen nur Schaden.',
    },
    cleaner: {
      name: 'Vorsicht, frisch gewischt',
      text: (n: string) =>
        'Auf dem nassen Boden rutschen Gegner ' + n + ' Sekunden lang von dir weg.',
    },
    doctor: {
      name: 'Krankschreibung',
      text: (n: string) =>
        'Heilt ' + n + ' % deiner Leben und macht Gegner in deiner Nähe schläfrig.',
    },
    guard: {
      name: 'Taschenkontrolle',
      text: (n: string) => 'Blendet alle Gegner im Bild ' + n + ' Sekunden lang.',
    },
    salesrep: {
      name: 'Musterkoffer',
      text: (n: string) => 'Du bekommst ' + n + ' Sekunden lang eine zufällige andere Waffe.',
    },
  },
  /* Bonuses and penalties, the value already comes with its sign */
  traits: {
    hp: (n: string) => n + ' Leben',
    v: (n: string) => n + ' % Geschwindigkeit',
    dmg: (n: string) => n + ' % Schaden',
    crit: (n: string) => n + ' % Chance auf kritische Treffer',
    critDmg: (n: string) => n + ' % kritischer Schaden',
    cd: (n: string) => n + ' % Ladezeit',
    range: (n: string) => n + ' % Flächenreichweite',
    push: (n: string) => n + ' % Rückstoß',
    bossDmg: (n: string) => n + ' % Schaden an Bossen',
    mag: (n: string) => n + ' % Sammelweite',
    xp: (n: string) => n + ' % Erfahrung',
    pay: (n: string) => n + ' % Gehalt',
    regen: (n: string) => n + ' Leben pro Sekunde',
    rolls: (n: string) => n + ' Mal neu mischen',
    armor: (n: string) => n + ' % erlittener Schaden',
    duration: (n: string) => n + ' % Wirkdauer',
    pierce: (n: string) => n + ' Treffer je Geschoss',
    blasterShots: (n: string) => n + ' Schuss (Blaster)',
    shots: (n: string) => n + ' Schuss (Tacker, Gummiband)',
    reach: (n: string) => n + ' % Reichweite',
    spin: (n: string) => n + ' % Drehtempo',
    bounces: (n: string) => n + ' Abpraller',
    jumps: (n: string) => n + (/^.1$/.test(n) ? ' Sprung' : ' Sprünge'),
    targets: (n: string) => n + ' Gegner pro Biss',
    size: (n: string) => n + ' % Geschossgröße',
    meal: (n: string) => n + ' % Heilung durch Essen',
    hitPause: (n: string) => n + ' s unverwundbar nach Treffern',
    foeSlow: (n: string) => n + ' % Tempo naher Gegner',
    heal: (n: string) => n + ' % Heilung je Spritze',
    width: (n: string) => n + ' % Breite des Lichtkegels',
    levelHeal: (n: string) => n + ' Heilung beim Levelaufstieg',
    fresh: (n: string) => n + ' % Schaden an Unverletzten',
    wounded: (n: string) => n + ' % Schaden an Verletzten',
    vetoes: (n: string) => n + ' Mal streichen',
    roll: (n: string) => n + ' % Ladezeit der Ausweichrolle',
    weapons: (n: string) => n + ' Waffenplatz',
    gear: (n: string) => n + ' Ausstattungsplatz',
    material: (n: string) => n + ' Material vom Boss um 12 Uhr',
  },
  /* Values on the cards of the weapons when pausing */
  weaponStats: {
    count: 'Anzahl',
    dmg: 'Schaden',
    damagePerSecond: 'Schaden/s',
    cd: 'Pause',
    pierce: 'Treffer',
    bounces: 'Abpraller',
    jumps: 'Sprünge',
    reach: 'Reichweite',
    duration: 'Dauer',
    size: 'Größe',
    spin: 'Runden/s',
    targets: 'Gegner/Biss',
    push: 'Rückstoß',
    heal: 'Heilung',
    width: 'Winkel',
  },
  /* Table of all values when pausing */
  stats: {
    groups: {
      survival: 'Überleben',
      movement: 'Bewegung',
      attack: 'Angriff',
      growth: 'Wachstum und Auswahl',
    },
    names: {
      hp: 'Leben',
      regen: 'Heilung pro Sekunde',
      meal: 'Heilung durch Essen',
      armor: 'Erlittener Schaden',
      hitPause: 'Schutz nach Treffer',
      levelHeal: 'Heilung je Level',
      foeSlow: 'Tempo naher Gegner',
      v: 'Geschwindigkeit',
      roll: 'Ladezeit der Ausweichrolle',
      dmg: 'Schaden',
      crit: 'Kritische Treffer',
      critDmg: 'Kritischer Schaden',
      cd: 'Ladezeit der Waffen',
      range: 'Flächenreichweite',
      duration: 'Wirkdauer',
      size: 'Geschossgröße',
      push: 'Rückstoß',
      bossDmg: 'Schaden an Bossen',
      fresh: 'Schaden an Unverletzten',
      wounded: 'Schaden an Verletzten',
      pierce: 'Extratreffer je Geschoss',
      blasterShots: 'Extraschüsse Blaster',
      shots: 'Extraschüsse Tacker, Gummi',
      mag: 'Sammelweite',
      xp: 'Erfahrung',
      pay: 'Gehalt',
      rolls: 'Extra neu mischen',
      vetoes: 'Extra streichen',
      material: 'Extra Material',
      weapons: 'Waffenplätze',
      gear: 'Ausstattungsplätze',
    },
    units: { percent: (n: string) => n + '\u00a0%', seconds: (n: string) => n + '\u00a0s' },
    ready: 'bereit',
    base: 'Grundwert',
    from: {
      character: (name: string) => 'Figur: ' + name,
      shop: (name: string) => 'Shop: ' + name,
      gear: (name: string) => 'Ausstattung: ' + name,
      extra: (name: string) => 'Bonus: ' + name,
    },
    unchanged: 'Bisher verändert nichts diesen Wert.',
    multiplied: 'Figur, Shop, Ausstattung und Bonus werden miteinander multipliziert.',
    notes: {
      critDmg: 'So viel Schaden macht ein kritischer Treffer, verglichen mit einem normalen.',
      hitPause: 'So lange bist du nach einem Treffer unverwundbar.',
      shots: 'Gilt für Tacker und Gummiband.',
    },
  },
  upgrades: {
    cushion: { name: 'Sitzkissen', text: '4 mehr Leben', total: (n: string) => n + ' Leben' },
    insoles: {
      name: 'Weiche Einlagen',
      text: '1 % schneller laufen',
      more: 'Auch die Ausweichrolle ist 2 % früher bereit',
      total: (n: string, roll: string) => n + ' % (Rolle ' + roll + ' %)',
    },
    glasses: { name: 'Lesebrille', text: '2 % mehr Schaden', total: (n: string) => n + ' %' },
    council: {
      name: 'Betriebsrat',
      text: 'Einmal mehr neu mischen',
      more: 'Was davon übrig ist, bringt bei einem Sieg je 10 €',
      total: (n: string) => n + ' Mal',
    },
    raise: { name: 'Gehaltserhöhung', text: '6 % mehr Gehalt', total: (n: string) => n + ' %' },
    sicknote: { name: 'Krankenschein', text: 'Rettet dich einmal pro Tag vor dem Burnout' },
    veto: {
      name: 'Veto',
      text: 'Einmal mehr pro Tag etwas aus den Angeboten streichen',
      more: 'Was davon übrig ist, bringt bei einem Sieg je 10 €',
      total: (n: string) => n + ' Mal',
    },
    thermos: {
      name: 'Thermoskanne',
      text: 'Heilt jede Sekunde 0,05 Leben',
      more: 'Unter 30 % Leben doppelt so viel',
      total: (n: string) => n + ' pro Sekunde',
    },
    nametag: {
      name: 'Namensschild mit Magnet',
      text: '5 % größere Sammelweite',
      total: (n: string) => n + ' %',
    },
    regular: { name: 'Stammplatz', text: 'Deine Startwaffe beginnt auf Stufe 2' },
    flextime: { name: 'Gleitzeit', text: 'Du darfst dir gleich zu Beginn etwas aussuchen' },
    course: {
      name: 'Fortbildung',
      text: '0,6 % mehr Erfahrung',
      more: 'Ab Stufe 10 bei jedem fünften Levelaufstieg vier Karten zur Wahl',
      total: (n: string) => n + ' %',
    },
    protection: {
      name: 'Kündigungsschutz',
      text: 'Nach einem Treffer 0,01 Sekunden länger unverwundbar',
      total: (n: string) => n + ' s',
    },
    vouchers: {
      name: 'Essensmarken',
      text: 'Butterbrot und Kuchen heilen 5 % mehr',
      total: (n: string) => n + ' %',
    },
    penny: {
      name: 'Glückspfennig',
      text: '0,3 % mehr Chance auf kritische Treffer',
      total: (n: string) => n + ' %',
    },
    emphasis: {
      name: 'Nachdruck',
      text: '2 % mehr kritischer Schaden',
      total: (n: string) => n + ' %',
    },
    rhetoric: {
      name: 'Rhetorikkurs',
      text: '1 % mehr Schaden an Bossen',
      total: (n: string) => n + ' %',
    },
    extension: {
      name: 'Fristverlängerung',
      text: 'Laser, Pfützen, Pflanzen und Farbe halten 2 % länger',
      total: (n: string) => n + ' %',
    },
    requisition: {
      name: 'Materialschein',
      text: 'Der Boss um 12 Uhr lässt ein Stück Material mehr zurück',
      total: (n: string) => n + ' Stück',
    },
    elbows: {
      name: 'Ellenbogen',
      text: 'Waffen stoßen Gegner 3 % weiter zurück',
      total: (n: string) => n + ' %',
    },
    floorplan: {
      name: 'Lageplan',
      text: 'Waffen mit Flächenwirkung reichen 0,5 % weiter',
      total: (n: string) => n + ' %',
    },
    binder: {
      name: 'Schnellhefter',
      text: 'Waffen laden 0,3 % schneller',
      total: (n: string) => n + ' %',
    },
  },
  achievements: {
    noon: { name: 'Mittagspause', text: 'Halte bis 12:00 Uhr durch.' },
    crowd: { name: 'Massenabfertigung', text: 'Erledige 300 Gegner in einer Runde.' },
    promoted: { name: 'Karriereleiter', text: 'Befördere eine Waffe.' },
    meeting: {
      name: 'Meeting vertagt',
      text: 'Besiege das Meeting im Großraumbüro.',
    },
    manager: { name: 'Endlich Feierabend', text: 'Besiege den Chef.' },
    rush: {
      name: 'Stoßzeit',
      text: 'Erledige nach dem ersten Sieg über den Chef 500 Gegner in einer Minute.',
    },
    fit: {
      name: 'Kerngesund',
      text: 'Besiege den Chef, ohne den Krankenschein zu brauchen.',
    },
    geared: {
      name: 'Voll ausgestattet',
      text: 'Bringe nach dem ersten Sieg über den Chef in einer Runde 3 Ausstattungen auf Stufe 5.',
    },
    paperjam: {
      name: 'Papierstau behoben',
      text: 'Besiege den Drucker im Großraumbüro.',
    },
    coffeemaker: { name: 'Entkalkt', text: 'Besiege die Kaffeemaschine im Großraumbüro.' },
    appraisal: {
      name: 'Ziele übertroffen',
      text: 'Besiege das Mitarbeitergespräch im Großraumbüro.',
    },
    greenthumb: { name: 'Grüner Daumen', text: 'Erreiche Level 20 in einer Runde.' },
    smokebreak: { name: 'Nichtraucherpause', text: 'Überstehe einen Feueralarm ohne Schaden.' },
    cake: {
      name: 'Kein Stück abgegeben',
      text: 'Iss 30 Leben vom Kuchen, bevor ein Gegner etwas abbekommt.',
    },
    paperless: {
      name: 'Papierlos',
      text: 'Besiege den Boss um 12 Uhr, ohne getroffen zu werden.',
    },
    cabinet: { name: 'Stecker gezogen', text: 'Besiege den Serverschrank im Serverraum.' },
    tangle: { name: 'Entwirrt', text: 'Besiege den Kabelsalat im Serverraum.' },
    hacker: { name: 'Passwort geändert', text: 'Besiege den Hacker im Serverraum.' },
    update: { name: 'Update verschoben', text: 'Besiege das Zwangs-Update im Serverraum.' },
    dishwasher: { name: 'Blitzblank', text: 'Besiege die Spülmaschine in der Kantine.' },
    vending: { name: 'Pfand zurück', text: 'Besiege den Getränkeautomaten in der Kantine.' },
    queue: { name: 'Der Nächste, bitte', text: 'Besiege die Warteschlange in der Kantine.' },
    canteen: { name: 'Aufgegessen', text: 'Besiege die Kantinenchefin in der Kantine.' },
    tube: { name: 'Rohr frei', text: 'Besiege die Rohrpost in der Poststelle.' },
    forklift: { name: 'Staplerschein', text: 'Besiege den Gabelstapler in der Poststelle.' },
    dog: { name: 'Braver Hund', text: 'Besiege den Wachhund in der Poststelle.' },
    mailroom: {
      name: 'Zurück an Absender',
      text: 'Besiege die Paketsortieranlage in der Poststelle.',
    },
    rollshelf: { name: 'Einsortiert', text: 'Besiege das Rollregal im Archiv.' },
    moth: { name: 'Licht aus, Licht an', text: 'Besiege die Riesenmotte im Archiv.' },
    privacy: {
      name: 'Einwilligung widerrufen',
      text: 'Besiege die Datenschutzbeauftragte im Archiv.',
    },
    archive: { name: 'Akte geschlossen', text: 'Besiege den vergessenen Archivar im Archiv.' },
    shredder: {
      name: 'Wieder zusammengeklebt',
      text: 'Besiege den Aktenvernichter in der Chefetage.',
    },
    consultancy: {
      name: 'Mandat beendet',
      text: 'Besiege die Unternehmensberatung in der Chefetage.',
    },
    golfcart: { name: 'Loch in eins', text: 'Besiege den Aufsichtsrat in der Chefetage.' },
    executive: { name: 'Abgewählt', text: 'Besiege den Vorstand in der Chefetage.' },
    paystation: { name: 'Passend gezahlt', text: 'Besiege den Kassenautomaten in der Tiefgarage.' },
    wrecker: { name: 'Vom Haken gelassen', text: 'Besiege den Abschleppwagen in der Tiefgarage.' },
    attendant: { name: 'Frei geparkt', text: 'Besiege den Parkwächter in der Tiefgarage.' },
    carpark: {
      name: 'Komm gut heim',
      text: 'Besiege den Firmenwagen des Chefs in der Tiefgarage.',
    },
    triple: { name: 'Vetternwirtschaft', text: 'Befördere drei Waffen in einer Runde.' },
    worktorule: {
      name: 'Dienst nach Vorschrift',
      text: 'Besiege den Chef mit höchstens zwei Waffen.',
    },
    quarter: { name: 'Schwarze Zahlen', text: 'Überstehe den Quartalsabschluss.' },
    team: {
      name: 'Teamgeist',
      text: 'Besiege den Chef mit Sachbearbeiter, Praktikantin, Hausmeister und IT-Kollegin.',
    },
    allstaff: { name: 'Betriebsausflug', text: 'Besiege den Chef mit allen Figuren.' },
    finder: { name: 'Fundbüro', text: 'Sammle Material an einer Fundstelle ein.' },
    inventory: { name: 'Inventur', text: 'Sammle auf jedem Stockwerk Material.' },
    sealed: { name: 'Mit Brief und Siegel', text: 'Erhalte deinen ersten goldenen Stempel.' },
    upgraded: { name: 'Aufgewertet', text: 'Verbessere eine Startwaffe auf Stufe 1.' },
    masterpiece: { name: 'Meisterstück', text: 'Verbessere eine Startwaffe auf Stufe 3.' },
    armoury: { name: 'Waffenkammer', text: 'Verbessere alle Startwaffen auf Stufe 3.' },
    marathon: {
      name: 'Kahlschlag in der Führung',
      text: 'Besiege im Boss-Marathon alle neunundzwanzig Bosse.',
    },
    week: {
      name: 'Hoch die Hände',
      text: 'Überstehe eine ganze Arbeitswoche.',
    },
    noroll: {
      name: 'Nicht mit mir',
      text: 'Besiege einen Endboss, ohne im Kampf gegen ihn die Ausweichrolle zu benutzen.',
    },
    closecall: { name: 'Auf dem Zahnfleisch', text: 'Gewinne mit höchstens 10 Leben.' },
    ownsteam: { name: 'Aus eigener Kraft', text: 'Gewinne, ohne eine Waffe zu befördern.' },
    minimalist: { name: 'Minimalist', text: 'Gewinne ganz ohne Ausstattung.' },
    resilient: {
      name: 'Belastbar',
      text: 'Gewinne mit Stress 5 oder mehr, egal auf welchem Stockwerk.',
    },
    burnout: {
      name: 'Burnout? Nie gehört',
      text: 'Gewinne mit Stress 8, egal auf welchem Stockwerk.',
    },
    resume: { name: 'Lebenslauf', text: 'Befördere jede Waffe mindestens einmal.' },
    everyone: {
      name: 'Alle kennengelernt',
      text: 'Besiege jeden Gegner und jeden Boss aus der Gegnerübersicht mindestens einmal.',
    },
    tinkerer: {
      name: 'Bastler',
      text: 'Gewinne mit beiden Umbauten derselben Startwaffe aus der Werkstatt.',
    },
    dailyregular: {
      name: 'Stammgast',
      text: 'Spiele die tägliche Schicht an 7 verschiedenen Tagen.',
    },
    ambitious: {
      name: 'Ziel erreicht',
      text: 'Erfülle eine Zielvereinbarung mit dem höchsten Einsatz.',
    },
    overtime: { name: 'Stundenkonto', text: 'Halte nach einem Sieg 5 Stunden Überstunden durch.' },
    yesboss: {
      name: 'Jawohl, Chef!',
      text: 'Nimm alle drei Anrufe vom Chef in einer Runde an und übersteh den Arbeitstag.',
    },
    speedy: {
      name: 'Schneller Feierabend',
      text: 'Erreiche in einer Runde 175 % Geschwindigkeit.',
    },
    doubled: { name: 'Doppelte Wirkung', text: 'Erreiche in einer Runde 200 % Schaden.' },
    softspot: {
      name: 'Wunder Punkt',
      text: 'Erreiche in einer Runde 45 % Chance auf kritische Treffer.',
    },
    indestructible: { name: 'Unkaputtbar', text: 'Erreiche in einer Runde 250 Leben.' },
    selfhealing: {
      name: 'Selbstheilungskräfte',
      text: 'Erreiche in einer Runde 3 Heilung pro Sekunde.',
    },
    hoarder: { name: 'Alles meins', text: 'Erreiche in einer Runde 350 % Sammelweite.' },
    piecework: {
      name: 'Akkord',
      text: 'Senke in einer Runde die Ladezeit der Waffen auf höchstens 55 %.',
    },
    allrounder: {
      name: 'Eierlegende Wollmilchsau',
      text: 'Erreiche 3 dieser 7 hohen Werte in derselben Runde.',
    },
  },
};
export default de;
export type Texts = typeof de;
