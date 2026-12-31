/* What softcapgames.com says about the game. Numbers come from the data, so they are always right. */
import { CHARACTERS, UPGRADES } from '../src/data/career.ts';
import { PLACES, STRESS } from '../src/data/days.ts';

const characters = Object.keys(CHARACTERS).length;
const upgrades = Object.keys(UPGRADES).length;
const floors = Object.keys(PLACES).length;
const stress = STRESS.length;

interface WebsiteTexts {
  /* On the start page of the website, too */
  text: string;
  facts: string[];
  /* Describes the first picture. Which boss is in it differs from one run to the next. */
  alt: string;
  features: { title: string; text: string }[];
  /* Captions of the pictures in the size of a phone */
  screens: { shift: string; offers: string; team: string };
  gallery: { title: string; text: string };
}

export const texts: Record<'de' | 'en', WebsiteTexts> = {
  de: {
    text: 'Halte von 9 bis 17 Uhr durch, gegen lebende Aktenordner, E-Mails und Meetings. Danach will der Chef nur noch kurz mit dir sprechen.',
    facts: ['Survivors-Actionspiel', 'Allein', `${characters} Figuren mit eigener Waffe`],
    alt: 'Großraumbüro von oben: Eine Buchhalterin wehrt sich gegen wütende Haftnotizen, Ordner und einen Boss.',
    features: [
      {
        title: 'Ein Arbeitstag in acht Minuten',
        text: 'Eine Minute im Büro dauert eine Sekunde. Du läufst und weichst aus, angegriffen wird von allein. Dazu hat jede Figur eine eigene Spezialfähigkeit.',
      },
      {
        title: 'Befördert wird die Waffe',
        text: 'Bei jedem Aufstieg wählst du aus drei Haftnotizen. Mit der passenden Ausrüstung wird aus Bürobedarf eine Superwaffe.',
      },
      {
        title: `${characters} Leute mit Büromaterial`,
        text: 'Alle fangen mit etwas anderem an, vom Tacker bis zum Bürostuhl. Neue Figuren schaltest du mit ihrer Waffe frei.',
      },
      {
        title: 'Ein Büroshop für den Lohn',
        text: `Auch ein verlorener Tag bringt Geld. Davon kaufst du ${upgrades} dauerhafte Verbesserungen, Lehrgänge für jede Figur, Kleidung und Bodenbeläge.`,
      },
      {
        title: 'Eine ganze Arbeitswoche',
        text: 'Von Montag bis Freitag, jeder Tag ist kurz und endet mit einem Boss. Waffen und Leben behältst du, das Stockwerk für morgen wählst du am Abend.',
      },
      {
        title: 'Die Tagesschicht',
        text: 'Jeden Tag gibt es eine Schicht, die für alle gleich ist. Einkäufe zählen dort nicht, nur dein Können.',
      },
      {
        title: 'Mehr Stress auf Wunsch',
        text: `Ist dir ein Stockwerk zu leicht geworden, warten ${stress} Stressstufen. Mehr Lohn gibt es dafür auch.`,
      },
    ],
    screens: {
      shift: 'Auch am Handy, mit einem Finger',
      offers: 'Drei Haftnotizen, eine Entscheidung',
      team: 'Im Personalbüro suchst du aus, wer arbeitet',
    },
    gallery: {
      title: `${floors} Stockwerke`,
      text: 'Jedes hat eigene Gegner, eigene Bosse und eigene Gefahren. Das nächste öffnet sich mit einem Sieg.',
    },
  },
  en: {
    text: 'Hold out from 9 to 5 against living binders, emails and meetings. Then the boss just wants a quick word.',
    facts: [
      'Survivors action game',
      'Single-player',
      `${characters} characters, each with their own weapon`,
    ],
    alt: 'Open-plan office from above: an accountant fends off angry sticky notes, binders and a boss.',
    features: [
      {
        title: 'A working day in eight minutes',
        text: 'A minute at the office takes a second. You walk and dodge, attacks happen by themselves. Every character also has a special ability of their own.',
      },
      {
        title: 'It’s the weapon that gets promoted',
        text: 'Every time you level up, you pick one of three sticky notes. With the right gear, office supplies become a super weapon.',
      },
      {
        title: `${characters} people with office supplies`,
        text: 'Everyone starts with something else, from the stapler to the office chair. You unlock new characters with their weapon.',
      },
      {
        title: 'An office shop for your pay',
        text: `Even a lost day brings in money. It buys ${upgrades} permanent upgrades, seminars for every character, outfits and floor coverings.`,
      },
      {
        title: 'A whole work week',
        text: 'From Monday to Friday, every day is short and ends with a boss. You keep your weapons and health, and each evening you choose the floor for tomorrow.',
      },
      {
        title: 'The daily shift',
        text: 'Every day there is a shift that is the same for everyone. Purchases don’t count there, only your skill does.',
      },
      {
        title: 'More stress on request',
        text: `Once a floor has become too easy, ${stress} stress levels are waiting. They pay better, too.`,
      },
    ],
    screens: {
      shift: 'On your phone too, with one finger',
      offers: 'Three sticky notes, one decision',
      team: 'In the HR office you choose who works',
    },
    gallery: {
      title: `${floors} floors`,
      text: 'Each has its own enemies, bosses and dangers. A win opens the next one.',
    },
  },
};
