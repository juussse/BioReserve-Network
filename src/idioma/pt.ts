import type { Textos } from './es';

export const pt: Textos = {
  local: 'pt-BR',
  pestanas: { inicio: 'Início', blog: 'Blog', camara: 'Câmera', mapa: 'Mapa', reserva: 'A reserva' },
  idioma: { titulo: 'Escolha seu idioma', cambiar: 'Idioma', nota: 'Você pode mudar depois em A reserva.', continuar: 'Continuar' },
  porConfirmar: 'A confirmar com a reserva:',
  volver: 'Voltar',
  inicio: { sobre: 'Reserva Biológica', lugar: 'Costa de Oaxaca, México', reciente: 'Novidades', todo: 'Ver tudo' },
  donar: {
    boton: 'Doar', titulo: 'Ajude a cuidar da reserva', corto: 'Sua doação apoia a restauração de habitats, a educação e a pesquisa.',
    texto: 'As doações vão para a BioReserves Network, a organização sem fins lucrativos da Reserva Biológica Cerro Hermoso. Elas apoiam a restauração de habitats, a educação, a pesquisa e as campanhas de castração.',
    sinRed: 'Você precisa de internet para doar. Volte quando tiver sinal.', paypal: 'Doar com PayPal', nota: 'O PayPal abre no seu navegador. O app não vê nem guarda seus dados de pagamento.',
  },
  blog: {
    copia: (hace) => `Sem conexão. Esta cópia foi salva ${hace}; será atualizada quando o sinal voltar.`,
    vacio: 'Sem conexão. O blog será salvo aqui na primeira vez que você tiver internet.',
    fallaCopia: 'Não foi possível atualizar o blog. Você está lendo a cópia salva.', falla: 'Não foi possível carregar o blog.', reintentar: 'Tentar de novo',
    actualizado: (hace) => `Atualizado ${hace}`, noExiste: 'Esta publicação não está mais no blog.', pagina: 'Ver no site',
    enlaces: 'Os vídeos e links desta publicação precisam de conexão.',
  },
  hace: { momento: 'agora mesmo', min: (n) => `há ${n} min`, horas: (n) => `há ${n} h`, dias: (n) => (n === 1 ? 'há 1 dia' : `há ${n} dias`) },
  mapa: {
    descripcion: 'Mapa da reserva com caminhos, vegetação, praia e mar', oceano: 'Oceano Pacífico', carretera: 'Estrada',
    aqui: 'Você está aqui', ver: 'Ver onde estou', acercar: 'Aproximar', alejar: 'Afastar',
    negado: 'Ative a permissão de localização nos ajustes do telefone para ver onde você está.', error: 'Sem sinal de GPS. Tente em um lugar aberto.',
    buscando: 'Buscando sua localização…', lejos: (d) => `Você está a ${d} da reserva.`, sinRutas: 'As trilhas aparecerão aqui quando a reserva as registrar.',
    dificultad: { facil: 'fácil', media: 'média', dificil: 'difícil' },
  },
  camara: {
    titulo: 'Use a câmera na reserva', texto: 'Serve para ler o código QR da sua cabana e fotografar plantas e animais. As fotos não saem do seu telefone.',
    permitir: 'Permitir câmera', ajustes: 'Abrir ajustes', ayuda: 'Aponte para o QR da sua cabana ou tire uma foto de uma planta ou animal', tomar: 'Tirar foto',
    otroQr: 'Este código QR não é de uma cabana da reserva.', fallaFoto: 'Não foi possível tirar a foto. Tente de novo.', fallaCamara: 'Não foi possível abrir a câmera.',
    foto: 'Foto tirada', sinModelo: 'Ainda não podemos reconhecer espécies',
    sinModeloTexto: 'Estamos preparando um modelo com espécies da região. Quando estiver pronto, você verá aqui o nome e as informações do que fotografar, mesmo sem internet.',
    cuidado: 'Observe à distância. Não toque nem coma nada que não conheça.', otra: 'Tirar outra foto',
  },
  cabana: {
    pantalla: 'Sua cabana', nombre: 'Cabana', bienvenido: 'Boas-vindas à reserva', lee: 'Leia isto antes de se instalar.', entendido: 'Entendi',
    noExiste: 'Não encontramos essa cabana', revisa: 'Verifique o código ou pergunte à equipe da reserva.',
    emergencia: 'Em uma emergência', emergenciaTexto: (n) => `Ligue para 911 e diga que está na Reserva Biológica Cerro Hermoso, Oaxaca, na cabana ("cabaña") ${n}.`,
    llamar: 'Ligar para 911', emergenciaPendiente: 'telefone da equipe de plantão e clínica mais próxima.',
  },
  grupos: { quienes: 'Quem somos', comunidad: 'Comunidade', seguridad: 'Segurança', visita: 'Sua visita' },
  seccionNoExiste: 'Não encontramos esta seção.',
  secciones: {
    mision: { titulo: 'Missão', parrafos: ['Preservar a fauna e a flora endêmicas reflorestando, educando, buscando alternativas ecológicas e criando empregos para um estilo de vida mais sustentável nas comunidades.'] },
    vision: { titulo: 'Visão', parrafos: ['Comunidades sustentáveis que preservam os habitats naturais e a vida silvestre.'] },
    programas: { titulo: 'Programas', parrafos: ['A reserva trabalha em cinco programas:'], puntos: ['Viveiro comunitário', 'Campanhas de castração de cães e gatos', 'Restauração de habitats', 'Educação', 'Pesquisa'] },
    pueblo: { titulo: 'Vila de Cerro Hermoso', pendiente: 'história da vila, serviços e negócios recomendados pela comunidade.' },
    chacahua: {
      titulo: 'Lagoas de Chacahua',
      parrafos: [
        'O Parque Nacional Lagunas de Chacahua é área natural protegida desde 1937.',
        'Desde 2008 é também uma área úmida de importância internacional, com 17.424 hectares inscritos na Convenção de Ramsar.',
        'A praia da Baía de Chacahua faz parte de um santuário de proteção de tartarugas marinhas desde 1986.',
      ],
    },
    emergencia: { titulo: 'Contato de emergência', parrafos: ['Em uma emergência no México, ligue para 911. Diga que está em Cerro Hermoso, Oaxaca, e descreva o lugar.'], accion: 'Ligar para 911', pendiente: 'telefone da reserva e clínica mais próxima.' },
    'fauna-sensible': {
      titulo: 'Fauna sensível', parrafos: ['Os animais que você verá são silvestres. Há crocodilos na região: respeite as placas e não se aproxime da margem.'],
      puntos: ['Observe à distância e em silêncio.', 'Não alimente nem toque em nenhum animal.', 'Não use flash, principalmente à noite.', 'Se vir uma tartaruga ou um ninho na praia, afaste-se e não o ilumine.'],
    },
    mar: { titulo: 'Mar e praia', parrafos: ['Pode haver correntes fortes em mar aberto. Pergunte às pessoas do lugar antes de entrar.'], puntos: ['Não nade sem companhia nem à noite.', 'Leve água, chapéu e proteção solar.', 'Leve todo o seu lixo de volta.'], pendiente: 'áreas seguras para nadar.' },
    'no-fumar': { titulo: 'Não fumar', parrafos: ['Não fume nem acenda fogo dentro da reserva. Uma bituca pode causar um incêndio e prejudicar a fauna.'] },
    senderos: { titulo: 'Trilhas e caminhadas', parrafos: ['Caminhe apenas pelas trilhas sinalizadas e avise alguém antes de sair.'], puntos: ['Use calçado fechado.', 'Leve água e repelente.', 'Economize a bateria do telefone: o sinal pode falhar.'], pendiente: 'nome, distância e dificuldade de cada trilha.' },
    aves: { titulo: 'Observação de aves', parrafos: ['O papagaio-de-testa-branca (Amazona albifrons) é uma das aves nativas da reserva. Come frutos e sementes e, ao dispersá-las, ajuda a regenerar a floresta.'], puntos: ['Saia cedo, quando as aves estão mais ativas.', 'Leve binóculos e roupas de cores discretas.'] },
    banos: { titulo: 'Banheiros', pendiente: 'localização e horário.' },
  },
  apartados: {
    estancia: {
      titulo: 'Durante sua estadia',
      puntos: ['Feche portas e janelas ao sair para que animais não entrem.', 'Guarde a comida em recipientes fechados. Não a deixe do lado de fora.', 'Apague luzes e ventiladores quando não estiver usando.', 'Economize água e leve seu lixo ou separe-o.', 'À noite, reduza o volume e use pouca luz.'],
      pendiente: 'horários de entrada e saída, água potável, eletricidade e onde deixar o lixo.',
    },
    seguridad: {
      titulo: 'Sua segurança',
      puntos: ['Sacuda sapatos, toalhas e roupa de cama antes de usar: pode haver escorpiões ou aranhas.', 'À noite, caminhe com lanterna e calçado fechado.', 'Não se aproxime da margem da lagoa: há crocodilos na região.', 'Pergunte à equipe antes de entrar no mar. Pode haver correntes fortes.', 'Não fume nem acenda fogo.'],
      pendiente: 'saída de emergência, ponto de encontro, extintor e kit de primeiros socorros.',
    },
  },
  fotos: { laguna: 'Aves pousadas em um tronco na lagoa', flor: 'Flores amarelas em uma mão', jacana: 'Jaçanã junto à água', coaties: 'Dois quatis ao pé de uma árvore', aguila: 'Águia-pescadora em um galho' },
};
