/* Le Cartographe — textes d'interface FR / EN (ES, DE, PT dans i18n-es.js, i18n-de.js, i18n-pt.js) */
(function (root) {
  'use strict';
  var D = {
    fr: {
      title: 'Le Cartographe', titleA: 'Le', titleB: 'Cartographe',
      tagline: 'Dessine le monde, un témoignage à la fois.',
      version: 'v2.0.1',
      play: 'Jouer', continue_: 'Continuer', atlas: 'Grand Atlas', 
      scout: 'Éclaireur (restants : {n})',
      single: 'Source unique',
      night: 'De nuit', confirm: 'Remettre cette carte au roi ?', result: 'Score : {s} % · {ok} lieux justes sur {t}',
      retry: 'Recommencer', next: 'Contrée suivante', export_: 'Partager',
      settings: 'Options', lang: 'Langue', reset: 'Effacer la sauvegarde ?', install: 'Ajouter à l’écran d’accueil',
      error: 'Oups, la sauvegarde a échoué.',

      back: 'Retour', leaveT: 'Quitter le jeu ?', leaveX: 'Ta progression est enregistrée. Retrouve les autres jeux de Keismey Studio sur le hub.', toHub: 'Aller au hub', close: 'Fermer', notYet: 'Pas encore', handIn: 'Remettre', erase: 'Effacer',
      dailyTitle: 'Contrée du jour', diff0: 'Facile', diff1: 'Moyen', diff2: 'Difficile',
      streak: 'Série : {n} jours d’affilée',
      shareDaily: 'Partager mon résultat', shareText: 'Le Cartographe · Contrée du jour, {d}\n{s} {p} %', copied: 'Résultat copié',
      region: 'Contrée {n}', stars: '{n} étoile(s)', best: 'Meilleur : {s} %', locked: 'Verrouillée', 

      kingHint: 'Le roi précise', kingWord: 'Le roi', 
      orlanNotes: 'Notes d’Orlan', orlanNote: 'Note d’Orlan n°{n}', noNotes: 'Aucune note retrouvée pour l’instant.',

      move: 'Déplacer', draw: 'Tracer', undo: 'Annuler', 

      grpSound: 'Son', grpDisplay: 'Affichage', grpGame: 'Partie', grpStudio: 'Studio',
      actN: 'Acte {n}', starsOf: '{a} / {b} étoiles', toPlay: 'À jouer',

      reply: 'Réponse', alreadyAsked: 'A déjà répondu', noToken: 'Plus de jeton',
      scoutCardTitle: 'Éclaireur', scoutVerified: 'Fait vérifié sur le terrain', 
      scoutBtn: 'Envoyer l’éclaireur',
      suspected: 'Soupçonné', 

      missing: 'Il manque {n} élément(s) sur la carte. Le roi sera moins exigeant sur ce qui manque, mais ce sera compté en erreur.',
      completeSure: 'Tout est en place.',
      kingSay0: '« Ceci n’est pas une carte, c’est un gribouillis. Reprenez la plume, et relisez vos témoins. »',
      kingSay1: '« Passable. On s’y retrouve à peu près, mais je m’y perdrais encore. »',
      kingSay2: '« Belle ouvrage ! Quelques erreurs subsistent, mais mes meuniers s’y retrouveront. »',
      kingSayLiar: '« Une carte presque parfaite… mais quelqu’un vous a menti sans que vous le remarquiez. Relisez vos témoins. »',
      kingSay3: '« Remarquable ! Vous avez même démasqué les faux témoins. Orlan n’aurait pas fait mieux. »',
      tokenHelp: 'Questionner : un témoin précise ou corrige l’un de ses dires. Éclaireur : il révèle un fait certain. Les deux sont comptés.',

      detail: 'Détail', 
      vOk: 'juste', vNear: 'approché', vKo: 'raté', vMissing: 'absent', gap: 'écart : {d} j',
      unmasked: 'Démasqué', unnoticed: 'Passé inaperçu',
      falseSuspect: 'Soupçon injustifié : {name} disait vrai.', noScoutBadge: 'Sans éclaireur',
      thirdStarNeed: 'Pour la 3e étoile, touche aussi « Douter » sur les témoins fautifs avant de remettre la carte.',
      newBest: 'Nouveau meilleur score !', legendTruth: 'En rouge : le vrai emplacement', 
      exportFail: 'Impossible d’exporter l’image ici.',

      day: 'De jour', 
      leaguesRule: 'Au-delà des marges, on compte en lieues : trois lieues font une journée de marche. Les gens du royaume, eux, parlent toujours en journées.',
      nightRule: 'Ici, ceux qui parlent de nuit voient la forêt à l’envers : l’est et l’ouest sont inversés dans leurs récits.',
      singleHint: 'Une étiquette « Source unique » signale un indice que personne d’autre ne confirme.',
      fogHint: 'Dans la brume, les caps sont donnés « environ » : compte large.',
      endingTitle: 'Que faire de la vraie carte ?',
      endingText: 'Ta carte du Royaume est complète. Elle montre tout : les routes, les gués, les vallées que le roi aurait préféré oublier. Orlan, avant de disparaître, te laisse le choix.',
      endingPublish: 'Publier la carte', endingSecret: 'Garder le secret', endingLater: 'Décider plus tard',
      endingPublishText: 'Tu publies. Les routes s’ouvrent, les marchands se croisent, le royaume s’agite. Valmont rejoint ton atelier, un peu vexé, très curieux. Quelque part, Orlan sourit.',
      endingSecretText: 'Tu scelles la carte dans une enveloppe. Orlan t’attend à la porte, la lanterne à la main : « Merci d’avoir gardé la porte. » Certaines marges restent vides, exprès.',
      endingCard: 'La vraie carte', endingRevisit: 'Revoir la fin', endingDecide: 'Choisir la fin',
      endingPublishShort: 'Tu as publié la carte.', endingSecretShort: 'Tu as gardé le secret.',

      settingsTitle: 'Options', notesBtn: 'Notes de mise à jour', saveIo: 'Sauvegarde : exporter, importer', bugBtn: 'Signaler un bug', hubBtn: 'Retour au hub', supportBtn: 'Soutenir le studio', titleScreen: 'Écran titre', music: 'Musique', installApp: 'Application sur l’écran d’accueil', install: 'Installer', sound: 'Bruitages', vibration: 'Vibration', textSize: 'Taille du texte', colorblind: 'Mode daltonien',
      on: 'activé', off: 'désactivé', exportSave: 'Exporter la sauvegarde', importSave: 'Importer une sauvegarde',
      resetYes: 'Effacer', savedOk: 'Sauvegarde importée.', importFail: 'Fichier de sauvegarde illisible.',
      saveText: 'Zone de sauvegarde (copie ou colle ce texte)', importBtn: 'Importer ce texte',
      about: 'Zéro pub, zéro achat. Fait par Keismey Studio.',
      credits: 'Conception et direction : Keismey · Développé avec l’aide d’outils IA',

      tutStep: 'Tutoriel {i}/{n}', tutNext: 'Suivant', tutSkip: 'Passer', tutDone: 'Compris',
      tutEndT: 'Exercice remis !', tutGo: 'Commencer la première contrée', tutBack: 'Retour',
      tutEndOk: 'Les deux témoignages concordent avec ta carte. Tu tiens le principe : placer, mesurer, tracer, remettre.',
      tutEndKo: 'Ta carte n’est pas tout à fait juste, mais le principe y est. Dans les vraies contrées, il faudra recouper plusieurs témoins.',
      tutBtn: 'Revoir le tutoriel',

      oneDay: 'une journée', armHint: 'Touche le parchemin pour poser : {name}.',
      holdToSave: 'Maintiens l’image appuyée pour l’enregistrer.', download: 'Télécharger', copy: 'Copier', copied: 'Copié.',
      exportTitle: 'Ta carte', 
      resume: 'Reprendre', 
      share: 'Partager', copyShare: 'Copier le texte', shareCopied: 'Résultat copié !', shareHead: '🗺️ Le Cartographe · Contrée {n} : {title}', shareFree: '🗺️ Le Cartographe · Ma carte libre : {title}', keepTitle: 'Quelle carte garder ?', keepHelp: 'Elle servira pour la miniature de l’Atlas et pour l’export.', keepOld: 'Ancienne', keepNew: 'Nouvelle',
      mapScore: 'carte : {s} %', 
      exportMap: 'Partager', replay: 'Refaire la contrée', viewDiff: 'Voir les écarts', viewMine: 'Voir ma carte', 
      freeMode: 'Mode libre', 
      freeIntro: 'Pose ce que tu veux, autant que tu veux. De nouveaux tampons, tracés et crayons se débloquent à chaque contrée terminée.',
      freeNew: 'Nouvelle carte', freeUntitled: 'Carte libre n°{n}', freeRename: 'Renommer', freeName: 'Nom de la carte', freeDelete: 'Supprimer', freeDeleteSure: 'Supprimer cette carte pour de bon ?',
      freeEmpty: 'Aucune carte pour l’instant. Commences-en une !', freeMax: 'Tu as atteint 12 cartes : supprimes-en une pour en créer une autre.', save: 'Enregistrer', cancel: 'Annuler',
      freeStamps: 'Tampons', freePaths: 'Tracés', freePencils: 'Crayons', freeMoreHint: 'Termine d’autres contrées pour débloquer de nouveaux tampons, tracés et crayons.',
      freeTapToPlace: 'Touche la carte pour poser : {name} (autant de fois que tu veux).', freeBrushHint: 'Glisse le doigt pour colorier : {name}.', freeEraseHint: 'Glisse le doigt pour effacer les zones.',
      eraser: 'Gomme', brushS: 'Fin', brushM: 'Moyen', brushL: 'Large', freeClear: 'Effacer toutes les zones', 
      saveCloud: 'Sauvegarde en ligne active', saveLocal: 'Sauvegarde sur cet appareil',
      stampNames: { village: 'Village', ferme: 'Ferme', auberge: 'Auberge', chapelle: 'Chapelle', abbaye: 'Abbaye', tannerie: 'Tannerie', moulin: 'Moulin', pont: 'Pont', pont_casse: 'Pont cassé', gue: 'Gué', source: 'Source', lac: 'Lac', montagne: 'Montagne', colline: 'Colline', col: 'Col', falaise: 'Falaise', marais: 'Marais', rochers: 'Rochers', tour: 'Tour', fort: 'Fort', ville_fortifiee: 'Ville fortifiée', chateau: 'Château', mine: 'Mine', ruines: 'Ruines', phare: 'Phare', port: 'Port', crique: 'Crique', epave: 'Épave', ile: 'Île', plage_noire: 'Plage noire', carriere: 'Carrière', val_perdu: 'Val perdu', croisee: 'Croisée', fin_route: 'Fin de route', prairie: 'Prairie', pierres: 'Pierres levées', bois_clair: 'Bois clair', foret_sombre: 'Forêt sombre', chene: 'Chêne', cabane_bucheron: 'Cabane de bûcheron', cabane_sorciere: 'Cabane de sorcière', mare: 'Mare' },
      pathNames: { river: 'Rivière', coast: 'Côte', road: 'Route', trail: 'Sentier', ditch: 'Fossé' },
      unitDay: 'j', 
      /* refonte « carte en relief » */
      atlasShort: 'Atlas',
      setOut: 'Partir en relevé',
      unfold: 'Déplier la carte',
      underway: 'Relevé en cours',
      unknownLand: 'Terre inconnue',
      unknownText: 'Relève la contrée {n} pour écarter les nuages.',
      relief: 'Relief',
      flat: 'À plat',
      seeRelief: 'Voir en relief',
      toSurvey: 'À relever',
      toSurveyN: 'À relever ({n})',
      hisLetter: 'Sa lettre',
      rulesHere: 'Règles d’ici',
      askN: 'Questionner ({n})',
      doubt: 'Douter',
      undoubt: 'Ne plus douter',
      agrees: 'Concorde',
      contradicts: 'Contredit ta carte',
      scoutTrait: 'Il ne se trompe jamais.',
      scoutIdle: 'Envoie-le vérifier un fait sur le terrain.',
      closeBy: 'tout près',
      dayOne: 'journée',
      dayMany: 'journées',
      leagues: '{n} lieues',
      measure: '{b} → {a} : {d}, {c}',
      mFirst: 'Glisse un lieu de la phrase vers la carte.',
      mZone: 'Place {name} d’après la zone hachurée.',
      mPath: 'Touche {name} dans la phrase pour tracer.',
      mTrace: 'Trace d’un seul trait : {name}.',
      mCut: 'Le tracé s’arrête au bord de la carte.',
      mLeft: 'Reste à relever : {n}. Touche ici pour voir où.',
      mReady: 'Carte complète. Remets-la au roi quand tu veux.',
      mComplete: 'Carte complète. Relis les voix qui se contredisent.',
      mRelief: 'Ta carte, telle que le roi la verra.',
      freeHint: 'Glisse un tampon sur la carte. Hors de la carte, il disparaît.',
      freeHintPath: 'Choisis un tracé, puis dessine-le sur la carte.',
      freeHintBrush: 'Choisis un crayon, puis colorie la carte.',
      freeCount: 'Lieux : {a}, tracés : {b}',
      kingReads: 'Le roi parcourt ta carte',
      okOf: '{ok} sur {n} au bon endroit',
      fix: 'Corriger',
      capNames: { N: 'nord', NE: 'nord-est', E: 'est', SE: 'sud-est', S: 'sud', SW: 'sud-ouest', W: 'ouest', NW: 'nord-ouest' },
      tutA1: 'Orlan t’a laissé un exercice. Voici ce que raconte Maître Odo : chaque phrase est un indice.',
      tutA2: 'Glisse le Moulin de la phrase vers la carte, et lâche-le où tu veux.',
      tutA3: 'Les hachures montrent où la phrase place la ferme. Glisse la Ferme dedans.',
      tutA4: 'Cette ligne mesure pour toi : de lieu en lieu, la distance et la direction. Une journée est dessinée sous la carte.',
      tutA5: 'Odo a dit autre chose. Fais glisser sa carte vers la gauche.',
      tutA6: 'Touche le Ruisseau dans la phrase : tu vas pouvoir le tracer.',
      tutA7: 'Dessine du doigt un trait qui passe par le Moulin et la Ferme. S’il sort de la carte, il s’arrête au bord.',
      tutA8: 'Un doute ? Touche le roi : ses indications et ce qu’il reste à relever sont toujours là.',
      tutA9: 'Quand la carte te convient, remets-la au roi.',
      caps: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO' }
    },
    en: {
      title: 'The Cartographer', titleA: 'The', titleB: 'Cartographer',
      tagline: 'Draw the world, one testimony at a time.',
      version: 'v2.0.1',
      play: 'Play', continue_: 'Continue', atlas: 'Grand Atlas', 
      scout: 'Scout ({n} left)',
      single: 'Single source',
      night: 'At night', confirm: 'Hand this map to the king?', result: 'Score: {s}% · {ok} of {t} places correct',
      retry: 'Retry', next: 'Next region', export_: 'Share',
      settings: 'Options', lang: 'Language', reset: 'Erase save?', install: 'Add to home screen',
      error: 'Oops, saving failed.',

      back: 'Back', leaveT: 'Leave the game?', leaveX: 'Your progress is saved. You’ll find the other Keismey Studio games on the hub.', toHub: 'Go to the hub', close: 'Close', notYet: 'Not yet', handIn: 'Submit', erase: 'Erase',
      dailyTitle: 'Daily region', diff0: 'Easy', diff1: 'Medium', diff2: 'Hard',
      streak: 'Streak: {n} days in a row',
      shareDaily: 'Share my result', shareText: 'The Cartographer · Daily region, {d}\n{s} {p}%', copied: 'Result copied',
      region: 'Region {n}', stars: '{n} star(s)', best: 'Best: {s}%', locked: 'Locked', 

      kingHint: 'The king adds', kingWord: 'The king', 
      orlanNotes: 'Orlan’s notes', orlanNote: 'Orlan’s note no. {n}', noNotes: 'No notes found yet.',

      move: 'Move', draw: 'Draw', undo: 'Undo', 

      grpSound: 'Sound', grpDisplay: 'Display', grpGame: 'Game', grpStudio: 'Studio',
      actN: 'Act {n}', starsOf: '{a} / {b} stars', toPlay: 'Play next',

      reply: 'Reply', alreadyAsked: 'Already answered', noToken: 'No token left',
      scoutCardTitle: 'Scout', scoutVerified: 'Fact verified on the ground', 
      scoutBtn: 'Send the scout',
      suspected: 'Suspected', 

      missing: '{n} element(s) are missing from the map. They will count as errors.',
      completeSure: 'Everything is in place.',
      kingSay0: '"This is no map, it is a scribble. Take up your pen again, and reread your witnesses."',
      kingSay1: '"Passable. One can find one’s way, more or less, but I would still get lost."',
      kingSay2: '"Fine work! A few errors remain, but my millers will find their way."',
      kingSayLiar: '"An almost perfect map… but someone lied to you and you never noticed. Reread your witnesses."',
      kingSay3: '"Remarkable! You even unmasked the false witnesses. Orlan could not have done better."',
      tokenHelp: 'Ask: a witness clarifies or corrects one of their statements. Scout: reveals a certain fact. Both are limited.',

      detail: 'Details', 
      vOk: 'correct', vNear: 'close', vKo: 'missed', vMissing: 'missing', gap: 'off by {d} d',
      unmasked: 'Unmasked', unnoticed: 'Went unnoticed',
      falseSuspect: 'Unfounded suspicion: {name} was telling the truth.', noScoutBadge: 'No scout',
      thirdStarNeed: 'For the 3rd star, also tap “Doubt” on the faulty witnesses before submitting.',
      newBest: 'New best score!', legendTruth: 'In red: the true position', 
      exportFail: 'Cannot export the image here.',

      day: 'By day', 
      leaguesRule: 'Beyond the margins, people count in leagues: three leagues make one day’s walk. Folk from the kingdom still talk in days.',
      nightRule: 'Here, those who speak at night see the forest upside down: east and west are swapped in their accounts.',
      singleHint: 'A “Single source” tag marks a clue nobody else confirms.',
      fogHint: 'In the fog, bearings are given “roughly”: allow a wide margin.',
      endingTitle: 'What to do with the true map?',
      endingText: 'Your map of the Kingdom is complete. It shows everything: the roads, the fords, the valleys the king would rather forget. Before vanishing, Orlan leaves the choice to you.',
      endingPublish: 'Publish the map', endingSecret: 'Keep the secret', endingLater: 'Decide later',
      endingPublishText: 'You publish. Roads open, merchants cross paths, the kingdom stirs. Valmont joins your workshop, a little bruised, very curious. Somewhere, Orlan smiles.',
      endingSecretText: 'You seal the map in an envelope. Orlan waits at the door, lantern in hand: “Thank you for keeping the door.” Some margins stay empty, on purpose.',
      endingCard: 'The true map', endingRevisit: 'See the ending again', endingDecide: 'Choose the ending',
      endingPublishShort: 'You published the map.', endingSecretShort: 'You kept the secret.',

      settingsTitle: 'Options', notesBtn: 'Patch notes', saveIo: 'Save: export, import', bugBtn: 'Report a bug', hubBtn: 'Back to the hub', supportBtn: 'Support the studio', titleScreen: 'Title screen', music: 'Music', installApp: 'App on your home screen', install: 'Install', sound: 'Sound effects', vibration: 'Vibration', textSize: 'Text size', colorblind: 'Colorblind mode',
      on: 'on', off: 'off', exportSave: 'Export save', importSave: 'Import a save',
      resetYes: 'Erase', savedOk: 'Save imported.', importFail: 'Unreadable save file.',
      saveText: 'Save area (copy or paste this text)', importBtn: 'Import this text',
      about: 'No ads, no purchases. Made by Keismey Studio.',
      credits: 'Design and direction: Keismey · Developed with the help of AI tools',

      tutStep: 'Tutorial {i}/{n}', tutNext: 'Next', tutSkip: 'Skip', tutDone: 'Got it',
      tutEndT: 'Exercise handed in!', tutGo: 'Start the first region', tutBack: 'Back',
      tutEndOk: 'Both testimonies agree with your map. You have the principle: place, measure, draw, hand in.',
      tutEndKo: 'Your map is not quite right, but you have the principle. In the real regions, you will need to cross-check several witnesses.',
      tutBtn: 'Replay the tutorial',

      oneDay: 'one day', armHint: 'Tap the parchment to place: {name}.',
      holdToSave: 'Press and hold the image to save it.', download: 'Download', copy: 'Copy', copied: 'Copied.',
      exportTitle: 'Your map', 
      resume: 'Resume', 
      share: 'Share', copyShare: 'Copy the text', shareCopied: 'Result copied!', shareHead: '🗺️ The Cartographer · Region {n}: {title}', shareFree: '🗺️ The Cartographer · My free map: {title}', keepTitle: 'Which map to keep?', keepHelp: 'It is used for the Atlas thumbnail and for export.', keepOld: 'Previous', keepNew: 'New',
      mapScore: 'map: {s}%', 
      exportMap: 'Share', replay: 'Redo this region', viewDiff: 'See the gaps', viewMine: 'See my map', 
      freeMode: 'Free mode', 
      freeIntro: 'Place anything, as many as you like. New stamps, paths and pencils unlock with every region you finish.',
      freeNew: 'New map', freeUntitled: 'Free map #{n}', freeRename: 'Rename', freeName: 'Map name', freeDelete: 'Delete', freeDeleteSure: 'Delete this map for good?',
      freeEmpty: 'No map yet. Start one!', freeMax: 'You have 12 maps: delete one to create another.', save: 'Save', cancel: 'Cancel',
      freeStamps: 'Stamps', freePaths: 'Paths', freePencils: 'Pencils', freeMoreHint: 'Finish more regions to unlock new stamps, paths and pencils.',
      freeTapToPlace: 'Tap the map to place: {name} (as many times as you like).', freeBrushHint: 'Drag your finger to colour: {name}.', freeEraseHint: 'Drag your finger to erase zones.',
      eraser: 'Eraser', brushS: 'Fine', brushM: 'Medium', brushL: 'Wide', freeClear: 'Erase all zones', 
      saveCloud: 'Online save active', saveLocal: 'Saved on this device',
      stampNames: { village: 'Village', ferme: 'Farm', auberge: 'Inn', chapelle: 'Chapel', abbaye: 'Abbey', tannerie: 'Tannery', moulin: 'Mill', pont: 'Bridge', pont_casse: 'Broken bridge', gue: 'Ford', source: 'Spring', lac: 'Lake', montagne: 'Mountain', colline: 'Hill', col: 'Pass', falaise: 'Cliff', marais: 'Marsh', rochers: 'Rocks', tour: 'Tower', fort: 'Fort', ville_fortifiee: 'Walled town', chateau: 'Castle', mine: 'Mine', ruines: 'Ruins', phare: 'Lighthouse', port: 'Harbour', crique: 'Cove', epave: 'Wreck', ile: 'Island', plage_noire: 'Black beach', carriere: 'Quarry', val_perdu: 'Lost vale', croisee: 'Crossroads', fin_route: 'Road’s end', prairie: 'Meadow', pierres: 'Standing stones', bois_clair: 'Light wood', foret_sombre: 'Dark forest', chene: 'Oak', cabane_bucheron: 'Woodcutter’s hut', cabane_sorciere: 'Witch’s hut', mare: 'Pond' },
      pathNames: { river: 'River', coast: 'Coastline', road: 'Road', trail: 'Trail', ditch: 'Ditch' },
      unitDay: 'd', 
      /* refonte « carte en relief » */
      atlasShort: 'Atlas',
      setOut: 'Set out',
      unfold: 'Unfold the map',
      underway: 'Survey underway',
      unknownLand: 'Unknown land',
      unknownText: 'Chart region {n} to clear the clouds.',
      relief: 'Relief',
      flat: 'Flat',
      seeRelief: 'See in relief',
      toSurvey: 'Left to chart',
      toSurveyN: 'To chart ({n})',
      hisLetter: 'His letter',
      rulesHere: 'Local rules',
      askN: 'Ask ({n})',
      doubt: 'Doubt',
      undoubt: 'Trust again',
      agrees: 'Agrees',
      contradicts: 'Contradicts your map',
      scoutTrait: 'Never mistaken.',
      scoutIdle: 'Send them to check a fact on the ground.',
      closeBy: 'close by',
      dayOne: 'day',
      dayMany: 'days',
      leagues: '{n} leagues',
      measure: '{b} → {a}: {d}, {c}',
      mFirst: 'Drag a place from the sentence onto the map.',
      mZone: 'Place {name} using the hatched area.',
      mPath: 'Tap {name} in the sentence to draw it.',
      mTrace: 'Draw in one stroke: {name}.',
      mCut: 'The line stops at the edge of the map.',
      mLeft: 'Left to chart: {n}. Tap here to see where.',
      mReady: 'Map complete. Hand it to the king when you like.',
      mComplete: 'Map complete. Reread the voices that disagree.',
      mRelief: 'Your map, as the king will see it.',
      freeHint: 'Drag a stamp onto the map. Off the map, it disappears.',
      freeHintPath: 'Pick a line, then draw it on the map.',
      freeHintBrush: 'Pick a pencil, then colour the map.',
      freeCount: 'Places: {a}, lines: {b}',
      kingReads: 'The king reads your map',
      okOf: '{ok} of {n} in the right place',
      fix: 'Fix',
      capNames: { N: 'north', NE: 'northeast', E: 'east', SE: 'southeast', S: 'south', SW: 'southwest', W: 'west', NW: 'northwest' },
      tutA1: 'Orlan left you an exercise. Here is what Master Odo says: every sentence is a clue.',
      tutA2: 'Drag the Mill from the sentence onto the map, and drop it wherever you like.',
      tutA3: 'The hatching shows where the sentence puts the farm. Drag the Farm inside it.',
      tutA4: 'This line measures for you: from place to place, the distance and the direction. One day is drawn under the map.',
      tutA5: 'Odo said something else. Swipe his card to the left.',
      tutA6: 'Tap the Brook in the sentence: you can then draw it.',
      tutA7: 'Draw a line with your finger that runs past the Mill and the Farm. If it leaves the map, it stops at the edge.',
      tutA8: 'Not sure? Tap the king: his directions and what is left to chart are always there.',
      tutA9: 'When you are happy with the map, hand it to the king.',
      caps: { N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SW', W: 'W', NW: 'NW' }
    }
  };

  /* Autres langues : src/i18n-es.js, i18n-de.js, i18n-pt.js appellent I18n.add(code, nom, interface, textes).
     « textes » traduit les textes des contrées (levels.js, levels-acte2.js…), indexés par leur version française :
     pour une nouvelle contrée, il suffit d'ajouter ses phrases au dictionnaire de chaque langue (test/i18n-test.js liste les manques).
     Ce qui manque s'affiche en anglais. */
  var LANGS = [['fr', 'Français'], ['en', 'English']], TX = {};
  var lang = 'fr';
  /* français : pas de ponctuation seule en début de ligne */
  function insecable(s) { return lang === 'fr' && typeof s === 'string' ? s.replace(/ ([!?;:»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : s; }
  var I18n = {
    get lang() { return lang; },
    langs: LANGS,
    add: function (code, name, ui, tx) { D[code] = ui; TX[code] = tx || {}; LANGS.push([code, name]); },
    has: function (l) { return !!D[l]; },
    /* langue de l'appareil (fr-CA → fr, pt-PT → pt…) ; anglais sinon */
    pick: function (nav) { var l = String(nav || '').toLowerCase().slice(0, 2); return D[l] ? l : 'en'; },
    set: function (l) { lang = D[l] ? l : 'fr'; },
    t: function (k, vars) {
      var s = D[lang][k] != null ? D[lang][k] : (lang !== 'fr' && D.en[k] != null ? D.en[k] : D.fr[k]);
      if (typeof s !== 'string') return s != null ? s : k;
      if (vars) for (var v in vars) s = s.split('{' + v + '}').join(vars[v]);
      return insecable(s);
    },
    loc: function (o) {
      if (!o) return '';
      if (o[lang] != null) return insecable(o[lang]);
      if (lang === 'fr') return o.fr;
      var x = TX[lang] && TX[lang][o.fr];
      return x != null ? x : (o.en != null ? o.en : o.fr);
    },
    /* texte manquant dans une langue (pour les tests) */
    missing: function (l, o) { return !!(o && o.fr && o[l] == null && !(TX[l] && TX[l][o.fr] != null)); },
    caps: function () { return D[lang].caps || D.en.caps; },
    sub: function (k, id) { var o = D[lang][k] || D.en[k] || {}; return o[id] != null ? o[id] : ((D.en[k] || {})[id] || (D.fr[k] || {})[id] || id); },
    /* code de langue pour les dates et les nombres */
    locale: function () { return { fr: 'fr-FR', en: 'en-GB', es: 'es-ES', de: 'de-DE', pt: 'pt-BR' }[lang] || 'en-GB'; },
    /* nombre de journées : 1,5 j (fr) / 1.5 d (en) / 1,5 T (de)… */
    days: function (n) {
      var r = Math.round(n * 4) / 4, txt = (Math.round(r * 100) / 100).toString();
      if (lang !== 'en') txt = txt.replace('.', ',');
      return txt + ' ' + (D[lang].unitDay || D.en.unitDay);
    },
    num: function (n) { var s = String(n); return lang === 'en' ? s : s.replace('.', ','); },
    /* citation entre les guillemets de la langue */
    q: function (s) { var g = { fr: ['« ', ' »'], es: ['«', '»'], de: ['„', '“'] }[lang] || ['“', '”']; return g[0] + s + g[1]; },
    typo: insecable,
    tx: TX,
    dict: D
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = I18n;
  else root.I18n = I18n;
})(typeof window !== 'undefined' ? window : globalThis);
