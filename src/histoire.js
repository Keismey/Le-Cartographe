/* Le Cartographe — la page d'histoire qui ouvre chaque acte : qui commande la carte, pourquoi, et où en est la piste d'Orlan.
   chef : portraits de celui qui commande, selon son humeur (src/assets.js) ;
   tant qu'ils manquent, son emoji. secours : vignette du royaume montrée tant que « scene » manque. Nouvel acte : ajouter une entrée ici, une feuille
   dans royaume.js, et les textes « …3 » (kingWord3, confirm3…) dans les fichiers de langue. */
(function (root) {
  'use strict';
  var Histoires = {
    1: {
      scene: 'enveloppe', musique: 'fin-secret',
      chef: { calme: 'roi', content: 'roi_content', ravi: 'roi_ravi', severe: 'roi_severe', furieux: 'roi_furieux' },
      titre: { fr: 'Le Royaume', en: 'The Kingdom', es: 'El Reino', de: 'Das Königreich', pt: 'O Reino' },
      intro: {
        fr: 'Une nuit d’automne, Orlan, le cartographe du roi, a quitté son atelier sans un mot. Il n’a laissé qu’une lettre scellée et un atlas vide.',
        en: 'One autumn night, Orlan, the king’s cartographer, left his workshop without a word. All he left behind was a sealed letter and an empty atlas.',
        es: 'Una noche de otoño, Orlan, el cartógrafo del rey, dejó su taller sin decir palabra. Solo quedaron una carta sellada y un atlas vacío.',
        de: 'In einer Herbstnacht verließ Orlan, der Kartograf des Königs, wortlos seine Werkstatt. Zurück blieben nur ein versiegelter Brief und ein leerer Atlas.',
        pt: 'Numa noite de outono, Orlan, o cartógrafo do rei, deixou sua oficina sem dizer nada. Ficaram só uma carta lacrada e um atlas vazio.'
      },
      parts: [
        { portrait: 'roi',
          t: { fr: 'Le roi t’engage.', en: 'The king hires you.', es: 'El rey te contrata.', de: 'Der König stellt dich ein.', pt: 'O rei contrata você.' },
          x: {
            fr: 'Sans carte, ses convois se perdent. Tu prends la plume d’Orlan : interroge les habitants et relève les huit contrées du royaume.',
            en: 'Without a map, his convoys get lost. You take up Orlan’s quill: question the locals and chart the kingdom’s eight regions.',
            es: 'Sin mapa, sus convoyes se pierden. Tú tomas la pluma de Orlan: pregunta a los habitantes y cartografía las ocho comarcas del reino.',
            de: 'Ohne Karte verirren sich seine Wagenzüge. Du übernimmst Orlans Feder: Befrage die Bewohner und zeichne die acht Gebiete des Königreichs auf.',
            pt: 'Sem mapa, seus comboios se perdem. Você assume a pena de Orlan: interrogue os moradores e mapeie as oito regiões do reino.'
          } },
        { portrait: 'orlan_dos',
          t: { fr: 'Sur la trace d’Orlan.', en: 'On Orlan’s trail.', es: 'Tras la pista de Orlan.', de: 'Auf Orlans Spur.', pt: 'Na pista de Orlan.' },
          x: {
            fr: 'Personne ne sait où il est parti. Mais il cachait une note dans chaque contrée. Retrouve-les : elles mènent à lui.',
            en: 'Nobody knows where he went. But he hid a note in every region. Find them: they lead to him.',
            es: 'Nadie sabe adónde fue. Pero escondía una nota en cada comarca. Encuéntralas: llevan hasta él.',
            de: 'Niemand weiß, wohin er ging. Doch in jedem Gebiet hat er eine Notiz versteckt. Finde sie: Sie führen zu ihm.',
            pt: 'Ninguém sabe para onde ele foi. Mas ele escondia um bilhete em cada região. Encontre todos: eles levam até ele.'
          } }
      ]
    },
    2: {
      scene: 'contree9', musique: 'fin-publier',
      emoji: '👸', chef: { calme: 'khatoun', content: 'khatoun_contente', ravi: 'khatoun_ravie', severe: 'khatoun_severe', furieux: 'khatoun_severe' },
      titre: { fr: 'Les Lieues du Nord', en: 'The Northern Leagues', es: 'Las Leguas del Norte', de: 'Die Meilen des Nordens', pt: 'As Léguas do Norte' },
      intro: {
        fr: 'Le royaume tient sur une feuille, mais Orlan n’y est pas. Ses notes mènent toutes au nord, jusqu’au col où s’arrête la carte du roi. Derrière commencent les terres de Karsa.',
        en: 'The kingdom fits on a sheet, but Orlan is not on it. His notes all point north, to the pass where the king’s map ends. Beyond lie the lands of Karsa.',
        es: 'El reino cabe en una hoja, pero Orlan no está en ella. Todas sus notas llevan al norte, hasta el paso donde termina el mapa del rey. Detrás empiezan las tierras de Karsa.',
        de: 'Das Königreich passt auf ein Blatt, doch Orlan ist nicht darauf. Seine Notizen führen alle nach Norden, bis zum Pass, an dem die Karte des Königs endet. Dahinter beginnen die Lande von Karsa.',
        pt: 'O reino cabe numa folha, mas Orlan não está nela. Todos os bilhetes dele levam ao norte, até o desfiladeiro onde termina o mapa do rei. Do outro lado começam as terras de Karsa.'
      },
      parts: [
        { portrait: 'khatoun', emoji: '👸',
          t: { fr: 'La Khatoun t’engage.', en: 'The Khatun hires you.', es: 'La Jatún te contrata.', de: 'Die Khatun stellt dich ein.', pt: 'A Khatun contrata você.' },
          x: {
            fr: 'Ici, le roi ne commande plus. Altani, cheffe de Karsa, attend toujours la carte qu’Orlan lui avait promise. Tiens sa promesse, et ses routes te seront ouvertes.',
            en: 'The king has no say here. Altani, ruler of Karsa, is still waiting for the map Orlan promised her. Keep his promise, and her roads will open to you.',
            es: 'Aquí el rey ya no manda. Altani, soberana de Karsa, sigue esperando el mapa que Orlan le prometió. Cumple su promesa y sus caminos se te abrirán.',
            de: 'Hier hat der König nichts mehr zu sagen. Altani, die Herrscherin von Karsa, wartet noch auf die Karte, die Orlan ihr versprach. Halte sein Versprechen, und ihre Straßen stehen dir offen.',
            pt: 'Aqui o rei já não manda. Altani, soberana de Karsa, ainda espera o mapa que Orlan lhe prometeu. Cumpra a promessa dele, e as estradas dela se abrirão para você.'
          } },
        { portrait: 'orlan_dos',
          t: { fr: 'Sur la trace d’Orlan.', en: 'On Orlan’s trail.', es: 'Tras la pista de Orlan.', de: 'Auf Orlans Spur.', pt: 'Na pista de Orlan.' },
          x: {
            fr: 'Il a passé le col au printemps, pressé, sans bagages. La Khatoun sait quelle route il a prise. Elle te le dira quand sa carte sera finie.',
            en: 'He crossed the pass in spring, in a hurry, with no luggage. The Khatun knows which road he took. She will tell you once her map is done.',
            es: 'Cruzó el paso en primavera, con prisa y sin equipaje. La Jatún sabe qué camino tomó. Te lo dirá cuando su mapa esté terminado.',
            de: 'Im Frühling kam er über den Pass, in Eile und ohne Gepäck. Die Khatun weiß, welchen Weg er nahm. Sie verrät es dir, sobald ihre Karte fertig ist.',
            pt: 'Ele cruzou o desfiladeiro na primavera, com pressa e sem bagagem. A Khatun sabe que estrada ele tomou. Ela vai lhe contar quando o mapa estiver pronto.'
          } }
      ]
    },
    3: {
      scene: 'contree17', secours: 'foret_nuit', musique: 'fin-secret',
      emoji: '🕯️', chef: { calme: 'abbesse', content: 'abbesse_contente', ravi: 'abbesse_ravie', severe: 'abbesse_severe', furieux: 'abbesse_severe' },
      titre: { fr: 'Les Brouillons d’Orlan', en: 'Orlan’s Drafts', es: 'Los Borradores de Orlan', de: 'Orlans Entwürfe', pt: 'Os Rascunhos de Orlan' },
      intro: {
        fr: 'À l’est de Karsa, la route s’enfonce dans Sylvane : des forêts noires, des tourbières, et une abbaye où personne ne parle. Orlan y est passé l’an dernier. De refuge en refuge, il a laissé ses cartes derrière lui.',
        en: 'East of Karsa, the road sinks into Sylvane: black forests, peat bogs, and an abbey where nobody speaks. Orlan came through last year. From refuge to refuge, he left his maps behind him.',
        es: 'Al este de Karsa, el camino se adentra en Sylvane: bosques negros, turberas y una abadía donde nadie habla. Orlan pasó por allí el año pasado. De refugio en refugio, fue dejando atrás sus mapas.',
        de: 'Östlich von Karsa führt die Straße tief nach Sylvane hinein: schwarze Wälder, Moore und eine Abtei, in der niemand spricht. Orlan kam im letzten Jahr hier durch. Von Zuflucht zu Zuflucht ließ er seine Karten zurück.',
        pt: 'A leste de Karsa, a estrada mergulha em Sylvane: florestas negras, turfeiras e uma abadia onde ninguém fala. Orlan passou por lá no ano passado. De refúgio em refúgio, foi deixando seus mapas para trás.'
      },
      parts: [
        { portrait: 'abbesse', emoji: '🕯️',
          t: { fr: 'L’Abbesse t’engage.', en: 'The Abbess hires you.', es: 'La Abadesa te contrata.', de: 'Die Äbtissin stellt dich ein.', pt: 'A Abadessa contrata você.' },
          x: {
            fr: 'Isaure a fait vœu de silence : elle écrit sur une ardoise. Ses moines ont recopié les brouillons d’Orlan sans y changer un trait, et ses pèlerins se perdent. Elle te les confie : presque tout y est juste. Presque.',
            en: 'Isaure has taken a vow of silence: she writes on a slate. Her monks copied Orlan’s drafts without changing a stroke, and her pilgrims get lost. She hands them to you: almost everything in them is right. Almost.',
            es: 'Isaure ha hecho voto de silencio: escribe en una pizarra. Sus monjes copiaron los borradores de Orlan sin cambiar un trazo, y sus peregrinos se pierden. Te los confía: casi todo es correcto. Casi.',
            de: 'Isaure hat ein Schweigegelübde abgelegt: Sie schreibt auf eine Schiefertafel. Ihre Mönche haben Orlans Entwürfe Strich für Strich abgezeichnet, und ihre Pilger verirren sich. Sie vertraut sie dir an: Fast alles darin stimmt. Fast.',
            pt: 'Isaure fez voto de silêncio: ela escreve numa lousa. Seus monges copiaram os rascunhos de Orlan sem mudar um traço, e seus peregrinos se perdem. Ela os confia a você: quase tudo está certo. Quase.'
          } },
        { portrait: 'orlan_dos',
          t: { fr: 'Sur la trace d’Orlan.', en: 'On Orlan’s trail.', es: 'Tras la pista de Orlan.', de: 'Auf Orlans Spur.', pt: 'Na pista de Orlan.' },
          x: {
            fr: 'Ses erreurs sont voulues : sa lettre le dit. Mises bout à bout, elles montrent où il est allé. Retiens vers où penche chacune. L’Abbesse garde le dernier brouillon, scellé, pour qui aura corrigé les sept autres.',
            en: 'His mistakes are deliberate: his letter says so. Put end to end, they show where he went. Remember which way each one leans. The Abbess keeps the last draft, sealed, for whoever corrects the other seven.',
            es: 'Sus errores son deliberados: lo dice su carta. Puestos uno tras otro, muestran adónde fue. Recuerda hacia dónde se inclina cada uno. La Abadesa guarda el último borrador, sellado, para quien corrija los otros siete.',
            de: 'Seine Fehler sind gewollt: So steht es in seinem Brief. Aneinandergereiht zeigen sie, wohin er ging. Merk dir, in welche Richtung jeder weist. Die Äbtissin verwahrt den letzten Entwurf, versiegelt, für den, der die anderen sieben berichtigt.',
            pt: 'Os erros dele são propositais: a carta diz isso. Um após o outro, mostram para onde ele foi. Guarde para que lado cada um pende. A Abadessa conserva o último rascunho, lacrado, para quem corrigir os outros sete.'
          } }
      ]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Histoires;
  else root.Histoires = Histoires;
})(typeof window !== 'undefined' ? window : globalThis);
