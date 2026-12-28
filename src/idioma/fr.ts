import type { Textos } from './es';

export const fr: Textos = {
  local: 'fr-FR',
  pestanas: { inicio: 'Accueil', blog: 'Blog', camara: 'Photo', mapa: 'Carte', reserva: 'Réserve' },
  idioma: { titulo: 'Choisissez votre langue', cambiar: 'Langue', nota: 'Vous pourrez la changer plus tard dans Réserve.', continuar: 'Continuer' },
  porConfirmar: 'À confirmer par la réserve :',
  volver: 'Retour',
  inicio: { sobre: 'Réserve biologique', lugar: 'Côte de Oaxaca, Mexique', reciente: 'Dernières nouvelles', todo: 'Tout voir' },
  donar: {
    boton: 'Faire un don', titulo: 'Aidez à protéger la réserve', corto: 'Votre don soutient la restauration des habitats, l’éducation et la recherche.',
    texto: 'Les dons sont versés à BioReserves Network, l’organisation à but non lucratif de la Réserve biologique Cerro Hermoso. Ils soutiennent la restauration des habitats, l’éducation, la recherche et les campagnes de stérilisation.',
    sinRed: 'Il faut une connexion internet pour faire un don. Revenez quand vous aurez du réseau.', paypal: 'Donner avec PayPal', nota: 'PayPal s’ouvre dans votre navigateur. L’application ne voit ni ne conserve vos données de paiement.',
  },
  blog: {
    copia: (hace) => `Hors connexion. Copie enregistrée ${hace} ; elle sera mise à jour au retour du réseau.`,
    vacio: 'Hors connexion. Le blog sera enregistré ici dès votre première connexion.',
    fallaCopia: 'Impossible de mettre à jour le blog. Vous lisez la copie enregistrée.', falla: 'Impossible de charger le blog.', reintentar: 'Réessayer',
    actualizado: (hace) => `Mis à jour ${hace}`, noExiste: 'Cet article n’est plus sur le blog.', pagina: 'Voir sur le site',
    enlaces: 'Les vidéos et les liens de cet article nécessitent une connexion.',
  },
  hace: { momento: 'à l’instant', min: (n) => `il y a ${n} min`, horas: (n) => `il y a ${n} h`, dias: (n) => (n === 1 ? 'il y a 1 jour' : `il y a ${n} jours`) },
  mapa: {
    descripcion: 'Carte de la réserve avec chemins, végétation, plage et mer', oceano: 'Océan Pacifique', carretera: 'Route',
    aqui: 'Vous êtes ici', ver: 'Voir ma position', acercar: 'Zoom avant', alejar: 'Zoom arrière',
    negado: 'Activez l’autorisation de localisation dans les réglages du téléphone pour voir votre position.', error: 'Pas de signal GPS. Essayez dans un endroit dégagé.',
    buscando: 'Recherche de votre position…', lejos: (d) => `Vous êtes à ${d} de la réserve.`, sinRutas: 'Les sentiers apparaîtront ici lorsque la réserve les aura enregistrés.',
    dificultad: { facil: 'facile', media: 'moyen', dificil: 'difficile' },
  },
  camara: {
    titulo: 'Utilisez l’appareil photo dans la réserve', texto: 'Il sert à lire le code QR de votre cabane et à photographier plantes et animaux. Les photos restent sur votre téléphone.',
    permitir: 'Autoriser l’appareil photo', ajustes: 'Ouvrir les réglages', ayuda: 'Visez le code QR de votre cabane, ou photographiez une plante ou un animal', tomar: 'Prendre une photo',
    otroQr: 'Ce code QR ne correspond pas à une cabane de la réserve.', fallaFoto: 'La photo n’a pas pu être prise. Réessayez.', fallaCamara: 'Impossible d’ouvrir l’appareil photo.',
    foto: 'Photo prise', sinModelo: 'Nous ne pouvons pas encore reconnaître les espèces',
    sinModeloTexto: 'Nous préparons un modèle avec les espèces de la région. Une fois prêt, vous verrez ici le nom et les informations de ce que vous photographiez, même sans connexion.',
    cuidado: 'Observez à distance. Ne touchez et ne mangez rien que vous ne connaissez pas.', otra: 'Prendre une autre photo',
  },
  cabana: {
    pantalla: 'Votre cabane', nombre: 'Cabane', bienvenido: 'Bienvenue à la réserve', lee: 'Lisez ceci avant de vous installer.', entendido: 'J’ai compris',
    noExiste: 'Cabane introuvable', revisa: 'Vérifiez le code ou demandez au personnel de la réserve.',
    emergencia: 'En cas d’urgence', emergenciaTexto: (n) => `Appelez le 911 et dites que vous êtes à la Reserva Biológica Cerro Hermoso, Oaxaca, dans la cabane (« cabaña ») ${n}.`,
    llamar: 'Appeler le 911', emergenciaPendiente: 'téléphone du personnel de garde et clinique la plus proche.',
  },
  grupos: { quienes: 'Qui sommes-nous', comunidad: 'Communauté', seguridad: 'Sécurité', visita: 'Votre visite' },
  seccionNoExiste: 'Rubrique introuvable.',
  secciones: {
    mision: { titulo: 'Mission', parrafos: ['Préserver la faune et la flore endémiques en reboisant, en éduquant, en cherchant des alternatives écologiques et en créant des emplois pour un mode de vie plus durable dans les communautés.'] },
    vision: { titulo: 'Vision', parrafos: ['Des communautés durables qui préservent les habitats naturels et la vie sauvage.'] },
    programas: { titulo: 'Programmes', parrafos: ['La réserve mène cinq programmes :'], puntos: ['Pépinière communautaire', 'Campagnes de stérilisation des chiens et des chats', 'Restauration des habitats', 'Éducation', 'Recherche'] },
    pueblo: { titulo: 'Village de Cerro Hermoso', pendiente: 'histoire du village, services et commerces recommandés par la communauté.' },
    chacahua: {
      titulo: 'Lagunes de Chacahua',
      parrafos: [
        'Le parc national Lagunas de Chacahua est une aire naturelle protégée depuis 1937.',
        'Depuis 2008, c’est aussi une zone humide d’importance internationale, avec 17 424 hectares inscrits à la Convention de Ramsar.',
        'La plage de la baie de Chacahua fait partie d’un sanctuaire de protection des tortues marines depuis 1986.',
      ],
    },
    emergencia: { titulo: 'Contact d’urgence', parrafos: ['En cas d’urgence au Mexique, appelez le 911. Dites que vous êtes à Cerro Hermoso, Oaxaca, et décrivez l’endroit.'], accion: 'Appeler le 911', pendiente: 'téléphone de la réserve et clinique la plus proche.' },
    'fauna-sensible': {
      titulo: 'Faune sensible', parrafos: ['Les animaux que vous verrez sont sauvages. Il y a des crocodiles dans la zone : respectez les panneaux et ne vous approchez pas de la rive.'],
      puntos: ['Observez à distance et en silence.', 'Ne nourrissez et ne touchez aucun animal.', 'N’utilisez pas de flash, surtout la nuit.', 'Si vous voyez une tortue ou un nid sur la plage, éloignez-vous et ne l’éclairez pas.'],
    },
    mar: { titulo: 'Mer et plage', parrafos: ['Il peut y avoir de forts courants en pleine mer. Demandez conseil aux habitants avant d’entrer dans l’eau.'], puntos: ['Ne nagez ni seul ni la nuit.', 'Emportez de l’eau, un chapeau et une protection solaire.', 'Remportez tous vos déchets.'], pendiente: 'zones de baignade sûres.' },
    'no-fumar': { titulo: 'Interdiction de fumer', parrafos: ['Ne fumez pas et n’allumez pas de feu dans la réserve. Un mégot peut provoquer un incendie et nuire à la faune.'] },
    senderos: { titulo: 'Sentiers et randonnées', parrafos: ['Marchez uniquement sur les sentiers balisés et prévenez quelqu’un avant de partir.'], puntos: ['Portez des chaussures fermées.', 'Emportez de l’eau et un répulsif.', 'Économisez la batterie du téléphone : le réseau peut être coupé.'], pendiente: 'nom, distance et difficulté de chaque sentier.' },
    aves: { titulo: 'Observation des oiseaux', parrafos: ['L’amazone à front blanc (Amazona albifrons) est l’un des oiseaux natifs de la réserve. Elle mange des fruits et des graines et, en les dispersant, aide la forêt à se régénérer.'], puntos: ['Partez tôt, quand les oiseaux sont les plus actifs.', 'Emportez des jumelles et portez des couleurs discrètes.'] },
    banos: { titulo: 'Toilettes', pendiente: 'emplacement et horaires.' },
  },
  apartados: {
    estancia: {
      titulo: 'Pendant votre séjour',
      puntos: ['Fermez portes et fenêtres en sortant pour éviter que des animaux entrent.', 'Gardez la nourriture dans des récipients fermés. Ne la laissez pas dehors.', 'Éteignez lumières et ventilateurs quand vous ne les utilisez pas.', 'Économisez l’eau, et remportez ou triez vos déchets.', 'La nuit, baissez le volume et utilisez peu de lumière.'],
      pendiente: 'heures d’arrivée et de départ, eau potable, électricité et dépôt des déchets.',
    },
    seguridad: {
      titulo: 'Votre sécurité',
      puntos: ['Secouez chaussures, serviettes et draps avant de les utiliser : il peut y avoir des scorpions ou des araignées.', 'La nuit, marchez avec une lampe et des chaussures fermées.', 'Ne vous approchez pas du bord de la lagune : il y a des crocodiles dans la zone.', 'Demandez au personnel avant d’entrer dans la mer. Il peut y avoir de forts courants.', 'Ne fumez pas et n’allumez pas de feu.'],
      pendiente: 'sortie de secours, point de rassemblement, extincteur et trousse de premiers secours.',
    },
  },
  fotos: { laguna: 'Oiseaux posés sur un tronc dans la lagune', flor: 'Fleurs jaunes dans une main', jacana: 'Jacana au bord de l’eau', coaties: 'Deux coatis au pied d’un arbre', aguila: 'Balbuzard pêcheur sur une branche' },
};
