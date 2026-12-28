import type { Textos } from './es';

/** Para hablantes de cantonés: chino tradicional escrito, con vocabulario de Hong Kong. */
export const yue: Textos = {
  local: 'zh-HK',
  pestanas: { inicio: '主頁', blog: '網誌', camara: '相機', mapa: '地圖', reserva: '保護區' },
  idioma: { titulo: '請選擇語言', cambiar: '語言', nota: '稍後可在「保護區」更改。', continuar: '繼續' },
  porConfirmar: '有待保護區確認：',
  volver: '返回',
  inicio: { sobre: '生物保護區', lugar: '墨西哥瓦哈卡海岸', reciente: '最新消息', todo: '查看全部' },
  donar: {
    boton: '捐款', titulo: '幫助守護保護區', corto: '你的捐款將支持生境復育、教育和研究。',
    texto: '捐款會交予 BioReserves Network，即 Cerro Hermoso 生物保護區所屬的非牟利機構，用於支持生境復育、教育、研究，以及貓狗絕育活動。',
    sinRed: '捐款需要上網。有訊號時請再回到這裏。', paypal: '以 PayPal 捐款', nota: 'PayPal 會在瀏覽器開啟。本應用程式不會查看或儲存你的付款資料。',
  },
  blog: {
    copia: (hace) => `現時離線。你正在閱讀${hace}儲存的內容，恢復訊號後會自動更新。`,
    vacio: '現時離線。首次上網時，網誌會儲存在這裏。',
    fallaCopia: '無法更新網誌。你正在閱讀已儲存的內容。', falla: '無法載入網誌。', reintentar: '重試',
    actualizado: (hace) => `${hace}更新`, noExiste: '這篇文章已不在網誌內。', pagina: '在網站查看',
    enlaces: '文章內的影片和連結需要上網。',
  },
  hace: { momento: '剛剛', min: (n) => `${n} 分鐘前`, horas: (n) => `${n} 小時前`, dias: (n) => `${n} 日前` },
  mapa: {
    descripcion: '保護區地圖，顯示道路、植被、沙灘和海洋', oceano: '太平洋', carretera: '公路',
    aqui: '你在這裏', ver: '顯示我的位置', acercar: '放大', alejar: '縮小',
    negado: '請在手機設定開啟定位權限，以查看你的位置。', error: '沒有 GPS 訊號。請到空曠地方再試。',
    buscando: '正在尋找你的位置…', lejos: (d) => `你距離保護區 ${d}。`, sinRutas: '保護區記錄步道後，會在這裏顯示。',
    dificultad: { facil: '容易', media: '中等', dificil: '困難' },
  },
  camara: {
    titulo: '在保護區使用相機', texto: '用於掃描小屋的二維碼，以及拍攝植物和動物。相片不會離開你的手機。',
    permitir: '允許使用相機', ajustes: '開啟設定', ayuda: '對準小屋的二維碼，或拍攝植物或動物', tomar: '拍照',
    otroQr: '這個二維碼不屬於保護區的小屋。', fallaFoto: '無法拍照，請再試。', fallaCamara: '無法開啟相機。',
    foto: '已拍攝的相片', sinModelo: '暫時未能識別物種',
    sinModeloTexto: '我們正在準備包含本地物種的識別模型。完成後，你可以在這裏看到所拍物種的名稱和介紹，沒有網絡也能使用。',
    cuidado: '請保持距離觀察。切勿觸摸或進食任何不認識的東西。', otra: '再拍一張',
  },
  cabana: {
    pantalla: '你的小屋', nombre: '小屋', bienvenido: '歡迎來到保護區', lee: '入住前請先閱讀以下內容。', entendido: '我明白了',
    noExiste: '找不到這間小屋', revisa: '請檢查二維碼，或向保護區職員查詢。',
    emergencia: '緊急情況', emergenciaTexto: (n) => `請致電 911，並用西班牙語說明你的位置：「Reserva Biológica Cerro Hermoso, Oaxaca, cabaña ${n}」。`,
    llamar: '致電 911', emergenciaPendiente: '當值職員電話和最近的診所。',
  },
  grupos: { quienes: '關於我們', comunidad: '社區', seguridad: '安全', visita: '你的行程' },
  seccionNoExiste: '找不到此內容。',
  secciones: {
    mision: { titulo: '使命', parrafos: ['透過植樹造林、教育、尋找生態替代方案和創造就業，保護當地特有的動植物，讓社區的生活方式更可持續。'] },
    vision: { titulo: '願景', parrafos: ['保護自然生境和野生動物的可持續社區。'] },
    programas: { titulo: '計劃', parrafos: ['保護區推行五個計劃：'], puntos: ['社區苗圃', '貓狗絕育活動', '生境復育', '教育', '研究'] },
    pueblo: { titulo: 'Cerro Hermoso 村', pendiente: '村莊歷史，以及社區推薦的服務和商戶。' },
    chacahua: {
      titulo: 'Chacahua 潟湖',
      parrafos: ['Lagunas de Chacahua 國家公園自 1937 年起成為自然保護區。', '自 2008 年起，它亦是國際重要濕地，有 17,424 公頃列入《拉姆薩爾公約》。', 'Chacahua 灣的海灘自 1986 年起屬於海龜保護區。'],
    },
    emergencia: { titulo: '緊急聯絡', parrafos: ['在墨西哥遇到緊急情況，請致電 911。說明你在 Cerro Hermoso, Oaxaca，並描述所在地點。'], accion: '致電 911', pendiente: '保護區電話和最近的診所。' },
    'fauna-sensible': {
      titulo: '敏感野生動物', parrafos: ['你看到的都是野生動物。這一帶有鱷魚：請遵守警告牌，切勿走近水邊。'],
      puntos: ['保持距離，安靜觀察。', '切勿餵飼或觸摸任何動物。', '不要使用閃光燈，尤其在晚上。', '如在沙灘看到海龜或巢穴，請離開，不要用燈照射。'],
    },
    mar: { titulo: '海洋和沙灘', parrafos: ['開闊海域可能有強勁水流。下水前請先詢問當地人。'], puntos: ['切勿獨自游泳，亦不要在晚上游泳。', '帶備水、帽和防曬用品。', '帶走你的所有垃圾。'], pendiente: '安全的游泳區域。' },
    'no-fumar': { titulo: '禁止吸煙', parrafos: ['請勿在保護區內吸煙或生火。一個煙頭就可能引發火災，傷害野生動物。'] },
    senderos: { titulo: '步道和遠足', parrafos: ['只在有標記的步道上行走，出發前請告訴他人。'], puntos: ['穿包腳的鞋。', '帶備水和驅蚊劑。', '節省手機電量：訊號可能中斷。'], pendiente: '每條步道的名稱、距離和難度。' },
    aves: { titulo: '觀鳥', parrafos: ['白額鸚哥（Amazona albifrons）是保護區的本地鳥類之一。牠吃果實和種子，並透過傳播種子幫助森林再生。'], puntos: ['清晨出發，這時雀鳥最活躍。', '帶備望遠鏡，穿顏色低調的衣服。'] },
    banos: { titulo: '洗手間', pendiente: '位置和開放時間。' },
  },
  apartados: {
    estancia: {
      titulo: '住宿期間',
      puntos: ['外出時關好門窗，防止動物進入。', '把食物放在密封容器內，不要放在室外。', '不使用時請關燈和風扇。', '節約用水，帶走垃圾或進行分類。', '晚上請降低聲量，少用燈光。'],
      pendiente: '入住和退房時間、飲用水、用電和垃圾棄置處。',
    },
    seguridad: {
      titulo: '你的安全',
      puntos: ['使用鞋、毛巾和床單前先抖一抖：裏面可能有蠍子或蜘蛛。', '晚上行走請帶電筒，並穿包腳的鞋。', '切勿走近潟湖岸邊：這一帶有鱷魚。', '下海前請先詢問職員。可能有強勁水流。', '請勿吸煙或生火。'],
      pendiente: '緊急出口、集合點、滅火筒和急救箱。',
    },
  },
  fotos: { laguna: '停在潟湖樹幹上的雀鳥', flor: '手中的黃色花朵', jacana: '水邊的水雉', coaties: '樹下的兩隻長鼻浣熊', aguila: '樹枝上的魚鷹' },
};
