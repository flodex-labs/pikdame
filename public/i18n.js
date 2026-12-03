// public/i18n.js
// Zweisprachigkeit Deutsch/Englisch. Deutsch ist die Quellsprache (steht im
// HTML/Code), Englisch wird per Lookup übersetzt:
// - I18N_STATIC: exakte Übersetzungen für statische HTML-Texte, title-, aria-label- und
//   placeholder-Attribute (Blatt-Elemente werden beim Start automatisch
//   inventarisiert).
// - I18N_SERVER_PATTERNS: Muster für die dynamischen SERVER-Texte
//   (Spiel-Log, Fehlermeldungen). Der Server bleibt bewusst einsprachig -
//   verschiedene Spieler am selben Tisch können verschiedene Sprachen
//   nutzen, daher übersetzt jeder Client für sich. Unbekannte Texte bleiben
//   unübersetzt (Fallback Deutsch) statt kaputt zu gehen.
// - I18N_RULES_EN: die komplette englische Spielregeln-Ansicht.

window.I18N_STATIC = {
  // Settings sheet groups (index.html #settingsOverlay)
  'Sprache': 'Language', // #langBtn title until client.js names the target language
  'Optionen': 'Options',
  'Ton': 'Sound',
  'Darstellung': 'Display',
  'Allgemein': 'General',
  'Musikstück': 'Track',
  'Groß': 'Large',
  'Sehr groß': 'Extra large',
  'Alle am Tisch sehen ihn': 'Everyone at the table sees it',
  'Kurze Bedien-Tipps am Tisch': 'Short how-to tips at the table',
  'Zeigt, ob die oberste Ablagekarte passt': 'Shows whether the top discard fits',
  'Grüne Rahmen an passenden Auslagen': 'Green frames on melds your card fits',
  'Züge der Mitspieler': "Other players' moves",
  'Ihre Karten fliegen über den Tisch': 'Their cards fly across the table',
  'Eigene Auslage': 'Your own melds',
  'Deine Karten gleiten in die Auslage': 'Your cards glide into your melds',
  'Zuglicht': 'Turn light',
  'Ein Lichtschein zeigt, wer am Zug ist': 'A soft light shows whose turn it is',
  'Rundenwette': 'Round bet',
  'Wer wird mit der Pik Dame erwischt?': 'Who gets caught with the Queen of Spades?',
  'Boss-Effekte': 'Boss effects',
  'Haustier': 'Pet',
  'Liegt bei dir am Tisch': 'Lies beside you at the table',
  'Keins': 'None',
  'Katze': 'Cat',
  'Haustiere am Tisch': 'Pets at the table',
  'Zeigt dein Haustier neben den Stapeln': 'Shows your pet beside the piles',
  'Auftritt und Treffer im Kartenhaus': 'Entrance and hits in the House of Cards',
  'Punkteverlauf zeichnen': 'Draw the score history',
  'Die Linien bauen sich am Spielende auf': 'The lines build up when the match ends',
  'Kurze Sätze der Bots, selten': 'Rare short lines from the bots',
  'Vorspann': 'Intro',
  'Antippen überspringt ihn': 'Tap to skip it',
  'Nur für die Fehlersuche': 'For troubleshooting only',
  'Alles hier gilt nur für dieses Gerät – außer Siegesjubel und Haustier: Die gehören zu deinem Konto.':
    'Everything here applies to this device only – except the victory celebration and the pet, which belong to your account.',
  // At the table only: "Dieser Tisch" (house rules read-only) and the tutorial switch
  'Dieser Tisch': 'This table',
  'Über 1000 Punkte zum Gewinnen': 'More than 1000 points to win',
  'Zeigt dir Schritt für Schritt den nächsten Zug': 'Shows you the next move, step by step',
  // Abheben (interaktiver Rundenstart)
  'Abheben': 'Cutting the deck',
  'Wähle, wo du das frisch gemischte Deck abhebst. Liegen dort Pik Dame oder Joker, gehören sie sofort dir! Verteilt wird ab der Abhebestelle; der abgehobene Packen kommt danach zurück in den Nachziehstapel.':
    'Choose where to cut the freshly shuffled deck. If the Queen of Spades or a joker sits at the cut, it is yours immediately! Dealing starts at the cut spot; the lifted packet then returns to the draw pile.',
  'Hier abheben': 'Cut here',
  'Zurücklegen': 'Put back',
  'Aufnahme zurücklegen': 'Put the pile take back',
  'Rückgängig': 'Undo',
  // Lobby
  'Das Familien-Rommé – online mit Freunden & Bots': 'The family rummy – online with friends & bots',
  'Neues Spiel erstellen': 'Create a new game',
  // One game at a time: home dialog + the sheet that asks to give up the open game
  'Zum Startbildschirm?': 'Back to the start screen?',
  'Du verlässt den Tisch. Kommst du nicht bald zurück, übernimmt ein Bot deinen Platz - mit dem Spiel-Code kannst du jederzeit wieder einsteigen.':
    'You leave the table. If you do not come back soon, a bot takes your seat - with the game code you can rejoin at any time.',
  'Das Spiel bleibt offen. Ein neues kannst du erst starten, wenn du dieses aufgibst.': 'The game stays open. You can only start a new one after giving this one up.',
  'Das Tutorial wartet kurz auf dich – danach beginnt es von vorn.': 'The tutorial waits for you briefly - after that it starts over.',
  'Die Challenge wartet bis Mitternacht auf dich – unter „Aufgaben“ geht es weiter.': 'The challenge waits for you until midnight - continue it under "Tasks".',
  'Tisch verlassen': 'Leave the table',
  'Du hast noch ein laufendes Spiel': 'You still have a game running',
  'Weiterspielen': 'Keep playing',
  'Zug-Timer': 'Turn timer',
  'Spielhilfen': 'Play aids',
  'Spiel-Tipps': 'Game tips',
  'Ablage-Hinweis': 'Discard hint',
  'Anlege-Hinweis': 'Lay-off hint',
  'Bot-Tempo': 'Bot speed',
  'Schnell': 'Fast',
  'Normal': 'Normal',
  'Gemütlich': 'Relaxed',
  'Bot-Stärke': 'Bot strength',
  'Ergebnis teilen': 'Share result',
  'Leicht': 'Easy',
  'Mittel': 'Medium',
  'Schwer': 'Hard',
  'Zen': 'Zen',
  'Gemischt': 'Mixed',
  'Challenge': 'Challenge',
  'Tutorial': 'Tutorial',
  // "2 gegen 2": the start-screen tile, the lobby mode and the team switch
  '2 gegen 2': '2 vs 2',
  'Tisch für zwei Teams öffnen – Freunde einladen, Bots füllen auf': 'Open a table for two teams – invite friends, bots fill the rest',
  'Team wechseln': 'Switch team',
  'Bei „2 gegen 2“ spielen alle Bots auf derselben Stufe, Zen so stark wie Schwer.': 'In "2 vs 2" every bot plays the same level, Zen as strong as Hard.',
  'Konto': 'Account',
  'Tages-Challenge': 'Daily challenge',
  'Heute spielen alle Spieler weltweit exakt dasselbe Kartendeck – gegen dieselben drei Bots. Wer holt die meisten Punkte aus den gleichen Karten?': 'Today every player worldwide gets the exact same deck – against the same three bots. Who squeezes the most points out of identical cards?',
  'Ein Versuch pro Tag: Dein Ergebnis kommt mit deinem Spielernamen in die Bestenliste (7 Tage sichtbar).': 'One attempt per day: your result enters the leaderboard under your player name (visible for 7 days).',
  'Heute hast du die Challenge schon gespielt – morgen gibt es ein neues Deck.': 'You already played today\u2019s challenge – a new deck comes tomorrow.',
  'Bot-Sprüche': 'Bot lines',
  'Heute führt:': 'Today\u2019s leader:',
  "Los geht's!": "Let\u2019s go!",
  'Aus': 'Off',
  '30 Sekunden': '30 seconds',
  '60 Sekunden': '60 seconds',
  '90 Sekunden': '90 seconds',
  'oder einem Spiel beitreten': 'or join a game',
  'Beitreten': 'Join',
  'Weiter': 'Continue',
  'Dein Name': 'Your name',
  'Spiel-Code': 'Game code',
  'Spiel-Code – zum Mitspielen weitergeben': 'Game code – share it to let others join',
  'Teilen': 'Share',
  'QR-Code': 'QR code',
  'Sitzordnung & Geber': 'Seating & dealer',
  'Zum Umsortieren am Griff ziehen. Der Stern legt den Geber der ersten Runde fest.': 'Drag the handle to reorder. The star sets the dealer of the first round.',
  'Spieleranzahl': 'Number of players',
  'Fehlende Plätze werden mit Bots aufgefüllt.': 'Empty seats are filled with bots.',
  'Hausregeln': 'House rules',
  'Tagesziele': 'Daily goals',
  'Aufgaben': 'Tasks',
  'Hand aus zählt doppelt': 'Going out in one turn counts double',
  'Gemischt – pro Bot am Sitz eingestellt': 'Mixed – set per bot at the seat',
  'Nur der Organisator kann Spieleranzahl, Sitzordnung und Hausregeln ändern.': 'Only the organizer can change the number of players, the seating and the house rules.',
  'Namen ändern': 'Change name',
  'Spiel pausiert': 'Game paused',
  'Das Spiel ist pausiert. Es geht weiter, sobald alle zustimmen.': 'The game is paused. It continues once everyone agrees.',
  'Fortsetzen': 'Resume',
  'Über 1000 Punkte zum Gewinnen (genau 1000 reicht nicht)': 'More than 1000 points to win (exactly 1000 is not enough)',
  'Spiel starten': 'Start game',
  'Fortschritt': 'Progress',
  'Diese Woche:': 'This week:',
  'Gewertet werden deine besten fünf Tage der laufenden Woche.': 'Your best five days of the current week count.',
  'Du vs. Top 5 (14 Tage)': 'You vs. top 5 (14 days)',
  'Dein Fortschritt': 'Your progress',
  'Abgehakt wird ein Punkt, sobald du ihn erledigt oder mit „Weiter“ bestätigt hast. Bonus-Punkte hängen an einer seltenen Spielsituation.':
    'A step is ticked once you have done it or confirmed it with “Continue”. Bonus steps depend on a rare table situation.',
  'Fortschritt anzeigen': 'Show progress',
  'Überspringen': 'Skip',
  'Tutorial-Hinweise': 'Tutorial hints',
  'Tutorial geschafft': 'Tutorial complete',
  'Das kannst du jetzt:': 'You can now:',
  'Sätze und Folgen ab drei Karten auslegen': 'Meld sets and runs of three or more cards',
  'Die Pik Dame auslegen: +100 statt −100': 'Meld the queen of spades: +100 instead of −100',
  'Ausmachen mit der letzten Karte': 'Go out with your last card',
  'Gegen Bots spielen': 'Play against bots',
  'Freunde einladen': 'Invite friends',
  'Erscheinungsbild': 'Appearance',
  'Spielverlauf': 'Game log',
  'Anzeigegröße': 'Display size',
  'Kartenrücken': 'Card back',
  'Tischmotiv': 'Table motif',
  'Siegesjubel': 'Victory celebration',
  'Standard': 'Standard',
  'Katzen-Konfetti': 'Cat confetti',
  'Feuerwerk': 'Fireworks',
  'Kartenfächer': 'Card fan',
  'Goldene Pik Dame': 'Golden queen of spades',
  'Vorschau': 'Preview',
  'Debug-Ansicht': 'Debug view',
  'Nächste Debug-Seite': 'Next debug page',
  'Debug-Bericht kopieren': 'Copy the debug report',
  'Debug-Werte ein- oder ausklappen': 'Fold or unfold the debug values',
  'Schließen': 'Close',
  'Omas Küchentisch': "Grandma's kitchen table",
  'Zurück zum Hauptmenü': 'Back to main menu',
  'Hauptmenü': 'Main menu',
  'Zum Hauptmenü': 'Main menu',
  'Spielregeln': 'How to play',
  'Statistik': 'Statistics',
  'Regeln': 'Rules',
  'Mehr': 'More',
  'Spielmodi': 'Game modes',
  'Spielmodus': 'Game mode',
  'Spieleranzahl wählen': 'Choose number of players',
  'Weitere Bereiche': 'More sections',
  'GitHub': 'GitHub',
  'Zum Startbildschirm': 'To the start screen',
  'Pause (alle müssen zustimmen)': 'Pause (everyone must agree)',
  'Pause': 'Pause',
  'Fortschritt bis 1000 Punkte': 'Progress to 1000 points',
  'Karten auf deiner Hand': 'Cards in your hand',
  'Tick tack...': 'Tick tock...',
  'Name des Stammtischs': 'Name of the regulars table',
  'Erscheinungsbild wählen': 'Choose appearance',
  'Bordeaux': 'Bordeaux',
  'Abhebe-Position': 'Cut position',
  'Pik Dame': 'Pik Dame',
  'Ich': 'Me',
  'Bestenliste': 'Leaderboard',
  'Partien': 'Games',
  'Impressum & Datenschutz': 'Legal notice & privacy',
  'Verbinde...': 'Connecting...',
  // Konto
  'Partie-Rückblick': 'Game replay',
  'Konto': 'Account',
  'Anmelden': 'Sign in',
  'Registrieren': 'Register',
  'Abmelden': 'Sign out',
  'Admin-Bereich': 'Admin area',
  'Benutzername oder E-Mail': 'Username or e-mail',
  'Passwort': 'Password',
  'Benutzername (2-24 Zeichen)': 'Username (2-24 characters)',
  'E-Mail-Adresse': 'E-mail address',
  'Mit Passkey anmelden': 'Sign in with a passkey',
  'Anmelde-Link per E-Mail': 'E-mail me a sign-in link',
  '6-stelliger Code': '6-digit code',
  'Bestätigen': 'Confirm',
  'Neuen Code senden': 'Send a new code',
  'Andere Adresse': 'Different address',
  'E-Mail bestätigt': 'E-mail confirmed',
  'Wie willst du dich künftig anmelden?': 'How do you want to sign in from now on?',
  'Passkey anlegen': 'Create a passkey',
  'Anmeldewege': 'Sign-in methods',
  'Passkey hinzufügen': 'Add a passkey',
  'Passwort festlegen': 'Set a password',
  'Passwort entfernen': 'Remove password',
  'Neues Passwort (mind. 8 Zeichen)': 'New password (min. 8 characters)',
  'Passwort speichern': 'Save password',
  'Dein Fortschritt (Statistik, Erfolge, Siegesserien) bleibt mit einem Konto dauerhaft erhalten - und niemand sonst kann deinen Namen verwenden.': 'With an account your progress (statistics, achievements, streaks) is kept permanently - and nobody else can use your name.',

  // Topbar / Spielfeld
  'Nachziehen': 'Draw',
  'Ablage': 'Discard',
  'Auslegen': 'Meld',
  'Abwerfen': 'Discard card',
  'Auswahl löschen': 'Clear selection',
  'Spiel aufgeben': 'Forfeit game',

  // Titles (Attribute)
  'Ablagestapel ansehen': 'View discard pile',
  'Deine Gesamtpunkte': 'Your total score',
  'Karten ein-/ausblenden': 'Show/hide cards',
  'Reaktion senden': 'Send a reaction',
  'Sortierung umschalten': 'Toggle sorting',
  'Vollbild': 'Fullscreen',
  'Was ist neu?': "What's new?",
  'Spieltisch': 'Table',
  'Nacht': 'Night',
  'Herzdame': 'Queen of hearts',
  'Filz': 'Felt',

  // Overlays
  'Zum Mitspielen scannen': 'Scan to join',
  'Mit der Kamera scannen – der Spiel-Code wird automatisch übernommen.': 'Scan with your camera – the game code is filled in automatically.',
  'Wirklich abwerfen?': 'Really discard?',
  'Ja, abwerfen': 'Yes, discard',
  'Spiel aufgeben?': 'Forfeit the game?',
  'Die Partie endet nur, wenn ALLE aktiven Spieler zustimmen - dann wird das Spiel sofort abgebrochen (kein Sieger, keine Wertung).': 'The match only ends if ALL active players agree - then the game is aborted immediately (no winner, not recorded).',
  'Ja, aufgeben': 'Yes, forfeit',
  'Abbrechen': 'Cancel',
  'Oberste Karte zuerst – alle Karten wurden offen abgelegt.': 'Top card first – every card was discarded face up.',
  'Was soll der Joker sein?': 'What should the joker represent?',
  'Mehrere Kombinationen sind möglich – bitte wählen.': 'Several combinations are possible – please choose.',
  'Über alle Partien auf diesem Server (nach Spielernamen).': 'Across all games on this server (by player name).',
  'Schließen': 'Close',
  'Spielverlauf exportieren': 'Export game history',
  'Rundenende': 'End of round',

  // Themes-Zeile etc.
  'Soundeffekte & Vibration': 'Sound effects & vibration',
  // Background music ('Mittel' and 'Aus' exist above)
  'Musik': 'Music',
  'Leise': 'Quiet',
  'Laut': 'Loud',
  'Wechselnd': 'Shuffle',
  'Kaffeehaus': 'Coffee house',
  'Lounge-Bossa': 'Lounge bossa',
  'Kätzchen': 'Kitten',
  // Stammtisch
  'Stammtisch': 'Regulars table',
  'Stammtisch gründen': 'Found a regulars table',
  'Ein fester Tisch für deine Runde: ein Code für immer, eine Bilanz über alle Partien und eine Revanche-Serie (Best of 3). Wer den Code kennt, landet immer am aktuellen Tisch.': 'A permanent table for your group: one code forever, a record across all matches and a rematch series (best of 3). Whoever holds the code always lands at the current table.',
  'Gründen & Tisch eröffnen': 'Found it & open the table',
  'Meine Stammtische': 'My regulars tables',
  'Zum Gründen und für die Liste deiner Stammtische brauchst du ein Konto. Mitspielen per Code geht auch ohne.': 'Founding a table and listing your tables needs an account. Playing via a code works without one.',
  'Du hast schon einen Code? Gib ihn einfach oben bei „Beitreten“ ein.': 'Already have a code? Just enter it under "Join" above.',
  'Platz nehmen': 'Take a seat',
  // Tagesrätsel
  'Tagesrätsel': 'Daily puzzle',
  'Vorheriger Tag': 'Previous day',
  'Nächster Tag': 'Next day',
  'Prüfen': 'Check',
  'Lösung zeigen': 'Show solution',
  // Kartenhaus (monthly tower)
  'Kartenhaus': 'House of Cards',
  'Gestrichelte Kante: ab Etage 11 mit Sonderregel': 'Dashed edge: a special rule from floor 11',
  'So funktioniert das Kartenhaus': 'How the House of Cards works',
  'Frühere Monate': 'Earlier months',
  'Die Etage wartet kurz auf dich – danach endet sie ohne Sterne.': 'The floor waits for you briefly - after that it ends without stars.',
  // Kartenhaus at the table: the start card's button
  'Los': 'Go',
  // ... the way back to a hidden floor card ("Optionen" › "Dieser Tisch"), and its sheet's button
  'Kartenhaus-Etage': 'House of Cards floor',
  'Anzeigen': 'Show',
  'Am Tisch anzeigen': 'Show at the table',
  // Year review (December) + its mail
  'Dein Jahr': 'Your year',
  'Dein Pik-Dame-Jahr': 'Your Pik Dame year',
  'Vorherige Karte': 'Previous card',
  'Nächste Karte': 'Next card',
  'Als Bild teilen': 'Share as image',
  'E-Mails': 'E-mails',
  'Jahresrückblick per E-Mail': 'Year review by e-mail',
  'Einmal im Jahr, Ende Dezember: deine Partien, Siege und geretteten Pik Damen. Abbestellen jederzeit hier oder über den Link in jeder Mail.':
    'Once a year, at the end of December: your games, wins and rescued queens of spades. Unsubscribe any time here or via the link in every mail.',
};

// Muster für Server-Texte (Log + Fehler). Reihenfolge: speziell vor generisch.
// $1..$n = Capture-Groups.
window.I18N_SERVER_PATTERNS = [
  // --- Log ---
  [/^Runde (\d+) gestartet\. Geber: (.+)\.$/, 'Round $1 started. Dealer: $2.'],
  [/^Die heutige Tages-Challenge hast du schon gespielt - morgen gibt es ein neues Deck\.$/, 'You already played today\u2019s challenge - a new deck comes tomorrow.'],
  [/^Deine Tages-Challenge von heute läuft noch - weiter geht es auf dem Gerät, auf dem du sie begonnen hast\.$/, 'Your daily challenge of today is still running - continue it on the device you started it on.'],
  [/^In der Tages-Challenge gibt es nur einen Versuch pro Tag\.$/, 'The daily challenge allows one attempt per day.'],
  [/^Die Tages-Challenge ist gerade nicht erreichbar - bitte versuch es gleich noch einmal\.$/, 'The daily challenge is unavailable right now - please try again in a moment.'],
  [/^Pausiert - die Tages-Challenge wartet bis Mitternacht auf dich\.$/, 'Paused - the daily challenge waits for you until midnight (German time).'],
  [/^Pausiert - das Spiel wartet (\d+) Minuten auf dich\.$/, 'Paused - the game waits $1 minutes for you.'],
  [/^Pausiert - das Spiel wartet 90 Sekunden auf dich\.$/, 'Paused - the game waits 90 seconds for you.'],
  [/^Nicht zurückgekehrt - das Spiel wurde ohne Wertung abgebrochen\.$/, 'Did not return - the game was abandoned without scoring.'],
  [/^🍀 Glücksgriff beim Abheben! (.+?) nimmt vor dem Verteilen sofort auf die Hand: (.+)\.$/, '🍀 Lucky cut! $1 takes straight into hand before dealing: $2.'],
  [/^Runde (\d+): (.+?) hebt ab …$/, 'Round $1: $2 is cutting the deck …'],
  [/^(.+?) hebt ab\.$/, '$1 cuts the deck.'],
  [/^Automatisch abgehoben \(Zeit abgelaufen\)\.$/, 'Auto-cut (time expired).'],
  [/^Automatisch abgehoben \(Spieler getrennt\)\.$/, 'Auto-cut (player disconnected).'],
  [/^Automatisch abgehoben \(Server-Neustart\)\.$/, 'Auto-cut (server restart).'],
  [/^(.+?) legt die Ablagekarte zurück und zieht neu\.$/, '$1 puts the discard card back and draws again.'],
  [/^(.+?) hat die Lobby verlassen\.$/, '$1 left the lobby.'],
  [/^(.+) übernimmt den Platz von (.+)\.$/, '$1 takes over $2\'s seat.'],
  [/^Dieser Platz wird inzwischen von jemand anderem gespielt\.$/, 'Someone else plays this seat now.'],
  [/^Automatisch abgehoben \(Spieler hat das Spiel verlassen\)\.$/, 'Auto-cut (a player left the game).'],
  [/^(.+?) hat das Spiel verlassen - ein Bot spielt weiter\.$/, '$1 left the game - a bot plays on.'],
  [/^(.+?) hat aufgegeben - die Partie endet ohne Wertung\.$/, '$1 gave up - the match ends unscored.'],
  [/^Du hast dieses Spiel aufgegeben - ein Bot spielt deinen Platz zu Ende\.$/, 'You gave up this game - a bot plays your seat to the end.'],
  [/^Verlassen geht nur in der Lobby - im Spiel: Haus oben links › „Spiel aufgeben“\.$/, 'Leaving is only possible in the lobby - in a game: house icon top left › "Forfeit game".'],
  [/^Du sitzt nicht an diesem Tisch\.$/, 'You are not seated at this table.'],
  [/^(.+?) zieht eine Karte vom Stapel\.$/, '$1 draws a card from the pile.'],
  [/^(.+?) nimmt die oberste Ablagekarte \((.+?)\) - sie muss sofort gelegt werden, danach folgt der Rest des Stapels\.$/, '$1 takes the top discard ($2) – it must be melded immediately, then the rest of the pile follows.'],
  [/^(.+?) nimmt die restlichen (\d+) Karten des Ablagestapels auf\.$/, '$1 picks up the remaining $2 cards of the discard pile.'],
  [/^(.+?) legt eine neue Satz-Auslage aus\.$/, '$1 lays down a new set.'],
  [/^(.+?) legt eine neue Folge-Auslage aus\.$/, '$1 lays down a new run.'],
  [/^(.+?) erweitert den eigenen Satz um (\d+) Karten\.$/, '$1 extends their own set by $2 cards.'],
  [/^(.+?) nimmt die letzte Auslage zurück\.$/, '$1 takes back their last meld action.'],
  [/^In diesem Zug gibt es nichts zurückzunehmen\.$/, 'There is nothing to take back in this turn.'],
  [/^Zum Ausmachen musst du deine letzte Karte abwerfen - lege die aufgenommene Karte so aus, dass eine Handkarte übrig bleibt\.$/, 'To go out you must discard your last card - lay the picked-up card so that one hand card remains.'],
  [/^(.+?) legt (.+?) an eine Auslage an\.$/, '$1 adds $2 to a meld.'],
  [/^(.+?) tauscht (.+?) gegen einen Joker in einer Auslage\. Der Joker scheidet aus dem Spiel aus\.$/, '$1 swaps $2 for a joker in a meld. The joker is permanently out of the game.'],
  [/^(.+?) wirft (.+?) ab\.$/, '$1 discards $2.'],
  [/^(.+?) hat alle Karten ausgelegt - Runde endet!$/, '$1 has melded all cards – the round ends!'],
  [/^(.+?) legt die letzte Karte verdeckt ab und beendet die Runde!$/, '$1 discards the last card face down and ends the round!'],
  [/^(.+?) möchte das Spiel aufgeben \((\d+\/\d+)\)\.$/, '$1 wants to forfeit the game ($2).'],
  [/^🏳️ Spiel einvernehmlich aufgegeben.*$/, '🏳️ Game forfeited by mutual agreement - everyone agreed. Match over.'],
  [/^Hand aus! Die komplette Rundenwertung wird verdoppelt\.$/, 'Out in one! The entire round score is doubled.'],
  [/^Hand aus! (.+) hat die komplette Hand in einem Zug ausgelegt\.$/, 'Out in one! $1 laid down the entire hand in a single turn.'],
  [/^Gleichstand bei (\d+) Punkten \((.+)\) - es wird eine weitere Runde gespielt\.$/, 'Tied at $1 points ($2) - one more round is played.'],
  [/^Spiel beendet! Gewinner: (.+)$/, 'Game over! Winner: $1'],
  [/^Rundenwertung: (.+)$/, 'Round scores: $1'],
  [/^⚠️ Endspurt! (.+?) steht bei (\d+) Punkten - ab (\d+) endet das Spiel\.$/, '⚠️ Final stretch! $1 is at $2 points - the game ends at $3.'],
  [/^⚠️ Endspurt! (.+?) steht bei (\d+) Punkten - über (\d+) endet das Spiel\.$/, '⚠️ Final stretch! $1 is at $2 points - the game ends above $3.'],
  [/^Nachziehstapel leer und die Ablagekarte passt nicht - die Runde endet und wird gewertet\.$/, 'Draw pile empty and the discard card does not fit - the round ends and is scored.'],
  [/^Der Nachziehstapel ist leer - du kannst aber die oberste Ablagekarte aufnehmen\.$/, 'The draw pile is empty - but you can pick up the top discard card.'],
  [/^(.+?) ist beigetreten\.$/, '$1 joined.'],
  [/^(.+?) hat die Verbindung verloren - ein Bot übernimmt vorerst\.$/, '$1 lost connection – a bot takes over for now.'],
  [/^(.+?) ist wieder da und übernimmt von seinem Bot\.$/, '$1 is back and takes over from the bot.'],
  // --- Options-Labels (Joker-/Anlege-Auswahl) ---
  [/^oben anlegen als (.+)$/, 'add on top as $1'],
  [/^unten anlegen als (.+)$/, 'add below as $1'],
  [/^als (.+)$/, 'as $1'],
  [/^Satz: (\d+)x (.+)$/, 'Set: $1x $2'],
  [/^Folge: (.+)$/, 'Run: $1'],
  [/^Anlegen$/, 'Add'],
  // --- Fehler ---
  // Konto-Fehler (kommen per HTTP-API oder als Join-Fehler)
  [/^Dieser Name gehört zu einem registrierten Konto - bitte zuerst anmelden, um ihn zu verwenden\.$/, 'This name belongs to a registered account - please sign in first to use it.'],
  [/^Der Benutzername muss 2-24 Zeichen lang sein \(Buchstaben, Zahlen, Leer-, Binde-, Unterstrich, Punkt\)\.$/, 'The username must be 2-24 characters (letters, digits, space, dash, underscore, dot).'],
  [/^Bitte eine gültige E-Mail-Adresse angeben\.$/, 'Please enter a valid e-mail address.'],
  [/^Das Passwort muss mindestens 8 Zeichen lang sein\.$/, 'The password must be at least 8 characters long.'],
  [/^Benutzername oder E-Mail ist bereits registriert\.$/, 'Username or e-mail is already registered.'],
  [/^Benutzername\/E-Mail oder Passwort ist falsch\.$/, 'Username/e-mail or password is incorrect.'],
  [/^Bitte zuerst die E-Mail-Adresse bestätigen \(Link in der Mail\)\.$/, 'Please confirm your e-mail address first (link in the mail).'],
  [/^Ungültiger oder bereits verwendeter Bestätigungslink\.$/, 'Invalid or already used confirmation link.'],
  [/^Zu viele Anfragen - bitte kurz warten\.$/, 'Too many requests - please wait a moment.'],
  // Passkeys + sign-in link
  [/^Passkeys sind auf diesem Server nicht verfügbar\.$/, 'Passkeys are not available on this server.'],
  [/^Die Passkey-Anfrage ist abgelaufen - bitte noch einmal versuchen\.$/, 'The passkey request expired - please try again.'],
  [/^Der Passkey konnte nicht geprüft werden\.$/, 'The passkey could not be verified.'],
  [/^Dieser Passkey ist hier nicht \(mehr\) registriert\.$/, 'This passkey is not (or no longer) registered here.'],
  [/^Dieser Passkey ist bereits gespeichert\.$/, 'This passkey is already saved.'],
  [/^Die Passkey-Anfrage gehört zu einem anderen Konto\.$/, 'The passkey request belongs to another account.'],
  [/^Passkey nicht gefunden\.$/, 'Passkey not found.'],
  [/^Das ist dein letzter Anmeldeweg - lege zuerst ein Passwort oder einen weiteren Passkey an\.$/, 'This is your last way to sign in - add a password or another passkey first.'],
  [/^Ohne Passkey kann das Passwort nicht entfernt werden - es ist sonst dein letzter Anmeldeweg\.$/, 'Without a passkey the password cannot be removed - it would be your last way to sign in.'],
  [/^Nicht angemeldet\.$/, 'Not signed in.'],
  [/^Bitte Benutzername oder E-Mail-Adresse angeben\.$/, 'Please enter your username or e-mail address.'],
  [/^Dieser Anmelde-Link ist ungültig oder wurde schon benutzt\.$/, 'This sign-in link is invalid or has already been used.'],
  [/^Dieser Anmelde-Link ist abgelaufen - bitte einen neuen anfordern\.$/, 'This sign-in link has expired - please request a new one.'],
  [/^Der Code stimmt nicht\.$/, 'That code is not correct.'],
  [/^Der Code ist abgelaufen - bitte einen neuen anfordern\.$/, 'The code has expired - please request a new one.'],
  [/^Höchstens 3 neue Codes in 15 Minuten - bitte kurz warten\.$/, 'At most 3 new codes per 15 minutes - please wait a moment.'],
  [/^Benutzer nicht gefunden\.$/, 'User not found.'],
  [/^Lange Zeit keine neue Auslage - die Runde endet unentschieden\.$/, 'No new melds for a long time - the round ends in a draw.'],
  [/^(.+) ist getrennt - kehrt (.+) nicht zurück, übernimmt gleich ein Bot\.$/, '$1 is disconnected - if $2 does not return, a bot will take over shortly.'],
  [/^Joker bitte einzeln anlegen \(der Platz will gewählt sein\)\.$/, 'Please lay off jokers one at a time (their slot needs choosing).'],
  [/^Nicht alle gewählten Karten passen zusammen an diese Auslage\.$/, 'Not all selected cards fit onto this meld together.'],
  [/^Diese Kombination bitte einzeln anlegen\.$/, 'Please lay off this combination one card at a time.'],
  [/^Keine Karten gewählt\.$/, 'No cards selected.'],
  [/^Dieser Platz ist geschützt - er gehört einem anderen Gerät\.$/, 'This seat is protected - it belongs to another device.'],
  [/^⏰ Zeit abgelaufen - der Zug von (.+) wird automatisch zu Ende gespielt\.$/, "⏰ Time is up - $1's turn is finished automatically."],
  [/^(.+) ist bereit\.$/, '$1 is ready.'],
  [/^(.+) ist doch noch nicht bereit\.$/, '$1 is not ready after all.'],
  [/^Noch nicht alle bereit \((\d+)\/(\d+)\)\.$/, 'Not everyone is ready yet ($1/$2).'],
  [/^Für deine Stammtische brauchst du ein Konto - bitte zuerst anmelden\.$/, 'Your regulars tables need an account - please sign in first.'],
  [/^Lieblingsabzeichen gibt es nur mit Konto - bitte zuerst anmelden\.$/, 'Favourite badges need an account - please sign in first.'],
  [/^Höchstens 3 Lieblingsabzeichen\.$/, 'At most 3 favourite badges.'],
  [/^Nur verdiente Abzeichen können Lieblingsabzeichen sein\.$/, 'Only earned badges can be favourites.'],
  [/^Profil nicht gefunden\.$/, 'Profile not found.'],
  [/^Ungültige Auswahl\.$/, 'Invalid selection.'],
  [/^Diesen Stammtisch gibt es nicht \(mehr\)\.$/, 'This regulars table does not exist (any more).'],
  [/^Der Stammtisch ist gerade nicht erreichbar - bitte versuch es gleich noch einmal\.$/, 'The regulars table is unavailable right now - please try again in a moment.'],
  [/^Nur wer den Stammtisch gegründet hat, kann ihn löschen\.$/, 'Only the founder can delete this regulars table.'],
  [/^Du bist an diesem Stammtisch nicht eingetragen\.$/, 'You are not a member of this regulars table.'],
  [/^Als Gründer kannst du den Stammtisch nur löschen, nicht verlassen\.$/, 'As the founder you can only delete the table, not leave it.'],
  [/^Am Stammtisch braucht es mindestens (\d+) Spieler - teile den Code, damit jemand dazukommt\.$/, 'A regulars table needs at least $1 players - share the code so someone can join.'],
  [/^Bereitschaft gibt es nur in der Lobby\.$/, 'Readiness only exists in the lobby.'],
  [/^Nur Mitspieler am Tisch können sich bereit melden\.$/, 'Only players at the table can mark themselves ready.'],
  [/^Zu viele Aktionen - bitte kurz durchatmen\.$/, 'Too many actions - please take a breath.'],
  [/^Dieses Emote gibt es ab Stufe (\d+)\.$/, 'This reaction unlocks at level $1.'],
  [/^Den Siegesjubel wählst du mit deinem Konto - bitte zuerst anmelden\.$/, 'Pick your victory celebration with your account - please sign in first.'],
  [/^Diesen Siegesjubel gibt es ab Stufe (\d+)\.$/, 'This victory celebration unlocks at level $1.'],
  [/^Diesen Siegesjubel gibt es nicht\.$/, 'This victory celebration does not exist.'],
  [/^Dein Haustier wählst du mit deinem Konto - bitte zuerst anmelden\.$/, 'Pick your pet with your account - please sign in first.'],
  [/^Dieses Haustier gibt es ab Stufe (\d+)\.$/, 'This pet unlocks at level $1.'],
  [/^Dieses Haustier gibt es nicht\.$/, 'This pet does not exist.'],
  [/^(.+) stellt (.+) auf Leicht\.$/, '$1 sets $2 to Easy.'],
  [/^(.+) stellt (.+) auf Mittel\.$/, '$1 sets $2 to Medium.'],
  [/^(.+) stellt (.+) auf Schwer\.$/, '$1 sets $2 to Hard.'],
  [/^(.+) stellt (.+) auf Zen\.$/, '$1 sets $2 to Zen.'],
  [/^Zum Ausmachen musst du deine letzte Karte abwerfen - mindestens eine Handkarte muss übrig bleiben\.$/, 'To go out you must discard your last card - at least one hand card has to remain.'],
  [/^Du bist nicht am Zug\.$/, "It's not your turn."],
  [/^Du hast bereits gezogen\.$/, 'You have already drawn.'],
  [/^Du musst zuerst eine Karte ziehen\.$/, 'You must draw a card first.'],
  [/^Es läuft gerade keine Runde\.$/, 'No round is in progress.'],
  [/^Ablagestapel ist leer\.$/, 'The discard pile is empty.'],
  [/^Auslage nicht gefunden\.$/, 'Meld not found.'],
  [/^Spieler nicht gefunden\.$/, 'Player not found.'],
  [/^Karte nicht in der Hand gefunden\.$/, 'Card not found in your hand.'],
  [/^Karte\(n\) nicht in der Hand gefunden\.$/, 'Card(s) not found in your hand.'],
  [/^Hier ist genau eine Auslage gefragt\.$/, 'This puzzle asks for exactly one meld.'],
  [/^Jede Karte darf nur in einer Auslage liegen\.$/, 'Each card can only be in one meld.'],
  [/^Mindestens eine Karte muss zum Abwerfen übrig bleiben\.$/, 'At least one card has to stay for the discard.'],
  [/^Karte passt nicht an diese Auslage\.$/, "This card doesn't fit this meld."],
  [/^Diese Karte passt nicht auf einen Joker in dieser Auslage\.$/, "This card doesn't match a joker in this meld."],
  [/^Diese Kombination ergibt keinen gültigen Satz oder keine gültige Folge\.$/, 'This combination is neither a valid set nor a valid run.'],
  [/^Die aufgenommene Ablagekarte muss SOFORT gelegt werden, bevor etwas anderes passiert\.$/, 'The picked-up discard must be melded IMMEDIATELY before anything else.'],
  [/^Die aufgenommene Ablagekarte muss zuerst in einer neuen Kombination mit Handkarten ausgelegt werden\.$/, 'The picked-up discard must first be melded in a new combination with hand cards.'],
  [/^Die oberste Ablagekarte passt zu keiner Kombination mit deinen Handkarten - der Ablagestapel kann so nicht aufgenommen werden\.$/, "The top discard doesn't form any combination with your hand – the pile can't be picked up."],
  [/^Du kannst nur an deine EIGENEN Auslagen anlegen - jeder Spieler hat seinen eigenen Stapel\.$/, 'You can only add to your OWN melds – every player has their own.'],
  [/^Die letzte Handkarte muss abgeworfen werden - ein Joker-Tausch ist damit nicht möglich\.$/, 'Your last hand card must be discarded - a joker swap is not possible with it.'],
  [/^Du kannst nur Joker aus deinen EIGENEN Auslagen tauschen - fremde Stapel sind tabu\.$/, 'You can only swap jokers in your OWN melds – other players\' melds are off limits.'],
  [/^Die Sitzordnung kann nur vor Rundenbeginn geändert werden\.$/, 'Seating can only be changed before a round starts.'],
  [/^Die Spieleranzahl kann nur vor Rundenbeginn geändert werden\.$/, 'The number of players can only be changed before a round starts.'],
  [/^Die neue Reihenfolge muss alle aktuellen Plätze enthalten\.$/, 'The new order must contain all current seats.'],
  // "2 gegen 2" (game/Teams.js); log lines name teams as "Team Anna & Uwe", which reads in both languages
  [/^Den Spielmodus kannst du nur vor Spielbeginn ändern\.$/, 'The game mode can only be changed before the game starts.'],
  [/^„2 gegen 2“ gibt es nur an freien Tischen\.$/, '"2 vs 2" is only available at free tables.'],
  [/^Das Team wechseln geht nur vor Spielbeginn\.$/, 'Teams can only be switched before the game starts.'],
  [/^Teams gibt es nur bei „2 gegen 2“\.$/, 'Teams only exist in "2 vs 2".'],
  [/^Im anderen Team ist kein Platz frei\.$/, 'There is no free seat in the other team.'],
  [/^„2 gegen 2“ braucht genau vier Plätze\.$/, '"2 vs 2" needs exactly four seats.'],
  [/^Bei „2 gegen 2“ spielen alle Bots auf derselben Stufe - stell die Bot-Stärke für alle ein\.$/, 'In "2 vs 2" every bot plays the same level - set the bot strength for all of them.'],
  [/^Den Teamnamen könnt ihr nur vor Spielbeginn ändern\.$/, 'The team name can only be changed before the game starts.'],
  [/^Zu viele Namensänderungen - bitte kurz warten\.$/, 'Too many name changes – please wait a moment.'],
  [/^Kein Spiel mit diesem Code gefunden\. Bitte Code prüfen\.$/, 'No game found with this code. Please check it.'],
  [/^Der Server ist derzeit voll - bitte später erneut versuchen\.$/, 'The server is currently full – please try again later.'],
  [/^Mindestens 2 Spieler nötig\.$/, 'At least 2 players are required.'],
  [/^(.+?) gewinnt die Serie (\d+):(\d+)!$/, '$1 wins the series $2:$3!'],
  // Kartenhaus (BotTower.js)
  [/^Kartenhaus, Etage (\d+): Hol in dieser Runde mehr Punkte als jeder Bot - die Bots bekommen (\d+) Punkte Vorgabe\.$/, 'House of Cards, floor $1: score more points than every bot this round - the bots get a $2-point head start.'],
  [/^Kartenhaus, Etage (\d+): Hol in dieser Runde mehr Punkte als jeder Bot\.$/, 'House of Cards, floor $1: score more points than every bot this round.'],
  [/^Kartenhaus, Etage (\d+): Boss-Kampf\. Was du auslegst, kostet den Boss Leben - was er auslegt, kostet dich Leben\.$/, 'House of Cards, floor $1: boss fight. What you meld costs the boss life - what it melds costs you life.'],
  [/^Der Boss ist wütend: Seine Treffer zählen ab jetzt 25 % mehr\.$/, 'The boss is enraged: its hits count 25 % more from now on.'],
  [/^Risiko: Du startest mit der Pik Dame auf der Hand – ausgelegt \+100, auf der Hand −100\.$/, 'Risk: you start with the Queen of Spades in your hand – +100 melded, −100 in hand.'],
  [/^Erschwernis: Du darfst die Ablage nicht aufnehmen\.$/, 'Handicap: you may not take the discard pile.'],
  [/^Erschwernis: Sterne gibt es nur, wenn du selbst ausmachst\.$/, 'Handicap: stars only if you go out yourself.'],
  [/^Auf dieser Etage darfst du die Ablage nicht aufnehmen - zieh vom Stapel\.$/, 'On this floor you may not take the discard pile - draw from the stock.'],
  [/^Das Kartenhaus braucht gespeicherte Profile - auf diesem Server ist es aus\.$/, 'The House of Cards needs saved profiles - it is off on this server.'],
  [/^Diese Etage gibt es nicht\.$/, 'This floor does not exist.'],
  [/^Für das Kartenhaus brauchst du einen Namen - dort werden deine Sterne gespeichert\.$/, 'The House of Cards needs a name - your stars are saved under it.'],
  [/^Diese Etage ist noch gesperrt - hol dir erst einen Stern auf der Etage darunter\.$/, 'This floor is still locked - earn a star on the floor below first.'],
  [/^Diese Etage wird gerade gebaut - schau bald wieder vorbei\.$/, 'This floor is still being built - check back soon.'],
  [/^Eine Etage startest du über das Kartenhaus neu\.$/, 'Restart a floor from the House of Cards.'],
  [/^Diese Etage lässt sich nicht starten\.$/, 'This floor cannot be started.'],
  [/^Im Kartenhaus sind Regeln und Bots fest - jeder Versuch einer Etage läuft gleich\.$/, 'In the House of Cards, rules and bots are fixed - every try of a floor plays the same.'],
  // Meld validation reasons (Rules.js) - surfaced by the daily puzzle
  [/^Ein Satz braucht 3 bis (\d+) Karten\.$/, 'A set needs 3 to $1 cards.'],
  [/^Ein Satz braucht mindestens eine echte Karte\.$/, 'A set needs at least one real card.'],
  [/^Alle echten Karten im Satz müssen denselben Wert haben\.$/, 'All real cards in a set must share the same rank.'],
  [/^Jede Farbe darf in einem Satz höchstens 2x vorkommen \(2 Decks\)\.$/, 'Each suit may appear at most twice in a set (two decks).'],
  [/^Eine Folge braucht mindestens 3 Karten\.$/, 'A run needs at least 3 cards.'],
  [/^Eine Folge kann höchstens 13 Karten umfassen.*$/, 'A run can hold at most 13 cards (no repeated ranks).'],
  [/^Alle echten Karten in der Folge müssen dieselbe Farbe haben\.$/, 'All real cards in a run must share the same suit.'],
  [/^Doppelte Werte in der Folge sind nicht erlaubt\.$/, 'Duplicate ranks in a run are not allowed.'],
  [/^Die Karten bilden keine zusammenhängende Folge\.$/, 'The cards do not form a consecutive run.'],
];

window.I18N_RULES_EN = `
  <h3>Goal &amp; cards</h3>
  <p>2–4 players (bots fill empty seats), 110 cards: two full decks plus 6 jokers. Everyone gets 15 cards. Whoever gets rid of all their cards first wins the round.</p>

  <h3>Dealing &amp; the lucky cut</h3>
  <ul>
    <li>The dealer rotates each round; the player after the dealer starts. <b>Rematch:</b> the winner of the last game deals the first round – at a Stammtisch also at the next meetup. That gives the others a chance at the lucky cut.</li>
    <li>Before dealing, the player to the dealer's right cuts the deck – <b>choosing the spot themselves</b> (the daily challenge auto-cuts so decks stay identical worldwide). <b>Dealing starts at the cut spot;</b> the lifted packet then returns to the draw pile – no card ever leaves the game. <b>Lucky cut:</b> If the Queen of Spades or jokers sit at the cut, they go straight into that player's hand (the next ordinary card stops the run and stays in play) – dealing skips accordingly, so everyone ends up with 15 cards.</li>
    <li><b>Fairly shuffled:</b> Every round a brand-new deck is shuffled purely at random (Fisher-Yates). There is no hand-balancing – everyone has the exact same chance at the good cards each round. A single round is down to luck; over many rounds it evens out.</li>
  </ul>

  <h3>Your turn</h3>
  <ul>
    <li><b>1. Draw:</b> one card from the draw pile – OR the top discard, but only if it can form a new combination with your hand. Then you must <b>meld it immediately</b>; only afterwards do you receive the entire rest of the discard pile. If that forced meld would use up your entire hand, the pickup is <b>not allowed</b> – a card must always remain for the discard.</li>
    <li><b>2. Meld &amp; add</b> (as often as you like): lay down combinations, add single cards or swap jokers – <b>only on your own melds</b>. Other players' melds are off limits!</li>
    <li><b>3. Discard:</b> exactly one card onto the discard pile – your turn ends. <b>Going out:</b> your last card is discarded <b>face down</b> – nobody can pick it up. So you can never meld everything; at least one card stays for the discard – not even a joker swap may use up your last card.</li>
  </ul>

  <h3>Combinations</h3>
  <ul>
    <li><b>Set:</b> 3–8 cards of the same rank. Each suit at most twice (two decks!). A second set of the same rank automatically joins your existing one.</li>
    <li><b>Run:</b> at least 3 cards of the same suit in sequence. Runs are <b>circular</b>: after the King comes the Ace, then the 2 again – K‑A‑2 is valid. At most 13 cards, no duplicate ranks.</li>
  </ul>

  <h3>Jokers</h3>
  <ul>
    <li>A joker substitutes for any card.</li>
    <li>You can swap a joker in your meld for the real card – the joker is then <b>permanently out of the game</b>.</li>
  </ul>

  <h3>Scoring</h3>
  <ul>
    <li>2–9 = <b>5</b> points</li>
    <li>10, Jack, Queen, King = <b>10</b> points</li>
    <li>Ace &amp; Joker = <b>20</b> points</li>
    <li>Queen of Spades = <b>100</b> points</li>
    <li>End of round: the winner scores their melds. Everyone else: melds count <b>plus</b>, remaining hand cards count <b>minus</b> – a Queen of Spades left in hand costs 100!</li>
    <li><b>Out in one ("Hand aus"):</b> if the winner had nothing melded before their final turn and sheds the entire hand in one go, the round score doubles for everyone – when the house rule is active.</li>
  </ul>

  <h3>2 vs 2</h3>
  <ul>
    <li>Two teams of two, seated <b>crosswise</b>: the teams take turns alternately, and the players to your left and right are always opponents.</li>
    <li>The usual rules apply at the table: everyone lays off and swaps jokers only on <b>their own melds</b>.</li>
    <li>Everyone is scored as usual, and <b>partners add up their points</b>. When one player goes out, the round ends for everyone.</li>
    <li>A team plays to <b>2000 points</b> – twice as far as alone, because two scores add up (strict house rule: above 2000). If both teams get there in the same round, the higher total wins; on a tie one more round is played.</li>
    <li>"2 vs 2" on the start screen opens the lobby with two teams: invite friends, pick team names and the bot strength, then start – bots take the empty seats. Any other lobby can pick "2 vs 2" too. All bots play the same level.</li>
    <li>Before the start each team can enter a name in the lobby. At the table your partner, your melds and theirs are outlined in your team colour and labelled "Team", with a team name "Team" and the name. The other team wears a stripe in its colour and, if it has one, its name.</li>
    <li><b>At a Stammtisch</b> a "2 vs 2" match counts toward the games and the weekly goal, but not for wins, head to head or the rematch series – those count everyone alone.</li>
  </ul>

  <h3>House rules (chosen when creating a game)</h3>
  <ul>
    <li><b>Bot strength:</b> Easy, Medium, Hard or Zen – for all bots in the lobby or per bot (tap the level on a bot).</li>
    <li><b>⏱ Turn timer:</b> 30/60/90 seconds per turn. When time runs out, the bot logic finishes that turn fairly – the table never waits forever.</li>
    <li><b>Out in one counts double</b> (see scoring).</li>
    <li><b>Strict 1000:</b> victory only once someone is above 1000 points (in "2 vs 2": a team above 2000).</li>
  </ul>

  <h3>Game end &amp; misc</h3>
  <ul>
    <li>The game ends once someone reaches 1000 points (strict house rule: only above 1000). The highest score wins. <b>If the leaders are tied, one more round is played</b> – with everyone – until somebody is ahead on their own.</li>
    <li>When the draw pile runs out, <b>nothing is refilled</b> – the discard pile is never reshuffled. If you can pick up the top discard card, that is your move – <b>if you cannot, the round ends immediately and is scored:</b> laid-out cards count plus, the cards left in your hand count <b>minus</b> as usual (a Queen of Spades in hand costs 100!) – only the winner bonus is not awarded in this case. Use 🏳️ to forfeit the whole game - that ends the match immediately (all active players must agree).</li>
  </ul>
`;
