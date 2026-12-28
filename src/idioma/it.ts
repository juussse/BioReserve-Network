import type { Textos } from './es';

export const it: Textos = {
  local: 'it-IT',
  pestanas: { inicio: 'Home', blog: 'Blog', camara: 'Foto', mapa: 'Mappa', reserva: 'Riserva' },
  idioma: { titulo: 'Scegli la lingua', cambiar: 'Lingua', nota: 'Potrai cambiarla in seguito in Riserva.', continuar: 'Continua' },
  porConfirmar: 'Da confermare con la riserva:',
  volver: 'Indietro',
  inicio: { sobre: 'Riserva biologica', lugar: 'Costa di Oaxaca, Messico', reciente: 'Ultime notizie', todo: 'Vedi tutto' },
  donar: {
    boton: 'Dona', titulo: 'Aiuta a proteggere la riserva', corto: 'La tua donazione sostiene il ripristino degli habitat, l’educazione e la ricerca.',
    texto: 'Le donazioni vanno a BioReserves Network, l’organizzazione senza scopo di lucro della Riserva biologica Cerro Hermoso. Sostengono il ripristino degli habitat, l’educazione, la ricerca e le campagne di sterilizzazione.',
    sinRed: 'Serve una connessione a internet per donare. Torna qui quando avrai segnale.', paypal: 'Dona con PayPal', nota: 'PayPal si apre nel browser. L’app non vede né conserva i tuoi dati di pagamento.',
  },
  blog: {
    copia: (hace) => `Sei offline. Copia salvata ${hace}; si aggiornerà al ritorno del segnale.`,
    vacio: 'Sei offline. Il blog verrà salvato qui la prima volta che avrai internet.',
    fallaCopia: 'Impossibile aggiornare il blog. Stai leggendo la copia salvata.', falla: 'Impossibile caricare il blog.', reintentar: 'Riprova',
    actualizado: (hace) => `Aggiornato ${hace}`, noExiste: 'Questo articolo non è più nel blog.', pagina: 'Vedi sul sito',
    enlaces: 'I video e i link di questo articolo richiedono una connessione.',
  },
  hace: { momento: 'proprio ora', min: (n) => `${n} min fa`, horas: (n) => `${n} h fa`, dias: (n) => (n === 1 ? '1 giorno fa' : `${n} giorni fa`) },
  mapa: {
    descripcion: 'Mappa della riserva con strade, vegetazione, spiaggia e mare', oceano: 'Oceano Pacifico', carretera: 'Strada',
    aqui: 'Sei qui', ver: 'Mostra dove sono', acercar: 'Ingrandisci', alejar: 'Riduci',
    negado: 'Attiva il permesso di localizzazione nelle impostazioni del telefono per vedere dove sei.', error: 'Nessun segnale GPS. Prova in un luogo aperto.',
    buscando: 'Ricerca della posizione…', lejos: (d) => `Sei a ${d} dalla riserva.`, sinRutas: 'I sentieri appariranno qui quando la riserva li avrà registrati.',
    dificultad: { facil: 'facile', media: 'medio', dificil: 'difficile' },
  },
  camara: {
    titulo: 'Usa la fotocamera nella riserva', texto: 'Serve a leggere il codice QR della tua capanna e a fotografare piante e animali. Le foto restano sul tuo telefono.',
    permitir: 'Consenti fotocamera', ajustes: 'Apri impostazioni', ayuda: 'Inquadra il QR della tua capanna o fotografa una pianta o un animale', tomar: 'Scatta foto',
    otroQr: 'Questo codice QR non è di una capanna della riserva.', fallaFoto: 'Impossibile scattare la foto. Riprova.', fallaCamara: 'Impossibile aprire la fotocamera.',
    foto: 'Foto scattata', sinModelo: 'Non possiamo ancora riconoscere le specie',
    sinModeloTexto: 'Stiamo preparando un modello con le specie della zona. Quando sarà pronto, qui vedrai il nome e le informazioni di ciò che fotografi, anche senza internet.',
    cuidado: 'Osserva a distanza. Non toccare e non mangiare nulla che non conosci.', otra: 'Scatta un’altra foto',
  },
  cabana: {
    pantalla: 'La tua capanna', nombre: 'Capanna', bienvenido: 'Ti diamo il benvenuto nella riserva', lee: 'Leggi prima di sistemarti.', entendido: 'Ho capito',
    noExiste: 'Capanna non trovata', revisa: 'Controlla il codice o chiedi al personale della riserva.',
    emergencia: 'In caso di emergenza', emergenciaTexto: (n) => `Chiama il 911 e di’ che sei alla Reserva Biológica Cerro Hermoso, Oaxaca, nella capanna («cabaña») ${n}.`,
    llamar: 'Chiama il 911', emergenciaPendiente: 'telefono del personale di turno e clinica più vicina.',
  },
  grupos: { quienes: 'Chi siamo', comunidad: 'Comunità', seguridad: 'Sicurezza', visita: 'La tua visita' },
  seccionNoExiste: 'Sezione non trovata.',
  secciones: {
    mision: { titulo: 'Missione', parrafos: ['Preservare la fauna e la flora endemiche riforestando, educando, cercando alternative ecologiche e creando lavoro per uno stile di vita più sostenibile nelle comunità.'] },
    vision: { titulo: 'Visione', parrafos: ['Comunità sostenibili che preservano gli habitat naturali e la fauna selvatica.'] },
    programas: { titulo: 'Programmi', parrafos: ['La riserva porta avanti cinque programmi:'], puntos: ['Vivaio comunitario', 'Campagne di sterilizzazione di cani e gatti', 'Ripristino degli habitat', 'Educazione', 'Ricerca'] },
    pueblo: { titulo: 'Villaggio di Cerro Hermoso', pendiente: 'storia del villaggio, servizi e attività consigliate dalla comunità.' },
    chacahua: {
      titulo: 'Lagune di Chacahua',
      parrafos: [
        'Il Parco nazionale Lagunas de Chacahua è un’area naturale protetta dal 1937.',
        'Dal 2008 è anche una zona umida di importanza internazionale, con 17.424 ettari iscritti nella Convenzione di Ramsar.',
        'La spiaggia della baia di Chacahua fa parte dal 1986 di un santuario per la protezione delle tartarughe marine.',
      ],
    },
    emergencia: { titulo: 'Contatto di emergenza', parrafos: ['In caso di emergenza in Messico, chiama il 911. Di’ che sei a Cerro Hermoso, Oaxaca, e descrivi il luogo.'], accion: 'Chiama il 911', pendiente: 'telefono della riserva e clinica più vicina.' },
    'fauna-sensible': {
      titulo: 'Fauna sensibile', parrafos: ['Gli animali che vedrai sono selvatici. Nella zona ci sono coccodrilli: rispetta i cartelli e non avvicinarti alla riva.'],
      puntos: ['Osserva a distanza e in silenzio.', 'Non dare cibo agli animali e non toccarli.', 'Non usare il flash, soprattutto di notte.', 'Se vedi una tartaruga o un nido sulla spiaggia, allontanati e non illuminarlo.'],
    },
    mar: { titulo: 'Mare e spiaggia', parrafos: ['In mare aperto possono esserci forti correnti. Chiedi alla gente del posto prima di entrare in acqua.'], puntos: ['Non nuotare da solo né di notte.', 'Porta acqua, cappello e protezione solare.', 'Porta via tutti i tuoi rifiuti.'], pendiente: 'zone sicure per nuotare.' },
    'no-fumar': { titulo: 'Vietato fumare', parrafos: ['Non fumare e non accendere fuochi nella riserva. Un mozzicone può causare un incendio e danneggiare la fauna.'] },
    senderos: { titulo: 'Sentieri ed escursioni', parrafos: ['Cammina solo sui sentieri segnalati e avvisa qualcuno prima di partire.'], puntos: ['Indossa scarpe chiuse.', 'Porta acqua e repellente.', 'Risparmia la batteria del telefono: il segnale può mancare.'], pendiente: 'nome, distanza e difficoltà di ogni sentiero.' },
    aves: { titulo: 'Osservazione degli uccelli', parrafos: ['L’amazzone frontebianca (Amazona albifrons) è uno degli uccelli nativi della riserva. Mangia frutti e semi e, disperdendoli, aiuta la foresta a rigenerarsi.'], puntos: ['Esci presto, quando gli uccelli sono più attivi.', 'Porta un binocolo e indossa colori discreti.'] },
    banos: { titulo: 'Bagni', pendiente: 'posizione e orari.' },
  },
  apartados: {
    estancia: {
      titulo: 'Durante il soggiorno',
      puntos: ['Chiudi porte e finestre quando esci, così gli animali non entrano.', 'Conserva il cibo in contenitori chiusi. Non lasciarlo fuori.', 'Spegni luci e ventilatori quando non li usi.', 'Risparmia acqua e porta via i rifiuti o separali.', 'Di notte abbassa il volume e usa poca luce.'],
      pendiente: 'orari di arrivo e partenza, acqua potabile, elettricità e dove lasciare i rifiuti.',
    },
    seguridad: {
      titulo: 'La tua sicurezza',
      puntos: ['Scuoti scarpe, asciugamani e lenzuola prima di usarli: possono esserci scorpioni o ragni.', 'Di notte cammina con una torcia e scarpe chiuse.', 'Non avvicinarti alla riva della laguna: nella zona ci sono coccodrilli.', 'Chiedi al personale prima di entrare in mare. Possono esserci forti correnti.', 'Non fumare e non accendere fuochi.'],
      pendiente: 'uscita di emergenza, punto di ritrovo, estintore e cassetta di pronto soccorso.',
    },
  },
  fotos: { laguna: 'Uccelli posati su un tronco nella laguna', flor: 'Fiori gialli in una mano', jacana: 'Jacana vicino all’acqua', coaties: 'Due coati ai piedi di un albero', aguila: 'Falco pescatore su un ramo' },
};
