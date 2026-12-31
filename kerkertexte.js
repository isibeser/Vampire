if(window.FIGURFASSUNG!=='?v=38'&&location.search!=='?neu=38')location.replace(location.pathname+'?neu=38');
// Alles, was im Kerker gesagt wird: Gefangene, Aussagen, Mittel im Verhör, Fälle, Kasimir.
// Regeln: höchstens vier Sätze, dann handelt der Spieler. Niemand sagt, was er fühlt. Witze macht nur Kasimir.
window.KERKERTEXTE = (() => {
  // Fünf Orte und fünf Stunden. Jedes Merkmal steht auch auf der Karte und unter der Uhr, darum ist jede Aussage nachprüfbar
  // g Glocke hörbar, w Wasser, b Bäume, s Mauern. M Mond, N Nebel, L Licht im Krug, R Runde des Nachtwächters
  const ORT = {
    friedhof: { n: 'Friedhof', im: 'auf dem Friedhof', g: 1, w: 0, b: 0, s: 1, x: 26, y: 24, raum: 'friedhof', feuer: [14, 8.6], von: [11, 13.4, Math.PI] },
    wald: { n: 'Krähenwald', im: 'im Krähenwald', g: 1, w: 0, b: 1, s: 0, x: 66, y: 22, raum: 'wald', feuer: [9, 13.5], von: [13, 10.6, -Math.PI / 2] },
    heimweg: { n: 'Alte Straße', im: 'an der Alten Straße', g: 0, w: 1, b: 1, s: 0, x: 82, y: 58, raum: 'heimweg', feuer: [11, 13.4], von: [12, 20, Math.PI] },
    moor: { n: 'Moor', im: 'im Moor', g: 0, w: 1, b: 0, s: 0, x: 20, y: 74, raum: 'moor', feuer: [16, 19.2], von: [11, 14, Math.PI / 4] },
    ruine: { n: 'Ruine im Moor', im: 'bei der Ruine im Moor', g: 0, w: 1, b: 0, s: 1, x: 52, y: 80, raum: 'moor', feuer: [6.4, 13.6], von: [11, 14.6, -Math.PI / 2] }
  };
  const ZEIT = {
    zehn: { n: 'zehn', M: 1, N: 0, L: 1, R: 0 }, elf: { n: 'elf', M: 1, N: 0, L: 1, R: 1 }, zwoelf: { n: 'zwölf', M: 1, N: 1, L: 0, R: 0 }, eins: { n: 'eins', M: 0, N: 1, L: 0, R: 1 }, zwei: { n: 'zwei', M: 0, N: 1, L: 0, R: 0 }
  };
  const UHR = ['Der Mond steht bis zwölf.', 'Der Nebel kommt um zwölf.', 'Im Krug brennt bis elf Licht.', 'Der Nachtwächter ruft um elf und um eins.'];
  // Zu jedem Merkmal, was jemand sagt, wenn es stimmt (1) oder nicht stimmt (0)
  const SAGT = {
    g: { 1: ['Man hört die Glocke von Rabenfurt. Jede Stunde, die ganze Nacht.', 'Eure Kirchenglocke hat mich wachgehalten.', 'Bei jedem Glockenschlag zuckt der Koch.'], 0: ['Dort hört man keine Glocke. Man weiß nie, wie spät es ist.', 'Keine Glocke, kein Hund. Nur der Wind.', 'Wir haben die Stunden an Kerzen gezählt.'] },
    w: { 1: ['Meine Stiefel sind seit drei Tagen nass.', 'Frösche. Die ganze Nacht Frösche.', 'Beim Schlafen läuft einem das Wasser unter den Rücken.'], 0: ['Das Wasser kommt in Fässern. Dort gibt es keins.', 'Trockener Boden. Das lernt man zu schätzen.', 'Der Staub knirscht zwischen den Zähnen.'] },
    b: { 1: ['Harz an den Händen. Es geht nicht ab.', 'Nachts fallen einem Zapfen auf den Helm.', 'Zwischen den Stämmen sieht uns keiner.'], 0: ['Kein Baum weit und breit. Der Wind geht durch und durch.', 'Wir verheizen Zaunlatten. Holz wächst dort nicht.', 'Man sieht von dort jeden Stern.'] },
    s: { 1: ['Eine Mauer steht gegen den Wind. Wenigstens das.', 'Jemand hat seinen Namen in die Mauer geritzt. Mein Bett liegt daneben.', 'Die Steine sind älter als der Orden.'], 0: ['Nur Zelte. Keine Wand, an die man sich lehnt.', 'Wir schlafen unter Planen.', 'Dort steht kein Stein auf dem anderen.'] },
    M: { 1: ['Eine Laterne braucht keiner. Der Mond reicht.', 'Der Mond muss am Himmel stehen. Darauf besteht der Hauptmann.', 'Dann ist es fast so hell wie am Tag.'], 0: ['Erst, wenn der Mond weg ist.', 'Stockdunkel. So lautet der Befehl.', 'Ohne Mond. Wir zählen die Schritte.'] },
    N: { 1: ['Im Nebel findet uns keiner. Das ist der ganze Plan.', 'Man sieht dann die eigene Hand nicht mehr.', 'Der Nebel muss stehen. Vorher rührt sich niemand.'], 0: ['Noch vor dem Nebel. Danach verläuft man sich.', 'Klare Sicht. Sonst schießen wir uns selbst ins Bein.', 'Wenn der Nebel kommt, sind wir längst fertig.'] },
    L: { 1: ['Im Krug brennt dann noch Licht. Einer von uns sitzt dort.', 'Solange im Krug gesungen wird, hört uns niemand.'], 0: ['Erst, wenn im Krug das Licht aus ist.', 'Der Wirt muss schlafen. Der sieht zu viel.'] },
    R: { 1: ['Der Nachtwächter ruft. Beim letzten Wort gehen wir los.', 'Wir gehen, wenn der Nachtwächter seine Runde macht. Dann schauen alle auf ihn.'], 0: ['Der Nachtwächter muss sitzen. Vorher nicht.', 'Zwischen zwei Runden. Da schläft er im Stehen.'] }
  };
  // Der Orden. fam und ort braucht man für falsche Briefe und falsche Freunde, sie fallen nur beim Zuhören
  const ORDEN = [
    { n: 'Wendel Kruse', typ: 'gloeckner', geuebt: 1, fam: ['Tochter', 'Wiebke'], ort: 'Salzau', hoer: ['Ihr Vorgänger hat mit der Zange angefangen. Ich habe ihm drei Lager verraten. Keines gab es.', 'Wiebke zählt Treppen. Meine Tochter. Sie ist sechs und kommt nie an ein Ende.', 'In Salzau riecht das Brot nach Teer. Man merkt es erst, wenn man weg ist.', 'Nach dem Läuten höre ich eine Stunde lang nichts. Das war immer die schönste Stunde.'], lied: 'Ein Seil, ein Turm, ein Schlaf' },
    { n: 'Hinrich Vahl', typ: 'jaeger', fam: ['Bruder', 'Focke'], ort: 'Moorhude', hoer: ['Mein linker Schuh drückt. Den habe ich von Focke. Der hat zwei linke Füße.', 'Focke wollte nie zum Orden. Er ist der klügere Bruder.', 'Aus Moorhude kommt man nur mit dem Boot weg. Oder gar nicht.', 'Ich habe mal einen Bären laufen lassen. Bitte sagen Sie das keinem.'] },
    { n: 'Kunz Osterloh', typ: 'wache', fam: ['Frau', 'Marthe'], ort: 'Hallstede', hoer: ['Darf ich die Bank gerade rücken? Sie wackelt seit gestern.', 'Marthe hat die Bänke zu Hause selbst gebaut. Meine Frau. Keine wackelt.', 'Hallstede hat neun Häuser. In acht davon wohnt meine Verwandtschaft.', 'Die Helme sind alle zu groß. Man hört immer nur sich selbst.'] },
    { n: 'Bruder Eike', typ: 'novize', fam: ['Mutter', 'Alheit'], ort: 'Lüderitz', hoer: ['Ich bin erst seit Ostern dabei. Man lernt zuerst das Schweigen. Ich bin durchgefallen.', 'Meine Mutter glaubt, ich backe hier Hostien. Alheit sagt es jedem.', 'In Lüderitz gibt es ein Pferd, das Treppen steigt. Sonst nichts.', 'Der Rauch macht mich müde. Er macht alle müde. Das ist wohl der Zweck.'] },
    { n: 'Volkmar Rode', typ: 'jaeger', geuebt: 1, fam: ['Schwester', 'Hedda'], ort: 'Tiefenbrunn', hoer: ['Sie sitzen auf der falschen Seite. Der mit dem Licht im Rücken fragt.', 'Hedda ist die bessere Schützin. Meine Schwester trifft im Dunkeln.', 'In Tiefenbrunn hängt man nasse Hemden an die Tür. Gegen Leute wie Sie.', 'Ich habe das schon einmal gemacht. Auf Ihrem Stuhl.'] },
    { n: 'Onno Sievers', typ: 'wache', fam: ['Vater', 'Harke'], ort: 'Winterkrug', hoer: ['Bei Regen tut mir das Knie weh. Morgen regnet es.', 'Mein Vater hat dasselbe Knie. Harke. Er sagt das Wetter für das ganze Dorf an.', 'In Winterkrug ist es im Juli noch kalt. Man gewöhnt sich an nichts.', 'Ich kann Ihnen nichts sagen. Ich kann nur gut kochen.'] }
  ];
  const HOF = { n: 'Junker Lothar', typ: 'mensch', fam: ['Herr', 'Aurel'], ort: 'Hohenfahl', geuebt: 1, hoer: ['Ein Spiegel an jeder Wand. Wie aufmerksam. Und in keinem jemand.', 'Bei Aurel gibt es Musik zum Essen. Hier tropft es nur.', 'In Hohenfahl löscht man die Kerzen mit der Hand. Das gilt als Bildung.', 'Er wird nicht kommen. Er kommt nie. Er lässt bitten.'] };
  // Leute aus dem Dorf wissen nur, was sie nachts gesehen haben
  const DORF = { hoer: ['Meine Tür steht offen. Seit gestern Nacht steht zu Hause die Tür offen.', 'Wer füttert jetzt das Huhn?', 'Ich habe nichts gesehen. Ich sehe nie etwas. Das sage ich immer.', 'Im Dorf sagen sie, hier unten sei es warm. Das stimmt nicht.'] };
  const HAUPT = ['Hauptmann Rott', 'Hauptmann Lohse', 'Hauptmann Dressel'], LOSUNG = ['Asche zu Silber', 'Die Glocke irrt nie', 'Neun Kerzen, kein Schatten', 'Salz auf die Schwelle', 'Der Hahn schläft nicht'];

  // Was der Spieler tut (ich), was der andere darauf sagt (er)
  const MITTEL = {
    frage: { ich: ['„Wo. Und wann.“', '„Noch einmal von vorn.“', '„Sie wissen, was ich wissen will.“'] },
    zuhoeren: { ich: ['Ich stelle {ihm} Wasser hin und sage nichts.', 'Ich setze mich. Die Kerze brennt. Ich warte.', 'Ich rücke den Stuhl näher und höre zu.'] },
    drohen: { ich: ['Ich stehe auf. Mein Schatten tut es erst eine Sekunde später.', 'Ich zähle laut {seine} Herzschläge mit.', 'Ich puste die Kerze aus. Dann lasse ich sie wieder brennen.'], er: ['{haupt} holt mich hier heraus!', 'Nicht das Licht. Bitte nicht das Licht.', '{haupt} hat gesagt, ihr fragt nur. Er hat gesagt, ihr fragt nur!'] },
    schmerz: { er: ['{im}! {Im}, ich schwöre es!', 'Gut! Gut. {Im}. Bitte.', '{Im}. Schreiben Sie es auf. {Im}.'], danach: ['{Er} sagt es, noch bevor ich gefragt habe.', 'Danach ist es still. In der Nachbarzelle auch.', '{Er} sieht mich nicht an. {Er} sieht auf meine Hände.'] },
    hunger: { ich: 'Ich stelle ein Glas auf den Tisch. Voll. Es steht genau eine Handbreit zu weit weg.', er: ['Nehmen Sie das weg. Ich bitte Sie. Ich bitte nie.', 'Man hört es. Wissen Sie das? Man hört, dass es warm ist.'] },
    blut: { luege: 'Es schmeckt nach Schuld. Etwas von dem, was {er} gesagt hat, war gelogen.', wahr: 'Kalter Schweiß, Zwiebeln, Angst. Aber keine Schuld.', leer: '{Er} hat noch nichts gesagt. Auch das schmeckt man.' },
    gedanken: { ich: 'Ich sehe {ihn} an, bis {er} vergisst, dass ich da bin.', geuebt: '{Er} singt. Innen. Immer dieselben zwei Zeilen.', er: 'Eben war jemand in meinem Kopf. Mit dreckigen Schuhen.' }
  };
  const SCHWEIGT = ['Das sage ich nicht.', 'Fragen Sie den Nächsten.', 'Nein.'], WEITER = ['Mehr weiß ich nicht. Mehr sagen sie uns nicht.', 'Das war alles. Wirklich alles.'], GEIRRT = ['Ich habe mich geirrt. Schreiben Sie es neu.', 'Das von gestern war falsch. Sie wussten es, oder?'];
  const UNSCHARF = [['Wasser. Nein, Mauern. Ich weiß es nicht mehr.'], ['Bäume. Oder Zelte. Fragen Sie langsamer!'], ['Nachts. Es war Nacht. Es war dunkel, was wollen Sie denn hören?']];
  const HALT = { gut: ['Sie haben zugehört. Die ganze Zeit.', 'Verflucht. Ja.', 'Also gut. Schreiben Sie es richtig auf.'], falsch: ['Dann lügt der andere. Fragen Sie den anderen.', 'Bei mir stimmt es. Sehen Sie auf Ihre Karte.'] };
  // Täuschen: jede List hängt an einer Kleinigkeit, die man vorher gehört haben muss
  const LIST = {
    brief: { n: 'Ein falscher Brief', sub: 'Jemand von zu Hause hat geschrieben. Wer?', gut: 'Das ist ihre Schrift. Sie macht das E immer verkehrt herum.', schlecht: 'Den Namen kenne ich nicht. Wer hat das geschrieben? Sie?' },
    freund: { n: 'Ein falscher Mitgefangener', sub: 'Ein Diener mit Kapuze setzt sich in die Nachbarzelle. Woher kommt er?', gut: 'Einer aus {ort}! Hör zu. Falls du hier rauskommst.', schlecht: 'Von da kommt keiner so blass. Holen Sie Ihren Knecht wieder ab.' },
    rettung: { n: 'Eine falsche Rettung', sub: 'Schritte, ein Schlüssel, ein Flüstern: „Ich komme von …“', gut: '{haupt}! Ich wusste es. Schnell, merk dir das, falls ich es nicht schaffe.', schlecht: 'Der ist seit einem Jahr tot. Machen Sie die Tür wieder zu.' }
  };
  const PAKT = {
    brief: ['Einen Brief nach Hause', '5 Münzen. Binnen zwei Nächten.', 'Schreiben Sie nur, dass ich warm sitze.'], frei: ['Die Freiheit', 'Binnen drei Nächten lässt du ihn gehen.', 'Dann rechnen wir ab jetzt in Nächten.'], licht: ['Ein Licht in der Zelle', '3 Blut für eine Kerze, die nicht ausgeht. Sofort.', 'Man vergisst, wie die eigenen Hände aussehen.']
  };
  const WAND = [
    [['a', 'Hast du es ihm gesagt?'], ['b', 'Alles, nur das eine nicht.'], ['a', 'Welches?'], ['b', null]],
    [['b', 'Schläfst du?'], ['a', 'Nein. Ich denke an den Platz.'], ['b', 'Wo dein Bett liegt?'], ['a', null]],
    [['a', 'Er fragt immer nach der Stunde.'], ['b', 'Dann weiß er den Rest schon.'], ['a', 'Sag sie ihm bloß nicht.'], ['b', null]]
  ];
  // Die Fälle: was auf dem Spiel steht, was man findet, was geschieht, wenn man zu spät kommt
  const FALL = {
    lager: { n: 'Das Silberlager', frage: 'Wo liegt das Silber, und wann ist die Wache schwach?', kas: ['Der Orden hat Silber ins Tal gebracht. Kistenweise.', 'Wo es liegt, weiß keiner. Jedenfalls keiner, der frei herumläuft.'], sieg: 'Drei Kisten. Das Silber ist noch warm vom Gießen.', lohn: '+8 Silber, +30 Münzen', zuspaet: ['Das Silber ist verteilt', 'Heute Morgen trugen drei Männer im Dorf neue Knöpfe. Silberne. Sie haben sehr freundlich gegrüßt.'] },
    glocke: { n: 'Die zweite Glocke', frage: 'Wo steht die Gussform, und wann schläft der Gießer?', kas: ['Sie gießen eine Glocke. Nicht für die Kirche.', 'Wenn die läutet, fallen Leute wie du vom Dach.'], sieg: 'Die Form ist aus Lehm. Ich trete einmal zu. Ein Riss läuft bis nach oben.', lohn: 'Die Glocke des Ordens hat einen Sprung', zuspaet: ['Ein neuer Ton', 'In der Nacht läutete es im Wald. Kasimirs Laterne hat einen Sprung bekommen. Er sagt, das sei Absicht gewesen.'] },
    treffen: { n: 'Das Treffen', frage: 'Wo trifft sich der Verräter, und wann?', kas: ['Jemand aus dem Dorf redet mit dem Orden. Nachts, für Geld.', 'Ich tippe auf alle.'], sieg: 'Zwischen den Mänteln liegt eine Liste. Mein Name steht oben, falsch geschrieben.', lohn: 'Zwei Laternen gehen aus, +25 Münzen', zuspaet: ['Eine Liste am Brunnen', 'Jemand hat aufgeschrieben, in welchen Nächten deine Fenster hell waren. Es fehlt keine.'] },
    sturm: { n: 'Der Sturm', frage: 'Wo sammeln sie sich, und wann gehen sie los?', kas: ['Sie sammeln sich. Diesmal nicht im Dorf.', 'Diesmal für dich.'], sieg: 'Zwölf Leitern. Alle genau so hoch wie meine Mauer.', lohn: '+6 Stein, +4 Eisen, der Sturm fällt aus', zuspaet: ['Leitern', 'Sie kamen kurz vor dem Morgen, mit zwölf Leitern. Es fehlen Stein, Eisen und ein Stück der Mauer. Und im Sarg lag ein fremder Handschuh.'] },
    gast: { n: 'Aurels Wagen', frage: 'Wo hält Aurels Wagen, und wann steigt niemand aus?', kas: ['Aurel schickt einen Wagen ins Tal. Ohne Kutscher.', 'Was drin liegt, summt.'], sieg: 'Im Wagen stehen acht Gläser in Stroh. Jedes ist beschriftet. Keins mit einem Namen.', lohn: '+4 Seelen, +1 Phiole', zuspaet: ['Räderspuren', 'Vor dem Tor stand in der Nacht ein Wagen. Man sieht, wo die Pferde gewartet haben. Es waren keine Hufe.'] }
  };
  const FALSCH = ['Er hat gesagt, was ich hören wollte.', 'Das Feuer brennt für mich. Sie haben Tee gekocht.', 'Einer hebt den Becher, als ich komme. Er hat gewartet.'], KALT = ['Die Asche ist noch warm. Eine Stunde früher, und ich hätte sie gehabt.', 'Zu früh. Das Feuer ist noch nicht einmal an.'];
  const SCHICKSAL = {
    frei: { er: ['Einfach so?', 'Wo ist hier oben?'], ged: '{Er} geht rückwärts bis zur Tür.' }, vergiss: { er: ['Ich war angeln. Drei Tage. Es hat nichts gebissen.'], ged: '{Er} lächelt mich an wie einen Fremden. Das bin ich dann wohl.' }, tot: { ged: 'Die Tür. Die Kerze. Danach steht die Zelle offen.', kas: 'Der hat dir gestern noch von zu Hause erzählt.' },
    doppel: { er: ['Und wenn sie mich fragen, wo ich war?', 'Bei Ihnen lernt man wenigstens lügen.'], ged: '{Er} geht. An der Leiter übt {er} schon ein müdes Gesicht.' }, geld: { orden: ['Vierzig Münzen, abgezählt', 'Unter dem Beutel liegt ein Zettel: „Er war mehr wert. {haupt}.“'], dorf: ['Ein Beutel am Tor', 'Darin liegen Münzen, ein Ring und ein halbes Brot. Sie haben alles gegeben, was da war.'] },
    dienen: { er: ['Bekommt man hier Lohn?', 'Und die Zelle? Darf ich die behalten?'], ged: 'Der Mantel hängt jetzt am Haken neben der Leiter. Als hätte er dort immer gehangen.' }
  };
  const KASIMIR = {
    halle: [['KAS', 'Unter der Halle ist noch ein Stockwerk. Ich habe es nie erwähnt.'], ['du', 'Warum nicht?'], ['KAS', 'Ich war dort mal Gast.']],
    unten: [['ged', 'Vier Zellen, ein Tisch. In der letzten liegt ein Löffel.'], ['KAS', 'Meiner! Ich habe elf Jahre gegraben.'], ['ged', 'Das Loch ist so tief wie ein Daumen.'], ['KAS', 'Es war ein weicher Löffel.']],
    erster: 'Drei Fragen, dann ist die Kerze unten. Und glaub ihm nicht. Glaub der Karte.', zweiter: 'Zwei Köpfe, zwei Geschichten. Leg sie nebeneinander. Eine wackelt.'
  };
  return { ORT, ZEIT, UHR, SAGT, ORDEN, HOF, DORF, HAUPT, LOSUNG, MITTEL, SCHWEIGT, WEITER, GEIRRT, UNSCHARF, HALT, LIST, PAKT, WAND, FALL, FALSCH, KALT, SCHICKSAL, KASIMIR };
})();
