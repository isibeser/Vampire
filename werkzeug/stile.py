"""Welcher Raum bekommt welchen Baustil"""
def fuer(R):
    d = R.d; s = d['stil']; raum = d['raum']; o = {}
    if s == 'mine':
        o.update(nacht=1.5, stoffe={'alle': dict(ader=.45), 'sohle': dict(nass=.75)}, dichte=19.5)
        if raum == 'ader': o['stoffe']['alle']['ader'] = 1; o.update(erz=9)
        if raum == 'nest': o.update(netze=1, stollen=3)
        if raum == 'schmiede': o.update(esse=1, stollen=1)
        if raum == 'rudel': o.update(zwinger=1, stollen=0)
        return 'stil_mine', o
    if s == 'brunnen':   # kühl, nass, Algen, Mondblau
        o.update(pfeiler='rund', rund=1, abgrund='wasser', nischenart=['brunnen', 'kerzen', 'brunnen', 'statue'], wurzeln=raum in ('kreuzgang', 'schacht', 'mond'), leiter='eisen', zugemauert=False, nacht=2.9, nachtfarbe=(.34, .62, 1), radwatt=.75, stoffe={'alle': dict(ton=[.80, .95, 1.04], nass=.95, alge=.85), 'wasser': dict(ton=[.8, 1, 1.15])})
        if raum == 'spiegel': o.update(joch=4.4, nischen=5)
        if raum in ('beterinnen', 'puppen'): o.update(nischenart=['statue', 'statue', 'brunnen'], nischen=5 if raum == 'beterinnen' else 3)
        return 'stil_stein', o
    if s == 'altar':   # Blutmond, Banner, schwarzer Stein
        o.update(pfeiler='dorn', apsis=1, joch=5.8, S=3.7, HB=3.2, mondfarbe=(1.75, .20, .12), mondkraft=1.3, nacht=1.3, nachtfarbe=(1, .26, .20), himmel=(.22, .04, .03), kerzen=15, radwatt=1.35, banner=7, nischen=4, nischenart=['statue', 'glut', 'statue'], radfarbe=2, wurzeln=True, stoffe={'alle': dict(ton=[1.0, .80, .78], nass=.6), 'stein': dict(ton=[.80, .66, .66])})
        return 'stil_stein', o
    if s == 'schrein':   # dunkler, violetter Stein, Vierkantpfeiler, Fackeln, Glut in der Tiefe
        nr = d['ort'][-1]; fl = sum(f != 0 for z in R.feld for f in z); o.update(pfeiler='kant', fuge='glut', abgrund='glut', wurzeln=False, nischen=max(1, round(fl / 26)), nischenart=['glut', 'statue', 'glut'], fackeln=max(2, round(fl / 15)), fackelwatt=125, kerzen=max(3, round(fl / 17)), radleuchter=fl > 60, nacht=2.3, nachtfarbe=(.55, .42, 1), stoffe={'alle': dict(ton=[1.0, .87, 1.2], nass=.3), 'boden': dict(ton=[1.0, .92, 1.16], nass=.4)})
        if nr == '1': o.update(nischenart=['statue', 'kerzen'], fackeln=2, kerzen=max(3, round(fl / 14)))   # Magda: Kerzen und Namen
        if nr == '2': o.update(fackelfarbe=2)                                                                 # Jost: Feuer
        if nr == '3': o.update(fuge='mondglas', abgrund='wasser', nischenart=['brunnen', 'statue'], fackeln=max(2, round(fl / 30)), nacht=2.8, nachtfarbe=(.4, .6, 1), stoffe={'alle': dict(ton=[.86, .94, 1.2], nass=.8, alge=.25), 'wasser': dict(ton=[.8, .95, 1.3])})   # Enna: kaltes Ufer
        if nr == '5': o.update(fackeln=2, nacht=2.6, nachtfarbe=(.42, .40, 1), nischenart=['statue', 'glut'])   # Senta: die lange Nacht
        if R.raetsel: o.update(nischenart=['statue'] if nr != '3' else ['brunnen'])
        return 'stil_stein', o
    if s in ('gruft', 'halle'):
        if raum == 'kirche': o.update(wurzeln=False)
        if raum == 'kraehenfels': o.update(pfeiler='kant', wurzeln=False, apsis=1, S=3.9, HB=3.3, nischen=5, nischenart=['statue', 'glut', 'statue'], banner=6, kerzen=11, nacht=3.1, nachtfarbe=(.46, .62, 1), mondkraft=1.6, radwatt=.9, stoffe={'alle': dict(ton=[.86, .93, 1.08], nass=.45), 'stein': dict(ton=[.82, .88, 1.0])})
        if raum == 'saerge': o.update(pfeiler='kant', wurzeln=True, S=3.6, HB=2.4, nischen=4, nischenart=['kerzen', 'statue'], kerzen=14, nacht=2.9, nachtfarbe=(.44, .58, 1), mondkraft=1.7, radwatt=.7, stoffe={'alle': dict(ton=[.84, .92, 1.1], nass=.6)})
        if raum in ('turma', 'turmb', 'turmc'): o.update(pfeiler='kant', wurzeln=False, S=4.2, HB=2.6, nischen={'turma': 5, 'turmb': 4, 'turmc': 3}[raum], nischenart=['statue', 'kerzen'] if raum == 'turmc' else ['statue', 'glut'], kerzen={'turma': 8, 'turmb': 7, 'turmc': 12}[raum], nacht=2.4, nachtfarbe=(.42, .74, .86), mondkraft=1.5, radwatt=1.0, stoffe={'alle': dict(ton=[1.12, 1.0, .82])})
        if raum == 'abgrund': o.update(steg=(6, 3), kerzen=13, radwatt=1.15, mondkraft=.6)
        if raum == 'kerker': o.update(pfeiler='rund', wurzeln=True, S=2.75, HB=1.7, nischen=2, nischenart=['kerzen'], kerzen=6, fackeln=4, fackelwatt=70, fenster=False, radwatt=.8, nacht=.5, stoffe={'alle': dict(ton=[.92, .90, .88], nass=.8, alge=.2)})
        if raum == 'glockefuss': o.update(pfeiler='kant', wurzeln=False, S=3.4, HB=2.6, nischen=4, nischenart=['kerzen', 'statue'], kerzen=9, fackeln=3, nacht=2.4, nachtfarbe=(.42, .58, 1), mondkraft=1.5, radwatt=.8, stoffe={'alle': dict(ton=[.96, .97, 1.04], nass=.4)})
        if raum == 'glockestube': o.update(pfeiler='kant', wurzeln=False, S=4.6, HB=3.0, nischen=0, kerzen=5, radleuchter=False, nacht=3.4, nachtfarbe=(.42, .58, 1), mondkraft=2.0, stoffe={'alle': dict(ton=[.90, .95, 1.08], nass=.5)})
        if raum == 'thron': o.update(apsis=1, joch=4.6, nischen=4, sarg=2)
        if raum in ('ritter', 'grab', 'buch', 'halle') and s == 'gruft': o.update(sarg={'ritter': 3, 'grab': 2, 'buch': 2, 'halle': 2}[raum])
        return 'stil_stein', o
    if s == 'haus':
        o.update(decke='flach' if d['raum'] in ('amt', 'ott', 'konrad', 'naeherin') else 'dach', nacht=.7, dichte=17)
        if d.get('ruine'): o.update(nacht=2.2, himmel_kraft=1.2, mondkraft=1.3)
        return 'stil_haus', o
    if s == 'wurzel':
        o.update(nacht=3.2, dichte=13, mondkraft=1.3)
        if raum == 'wurzel': o.update(nacht=3.6, mond=False, mondkraft=1.7, loch=(7, 6), haenge=22)                       # der Mond fällt mitten in den Harzsee
        if raum == 'decke': o.update(nacht=3.6, mond=False, mondkraft=1.5, loch=(6, 7), reif=False, kerzen=.8, kerzenwatt=28, saeulenkerzen=30, haenge=26, dichte=12)                       # unten Kerzen, oben schwarz
        if raum == 'nest': o.update(nacht=5.5, mondkraft=1.2, kerzen=0, tropfen=2.4, flecht=1, reif=False)                       # nur Harz, die Wand ist geflochten
        if raum == 'herz': o.update(nacht=3, mond=False, kerzen=0, tropfen=2.4, reif=False, haenge=10, gesicht=(7, 3))            # das Herz leuchtet selbst
        if raum == 'krone': return 'stil_krone', dict(nacht=2.6, dichte=12, mondkraft=1.25, himmel=(.10, .16, .28), himmel_kraft=1.1)
        return 'stil_wurzel', o
    if s in ('dorf', 'friedhof', 'wald', 'moor', 'hof', 'feld'): raise SystemExit('Orte im Freien baut aussenbacken.py')
    raise SystemExit('kein Stil: ' + s)
