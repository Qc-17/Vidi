# Vidi

Diario personale per registrare film e serie viste. Interfaccia responsive, tema chiaro/scuro e tre modalità di consultazione.

## Funzionalità

- Schede per **film** e **serie**.
- Data di visione singola oppure periodo indicativo (massimo 30 giorni).
- Valutazione da 0 a 10, cast, trama e note.
- Ricerca e ordinamento per data o voto.
- Visualizzazione completa, sintetica e calendario.
- Statistiche: conteggi per tipo, media e massimo dei voti, distribuzione delle valutazioni e titoli per anno.
- Tema chiaro/scuro, con preferenza salvata.
- PWA installabile e shell disponibile offline dopo il primo caricamento.

## Struttura

```text
Vidi/
├── index.html              # Struttura e viste dell'app
├── style.css               # Stili responsive e temi
├── app.js                  # Logica, rendering e persistenza
├── manifest.webmanifest    # Metadati PWA
├── sw.js                   # Service worker e cache offline
├── assets/
│   └── icon.svg            # Icona dell'app
└── README.md
```

## Avvio

Apri il sito pubblicato via HTTPS, ad esempio tramite GitHub Pages. Il service worker e l'installazione PWA richiedono un contesto sicuro (HTTPS o localhost). Dopo il primo caricamento, le risorse principali vengono memorizzate nella cache.

## Dati e privacy

Le schede sono salvate in `localStorage` nel browser. Non vengono inviate a un server e non si sincronizzano automaticamente tra dispositivi. Cancellare i dati del sito o il browser può eliminarle: esportazione e sincronizzazione cloud non sono attualmente previste.

## Compatibilità

I dati della versione precedente vengono mantenuti. Le schede già presenti, prive del campo `type`, sono interpretate come film.
