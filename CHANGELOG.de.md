# Changelog auf Deutsch

Deutsche Fassung von [CHANGELOG.md](CHANGELOG.md) für „Was ist neu?“ im Spiel. Hier steht nur, was Spieler bemerken: Einträge mit „(for development)“ und die Verweise auf Pull Requests fehlen. Versionen, Uhrzeiten, Gruppen (Neu, Geändert, Behoben, Entfernt) und Zahl der Einträge stimmen mit dem Original überein, `tests/check.ts` vergleicht beide.

## [0.1.215] - 2027-01-01 22:41 UTC - Musik auf dem Startbildschirm

### Neu
- Die Musik läuft jetzt auch auf dem Startbildschirm und in allen Menüs dahinter. Die meisten Browser erlauben Ton erst nach dem ersten Klick, Tippen oder Tastendruck.
- „Musik im Hintergrund“ in den Einstellungen legt fest, ob die Musik weiterläuft, während ein anderes Fenster, ein anderer Tab oder eine andere App vorne ist. Anfangs ist das aus, dann pausiert der ganze Ton, bis du zurückkommst.

## [0.1.214] - 2027-01-01 21:00 UTC - Steuerkreuz fürs Handy

### Neu
- Am Handy und Tablet kannst du jetzt auch mit einem Steuerkreuz unten links im Bild laufen. Du schaltest es in den Einstellungen ein, Ziehen mit dem Finger geht daneben weiterhin.

## [0.1.212] - 2027-01-01 16:48 UTC - Namen passen auf die Kacheln

### Behoben
- Im Personalbüro werden lange Namen wie „Haustechnikerin“ in Safari und Firefox nicht mehr auf ihren Kacheln abgeschnitten. Sie werden jetzt in jedem Browser an einer passenden Stelle getrennt.

## [0.1.211] - 2027-01-01 02:48 UTC - Fairere Datenschutzbeauftragte

### Geändert
- Die Datenschutzbeauftragte im Archiv schwärzt weniger Streifen, sie verschwinden schneller, und Balken und Löschfrist tun weniger weh. Die anderen Gegner im Archiv halten etwas mehr aus.
- Die Gegner in der Poststelle halten etwas mehr aus.

## [0.1.209] - 2026-12-31 21:26 UTC - Bilder für deinen Arbeitstag

### Geändert
- Unter „Arbeitstag“ im Personalbüro haben jetzt alle Stockwerke, Arbeitstage, Stressstufen und Zielvereinbarungen ein Bild. Je höher der Stress, desto röter wird es.
- Die Packliste zeigt deine Waffen als Bilder, durchgestrichen ist, was zu Hause bleibt.

## [0.1.208] - 2026-12-31 21:10 UTC - Dein Geld immer im Blick

### Geändert
- Im Personalbüro steht dein Geld jetzt neben den Bereichen und bleibt beim Scrollen sichtbar, auch am Handy.

## [0.1.207] - 2026-12-31 20:48 UTC - Scrollen über den Details der Figuren

### Behoben
- Im Personalbüro scrollt das Mausrad jetzt auch dann nach unten, wenn der Zeiger über den Details einer Figur steht.

## [0.1.206] - 2026-12-31 20:12 UTC - Alle Figuren auf einen Blick

### Geändert
- Unter „Team“ im Personalbüro siehst du jetzt alle Figuren als kleine Kacheln. Daneben steht alles zu einer Figur: Boni, Spezialfähigkeit, Fortschritt, Lehrgänge, Werkstatt und Waffenstufe.
- Auch gesperrte Figuren kannst du dir ansehen und erfährst, was zum Freischalten fehlt.
- Am Handy im Hochformat schieben sich die Details beim Antippen von unten herein, und „Auswählen“ teilt die Figur ein.

## [0.1.205] - 2026-12-31 19:47 UTC - Ein eigener Bereich fürs Aussehen

### Neu
- Im Personalbüro gibt es den neuen Bereich „Aussehen“ für Outfit, Begleiter, Sitz und Titel. Eine große Vorschau zeigt deine Figur mit allem, was du ausgewählt hast, und ändert sich sofort.

### Geändert
- Die Bereiche im Personalbüro haben Symbole, damit alle fünf auch aufs Handy passen.
- Das Gold für deine Startwaffe findest du weiterhin unter „Team“, jetzt direkt unter ihren Stufen.

## [0.1.204] - 2026-12-31 19:44 UTC - Die Spezialfähigkeit über den Lehrgängen

### Geändert
- Über den Lehrgängen im Personalbüro steht jetzt die Spezialfähigkeit der gewählten Figur: was sie bewirkt und wie lange sie lädt, mit allem, was du schon absolviert hast.

## [0.1.203] - 2026-12-31 18:28 UTC - Lehrgänge für alle Figuren

### Neu
- Jede Figur kann drei Lehrgänge besuchen, die ihre Spezialfähigkeit verbessern, zum Beispiel mit einer Kopie des Entwicklers, die Gegner anlockt. Sie kosten 500, 1.500 und 3.000 €, für den letzten brauchst du einen Sieg mit der Figur. Du findest sie im Personalbüro unter „Team“, in der täglichen Schicht zählen sie nicht.
- Die Karten der Figuren zeigen, wie viele Lehrgänge sie absolviert haben.

## [0.1.200] - 2026-12-31 16:24 UTC - Der Materialhändler

### Neu
- Ein Händler im Personalbüro verkauft Material für deine Waffenstufen, aber nur solches, das du schon einmal gefunden hast, und keine goldenen Stempel. Das erste Stück kostet je nach Stockwerk 200 bis 500 €. Mit jedem Stück verdoppelt sich der Preis dieses Materials, mit jeder Schicht ab drei Minuten halbiert er sich wieder.

## [0.1.199] - 2026-12-31 15:19 UTC - Stress im Boss-Marathon

### Neu
- Der Boss-Marathon hat zehn eigene Stressstufen. Jede bringt 20 % mehr Schaden und 10 % mehr Gehalt, ab Stufe 8 verschicken Bosse außerdem Kündigungen. Dein erster vollständiger Marathon schaltet Stufe 1 frei.
- Der beste Marathon wird für jede Stressstufe gemerkt.

### Geändert
- Der Boss-Marathon zahlt ein Drittel weniger, weil ein Sieg mit neunundzwanzig Bossen etwa doppelt so viel brachte wie gedacht.

## [0.1.198] - 2026-12-31 15:04 UTC - Höhere Preise im Büroshop

### Geändert
- Alle Upgrades im Büroshop kosten mehr, zusammen 74.000 € statt 29.500 €, und alle Preise sind runde Zahlen. Auf höheren Stockwerken und mit Stress wächst das Gehalt schnell, deshalb war alles zu früh gekauft. Was du schon hast, bleibt dir.

## [0.1.196] - 2026-12-31 02:30 UTC - Das Logo auf dem Startbildschirm

### Geändert
- Der Startbildschirm zeigt das Logo von Soft Cap Games, dem Studio hinter dem Spiel. Auf Bildschirmen mit wenig Platz bleibt es weg.

## [0.1.195] - 2026-12-31 00:48 UTC - Icons für kleine Boni

### Neu
- Die kleinen Boni ohne Grenze, zum Beispiel Fleißsternchen und Energieriegel, haben jetzt Icons im Spiel, bei der Auswahl und in der Pause. Die Zahl zeigt, wie oft du sie gewählt hast, die Erklärung nennt die Wirkung insgesamt.

## [0.1.194] - 2026-12-31 00:38 UTC - Schwerere Stockwerke passend zu den Spezialfähigkeiten

### Geändert
- Seit alle eine Spezialfähigkeit haben, waren fünf Stockwerke zu leicht und sind jetzt etwas schwerer: In Kantine, Poststelle, Archiv und Chefetage richten Gegner rund 3 bis 10 % mehr Schaden an, im Serverraum haben sie 8 % mehr Leben.

## [0.1.193] - 2026-12-31 00:36 UTC - Stress ist auf der Startseite zu sehen

### Geändert
- Das Bild deiner Figur auf der Startseite zeigt jetzt auch die höchste mit ihr geschaffte Stressstufe: Das Büro dahinter wird immer schlimmer und ein Stempel nennt die Stufe, wie auf den Karten im Personalbüro.

## [0.1.192] - 2026-12-30 23:49 UTC - Eine Spezialfähigkeit für alle

### Neu
- Auch die übrigen 14 Figuren haben jetzt eine Spezialfähigkeit, damit hat jede eine: E, X am Controller oder der obere runde Knopf am Handy. Der Abteilungsleiter lässt die Gegner aufeinander losgehen, die Gärtnerin hält sie mit Ranken fest, die Grafikerin radiert alle vor sich weg, und der Außendienstler bekommt 10 Sekunden lang eine zufällige andere Waffe.
- Im Personalbüro steht auf jeder Karte, was die Figur kann.

## [0.1.191] - 2026-12-30 23:22 UTC - Jede Waffenvariante sieht anders aus

### Geändert
- Alle 40 Waffenvarianten aus der Werkstatt haben jetzt eine eigene Zeichnung statt einer umgefärbten: Der Kaktus ist ein Kaktus, die Entenküken sind flauschig und die Stirnlampe sitzt auf der Stirn. Zu sehen ist das im Personalbüro, auf den Karten und in der Runde.
- Viele Varianten haben auch eigene Geschosse, zum Beispiel Sterne aus dem Einzellocher, Pfeile mit Ball aus dem Flummi-Blaster und eine dunkle Pfütze mit Crema beim Ristretto.

## [0.1.189] - 2026-12-30 22:10 UTC - Breitere Einstellungen am Desktop

### Geändert
- Auf breiten Bildschirmen stehen die Einstellungen in zwei Spalten, so passt alles ohne Scrollen ins Bild. „Bildschirmwackeln“ und „Sprüche der Figuren“ stehen jetzt direkt unter der Sprache.

## [0.1.188] - 2026-12-30 21:44 UTC - Die Figuren haben etwas zu sagen

### Neu
- Die Figuren geben ab und zu einen Spruch in einer Sprechblase ab: wenn ein Boss auftaucht oder besiegt ist, eine Waffe befördert wird, das Leben knapp wird oder sie Kuchen finden, und nach jedem Sieg. Alle 20 haben eigene Sprüche, drei für jedes Ereignis.
- „Sprüche der Figuren“ in den Einstellungen schaltet sie ab.

## [0.1.187] - 2026-12-30 21:36 UTC - Schaden in Millionen

### Geändert
- Ab einer Million steht der Schaden der Waffen am Ende einer Runde in Millionen, zum Beispiel 3,3 Mio. statt 3275 Tsd.

### Behoben
- Große Schadenszahlen am Ende einer Runde brechen nicht mehr in zwei Zeilen um.

## [0.1.185] - 2026-12-30 21:20 UTC - Der Rentner und die Schreibmaschine

### Neu
- Der Rentner ist die zwanzigste Figur: 15 % langsamer als die anderen, dafür mit 25 % mehr Erfahrung. Seine Schreibmaschine steht am Boden und schießt von selbst Buchstaben auf nahe Gegner, und am Ende jeder Zeile stößt der Wagen alles ringsum weg.
- Befördert wird die Schreibmaschine zum Fernschreiber. Er schreibt ohne Pause und spuckt einen langen Papierstreifen aus, der Gegner bremst.
- Die Spezialfähigkeit des Rentners heißt „Früher war alles besser“: Alle Gegner außer Bossen laufen 5 Sekunden lang rückwärts.
- Neue Ausstattung: Die Korrekturflüssigkeit macht mehr Schaden an Gegnern mit weniger als der Hälfte ihrer Leben. In der Werkstatt gibt es zwei Varianten, die Reiseschreibmaschine und die Kugelkopfmaschine.

### Geändert
- Der erste goldene Stempel bringt jetzt die Schreibmaschine statt 300 €.

## [0.1.183] - 2026-12-30 20:54 UTC - Kein Browsermenü bei Rechtsklick

### Geändert
- Ein Rechtsklick im Spiel oder langes Drücken auf dem Handy öffnet nicht mehr das Menü des Browsers. In Textfeldern öffnet es sich weiterhin, zum Einfügen und Kopieren.

## [0.1.182] - 2026-12-30 20:33 UTC - Bilder auf den Pfeilen

### Geändert
- Jeder Pfeil am Bildrand zeigt jetzt ein kleines Bild seines Ziels, nicht nur der zu Bossen: Geburtstagskuchen, Diebe, Fundstellen und schnelle Gegner.

### Behoben
- Pfeile am Bildrand, etwa zum Geburtstagskuchen oder zu einem Boss, liegen nicht mehr hinter dem Türschild unten, Meldungen, den Waffen oder den runden Knöpfen.

## [0.1.181] - 2026-12-30 20:24 UTC - Die Arbeitswoche

### Neu
- Arbeitswoche: fünf kurze Tage am Stück, von Montag bis Freitag. Waffen, Level und Gesundheit nimmst du mit, und jeder Tag endet mit einem Boss.
- Nach jedem Tag wählst du das Stockwerk für den nächsten. Du siehst, welcher Boss dort wartet und wie viel mehr Gehalt es gibt. Jedes Stockwerk kommt einmal dran, bevor sich eines wiederholt.
- Den neuen Modus findest du auf dem Startbildschirm, er öffnet sich mit einem Sieg im Serverraum. Eine ganze Woche zu überstehen bringt einen Erfolg.

## [0.1.180] - 2026-12-30 20:17 UTC - Spezialfähigkeiten für fünf Figuren

### Neu
- Fünf Figuren haben eine Spezialfähigkeit auf einem eigenen Knopf: E, X am Controller oder der obere runde Knopf am Handy. Danach lädt sie 40 bis 60 Sekunden.
- Der Sachbearbeiter nimmt 5 Sekunden lang keinen Schaden, der Barista verschüttet ringsum Kaffee, und der Hausmeister schließt die Türen ab, sodass keine neuen Gegner kommen.
- Der Entwickler kehrt dorthin zurück, wo er vor 4 Sekunden war, mit den Leben von damals. Die Empfangsdame lockt Gegner in einen Wartebereich.

## [0.1.178] - 2026-12-30 19:38 UTC - Erfolg für die Anrufe vom Chef

### Neu
- „Jawohl, Chef!“ dafür, alle drei Anrufe vom Chef in einer Runde anzunehmen und den Arbeitstag zu überstehen. Die Aufträge selbst dürfen schiefgehen.

## [0.1.175] - 2026-12-30 16:00 UTC - Der Chef ruft an

### Neu
- Bis zu dreimal am Tag klingelt das Telefon und der Chef will etwas von dir, zum Beispiel eine Minute mit doppelt so vielen Gegnern. Du entscheidest, ob du das für eine Belohnung annimmst.
- Es gibt sechs Anfragen, darunter eine halbe Minute ohne Treffer, ein zäher Kunde mit goldenem Rand und eine Minute ohne Ausweichrolle. Dafür bekommst du eine zusätzliche Haftnotiz, volle Gesundheit, mehr Gehalt oder Neumischen und Streichen.
- Ablehnen kostet nichts, und im Boss-Marathon ruft niemand an. In der täglichen Schicht will der Chef von allen dasselbe.

## [0.1.174] - 2026-12-30 00:35 UTC - Erfolge für hohe Werte

### Neu
- Sieben Erfolge dafür, einen Wert in einer Runde hoch genug zu bringen: Geschwindigkeit, Schaden, kritische Treffer, Leben, Heilung, Sammelweite und Ladezeit der Waffen. Sie zählen sofort, auch wenn du danach verlierst.
- „Eierlegende Wollmilchsau“ verlangt drei davon in derselben Runde und bringt den Titel „Kann einfach alles“.

## [0.1.173] - 2026-12-30 00:22 UTC - Vier weitere endlose Boni

### Neu
- Sind Waffen und Ausstattung voll, gibt es vier weitere kleine Boni ohne Obergrenze: Energieriegel für schnellere Waffen, Kleeblatt für kritische Treffer, Frische Luft für Erholung und Chefsache für Schaden an Bossen.

## [0.1.172] - 2026-12-30 00:02 UTC - Neue Haftnotizen beim Levelaufstieg

### Neu
- Fünf Kästchen auf jedem Zettel zeigen die Stufe der Waffe oder Ausstattung, ein roter Haken zeigt, was dazukommt.
- Neues trägt einen Stempel, Beförderungen haben einen goldenen Rahmen und einen Orden.

### Geändert
- Die Zettel beim Levelaufstieg sehen aus wie echtes Papier, mit Klebestreifen, umgeknickter Ecke und größeren Bildern.
- Ihre Farbe hat jetzt eine Bedeutung: Waffen sind gelb, Ausstattung ist mintgrün, und jeder kleine Bonus hat seine eigene Farbe.

## [0.1.171] - 2026-12-29 23:17 UTC - Stress hinterlässt Spuren

### Neu
- Die Porträts zeigen, welche Stressstufe du mit einer Figur höchstens gewonnen hast: Ab Stufe 5 kommt sie ins Schwitzen, bei Stufe 10 ist sie völlig durch.
- Im Personalbüro wird auch der Hintergrund alle zwei Stufen schlimmer, von Haftnotizen bis zu Flammen, und ein Stempel in Bronze, Silber oder Gold zeigt die Stufe.

### Geändert
- Die Bilder der Figuren im Personalbüro sind größer.

## [0.1.170] - 2026-12-29 22:58 UTC - Fortschritt auf den Karten

### Neu
- Im Personalbüro zeigt die Karte jeder Figur, was du mit ihr geschafft hast: die höchste gewonnene Stressstufe, die überstandenen Arbeitstage und die Stufe ihrer Waffe.
- Die Karten der Stockwerke zeigen, wie weit du den Stress dort freigeschaltet hast.

## [0.1.168] - 2026-12-29 19:02 UTC - Spielstand mitnehmen

### Neu
- „Spielstand mitnehmen“ in den Einstellungen macht aus Karriere, Einstellungen und deinem Namen in der Rangliste einen Code für ein anderes Gerät. Auf iPhone und iPad kommen sie damit auch von Safari in die App auf dem Home-Bildschirm.

## [0.1.167] - 2026-12-29 17:57 UTC - Das Büro zieht um

### Geändert
- Das Spiel zieht um nach cubicle-survivors.softcapgames.com. Die alte Adresse bringt dich dorthin, samt Karriere, Einstellungen und Namen in der Rangliste.
- Der Datenschutzhinweis nennt den neuen Server.

## [0.1.166] - 2026-12-29 17:13 UTC - Knöpfe wie auf dem Controller

### Geändert
- Die Knöpfe auf der Mütze im Intro von Soft Cap Games sitzen jetzt wie auf gängigen Controllern: Gelb oben, Rot rechts, Grün unten, Blau links.

## [0.1.164] - 2026-12-29 05:15 UTC - Faireres Archiv und fairerer Serverraum

### Geändert
- Gegner im Serverraum halten 8 % weniger aus, die im Archiv 10 % weniger.
- Die Kündigungen, die Bosse ab Stress 8 verschicken, machen weniger Schaden.

### Behoben
- Ab Stress 4 kommen die Wände von zwei Rollregalen nicht mehr gleichzeitig, auch nicht zusammen mit den Balken und der Löschfrist der Datenschutzbeauftragten. Oft gab es da keinen Ausweg.

## [0.1.163] - 2026-12-29 00:53 UTC - Gleichmäßige Stressstufen bis 10

### Neu
- Stressstufen 9 und 10. Stufe 10 bringt doppelt so viele Gegnerwellen.

### Geändert
- Jede Stressstufe erhöht jetzt dieselben Werte gleich stark, auf jedem Stockwerk: Gegner machen 20 % mehr Schaden, und außer Bossen halten sie 10 % mehr aus.
- Nur vier Stufen bringen zusätzlich etwas Besonderes: zwei Bosse auf einmal (4), Streber (6), Kündigungen in alle Richtungen (8) und mehr Gegnerwellen (10).
- Stress verringert die Heilung nicht mehr und bremst die Ausweichrolle nicht mehr.

## [0.1.162] - 2026-12-29 00:29 UTC - Neue Mütze im Intro

### Geändert
- Das Maskottchen im Intro von Soft Cap Games trägt jetzt eine Mütze mit Controller-Knöpfen.

## [0.1.161] - 2026-12-29 00:09 UTC - Intro von Soft Cap Games

### Neu
- Vor dem Startbildschirm erscheint etwa drei Sekunden lang das animierte Logo von Soft Cap Games, einmal pro Besuch. Jede Taste, jeder Klick, jedes Tippen und jeder Knopf am Controller überspringt es.

## [0.1.158] - 2026-12-27 09:18 UTC - Fairere Stressstufen

### Geändert
- „Druck von oben“ und „So ein Tag“ erhöhen den Schaden jetzt auf jedem Stockwerk unterschiedlich stark. Stress 8 ist in den oberen Stockwerken nicht mehr fast unmöglich, im Großraumbüro dafür schwerer.
- „Letzte Abmahnung“ erhöht den Schaden um 10 statt 20 %.
- Normale Gegner im Großraumbüro halten etwas mehr aus.

## [0.1.157] - 2026-12-27 08:16 UTC - Strengere Zielvereinbarungen

### Geändert
- „Leichtes Gepäck“ begrenzt jetzt auch die Ausstattung: höchstens 2 Waffen, und höchstens 4-mal Ausstattung wählen. Am Casual Friday bleibt es bei einer Waffe mit beliebiger Ausstattung.
- Beim „Sparkurs“ darfst du nur noch einmal Ausstattung wählen, auch eine höhere Stufe zählt also mit.
- „Gesund bleiben“ verlangt 75 statt 70 % Leben, und „Pünktlich raus“ endet um 17:30 statt 17:45 Uhr.

## [0.1.156] - 2026-12-27 07:31 UTC - Kritischer Schaden

### Neu
- Kritischer Schaden ist jetzt ein eigener Wert. Ein kritischer Treffer macht weiter doppelten Schaden, das kannst du aber steigern. Der Wert steht in der Pause und bei deinen Boni.
- „Nachdruck“, ein neues Upgrade im Büro-Shop: 2 % mehr kritischer Schaden je Stufe, bis zu 20 %.

### Geändert
- Auf Stufe 5 gibt der Textmarker auch 25 % mehr kritischen Schaden.
- Die Projektleiterin hat 25 % mehr kritischen Schaden, dafür nur noch 4 statt 8 % mehr Chance auf kritische Treffer.

## [0.1.155] - 2026-12-27 07:21 UTC - Fünf neue Statuseffekte

### Neu
- Fünf neue Statuseffekte. Damit verursacht jede Waffe einen oder macht durch einen 25 % mehr Schaden. Welche zusammenpassen, steht beim Levelaufstieg auf den Karten.
- Nass: Wen der Wischmopp trifft, der rutscht bei Stößen doppelt so weit. Der Ventilator macht dann mehr Schaden.
- Betäubt: Wen eine platzende Tischklingel trifft, der steht eine halbe Sekunde still. Der Aktenkoffer macht dann mehr Schaden.
- Markiert: Wer in die Farbe des Grafikstifts gerät, wird öfter kritisch getroffen. Der Schaumstoffblaster macht dann mehr Schaden.
- Schläfrig: Wen die Spritze trifft, der schadet dir 30 % weniger. Die Gummiente macht dann mehr Schaden.

### Geändert
- Kaffeetassen machen mehr Schaden an Gegnern, die von der Taschenlampe geblendet sind.
- Bosse nehmen den Zusatzschaden und die kritischen Treffer auch, werden aber weder betäubt noch geschwächt.

## [0.1.154] - 2026-12-27 07:19 UTC - Stress auf einen Blick

### Neu
- Nach deinem ersten Sieg hat der Startbildschirm eine Leiste für die Stressstufe: Du änderst sie mit Minus und Plus, per Maus, Finger, Tastatur oder Controller. Sie zeigt den neuesten Nachteil, das zusätzliche Gehalt und wie viele Stufen in diesem Stockwerk offen sind. Ein Tipp auf die Mitte führt zu allen Stufen im Personalbüro.

### Geändert
- Am Handy macht die Einleitung auf dem Startbildschirm Platz für diese Leiste.

## [0.1.153] - 2026-12-27 07:15 UTC - Namen der Andenken bleiben stehen

### Behoben
- Der Name eines Andenkens verschwindet nicht mehr sofort wieder, wenn der Startbildschirm noch scrollt.

## [0.1.152] - 2026-12-27 07:04 UTC - Casual Friday und Tag der offenen Tür

### Neu
- Zwei neue Arbeitstage, die du mit Erfolgen bekommst. „Dienst nach Vorschrift“ schaltet den Casual Friday frei, mit nur zwei Waffen und 25 % mehr Gehalt.
- „Vetternwirtschaft“ schaltet den Tag der offenen Tür frei, mit doppelt so vielen Gegnern und 40 % mehr Gehalt.

### Geändert
- Die beiden Erfolge bringen halb so viel Geld. Hast du einen davon schon, kannst du seinen Arbeitstag sofort wählen.

## [0.1.151] - 2026-12-27 06:52 UTC - Einkaufswagen und goldene Waffen

### Neu
- Vier Sitze für die Ausweichrolle: ein Bürohocker für „Nicht mit mir“, ein Chefsessel für „Stundenkonto“, ein Einkaufswagen für „Ziel erreicht“ und ein Schreibtischstuhl mit Flammen für „Bastler“. Du wählst sie im Personalbüro unter Team.
- „Meisterstück“ vergoldet deine Startwaffe auf Stufe 3, „Waffenkammer“ auch ihre Geschosse. Das gilt sofort, im Personalbüro kannst du es abschalten.

### Geändert
- Die sechs Erfolge, die jetzt etwas davon freischalten, bringen halb so viel Geld. Hast du einen davon schon, liegt die Belohnung im Personalbüro bereit.

## [0.1.150] - 2026-12-27 06:47 UTC - Schönere Hinweise bei Andenken

### Geändert
- Zeigst du auf ein Andenken auf dem Startbildschirm, erscheinen Name und Erfolg im Stil des Spiels statt im schlichten Hinweis des Browsers.

## [0.1.149] - 2026-12-27 06:39 UTC - Andenken und Titel

### Neu
- Andenken an zwölf Bosse, zum Beispiel eine zerknüllte Seite vom Drucker, eine Getränkedose oder ein Abschlepphaken. Sie füllen nach und nach ein Regal auf dem Startbildschirm, am Handy steht es ganz unten.
- Acht Titel für deinen Dienstausweis, zum Beispiel „Feuerfest“ für „Nichtraucherpause“ oder „Wunschlos glücklich“ für „Minimalist“. Du wählst sie im Personalbüro unter Team, dann steht der Titel unter deinem Namen.

### Geändert
- Sechzehn der zwanzig Erfolge, die jetzt etwas davon bringen, geben rund halb so viel Geld. Hast du einen davon schon, bekommst du die Belohnung sofort.

## [0.1.148] - 2026-12-27 06:31 UTC - Taschenlampe nennt ihren Schaden

### Geändert
- Die Beschreibung der Taschenlampe sagt jetzt, dass sie Gegnern schadet und sie nicht nur blendet. Die Waffe selbst bleibt gleich.

## [0.1.147] - 2026-12-27 06:17 UTC - Stockwerke wieder schwerer

### Geändert
- Gegner und Bosse richten auf jedem Stockwerk mehr Schaden an, und es kommen mehr Gegner. Das gleicht die besseren Karten beim Levelaufstieg und die neuen Waffen aus.
- Im Archiv halten normale Gegner etwas weniger aus.

## [0.1.146] - 2026-12-27 06:07 UTC - Zwölf neue Erfolge

### Neu
- Vier Erfolge für Könner: Besiege einen Endboss ohne Ausweichrolle, gewinne mit höchstens 10 Leben, ohne Beförderung oder ganz ohne Ausstattung.
- Fünf Fernziele: Gewinne mit Stress 5 und mit Stress 8, befördere jede Waffe, besiege alle aus der Gegnerübersicht und gewinne mit beiden Umbauten einer Startwaffe.
- Drei für nebenbei: Spiele an sieben Tagen die tägliche Schicht, erfülle eine Zielvereinbarung mit dem höchsten Einsatz und halte fünf Stunden Überstunden durch.
- Die drei schwersten bringen auch etwas zum Vorzeigen: die Flammenfrisur für „Burnout? Nie gehört“, den Doktorhut für „Lebenslauf“ und den Bürogeist als Begleiter für „Alle kennengelernt“.
- Die Liste der Erfolge zeigt, wie weit du bei Waffen, Gegnern und täglichen Schichten bist. Schon besiegte Gegner zählen mit, Beförderungen und tägliche Schichten zählen ab jetzt.

## [0.1.145] - 2026-12-27 06:01 UTC - Trophäen und eine Bürokatze

### Neu
- Trophäen von Bossen als Outfits: Mottenflügel, Bauhelm, Kabelschal, Golfkappe und Parkwächtermütze. Du kannst sie nicht kaufen, es gibt sie nur mit dem Erfolg des jeweiligen Bosses.
- Vier Böden für schwere Aufgaben: Konfettiboden, Kantinenfliesen, Asphalt und roter Teppich.
- Begleiter, die dir hinterherlaufen und sonst nichts tun: die Bürokatze für „Betriebsausflug“ und eine Topfpflanze auf Beinen für „Grüner Daumen“. Du wählst sie im Personalbüro unter Team.

### Geändert
- Die elf Erfolge, die jetzt etwas davon freischalten, bringen rund halb so viel Geld. Hast du einen davon schon, bekommst du die Belohnung sofort.

## [0.1.144] - 2026-12-27 05:45 UTC - Sieben neue Shop-Upgrades

### Neu
- Sechs neue Upgrades im Shop verbessern an deinen Waffen, was es bisher nicht zu kaufen gab: kritische Treffer, Schaden an Bossen, Wirkdauer, Rückstoß, Flächenreichweite und Ladezeit.
- Der Materialschein, ebenfalls im Shop: Der Boss um 12 Uhr lässt bis zu zwei Stück Material mehr zurück.

### Geändert
- Die Pause zeigt Ladezeit und Flächenreichweite mit einer Nachkommastelle.

## [0.1.143] - 2026-12-27 05:42 UTC - Figuren nach Freischaltung sortiert

### Geändert
- Personalbüro: Die Figuren stehen jetzt in der Reihenfolge, in der du ihre Waffen etwa bekommst, Stockwerk für Stockwerk, auch in der Statistik. Freigeschaltet werden sie wie bisher.

## [0.1.142] - 2026-12-27 05:37 UTC - Berater und Abschleppwagen

### Neu
- Chefetage: Um 12:00 wechselt sich die Unternehmensberatung jetzt mit dem Aktenvernichter ab. Bei halbem Leben teilt sie sich in zwei, die sich gegenseitig heilen, bis du durch die Linie zwischen ihnen läufst.
- Tiefgarage: Um 12:00 wechselt sich der Abschleppwagen jetzt mit dem Kassenautomaten ab. Er wirft seinen Haken und zieht dich heran, eine Ausweichrolle befreit dich. Hinter Säulen und geparkten Autos erwischt er dich nicht.
- Zwei Erfolge: „Mandat beendet“ und „Vom Haken gelassen“ bringen 225 € und 250 €.

### Geändert
- Boss-Marathon: Mit den beiden neuen warten jetzt neunundzwanzig Bosse.

## [0.1.141] - 2026-12-27 05:33 UTC - Betriebsarzt und Wachmann

### Neu
- Betriebsarzt: neue Figur mit der Spritze, die die nächsten Gegner trifft und dich ein wenig heilt. Befördert wird sie zur Impfpistole, deren Impfstoff auch auf alle daneben spritzt. Die Waffe bekommst du, wenn du die Warteschlange in der Kantine besiegst.
- Wachmann: neue Figur mit der Taschenlampe, die in Laufrichtung leuchtet. Geblendete Gegner sind langsamer und greifen seltener an. Befördert wird sie zum Flutlicht und leuchtet auch nach hinten. Die Waffe bekommst du, wenn du den Wachhund in der Poststelle besiegst.
- Zwei neue Ausstattungen: Der Erste-Hilfe-Kasten heilt bei jedem Levelaufstieg mehr, die Überwachungskamera bringt mehr Schaden an unverletzten Gegnern.
- Werkstatt-Varianten für beide Waffen: Insulinpen und Pferdespritze, Stirnlampe und Stabtaschenlampe. Mit Stufe 3 ist jeder sechste Schub der Spritze eine Auffrischung und jeder achte Treffer der Taschenlampe Fernlicht.

### Geändert
- „Der Nächste, bitte“ und „Braver Hund“ bringen jetzt die neuen Waffen statt 175 € und 200 €.

### Behoben
- Lange Namen ragen auf schmalen Handys nicht mehr aus den Karten beim Levelaufstieg heraus.

## [0.1.140] - 2026-12-27 05:29 UTC - Mehr Spielfeld am Handy

### Geändert
- Handy: Hinweise sind ein schmaler Streifen am oberen Rand und verdecken nicht mehr die Mitte des Bildes.
- Handy: Gesundheit, Uhr, der Balken mit den Bossen, Waffen und Ausstattung brauchen weniger Platz. Im Querformat passt oben alles in eine Zeile.
- Handy: Den Ton schaltest du jetzt in der Pause an und aus.

## [0.1.139] - 2026-12-27 05:26 UTC - Lange Titel am Handy

### Behoben
- „Was ist neu?“: Lange Titel ragen auf schmalen Handys nicht mehr in die Bilder daneben.

## [0.1.138] - 2026-12-27 05:17 UTC - Packliste für deine Waffen

### Neu
- Packliste: Lass vor einem Arbeitstag bis zu drei Waffen zu Hause, dann werden sie dir nicht angeboten. Du findest sie im Personalbüro unter „Arbeitstag“, sobald du sieben Waffen freigeschaltet hast. In der täglichen Schicht gilt sie nicht.

## [0.1.137] - 2026-12-27 05:13 UTC - Mitarbeitergespräch und Riesenmotte

### Neu
- Großraumbüro: Um 15:00 wechselt sich das Mitarbeitergespräch jetzt mit dem Meeting ab. Es stellt Fragen, und du musst rechtzeitig in das Feld mit der richtigen Antwort laufen. Dann ist es sprachlos.
- Archiv: Um 12:00 wechselt sich die Riesenmotte jetzt mit dem Rollregal ab. Sie frisst das Licht, bis du nur noch ihre Augen siehst, und stürzt sich aus der Dunkelheit auf dich.
- Zwei Erfolge: „Ziele übertroffen“ und „Licht aus, Licht an“ bringen 125 € und 200 €.

### Geändert
- Boss-Marathon: Mit den beiden neuen warten jetzt siebenundzwanzig Bosse.
- Bosse, die sich abwechseln, tun das jetzt je Paar statt je Stockwerk. Wer an der Reihe ist, beginnt dabei einmal von vorn.

## [0.1.136] - 2026-12-27 05:06 UTC - Verlorene Erfahrung behoben

### Behoben
- Wenn sehr viele Büroklammern auf dem Boden lagen, ging manchmal Erfahrung verloren.

## [0.1.135] - 2026-12-27 04:53 UTC - Bessere Karten beim Levelaufstieg

### Geändert
- Beim Levelaufstieg verbessert jetzt immer eine der Karten etwas, das du schon hast, solange das möglich ist.
- Ausstattung, die eine deiner Waffen befördert, wird etwa dreimal so oft angeboten wie andere neue Ausstattung.

## [0.1.134] - 2026-12-27 04:51 UTC - Neue Waffen in den oberen Stockwerken

### Geändert
- Den Aktenkoffer gibt es jetzt für den Sieg im Archiv, den Grafikstift für den Sieg in der Chefetage. Wer dort noch nicht gewonnen hat, muss sie neu freischalten.
- Haftnotizen: „Voll ausgestattet“ zählt erst nach dem ersten Sieg über den Chef.
- „Kerngesund“ bringt jetzt 200 € und der Sieg in der Kantine 300 €. Die Siege im Archiv und in der Chefetage bringen die Waffe statt Geld.

## [0.1.133] - 2026-12-27 04:31 UTC - Drei neue Bosse zur Mittagszeit

### Neu
- Serverraum: Um 12:00 wechselt sich der Kabelsalat jetzt mit dem Serverschrank ab. Seine Arme peitschen über den Boden und fesseln dich, eine Ausweichrolle befreit dich.
- Kantine: Der Getränkeautomat wechselt sich jetzt mit der Spülmaschine ab. Er lässt Dosen durch den Raum springen und kippt auf dich um.
- Poststelle: Der Gabelstapler wechselt sich jetzt mit der Rohrpost ab. Er stellt dir den Weg mit Kisten zu und rammt dann hindurch.
- Drei Erfolge: „Entwirrt“, „Pfand zurück“ und „Staplerschein“ bringen 125 €, 150 € und 175 €.

### Geändert
- Boss-Marathon: Mit den drei neuen warten jetzt fünfundzwanzig Bosse.
- Bosse, die sich abwechseln, tun das jetzt je Stockwerk getrennt. Wer an der Reihe ist, beginnt dabei einmal von vorn.

## [0.1.132] - 2026-12-27 04:26 UTC - „Was ist neu?“ übersichtlicher

### Neu
- „Was ist neu?“: Jede Version hat einen Titel und eine Uhrzeit, große Neuerungen zeigen auch Bilder.
- Der Knopf „Was ist neu?“ zählt, wie viele Versionen du noch nicht gelesen hast, und die Liste hebt sie hervor.

### Geändert
- „Was ist neu?“ ist übersichtlicher: nach Tagen gruppiert, zehn Versionen pro Seite, nur die neueste ist aufgeklappt. Neu, geändert und behoben haben je eine Farbe und ein Icon.

## [0.1.131] - 2026-12-27 04:15 UTC - Material für Waffenstufen besser verteilt

### Geändert
- Stufen der Startwaffen: Vom Material des ersten Stockwerks brauchst du jetzt am meisten, von dem des letzten am wenigsten. Gummiband, Zimmerpflanze, Gummiente, Haftnotizen und Wischmopp brauchen dafür andere Materialien.

## [0.1.130] - 2026-12-27 04:09 UTC - Stress 6 bis 8

### Neu
- Stress 6 bis 8: Streber mit goldenem Rand, die andere antreiben und Material hinterlassen, doppelt so viele Gegnerwellen und Bosse, die Kündigungen in alle Richtungen verschicken. Ab Stress 6 hinterlassen Endbosse zwei goldene Stempel.

## [0.1.129] - 2026-12-27 03:56 UTC - Mehr Überblick und Pfeile für schnelle Gegner

### Neu
- Rote Doppelpfeile am Bildrand kündigen Drehstuhl-Raser, Vordrängler und E-Mail-Schwärme an, bevor du sie siehst.
- Kamera in den Einstellungen mit drei Größen: Weit, Mittel und Nah.

### Geändert
- Am Handy siehst du zu den schmalen Seiten weiter, etwa so weit wie am Desktop. Die Figuren sind dafür etwas kleiner. Die bisherige Größe heißt in den Einstellungen „Mittel“.
- Der Pfeil zum Boss zeigt sein Bild und wird nicht mehr von den Anzeigen verdeckt.

### Behoben
- Der Pfeil verrät nicht mehr, welche Laterne der Archivar ist und wo die Rohrpost auftaucht.

## [0.1.128] - 2026-12-27 03:52 UTC - Reinigungskraft und Empfangsdame

### Neu
- Reinigungskraft: neue Figur mit dem Wischmopp, einer Nahkampfwaffe, die Gegner im Halbkreis wegwischt. Befördert wird er zur Bohnermaschine, die rundherum wischt und einen nassen Boden hinterlässt, der Gegner bremst. Die Waffe bekommst du, wenn du die Spülmaschine besiegst.
- Empfangsdame: neue Figur mit der Tischklingel, die Gegner anlockt und dann platzt. Befördert wird sie zum Empfangsgong und schlägt dreimal. Die Empfangsdame darf pro Tag einmal mehr streichen. Die Waffe bekommst du für einen Sieg in der Poststelle.
- Zwei neue Ausstattungen: Das Warnschild „Rutschgefahr“ bremst Gegner in deiner Nähe, der Besucherausweis schützt dich nach einem Treffer länger.
- Werkstatt-Varianten für beide Waffen: Besen und Staubwedel, Kuhglocke und Fahrradklingel. Mit Stufe 3 geht jeder vierte Wischer ganz herum, und jeder dritte Wurf mit der Klingel platzt einmal öfter.

### Geändert
- „Blitzblank“ und „Zurück an Absender“ bringen jetzt die neuen Waffen statt 150 € und 350 €.

## [0.1.127] - 2026-12-27 03:38 UTC - Entwickler und Grafikerin

### Neu
- Entwickler: eine neue Figur mit der Gummiente, einer Begleiterin, die selbst zu den Gegnern watschelt und sie anquietscht. Befördert wird daraus der Entenschwarm mit acht Enten. Die Waffe schaltest du frei, indem du den Hacker besiegst.
- Grafikerin: eine neue Figur mit dem Grafikstift, der beim Laufen eine klebrige Farbspur zieht. Mit der Beförderung zum Füllwerkzeug füllt sich ein geschlossener Kreis und trifft alle darin. Die Waffe schaltest du frei, indem du in der Kantine gewinnst.
- Zwei Ausstattungen: Mit dem Energydrink lädt die Ausweichrolle schneller, mit der Druckfreigabe machen alle Waffen mehr Schaden an Bossen.
- Werkstatt: Entenküken und Riesenente für die Gummiente, Fineliner und Breitpinsel für den Grafikstift. Auf Stufe 3 reicht jedes fünfte Quietschen fast doppelt so weit, und jeder zehnte Treffer der Farbspur macht dreifachen Schaden.

### Geändert
- „Passwort geändert“ und „Aufgegessen“ schalten jetzt die beiden neuen Waffen frei, statt 150 € und 300 € zu bringen.

## [0.1.126] - 2026-12-27 03:20 UTC - Feinere Waffen und Ausstattung

### Geändert
- Waffen, Ausstattung und Geschosse sind feiner gezeichnet, von den Nähten am Bürostuhl bis zu den Rillen am Schaumstoffblaster, und wirken so plastisch wie die Figuren. Fliegende Geschosse haben einen kleinen Schatten auf dem Boden.

## [0.1.125] - 2026-12-27 03:19 UTC - Feinere Böden zum Kaufen

### Geändert
- Die Böden zum Kaufen sind jetzt so fein gezeichnet wie die eingebauten: Dielen mit Maserung und Astlöchern, polierte Fliesen, Grashalme mit Klee und Gänseblümchen, ein Spielteppich mit Häusern, Bäumen und Zebrastreifen und ein Kinoteppich mit Konfetti.

## [0.1.124] - 2026-12-27 03:15 UTC - Waffenstufe 3

### Neu
- Stufe 3 für jede Startwaffe, mit einem eigenen Effekt: Klammern nageln Gegner fest, der Laser blendet, besiegte Gegner hinterlassen kleine Kaffeepfützen und zehn weitere. Sie kostet Material und drei goldene Stempel, die Endbosse ab Stress 3 zurücklassen.
- Sechs Erfolge für Material und Waffenstufen.

## [0.1.123] - 2026-12-27 03:10 UTC - Feinere Grafik auf allen Stockwerken

### Geändert
- Feinere Grafik auf allen Stockwerken: Figuren und Möbel wirken runder und werfen weiche Schatten in ihrer eigenen Form, die Böden haben mehr Struktur, vom Teppichflor über glasierte Fliesen bis zum geäderten Marmor, und Suppe, Wasser und Kaffee haben Tiefe und Glanz. Auf großen, scharfen Bildschirmen sind die Böden doppelt so fein gezeichnet. „Effekte: Aus“ lässt die geworfenen Schatten weg.

## [0.1.122] - 2026-12-27 02:45 UTC - Großer Auftritt für Superwaffen

### Neu
- Wird eine Waffe befördert, bekommt sie einen eigenen Auftritt: Sie dreht sich neben der Figur, kommt als Superwaffe auf einem goldenen Siegel zurück und wird abgestempelt, mit kurzer Zeitlupe und Fanfare. „Effekte: Wenig“ lässt die Zeitlupe weg, „Aus“ den ganzen Auftritt.

## [0.1.121] - 2026-12-27 02:40 UTC - Tageslicht mit der Uhr

### Neu
- Tageslicht: Das Licht im Stockwerk wandert mit der Uhr. Morgens fällt die Sonne in langen Streifen durch die Fenster, mittags sind sie kurz und blass, nachmittags werden sie orange und zeigen zur anderen Seite, bis es dunkel wird. Serverraum, Archiv und Tiefgarage haben keine Fenster, dort ändert sich nur das Deckenlicht. Die Sonnenstreifen gibt es nur mit „Effekte: Voll“.

## [0.1.120] - 2026-12-27 02:26 UTC - Varianten für alle Startwaffen

### Neu
- Werkstatt: Auch die übrigen neun Startwaffen haben jetzt je zwei Varianten: Rollhocker und Ohrensessel, Eilmeldung und Newsletter, Zeigestock und Kreuzlinienlaser, Einmachgummi und Haargummi, Kaktus und Efeu, Präzisionsblaster und Flummi-Blaster, Hartschalenkoffer und Laptoptasche, Flipchart-Bögen und Seitenmarker, Handventilator und Windmaschine.

## [0.1.119] - 2026-12-27 02:01 UTC - Verschlüsselte Kopien der Rangliste

### Geändert
- Datenschutz: Die Sicherungen der Rangliste liegen zusätzlich als verschlüsselte Kopien auf einem Rechner des Betreibers, 14 Tage lang.

## [0.1.116] - 2026-12-27 01:54 UTC - Waffenstufen 1 und 2

### Neu
- Waffenstufen: Mit deinem Material verstärkst du im Personalbüro unter „Team“ die Startwaffe einer Figur. Stufe 1 bringt 15 % mehr Schaden, Stufe 2 bringt 30 % mehr Schaden und kürzere Pausen, bei den Tassen schnelleres Kreisen. Das gilt mit jeder Variante aus der Werkstatt und im Boss-Marathon, aber nicht in der täglichen Schicht.

## [0.1.115] - 2026-12-27 01:52 UTC - Schreibtisch als Startbildschirm

### Neu
- Die Steuerung hat einen eigenen Bildschirm mit Bildern der Tasten, erreichbar vom Startbildschirm.

### Geändert
- Der Startbildschirm ist jetzt ein Schreibtisch: Figur, Arbeitsplatz, Arbeitstag und Zielvereinbarung liegen als Bildkarten darauf, darüber ist das Titelbild frei zu sehen. Auf dem Handy ist es ein Klemmbrett, im Querformat mit eigener Aufteilung.
- Während der Runde zeigt ein Dienstausweis dein Porträt, dein Leben und dein Level, die Erfahrung wächst an einem Lineal, und Bosse und Ereignisse haben ein Türschild mit Bild.

## [0.1.113] - 2026-12-27 00:55 UTC - Rangliste für die tägliche Schicht

### Neu
- Gemeinsame Rangliste für die tägliche Schicht: Wähle einen Namen und vergleiche deinen besten Lauf des Tages mit allen anderen. Mitmachen ist freiwillig und braucht kein Konto, und du kannst jederzeit alles löschen. Auf der Startseite gibt es dazu Datenschutzhinweise und ein Impressum.

## [0.1.112] - 2026-12-27 00:54 UTC - Hinweise zur Beförderung auf jeder Karte

### Geändert
- Beim Levelaufstieg zeigt jede Ausstattung, welche Waffe sie befördert, und jede Waffe von Anfang an, welche Ausstattung sie braucht. Trägst du das Gegenstück schon, ist der Hinweis hervorgehoben, sonst blasser. Was du noch nicht freigeschaltet hast, erscheint als „???“.

## [0.1.111] - 2026-12-27 00:44 UTC - Material zum Sammeln

### Neu
- Material: Jedes Stockwerk hat sein eigenes, von Büroklammern bis Motoröl. Bosse lassen welches zurück, und dreimal am Tag erscheint eine Fundstelle: Stell dich kurz in den Kreis, um es einzusammeln. Endbosse ab Stress 3 hinterlassen außerdem goldene Stempel. Du behältst alles, auch wenn du verlierst, und siehst es im Personalbüro unter „Team“. Bald verstärkst du damit deine Startwaffen. Nicht in der täglichen Schicht und im Boss-Marathon.

## [0.1.110] - 2026-12-27 00:19 UTC - Serverraum etwas leichter

### Geändert
- Der Serverraum ist etwas leichter: Gegner haben dort rund 7 % weniger Leben, Bosse bleiben gleich. Er war schwerer geworden als gedacht.

## [0.1.109] - 2026-12-27 00:07 UTC - Werkstatt für Startwaffen

### Neu
- Werkstatt im Personalbüro unter „Team“: Sobald du mit einer Figur einen Tag überstanden hast, kannst du dort ihre Startwaffe umbauen. Jede Variante kostet einmal 300 €, danach wechselst du gratis. Varianten spielen sich anders, sind aber etwa gleich stark. In der täglichen Schicht zählen sie nicht.
- Die ersten vier Waffen haben je zwei Varianten: Blockhefter und Klammeraffe, Espressotassen und Literbecher, Einzellocher und Konfettikanone, Ristretto und Filterkaffee.

## [0.1.107] - 2026-12-26 23:56 UTC - Fairere Punkte in der täglichen Schicht

### Geändert
- In der täglichen Schicht bringen Gegner nur noch bis 17:00 Uhr Punkte. Danach zählen nur Bosse und ein schneller Sieg, es lohnt sich also nicht mehr, den letzten Boss leben zu lassen.

## [0.1.105] - 2026-12-26 23:28 UTC - Mehr Platz im Personalbüro

### Geändert
- Auf großen Bildschirmen nutzt das Personalbüro den Platz an den Seiten: mehr Figuren, Stockwerke, Upgrades und Erfolge nebeneinander, weniger Scrollen.

## [0.1.104] - 2026-12-26 23:23 UTC - Großraumbüro etwas schwerer

### Geändert
- Das Großraumbüro ist wieder etwas schwerer: Es kommen rund 9 % mehr Gegner. Es war leichter geworden als gedacht.

## [0.1.103] - 2026-12-26 22:58 UTC - Spanisch und Französisch

### Neu
- Das Spiel gibt es jetzt auch auf Spanisch und Französisch, und es startet so, wenn dein Browser diese Sprache bevorzugt. „Was ist neu?“ bleibt dort auf Englisch.

### Geändert
- Auf dem Startbildschirm ist die Sprache jetzt eine Liste mit vollen Namen.

### Behoben
- In der Statistik schieben lange Namen die Zahlen auf dem Handy nicht mehr aus der Zeile.

## [0.1.102] - 2026-12-26 22:27 UTC - Sieben neue Gegner

### Neu
- Praktikumsbericht ab 11:00 Uhr, ein dicker Stapel Papier, der mit jedem Treffer kleiner und schneller wird. Auf Stockwerken mit wenig Papier kommt er nicht vor.
- Drehstuhl-Raser ab 14:00 Uhr. Er nimmt Anlauf, rast geradeaus, prallt von Möbeln ab und ist danach benommen.
- Steuerprüfer ab 15:00 Uhr. Sein Schild aus Akten hält alles ab außer Pfützen und Pflanzen, triff ihn also von hinten.
- Betriebsrat ab 16:00 Uhr. An jedem Gegner in seiner Nähe prallt der erste Treffer ab.
- Drei Kollegen, die ab 13:00 Uhr auf je einem Stockwerk bleiben: Das Geburtstagskind im Großraumbüro verteilt Kuchen, der Gegner heilt, wenn du ihn nicht vorher schnappst. Der Systemadministrator im Serverraum sperrt dir mit Absperrband den Weg ab. Der Vordrängler in der Kantine schiebt alle zur Seite.

### Geändert
- Die neuen Gegner ersetzen einen Teil der Aktenordner, Diebe, Kopierer und Kollegen und kommen nicht obendrauf.

## [0.1.101] - 2026-12-26 22:10 UTC - Ventilator und Haustechnikerin

### Neu
- Neue Waffe: Der Ventilator pustet weg, was dir zu nahe kommt. Du schaltest ihn mit dem Erfolg „Update verschoben“ frei, also mit einem Sieg im Serverraum.
- Neue Ausstattung: Mit dem Verlängerungskabel stoßen alle Waffen Gegner weiter zurück. Damit wird der Ventilator zur Klimaanlage befördert, deren eisige Windstöße Gegner kurz einfrieren.
- Neue Figur: Die Haustechnikerin startet mit dem Ventilator und hat 40 % mehr Rückstoß.
- In der Pause zeigt die Tabelle mit allen Werten auch den Rückstoß.

### Geändert
- Der Erfolg „Update verschoben“ schaltet jetzt den Ventilator frei, statt 250 € zu bringen.

## [0.1.100] - 2026-12-26 20:46 UTC - Abspann

### Neu
- Abspann nach jedem Sieg in der Tiefgarage: Du steigst in dein altes Auto und fährst in den Sonnenuntergang, während der Text erzählt, was aus allen zweiundzwanzig Bossen wurde. Mit einer Taste oder einem Tippen überspringst du ihn.
- Nach dem ersten Sieg in der Tiefgarage kannst du den Abspann im Personalbüro unter den Erfolgen noch einmal ansehen.
- Ein eigenes Musikstück für den Abspann.

## [0.1.99] - 2026-12-26 20:40 UTC - Gegner der Tiefgarage

### Neu
- Die Tiefgarage hat eigene Gegner: Strafzettel, Abgaswolke, Benzinkanister, Autoalarm, Reifenstapel, Navi, Marder und Ladesäule.
- Die Tiefgarage kommt in der täglichen Schicht vor, etwa an einem von zehn Tagen.

### Geändert
- Gegner in der Tiefgarage machen 9 % mehr Schaden, sie war nicht schwerer als die Chefetage.

## [0.1.98] - 2026-12-26 20:06 UTC - Kassenautomat und Parkwächter

### Neu
- Der Kassenautomat als Boss um 12:00 Uhr in der Tiefgarage. Er spuckt Tickets und schließt Schranken um dich herum, während von oben Münzen fallen. Eine Seite bleibt offen, oder du rollst dich durch.
- Der Parkwächter als Boss um 15:00 Uhr in der Tiefgarage. Er wirft Radkrallen, ruft den Abschleppwagen und verhängt ein Halteverbot, bei dem du nicht stehen bleiben darfst.
- Erfolge „Passend gezahlt“ und „Frei geparkt“ für die beiden.

### Geändert
- Der Boss-Marathon hat jetzt zweiundzwanzig Bosse, der Firmenwagen kommt zuletzt.

## [0.1.97] - 2026-12-26 19:37 UTC - Ein Erfolg für jeden Boss

### Neu
- Jeder Boss hat jetzt einen eigenen Erfolg. Elf sind neu, zum Beispiel „Passwort geändert“ für den Hacker und „Braver Hund“ für den Wachhund. Sie bringen je 100 bis 250 €.

### Geändert
- „Papierstau behoben“ zählt jetzt nur noch den Drucker und „Meeting vertagt“ nur noch das Meeting. Wer sie schon hat, behält sie.

## [0.1.96] - 2026-12-26 19:34 UTC - Alle Werte in der Pause

### Neu
- Die Pause zeigt für jede Waffe eine Karte mit den aktuellen Werten und für jede Ausstattung, was sie insgesamt bringt.

### Geändert
- Statt nur der Boni stehen in der Pause jetzt alle Werte deiner Figur. Beim Überfahren oder Antippen siehst du, woher ein Wert kommt, zum Beispiel von Figur, Shop oder Ausstattung.

## [0.1.95] - 2026-12-26 19:31 UTC - Tiefgarage

### Neu
- Tiefgarage als siebtes und letztes Stockwerk. Autos fahren die Spuren entlang und erwischen dich und deine Gegner, an den Schranken müssen sie aber warten. Gelbes Licht heißt, dass eine Schranke gleich aufgeht. Sie öffnet mit einem Sieg in der Chefetage und bringt zweieinhalbmal so viel Gehalt wie das Großraumbüro.
- Der Firmenwagen des Chefs als Endboss. Er rast eine vorher angezeigte Linie entlang, gibt Lichthupe und ruft eine Kolonne. Wenn der Motor aufgibt, steigt der Chef aus und macht zu Fuß weiter.
- Erfolg „Komm gut heim“ für einen Sieg in der Tiefgarage und fünf Musikstücke für sie.

## [0.1.94] - 2026-12-26 19:19 UTC - Kaffeemaschine als Boss

### Neu
- Kaffeemaschine als neuer Boss im Großraumbüro. Um 12:00 Uhr wechselt sie sich mit dem Drucker ab. Sie kleckert dir heiße Pfützen vor und unter die Füße, und ihr Dampfstrahl dreht sich einmal im Kreis. Lauf aus dem Kreis heraus oder roll hindurch.

### Geändert
- Der Boss-Marathon hat jetzt neunzehn Bosse. „Papierstau behoben“ zählt auch die Kaffeemaschine.

## [0.1.93] - 2026-12-26 19:03 UTC - Gegner des Archivs

### Neu
- Das Archiv hat eigene Gegner: Karteikarte, Fledermaus, Archivkarton, Mikrofilm-Lesegerät, Aktenbündel mit losen Blättern, Inventarliste, Archivmaus und Faxgerät. Sie sind so stark wie ihre Gegenstücke im Großraumbüro.

### Geändert
- Das Archiv kommt jetzt in der täglichen Schicht vor. Das Großraumbüro ist weiter an etwa 40 % der Tage dran, die fünf anderen Stockwerke an je 12 %.

## [0.1.92] - 2026-12-26 18:31 UTC - Bosse des Archivs

### Neu
- Das Archiv hat eigene Bosse um 12:00 und 15:00 Uhr. Das Rollregal schickt zwei Regalwände auf dich zu, jede mit einer Lücke zum Durchschlüpfen. Die Datenschutzbeauftragte schwärzt Streifen des Bodens, und wenn die Löschfrist läuft, ist nur der grüne Kreis sicher.

### Geändert
- Der Boss-Marathon hat jetzt achtzehn Bosse. „Papierstau behoben“ und „Meeting vertagt“ zählen auch die beiden neuen.

## [0.1.91] - 2026-12-26 18:28 UTC - Archiv als neues Stockwerk

### Neu
- Archiv als neues Stockwerk zwischen Poststelle und Chefetage: enge Gänge zwischen Regalen und wenig Licht. Deckenlampen gehen an, wo du läufst, und auch bei Bossen und besonderen Gegnern. Es öffnet sich mit einem Sieg in der Poststelle und bringt doppelt so viel Gehalt wie das Großraumbüro.
- Der vergessene Archivar ist der Endboss des Archivs. Seine Karteikarten kommen zurück, Regale stürzen auf dich, und von drei Laternen im Dunkeln schwankt nur die echte.
- Erfolg „Akte geschlossen“ für den Sieg über ihn, mit 400 €, und fünf Musikstücke für das Archiv.

### Geändert
- Die Chefetage öffnet sich jetzt mit einem Sieg im Archiv, auch wenn du sie schon spielen konntest. Sie bringt 125 % mehr Gehalt als das Großraumbüro statt 100 % mehr, und ihr Erfolg bringt 450 € statt 400 €.

## [0.1.90] - 2026-12-26 18:23 UTC - Statuseffekte

### Neu
- Statuseffekte: Haftnotizen kleben Gegner fest, verschütteter Kaffee verbrüht sie und die Rundmail verwirrt sie. Je zwei passende Waffen machen dann 25 % mehr Schaden, zum Beispiel der Tacker an festgeklebten Gegnern. Welche zusammenpassen, steht auf den Karten neuer Waffen und in der Seitenleiste.

### Geändert
- Verbrühte Gegner brennen noch zwei Sekunden weiter, nachdem sie die Pfütze verlassen haben, verwirrte torkeln eine Sekunde umher. Auch Bosse brennen, lassen sich aber nicht verwirren.
- Gegner in der Chefetage machen 5 % mehr Schaden, weil die Kombinationen es leichter machen.

## [0.1.89] - 2026-12-26 17:21 UTC - Haftnotizen und Projektleiterin

### Neu
- Haftnotizen als neue Waffe: Sie kleben an Gegnern, bremsen sie und platzen kurz darauf. Befördert zur Zettelwirtschaft schickt jeder geplatzte Zettel neue zu den Nachbarn. Freigeschaltet werden sie mit dem Erfolg „Voll ausgestattet“ für drei Ausstattungen auf Stufe 5 in einer Runde.
- Textmarker als neue Ausstattung: je Stufe 6 % mehr Chance auf kritische Treffer, für alle Waffen.
- Die Projektleiterin als zwölfte Figur. Sie startet mit den Haftnotizen und trifft öfter kritisch, hat aber weniger Leben.

### Geändert
- „Betriebsausflug“ verlangt jetzt auch einen Sieg mit der Projektleiterin. Wer den Erfolg schon hat, behält ihn.

## [0.1.88] - 2026-12-26 15:45 UTC - Gegner der Poststelle

### Neu
- Die Poststelle hat eigene Gegner: Briefmarke, Luftpostbrief, Paket, Türklingel, Postsack mit Briefen, Zollformular, Brieftaube und Frankiermaschine. Sie sind so stark wie ihre Gegenstücke im Großraumbüro.

### Geändert
- Die Poststelle kommt jetzt in der täglichen Schicht vor. Das Großraumbüro ist weiter an etwa 40 % der Tage dran, die vier anderen Stockwerke an je 15 %.
- Gegner in der Poststelle machen 4 % mehr Schaden.

## [0.1.87] - 2026-12-26 15:36 UTC - Rohrpost und Wachhund

### Neu
- In der Poststelle wartet um 12:00 Uhr die Rohrpost statt des Druckers. Sie taucht in den Boden ab und schießt aus einer von drei Öffnungen wieder heraus.
- Um 15:00 Uhr kommt der Wachhund statt des Meetings. Er springt dich dreimal an und bellt dich weg. Danach ist er außer Puste und nimmt 50 % mehr Schaden.

### Geändert
- Der Boss-Marathon führt jetzt auch durch die Poststelle und hat fünfzehn statt zwölf Bosse.
- Gegner in der Poststelle machen 10 % mehr Schaden, und es kommen 3 % mehr. Mit den neuen Bossen hatte der Bot zu oft gewonnen.

## [0.1.86] - 2026-12-26 15:00 UTC - Poststelle als neues Stockwerk

### Neu
- Poststelle als neues Stockwerk zwischen Kantine und Chefetage: Förderbänder nehmen dich und die Gegner mit, und aus Schächten fallen Pakete. Sie öffnet sich mit einem Sieg in der Kantine und bringt 75 % mehr Gehalt.
- Die Paketsortieranlage ist der Endboss der Poststelle. Sie zieht dich auf ihren Bändern heran, wirft zerbrechliche Pakete ab und tastet den Raum mit einem Strahl ab, durch den du rollen kannst.
- Erfolg „Zurück an Absender“ für den Sieg über sie, mit 350 €, und fünf Musikstücke für die Poststelle.

### Geändert
- Die Chefetage öffnet sich jetzt mit einem Sieg in der Poststelle, auch wenn du sie schon spielen konntest. Sie bringt doppelt so viel Gehalt wie das Großraumbüro statt 75 % mehr, und ihr Erfolg bringt 400 € statt 350 €.
- Die Chefetage ist schwerer: Gegner machen 19 % mehr Schaden, und es kommen 6 % mehr. Der Bot hatte dort öfter gewonnen als in der Kantine.

## [0.1.83] - 2026-12-26 13:54 UTC - Sprache deines Browsers

### Geändert
- Beim ersten Start richtet sich die Sprache nach den bevorzugten Sprachen im Browser. Gibt es für keine davon eine Übersetzung, startet das Spiel auf Englisch.

## [0.1.81] - 2026-12-26 13:47 UTC - Boss-Marathon

### Neu
- Boss-Marathon: alle zwölf Bosse nacheinander, jeder auf seinem eigenen Stockwerk. Er öffnet sich mit dem ersten Sieg im Großraumbüro, der Knopf dafür steht auf dem Startbildschirm.
- Erfolg „Kahlschlag in der Führung“ für alle zwölf Bosse im Marathon, mit 500 €.

## [0.1.80] - 2026-12-26 13:36 UTC - Mündungsfeuer

### Neu
- Tacker und Schaumstoffblaster haben beim Schießen ein Mündungsfeuer, auch als Superwaffen. Sind die Effekte aus, gibt es keins.

## [0.1.78] - 2026-12-26 13:11 UTC - Bessere Upgrades im Shop

### Geändert
- Betriebsrat und Veto: Jedes gekaufte Neumischen oder Streichen, das übrig ist, bringt bei einem Sieg 10 €.
- Fortbildung: Auf Stufe 10 hast du bei jedem fünften Levelaufstieg vier Karten zur Wahl.
- Weiche Einlagen: Die Ausweichrolle ist bis zu 20 % früher bereit.
- Thermoskanne: Unter 30 % Leben heilt sie doppelt so viel.
- Der Büro-Shop zeigt, was dir ein Upgrade jetzt und auf der nächsten Stufe bringt.

## [0.1.77] - 2026-12-26 12:37 UTC - Jedes Stockwerk schwerer als das vorige

### Geändert
- Jedes Stockwerk ist jetzt schwerer als das vorige: mehr Gegner, die mehr Schaden machen, im Großraumbüro nur wenig, in der Chefetage am meisten. Dafür gibt jeder Gegner etwas weniger Erfahrung, insgesamt bleibt es etwa gleich viel. Das gilt auch in der täglichen Schicht.
- Die Übersicht der Gegner zeigt Schaden und Erfahrung für das gewählte Stockwerk.

## [0.1.76] - 2026-12-26 03:50 UTC - Gegner der Chefetage

### Neu
- Die Chefetage hat eigene Gegner: Visitenkarte, Aktienflieger, Tresor, Konferenzspinne, Organigramm, Präsentation, Sparschwein und Unterschriftenautomat. Sie verhalten sich wie ihre Kollegen im Großraumbüro.

### Geändert
- Die tägliche Schicht findet auch in der Chefetage statt, etwa an jedem fünften Tag. Das Großraumbüro kommt an etwa 40 % der Tage dran, Serverraum und Kantine an je 20 %.

## [0.1.75] - 2026-12-26 03:33 UTC - Übersicht der Gegner

### Neu
- Übersicht der Gegner im Personalbüro unter Erfolge: wer dir in welchem Stockwerk begegnet, mit Leben, Schaden, Tempo und wie oft du ihn dort schon besiegt hast. Wen du noch nie besiegt hast, siehst du nur als Schatten.

## [0.1.74] - 2026-12-26 03:27 UTC - Aktenvernichter und Golfwagen

### Neu

- Neuer Boss in der Chefetage um 12:00 Uhr: der Aktenvernichter. Er saugt dich, Gegner und Erfahrung ein. Gegner zerfallen darin, danach wirft er die ganze Erfahrung wieder aus.
- Neuer Boss in der Chefetage um 15:00 Uhr: der Aufsichtsrat im Golfwagen. Er überfährt jeden, der im Weg steht, und seine Golfbälle prallen einmal vom Bildrand ab.
- Große Porträts für den Auftritt von Aktenvernichter, Aufsichtsrat und Vorstand.

## [0.1.73] - 2026-12-26 03:20 UTC - Fünf Stressstufen

### Neu

- Fünf Stressstufen in jedem Stockwerk, wählbar unter dem Arbeitstag. Jede bringt einen Nachteil mit und behält die vorigen: halbe Heilung, 40 % mehr Schaden durch Gegner, eine langsamere Ausweichrolle, zwei Bosse auf einmal und zähere Gegner. Jede Stufe zahlt 10 % mehr Gehalt.
- Der erste Sieg in einem Stockwerk öffnet dort Stress 1, ein Sieg auf der höchsten offenen Stufe die nächste. Schon gewonnene Stockwerke zählen. Die tägliche Schicht bleibt ohne Stress.
- Die Statistik zeigt Runden und Siege je Stressstufe.

## [0.1.71] - 2026-12-26 02:50 UTC - Chefetage

### Neu
- Neuer Arbeitsplatz: die Chefetage. Sie öffnet sich nach einem Sieg in der Kantine und zahlt 75 % mehr Gehalt. Auf poliertem Marmor bist du schneller, und Drehtüren bringen dich auf die andere Seite. Darin kann dir nichts passieren, Gegner fliegen dagegen heraus.
- Neuer Endboss: der Vorstand. Seine drei Mitglieder schützen sich gegenseitig, nur wer gerade das Wort hat, nimmt vollen Schaden. Du gewinnst, wenn alle drei besiegt sind.
- Fünf Musikstücke für die Chefetage und der Erfolg „Abgewählt“ für 350 €.

## [0.1.70] - 2026-12-26 02:46 UTC - Große Porträts

### Neu
- Große Porträts aller elf Figuren im Personalbüro, auch mit dem gekauften Outfit.
- Jeder Boss zeigt beim Auftritt sein Porträt in einer Ecke des Bildschirms. Es stört die Steuerung nicht und verschwindet, wenn dahinter Gefahr droht. Bei „Effekte: Aus“ gibt es kein Porträt.

## [0.1.69] - 2026-12-26 02:39 UTC - Flüssigere Bewegungen

### Neu
- Spielfiguren, Gegner und Bosse blinzeln ab und zu, Haare und Taschen schwingen beim Laufen mit. Wünscht dein Gerät weniger Bewegung, bleibt beides ruhig.

### Geändert
- Laufen sieht flüssiger aus: zwölf statt zwei Bilder je Bewegung, bei Spielfigur, Gegnern und Bossen. Die Füße gehen gegeneinander und heben vom Boden ab.

## [0.1.67] - 2026-12-26 02:34 UTC - Einstellung für die Kamera

### Neu
- Einstellung „Kamera“: „Nah“ vergrößert das Spielfeld. Details sind besser zu erkennen, Gegner siehst du aber erst später. Sonst ändert sich nichts, auch nicht in der täglichen Schicht.

## [0.1.65] - 2026-12-26 02:30 UTC - Tägliche Schicht mit allen Inhalten

### Geändert
- In der täglichen Schicht ist jetzt sofort alles dabei: alle Figuren, die Kantine, alle Waffen und Ausstattungen, kleine Boni und die Ausweichrolle. Das meiste davon war bisher erst ab dem 1. Januar 2027 vorgesehen.

### Entfernt
- Spielstände aus früheren Versionen werden nicht mehr umgerechnet. Geld, Erfolge, Figuren und Einkäufe aus einem aktuellen Stand bleiben. Gummiband und Zimmerpflanze brauchen jetzt immer ihre heutigen Erfolge.

## [0.1.62] - 2026-12-26 02:21 UTC - Effekte der Grafikkarte immer dabei

### Geändert
- „Effekte: Voll“ enthält jetzt immer die Effekte der Grafikkarte: mehr Leuchten, und Druckwellen, Feueralarm und Hacker verzerren das Bild.

### Entfernt
- Die Einstellung „Grafikkarte (Versuch)“, sie wird nicht mehr gebraucht.

## [0.1.61] - 2026-12-26 02:16 UTC - Kein weißes Spielfeld mehr

### Behoben
- Mit vollen Effekten wird das Spielfeld nicht mehr ganz weiß, nachdem bestimmte Gegner besiegt sind, zum Beispiel Kopien des Kopierers.

## [0.1.59] - 2026-12-26 02:07 UTC - Mehr Upgrade-Stufen, fairere Preise

### Geändert
- Neun der 14 Upgrades im Shop gehen jetzt bis Stufe 10, in kleineren Schritten. Gehaltserhöhung, Namensschild, Essensmarken und Thermoskanne erreichen außerdem ein höheres Maximum als bisher.
- Alle Preise der Upgrades richten sich jetzt danach, wie viel sie helfen. Die ersten Stufen sind oft billiger, alles zusammen kostet mehr. Schon Gekauftes wird umgerechnet: Es wirkt mindestens so stark wie bisher, und was du zu viel bezahlt hast, bekommst du zurück.

## [0.1.58] - 2026-12-26 01:57 UTC - Hinweis auf neue Versionen

### Neu
- Gibt es eine neue Version, steht das oben am Bildschirm, mit einem Knopf zum Neuladen. Während einer Runde wartet der Hinweis, bis sie vorbei ist.

## [0.1.57] - 2026-12-26 01:52 UTC - Genaue Werte beim Levelaufstieg

### Geändert
- Die Karten beim Levelaufstieg zeigen genau, was sich ändert, zum Beispiel „+40 % Schaden“ oder „+1 Tasse“ statt „Mehr Schaden“. Nachteile stehen in Rot, und auch Beförderungen nennen ihre Werte.
- Der Magnet nennt seine Sammelweite: 30 % mehr pro Stufe.

## [0.1.56] - 2026-12-26 01:37 UTC - Ausweichrolle

### Neu
- Ausweichrolle: Mit der Leertaste, A am Controller oder dem neuen Knopf auf dem Handy rollst du auf dem Bürostuhl ein kurzes Stück. Dabei kann dir nichts passieren, und der Ring unter dir zeigt, wann du wieder rollen kannst. In der täglichen Schicht gibt es sie ab dem 1. Januar 2027.

### Geändert
- Gegner halten zum Ausgleich 8 % mehr aus, in der Kantine 18 %. Bosse bleiben gleich.

## [0.1.55] - 2026-12-26 01:33 UTC - Effekte der Grafikkarte als Versuch

### Neu
- Neue Einstellung „Grafikkarte (Versuch)“: mehr Leuchten, und Druckwellen, Feueralarm und Hacker verzerren das Bild. Von selbst ist sie aus.

## [0.1.54] - 2026-12-26 01:26 UTC - Licht, Trümmer und große Bossauftritte

### Neu
- Besiegte Gegner zerfallen passend in Stücke, Papierfetzen, Krümel, Splitter, Funken oder Tropfen.
- Licht in allen Stockwerken: Deckenlampen werfen Lichtkegel, Bildschirme, Serverlämpchen und Laserpointer leuchten, und zum Feierabend wird das Licht wärmer.
- Bosse treten mit kurzer Zeitlupe, einer harmlosen Druckwelle und schaukelnden Lampen auf. Beförderungen strahlen golden.
- Bürostühle und Aktenkoffer ziehen Spuren, und Kaffee dampft.
- Neue Einstellung „Effekte“ mit der Auswahl aus, wenig und voll.

## [0.1.53] - 2026-12-26 01:17 UTC - Einstellungen

### Neu
- Einstellungen auf dem Startbildschirm und in der Pause: getrennte Lautstärke für Musik und Geräusche, Sprache, Vollbild, Auflösung und Bildschirmwackeln.

## [0.1.52] - 2026-12-26 01:13 UTC - Serverraum und Kantine feiner gezeichnet

### Geändert
- Feinere Grafik auch in Serverraum und Kantine: Gegner, Bosse und Möbel haben Licht, Schatten und viele kleine Details.
- Beide Böden haben feinere Fliesen und Kleinkram wie Schrauben, Etiketten, Servietten und Strohhalme. Er ist nur Deko und versperrt nie den Weg.

## [0.1.51] - 2026-12-26 01:12 UTC - Musik für jedes Stockwerk

### Neu
- 14 neue Musikstücke: Jedes Stockwerk hat jetzt fünf eigene, in jeder Runde neu gemischt.

### Geändert
- Die bisherige Musik läuft nur noch im Großraumbüro.

## [0.1.50] - 2026-12-26 00:56 UTC - Großraumbüro feiner gezeichnet

### Geändert
- Feinere Grafik im Großraumbüro: Figuren, Gegner, Bosse und Möbel haben Licht, Schatten und viele kleine Details.
- Der Boden im Büro ist belebter, mit Papier, Kabeln, Flecken und Teppichen, und es gibt drei verschiedene Schreibtische. Der Kleinkram ist nur Deko und versperrt nie den Weg.

### Behoben
- Die Blätter der Büropflanzen sind an den Seiten nicht mehr abgeschnitten.

## [0.1.49] - 2026-12-26 00:55 UTC - Tablettwagen sind zurück

### Behoben
- In der Kantine stehen wieder Tablettwagen statt des Rollkoffers.

## [0.1.47] - 2026-12-26 00:45 UTC - Spielen mit dem Controller

### Neu
- Spielen mit dem Controller: Mit dem linken Stick oder dem Steuerkreuz läufst du und wählst in allen Menüs aus. A nimmt, B geht zurück, Start macht Pause, LB und RB wechseln den Bereich im Personalbüro, der rechte Stick scrollt und Back schaltet den Ton an oder aus.
- Verliert der Controller mitten in der Runde die Verbindung, macht das Spiel Pause.

## [0.1.46] - 2026-12-26 00:36 UTC - Statistik

### Neu
- Statistik im Personalbüro unter „Erfolge“: Das Spiel zählt ab jetzt deine Runden und Siege je Arbeitsplatz, Arbeitstag, Figur und Zahl der gekauften Upgrades. Die tägliche Schicht zählt extra, und alles bleibt auf deinem Gerät.

## [0.1.45] - 2026-12-26 00:23 UTC - Seitenleiste mit deinen Boni

### Neu
- Beim Levelaufstieg und in der Pause zeigt eine Seitenleiste deine Waffen, deine Ausstattung und die Summe aller aktuellen Boni.
- Fährst du dort mit der Maus über das Symbol einer Waffe oder Ausstattung oder tippst es auf dem Handy an, siehst du, was sie bewirkt und wie viel sie dir bringt.

## [0.1.44] - 2026-12-26 00:18 UTC - Angebote streichen und acht Upgrades

### Neu
- Streichen: Einmal pro Runde kannst du beim Levelaufstieg eine Waffe oder Ausstattung aus den Angeboten streichen, sie kommt dann den ganzen Tag nicht wieder. Das geht auch in der täglichen Schicht.
- Acht neue Upgrades im Shop: öfter streichen, langsame Heilung, größere Sammelweite, Startwaffe auf Stufe 2, eine Auswahl gleich zu Beginn, mehr Erfahrung, nach einem Treffer länger unverwundbar und mehr Heilung durch Butterbrot und Kuchen.

### Geändert
- Zwei Ziele der Zielvereinbarung sind strenger: höchstens eine statt zwei Ausstattungen und nie unter 70 % statt 50 % Leben.

## [0.1.43] - 2026-12-26 00:13 UTC - Aktenkoffer und Außendienstler

### Neu
- Neue Waffe **Aktenkoffer**: fliegt zum nächsten Gegner und kommt zurück, trifft also auf beiden Wegen. Mit der neuen Ausstattung Aktenwagen, die Geschosse größer macht, lässt er sich zum Rollkoffer befördern, der Gegner von dir wegzieht.
- Neue Figur Außendienstler, die fünf Waffen trägt, aber nur drei Ausstattungen.
- Der neue Erfolg „Kerngesund“ (den Chef besiegen, ohne den Krankenschein zu brauchen) schaltet Aktenkoffer und Aktenwagen frei. In der täglichen Schicht gibt es beide ab dem 1. Januar 2027.

### Geändert
- Für den Erfolg „Betriebsausflug“ brauchst du jetzt auch den Außendienstler. Wer ihn schon hat, behält ihn.
- Die „Beförderungsrunde“ verlangt vom Außendienstler nur drei statt vier Waffen, denn mehr kann er nicht befördern.

## [0.1.42] - 2026-12-26 00:10 UTC - Kleine Boni ohne Grenze

### Neu
- Sind Waffen und Ausstattung voll ausgebaut, gibt es beim Levelaufstieg kleine Boni, die sich unbegrenzt stapeln: 2 % mehr Schaden, 1 % mehr Tempo oder 5 mehr Leben. In der täglichen Schicht gibt es sie ab dem 1. Januar 2027.

## [0.1.41] - 2026-12-26 00:06 UTC - Runde Lebenswerte für Bosse

### Geändert
- Alle Bosse haben jetzt einen runden Grundwert an Leben. Die Bosse um 12 und 15 Uhr und die Kantinenchefin halten etwas mehr aus.

## [0.1.40] - 2026-12-25 23:57 UTC - Erkältete Kollegin und Mikromanagerin

### Neu
- Ab 14 Uhr mischt sich eine erkältete Kollegin unter die Gegner. Ein roter Kreis zeigt, wohin sie gleich niest, und die Wolke schadet dir und anderen Gegnern.
- Ab 15 Uhr schaut dir die Mikromanagerin aus einigem Abstand zu. Solange du in ihrem Blickfeld stehst, laden deine Waffen langsamer.

## [0.1.39] - 2026-12-25 23:49 UTC - Levelaufstieg passt auf kleine Handys

### Behoben
- Auf kleinen Handys konnte beim Levelaufstieg mit Zielvereinbarung die Überschrift über den Haftnotizen oben abgeschnitten sein.

## [0.1.38] - 2026-12-25 23:46 UTC - Kantine in der täglichen Schicht

### Neu
- Ab dem 1. Januar 2027 findet die tägliche Schicht etwa jeden vierten Tag in der Kantine statt.

### Geändert
- Die Kantinenchefin hält etwas mehr aus.

## [0.1.37] - 2026-12-25 23:45 UTC - Gegner der Kantine

### Neu
- Die Kantine hat eigene Gegner: Erbsen, Fliegen, Suppenterrinen, Mikrowellen, Torten, Speisepläne, einen Besteckdieb und ein Waffeleisen. Sie verhalten sich wie ihre Vorbilder im Büro.
- Eine Suppenterrine hinterlässt beim Zerbrechen eine rutschige Pfütze.

### Geändert
- Einige Ansagen zur vollen Stunde in der Kantine sind neu.

## [0.1.36] - 2026-12-25 23:35 UTC - Klarerer Text für ein Ziel

### Geändert
- Beim Ziel „Beförderungsrunde“ steht jetzt „4 Waffen befördern“ statt „mindestens 4“, weil du nicht mehr als vier tragen kannst. Das Ziel selbst bleibt gleich.

## [0.1.35] - 2026-12-25 23:31 UTC - Eigene Bilder für Erfolge

### Geändert
- Erfolge mit Geldprämie haben jetzt jeweils ein eigenes Bild statt immer desselben Geldscheins. Schaltet ein Erfolg eine Waffe frei, zeigt er weiterhin die Waffe.

## [0.1.34] - 2026-12-25 23:26 UTC - Titelbild mit deinem Arbeitsplatz

### Geändert
- Der Startbildschirm zeigt den gewählten Arbeitsplatz mit seinen Möbeln, dem letzten Boss und den Gegnern.

## [0.1.33] - 2026-12-25 23:23 UTC - Gegner des Serverraums

### Neu
- Der Serverraum hat eigene Gegner: Datenpaket, Festplatte, Router, Pop-up-Fenster, Logdatei, Datenkrake und Backup-Laufwerk. Sie verhalten sich wie ihre Vorbilder im Büro.
- Ab 11 Uhr liegen im Serverraum Virus-Mails herum. Kommst du ihnen zu nah, explodieren sie und treffen auch Gegner. Erledigst du sie vorher, sind sie entschärft.

### Geändert
- Statt Haftnotizen kommen im Serverraum nur noch Fehlermeldungen, und einige Ansagen zur vollen Stunde sind neu.

## [0.1.32] - 2026-12-25 23:19 UTC - Deine Auswahl auf dem Startbildschirm

### Geändert
- Der Startbildschirm zeigt Figur, Arbeitsplatz, Arbeitstag und Zielvereinbarung in vier Feldern direkt über „Einstempeln“. Tippst du ein Feld an, kannst du die Auswahl ändern.

## [0.1.31] - 2026-12-25 23:10 UTC - Spülmaschine und Warteschlange

### Neu
- Die Spülmaschine ist in der Kantine der Boss um 12 Uhr. Sie wirft Teller und lässt Dampf ab, der rutschige Pfützen hinterlässt.
- Die Warteschlange ist in der Kantine der Boss um 15 Uhr. Sie kreist dich ein und wird kürzer, je mehr Schaden sie nimmt.

### Geändert
- Spülmaschine und Warteschlange zählen für dieselben Erfolge wie Drucker und Meeting.

## [0.1.30] - 2026-12-25 23:08 UTC - Zielvereinbarung

### Neu
- Zielvereinbarung: Setz vor dem Arbeitstag 100, 250 oder 500 € auf eines von fünf Zielen, zum Beispiel höchstens zwei Waffen oder den letzten Boss vor 17:45 Uhr besiegen. Schaffst du es und überstehst den Tag, bekommst du das Doppelte zurück, sonst ist der Einsatz weg.
- Ziel und Zwischenstand stehen beim Levelaufstieg und in der Pause.

## [0.1.29] - 2026-12-25 23:02 UTC - Kantine als neues Stockwerk

### Neu
- Die Kantine, ein drittes Stockwerk mit 50 % mehr Gehalt. Du schaltest sie mit einem Sieg im Serverraum frei.
- In der Kantine rutschen du und deine Gegner auf Suppenpfützen, und rollende Tabletts treffen jeden auf ihrer Bahn.
- Die Kantinenchefin ist dort um 17 Uhr der Boss. Sie schlägt mit der Kelle zu und verschickt Suppenwellen mit Lücken zum Durchschlüpfen.
- Der Erfolg „Aufgegessen“ mit 300 € für den Sieg über die Kantinenchefin.

## [0.1.28] - 2026-12-25 22:53 UTC - „Was ist neu?“ im Spiel

### Neu
- „Was ist neu?“ auf dem Startbildschirm zeigt auf Deutsch und Englisch, was sich in jeder Version geändert hat.

## [0.1.25] - 2026-12-25 22:41 UTC - Neue Reihenfolge beim Freischalten

### Geändert
- Waffen werden in neuer Reihenfolge freigeschaltet: das Gummiband, wenn du eine Waffe beförderst, die Zimmerpflanze, wenn du den Tag im Großraumbüro überstehst, und der Schaumstoffblaster mit 500 erledigten Gegnern innerhalb einer Minute, aber erst nach dem ersten Sieg gegen den Chef.
- Figuren: Für Praktikantin, Buchhalterin und Barista musst du nur ihre Startwaffe befördern. Bei allen anderen musst du damit auch den Tag überstehen.
- Die Belohnungen von 100 € und 200 € für „Karriereleiter“ und „Endlich Feierabend“ gibt es jetzt für „Papierstau behoben“ und „Grüner Daumen“.
- Durch die neue Reihenfolge der Figuren ändert sich ab dem 1. Januar 2027, wer in der täglichen Schicht Dienst hat.
- Vorhandene Spielstände behalten alle Waffen und Figuren.

## [0.1.24] - 2026-12-25 22:41 UTC - Outfits und Böden

### Neu
- Acht Outfits, die du im Personalbüro von deinem Gehalt kaufen kannst, von der Krawatte um den Kopf bis zur Krone. Sie passen jeder Figur.
- Fünf Böden zum Kaufen, zum Beispiel Parkett, Rasen und Spielteppich. Einmal gekauft, lassen sie sich in jedem Stockwerk einzeln verlegen.
- Outfits und Böden ändern nur das Aussehen, deshalb sind sie auch in der täglichen Schicht zu sehen.

## [0.1.23] - 2026-12-25 22:40 UTC - Personalbüro mit vier Bereichen

### Geändert
- Das Personalbüro ist in vier Bereiche aufgeteilt: Team, Arbeitstag, Shop und Erfolge. Die Bereiche und „Einstempeln“ bleiben beim Scrollen sichtbar, und über „Einstempeln“ steht die aktuelle Auswahl.

## [0.1.22] - 2026-12-25 22:31 UTC - Hausmeister und Praktikantin ausgeglichen

### Geändert
- Hausmeister: 130 statt 150 Leben, und er steckt nicht mehr weniger Schaden ein.
- Praktikantin: 85 statt 75 Leben und 10 % mehr Erfahrung.

## [0.1.21] - 2026-12-25 22:30 UTC - Erfolg für den Serverraum

### Neu
- Neuer Erfolg „Update verschoben“ für einen Sieg im Serverraum, mit 250 € Belohnung. Frühere Siege dort wurden nicht gespeichert und zählen nicht.

## [0.1.20] - 2026-12-25 22:29 UTC - Waffen und Ausstattung getrennt

### Geändert
- Waffen und Ausstattung stehen unten links in zwei beschrifteten Gruppen: Waffen eckig und hell, Ausstattung rund und türkis.

## [0.1.19] - 2026-12-25 22:24 UTC - Schaumstoffblaster

### Neu
- Neue Waffe **Schaumstoffblaster**: feuert Salven in Laufrichtung, und die Pfeile prallen auf andere Gegner ab. Mit der neuen Ausstattung Ersatzmagazin lässt er sich zur Schaumstoff-Minigun befördern.
- Neue Figur Werkstudent, die mit dem Schaumstoffblaster startet.
- Der neue Erfolg „Stoßzeit“ (500 Gegner innerhalb einer Minute) schaltet Schaumstoffblaster und Ersatzmagazin frei. In der täglichen Schicht gibt es beide ab dem 1. Januar 2027.

### Geändert
- Für den Erfolg „Betriebsausflug“ brauchst du jetzt auch den Werkstudenten. Wer ihn schon hat, behält ihn.

## [0.1.18] - 2026-12-25 22:02 UTC - Serverschrank und Hacker

### Neu
- Zwei eigene Bosse für den Serverraum: Der **Serverschrank** (12:00 Uhr) setzt Kabel unter Strom, der **Hacker** (15:00 Uhr) teleportiert sich und vertauscht die Steuerung. Sie ersetzen dort Drucker und Meeting und zählen für dieselben Erfolge.

## [0.1.17] - 2026-12-25 21:55 UTC - Büroklammer-Dieb und Kopierer

### Neu
- **Büroklammer-Dieb** (ab 12:00 Uhr): sammelt Erfahrung vom Boden auf und rennt damit weg. Besiegst du ihn, bekommst du sie doppelt zurück.
- **Kopierer** (ab 13:00 Uhr): macht graue Kopien von Gegnern in der Nähe, höchstens sechs auf einmal. Sie verschwinden, wenn der Kopierer besiegt ist.

## [0.1.15] - 2026-12-25 20:54 UTC - Besser lesbare Texte

### Behoben
- Das Ergebnis der täglichen Schicht wird bei langem Text nicht mehr abgeschnitten.
- Auf Handys ragen Beschriftungen nicht mehr aus ihrer Spalte, und Level und Erledigte laufen nicht mehr unter die Uhr.
- Weißer Text auf Rot hat mehr Kontrast.

## [0.1.14] - 2026-12-25 20:40 UTC - Waffen zum Freischalten

### Neu
- Zwei Erfolge, die Waffen freischalten: „Massenabfertigung“ (300 Gegner in einer Runde) für den Bürostuhl und „Meeting vertagt“ (das Meeting besiegen) für die Rundmail.

### Geändert
- Bürostuhl und Rundmail sind nicht mehr von Anfang an verfügbar. Vorhandene Spielstände behalten beide.
- Solange eine dieser beiden Waffen gesperrt ist, sind Gegner je Waffe 20 % schwächer, damit die ersten Runden nicht schwerer werden. Die tägliche Schicht bleibt gleich.

## [0.1.10] - 2026-12-25 20:12 UTC - Fünf neue Figuren

### Neu
- Fünf neue Figuren: Buchhalterin (Locher), Barista (Verschütteter Kaffee), Abteilungsleiter (Laserpointer), Azubi (Gummiband) und Gärtnerin (Zimmerpflanze). In der täglichen Schicht sind sie ab dem 1. Januar 2027 dabei.
- Neuer Erfolg „Betriebsausflug“ für einen Sieg mit allen neun Figuren.
- Die Karten der Figuren zeigen Vorteile und Nachteile als Zahlen.

### Geändert
- Figuren werden durch Aufgaben mit ihrer Startwaffe freigeschaltet statt mit Geld. Schon gekaufte Figuren bleiben freigeschaltet.

## [0.1.9] - 2026-12-25 20:01 UTC - Installierbar und offline spielbar

### Neu
- Das Spiel lässt sich als App installieren und läuft dann auch ohne Netz. Eine neue Version unterbricht nie eine laufende Runde.

### Geändert
- Die Schriften gehören zum Spiel und kommen nicht mehr von Google Fonts.

## [0.1.8] - 2026-12-25 19:59 UTC - Fortschrittsbalken mit Bossen

### Neu
- Ein Fortschrittsbalken unter der Uhr zeigt, wie weit der Arbeitstag ist und wann die drei Bosse erscheinen. In den Überstunden läuft er bis zum nächsten Boss.

## [0.1.7] - 2026-12-25 19:55 UTC - Augen an der richtigen Stelle

### Behoben
- Bei Stromausfall sitzen die leuchtenden Augen genau auf den Augen der Gegner, in ihrer echten Größe.

## [0.1.6] - 2026-12-25 19:35 UTC - Englisch und ein neuer Name

### Neu
- Das Spiel gibt es auch auf Englisch. **DE** und **EN** auf dem Startbildschirm schalten die Sprache um, und die Wahl wird gespeichert.

### Geändert
- Das Spiel heißt jetzt überall „Feierabend: Cubicle Survivors“.

## [0.1.5] - 2026-12-25 19:05 UTC - Online spielbar

### Neu
- Das Spiel ist auf GitHub Pages veröffentlicht: <https://enr-beck.github.io/cubicle-survivors/>.

## [0.1.3] - 2026-12-25 18:47 UTC - Neue Namen für Spielstände

### Geändert
- Spielstände werden unter `cubicle-survivors-*` gespeichert. Ältere werden automatisch übernommen, die alte Kopie bleibt unverändert.
- Ereignisse und Upgrade-Angebote der täglichen Schicht haben sich durch die Umbenennung einmalig geändert.

## [0.1.0] - 2026-12-25 18:23 UTC - Erste Version

### Neu
- **Erste Version:** ein Survivors-Spiel im Büro für den Browser. Ein Arbeitstag dauert acht Minuten, mit einem Boss um 12:00, 15:00 und 17:00 Uhr und danach Überstunden.
- Vier Figuren, neun Waffen mit je einer Beförderung, passende Ausstattung und zwei Stockwerke: Großraumbüro und Serverraum.
- Drei Arten von Arbeitstagen, Zufallsereignisse, Erfolge und der Büro-Shop mit dauerhaften Upgrades.
- Tägliche Schicht mit gleichen Bedingungen für alle und einem Ergebnis zum Kopieren.
- Steuerung mit Tastatur und Touch.
