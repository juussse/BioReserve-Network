import type { Textos } from './es';

export const en: Textos = {
  local: 'en-US',
  pestanas: { inicio: 'Home', blog: 'Blog', camara: 'Camera', mapa: 'Map', reserva: 'Reserve' },
  idioma: { titulo: 'Choose your language', cambiar: 'Language', nota: 'You can change it later under Reserve.', continuar: 'Continue' },
  porConfirmar: 'To be confirmed by the reserve:',
  volver: 'Go back',
  inicio: { sobre: 'Biological Reserve', lugar: 'Coast of Oaxaca, Mexico', reciente: 'Latest news', todo: 'See all' },
  donar: {
    boton: 'Donate', titulo: 'Help care for the reserve', corto: 'Your donation supports habitat restoration, education and research.',
    texto: 'Donations go to BioReserves Network, the nonprofit organization behind the Cerro Hermoso Biological Reserve. They support habitat restoration, education, research and spay and neuter campaigns.',
    sinRed: 'You need internet to donate. Come back when you have a signal.', paypal: 'Donate with PayPal', nota: 'PayPal opens in your browser. The app never sees or stores your payment details.',
  },
  blog: {
    copia: (hace) => `You're offline. This copy was saved ${hace}; it will update when the signal returns.`,
    vacio: "You're offline. The blog will be saved here the first time you have internet.",
    fallaCopia: "The blog couldn't be updated. You're reading the saved copy.", falla: "The blog couldn't be loaded.", reintentar: 'Try again',
    actualizado: (hace) => `Updated ${hace}`, noExiste: 'This post is no longer on the blog.', pagina: 'View on the website',
    enlaces: 'Videos and links in this post need a connection.',
  },
  hace: { momento: 'just now', min: (n) => `${n} min ago`, horas: (n) => `${n} h ago`, dias: (n) => (n === 1 ? '1 day ago' : `${n} days ago`) },
  mapa: {
    descripcion: 'Map of the reserve with roads, vegetation, beach and sea', oceano: 'Pacific Ocean', carretera: 'Road',
    aqui: 'You are here', ver: 'Show where I am', acercar: 'Zoom in', alejar: 'Zoom out',
    negado: 'Turn on location permission in your phone settings to see where you are.', error: 'No GPS signal. Try an open area.',
    buscando: 'Finding your location…', lejos: (d) => `You are ${d} from the reserve.`, sinRutas: 'Trails will appear here once the reserve records them.',
    dificultad: { facil: 'easy', media: 'moderate', dificil: 'hard' },
  },
  camara: {
    titulo: 'Use the camera in the reserve', texto: "Use it to scan your cabin's QR code and to photograph plants and animals. Photos never leave your phone.",
    permitir: 'Allow camera', ajustes: 'Open settings', ayuda: "Point at your cabin's QR code, or take a photo of a plant or animal", tomar: 'Take photo',
    otroQr: "This QR code isn't for a cabin in the reserve.", fallaFoto: "The photo couldn't be taken. Try again.", fallaCamara: "The camera couldn't be opened.",
    foto: 'Photo taken', sinModelo: "We can't identify species yet",
    sinModeloTexto: "We're preparing a model with local species. When it's ready, you'll see the name and details of what you photograph here, even offline.",
    cuidado: "Watch from a distance. Don't touch or eat anything you don't know.", otra: 'Take another photo',
  },
  cabana: {
    pantalla: 'Your cabin', nombre: 'Cabin', bienvenido: 'Welcome to the reserve', lee: 'Please read this before you settle in.', entendido: 'Got it',
    noExiste: "We couldn't find that cabin", revisa: 'Check the code or ask the reserve staff.',
    emergencia: 'In an emergency', emergenciaTexto: (n) => `Call 911 and say you are at Reserva Biológica Cerro Hermoso, Oaxaca, in cabin ("cabaña") ${n}.`,
    llamar: 'Call 911', emergenciaPendiente: 'phone number for staff on duty and nearest clinic.',
  },
  grupos: { quienes: 'About us', comunidad: 'Community', seguridad: 'Safety', visita: 'Your visit' },
  seccionNoExiste: "We couldn't find this section.",
  secciones: {
    mision: { titulo: 'Mission', parrafos: ['To preserve endemic wildlife and plants by reforesting, educating, seeking ecological alternatives and creating jobs for a more sustainable way of life in the communities.'] },
    vision: { titulo: 'Vision', parrafos: ['Sustainable communities that preserve natural habitats and wildlife.'] },
    programas: { titulo: 'Programs', parrafos: ['The reserve runs five programs:'], puntos: ['Community nursery', 'Spay and neuter campaigns for dogs and cats', 'Habitat restoration', 'Education', 'Research'] },
    pueblo: { titulo: 'Cerro Hermoso village', pendiente: 'village history, services and businesses recommended by the community.' },
    chacahua: {
      titulo: 'Chacahua Lagoons',
      parrafos: [
        'Lagunas de Chacahua National Park has been a protected natural area since 1937.',
        'Since 2008 it has also been a wetland of international importance, with 17,424 hectares listed under the Ramsar Convention.',
        'The beach at Chacahua Bay has been part of a sanctuary protecting sea turtles since 1986.',
      ],
    },
    emergencia: { titulo: 'Emergency contact', parrafos: ['In an emergency in Mexico, call 911. Say you are in Cerro Hermoso, Oaxaca, and describe the place.'], accion: 'Call 911', pendiente: "the reserve's phone number and nearest clinic." },
    'fauna-sensible': {
      titulo: 'Sensitive wildlife', parrafos: ['The animals you will see are wild. There are crocodiles in the area: obey the signs and stay away from the water\u2019s edge.'],
      puntos: ['Watch quietly from a distance.', 'Never feed or touch any animal.', "Don't use flash, especially at night.", "If you see a turtle or a nest on the beach, move away and don't shine a light on it."],
    },
    mar: { titulo: 'Sea and beach', parrafos: ['There can be strong currents in open water. Ask local people before going in.'], puntos: ["Don't swim alone or at night.", 'Bring water, a hat and sun protection.', 'Take all your trash with you.'], pendiente: 'safe swimming areas.' },
    'no-fumar': { titulo: 'No smoking', parrafos: ["Don't smoke or light fires inside the reserve. A cigarette butt can start a wildfire and harm wildlife."] },
    senderos: { titulo: 'Trails and hikes', parrafos: ['Walk only on marked trails and tell someone before you leave.'], puntos: ['Wear closed shoes.', 'Bring water and insect repellent.', 'Save phone battery: the signal can fail.'], pendiente: 'name, distance and difficulty of each trail.' },
    aves: { titulo: 'Birdwatching', parrafos: ['The white-fronted parrot (Amazona albifrons) is one of the reserve\u2019s native birds. It eats fruit and seeds, and by spreading them it helps the forest regenerate.'], puntos: ['Go early, when birds are most active.', 'Bring binoculars and wear muted colors.'] },
    banos: { titulo: 'Restrooms', pendiente: 'location and hours.' },
  },
  apartados: {
    estancia: {
      titulo: 'During your stay',
      puntos: ["Close doors and windows when you go out so animals don't get in.", "Keep food in closed containers. Don't leave it outside.", "Turn off lights and fans when you aren't using them.", 'Save water, and take your trash with you or sort it.', 'At night, keep noise down and use little light.'],
      pendiente: 'check-in and check-out times, drinking water, electricity and where to leave trash.',
    },
    seguridad: {
      titulo: 'Your safety',
      puntos: ['Shake out shoes, towels and bedding before using them: there may be scorpions or spiders.', 'At night, walk with a flashlight and closed shoes.', 'Stay away from the edge of the lagoon: there are crocodiles in the area.', 'Ask the staff before going into the sea. There can be strong currents.', "Don't smoke or light fires."],
      pendiente: 'emergency exit, meeting point, fire extinguisher and first aid kit.',
    },
  },
  fotos: { laguna: 'Birds perched on a log in the lagoon', flor: 'Yellow flowers in a hand', jacana: 'Jacana by the water', coaties: 'Two coatis at the foot of a tree', aguila: 'Osprey on a branch' },
};
