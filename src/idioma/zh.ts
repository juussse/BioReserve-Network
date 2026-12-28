import type { Textos } from './es';

/** Mandarín, en chino simplificado. */
export const zh: Textos = {
  local: 'zh-CN',
  pestanas: { inicio: '首页', blog: '博客', camara: '相机', mapa: '地图', reserva: '保护区' },
  idioma: { titulo: '请选择语言', cambiar: '语言', nota: '以后可以在“保护区”中更改。', continuar: '继续' },
  porConfirmar: '待保护区确认：',
  volver: '返回',
  inicio: { sobre: '生物保护区', lugar: '墨西哥瓦哈卡海岸', reciente: '最新消息', todo: '查看全部' },
  donar: {
    boton: '捐款', titulo: '帮助守护保护区', corto: '您的捐款将支持栖息地恢复、教育和研究。',
    texto: '捐款将交给 BioReserves Network，即 Cerro Hermoso 生物保护区所属的非营利组织，用于支持栖息地恢复、教育、研究以及犬猫绝育活动。',
    sinRed: '捐款需要联网。有信号时请再回到这里。', paypal: '通过 PayPal 捐款', nota: 'PayPal 会在浏览器中打开。本应用不会查看或保存您的付款信息。',
  },
  blog: {
    copia: (hace) => `当前离线。您正在阅读${hace}保存的内容，恢复信号后会自动更新。`,
    vacio: '当前离线。首次联网时，博客会保存到这里。',
    fallaCopia: '无法更新博客。您正在阅读已保存的内容。', falla: '无法加载博客。', reintentar: '重试',
    actualizado: (hace) => `${hace}更新`, noExiste: '这篇文章已不在博客中。', pagina: '在网站上查看',
    enlaces: '文章中的视频和链接需要联网。',
  },
  hace: { momento: '刚刚', min: (n) => `${n} 分钟前`, horas: (n) => `${n} 小时前`, dias: (n) => `${n} 天前` },
  mapa: {
    descripcion: '保护区地图，显示道路、植被、沙滩和海洋', oceano: '太平洋', carretera: '公路',
    aqui: '您在这里', ver: '显示我的位置', acercar: '放大', alejar: '缩小',
    negado: '请在手机设置中开启定位权限，以查看您的位置。', error: '没有 GPS 信号。请到开阔的地方再试。',
    buscando: '正在查找您的位置…', lejos: (d) => `您距离保护区 ${d}。`, sinRutas: '保护区记录步道后，将在这里显示。',
    dificultad: { facil: '容易', media: '中等', dificil: '困难' },
  },
  camara: {
    titulo: '在保护区使用相机', texto: '用于扫描小屋的二维码，以及拍摄植物和动物。照片不会离开您的手机。',
    permitir: '允许使用相机', ajustes: '打开设置', ayuda: '对准小屋的二维码，或拍摄植物或动物', tomar: '拍照',
    otroQr: '这个二维码不属于保护区的小屋。', fallaFoto: '无法拍照，请重试。', fallaCamara: '无法打开相机。',
    foto: '已拍摄的照片', sinModelo: '暂时还不能识别物种',
    sinModeloTexto: '我们正在准备包含本地物种的识别模型。完成后，您可以在这里看到所拍物种的名称和介绍，没有网络也能使用。',
    cuidado: '请保持距离观察。不要触摸或食用任何不认识的东西。', otra: '再拍一张',
  },
  cabana: {
    pantalla: '您的小屋', nombre: '小屋', bienvenido: '欢迎来到保护区', lee: '入住前请先阅读以下内容。', entendido: '我知道了',
    noExiste: '找不到这间小屋', revisa: '请检查二维码，或询问保护区工作人员。',
    emergencia: '紧急情况', emergenciaTexto: (n) => `请拨打 911，并用西班牙语说明您的位置：“Reserva Biológica Cerro Hermoso, Oaxaca, cabaña ${n}”。`,
    llamar: '拨打 911', emergenciaPendiente: '值班人员电话和最近的诊所。',
  },
  grupos: { quienes: '关于我们', comunidad: '社区', seguridad: '安全', visita: '您的行程' },
  seccionNoExiste: '找不到此内容。',
  secciones: {
    mision: { titulo: '使命', parrafos: ['通过植树造林、教育、寻找生态替代方案和创造就业，保护当地特有的动植物，让社区的生活方式更加可持续。'] },
    vision: { titulo: '愿景', parrafos: ['保护自然栖息地和野生动物的可持续社区。'] },
    programas: { titulo: '项目', parrafos: ['保护区开展五个项目：'], puntos: ['社区苗圃', '犬猫绝育活动', '栖息地恢复', '教育', '研究'] },
    pueblo: { titulo: 'Cerro Hermoso 村', pendiente: '村庄历史，以及社区推荐的服务和商家。' },
    chacahua: {
      titulo: 'Chacahua 潟湖',
      parrafos: ['Lagunas de Chacahua 国家公园自 1937 年起成为自然保护区。', '自 2008 年起，它也是国际重要湿地，有 17,424 公顷列入《拉姆萨尔公约》。', 'Chacahua 湾的海滩自 1986 年起属于海龟保护区。'],
    },
    emergencia: { titulo: '紧急联系方式', parrafos: ['在墨西哥遇到紧急情况，请拨打 911。说明您在 Cerro Hermoso, Oaxaca，并描述所在地点。'], accion: '拨打 911', pendiente: '保护区电话和最近的诊所。' },
    'fauna-sensible': {
      titulo: '敏感野生动物', parrafos: ['您看到的都是野生动物。这一带有鳄鱼：请遵守警示牌，不要靠近水边。'],
      puntos: ['保持距离，安静观察。', '不要喂食或触摸任何动物。', '不要使用闪光灯，尤其是在夜间。', '如果在沙滩上看到海龟或巢穴，请离开，不要用灯照射。'],
    },
    mar: { titulo: '海洋和沙滩', parrafos: ['开阔海域可能有强流。下水前请先询问当地人。'], puntos: ['不要独自游泳，也不要在夜间游泳。', '带上水、帽子和防晒用品。', '带走您的所有垃圾。'], pendiente: '安全的游泳区域。' },
    'no-fumar': { titulo: '禁止吸烟', parrafos: ['请勿在保护区内吸烟或生火。一个烟头就可能引发火灾，伤害野生动物。'] },
    senderos: { titulo: '步道和徒步', parrafos: ['只在有标记的步道上行走，出发前请告诉他人。'], puntos: ['穿包脚的鞋。', '带上水和驱虫剂。', '节省手机电量：信号可能中断。'], pendiente: '每条步道的名称、距离和难度。' },
    aves: { titulo: '观鸟', parrafos: ['白额鹦哥（Amazona albifrons）是保护区的本地鸟类之一。它吃果实和种子，并通过传播种子帮助森林再生。'], puntos: ['清晨出发，这时鸟类最活跃。', '带上望远镜，穿颜色低调的衣服。'] },
    banos: { titulo: '洗手间', pendiente: '位置和开放时间。' },
  },
  apartados: {
    estancia: {
      titulo: '住宿期间',
      puntos: ['外出时关好门窗，防止动物进入。', '把食物放在密闭容器中，不要放在室外。', '不使用时请关灯和风扇。', '节约用水，带走垃圾或进行分类。', '夜间请降低音量，少用灯光。'],
      pendiente: '入住和退房时间、饮用水、用电和垃圾存放处。',
    },
    seguridad: {
      titulo: '您的安全',
      puntos: ['使用鞋子、毛巾和床单前先抖一抖：里面可能有蝎子或蜘蛛。', '夜间行走请带手电筒，并穿包脚的鞋。', '不要靠近潟湖岸边：这一带有鳄鱼。', '下海前请询问工作人员。可能有强流。', '请勿吸烟或生火。'],
      pendiente: '紧急出口、集合点、灭火器和急救箱。',
    },
  },
  fotos: { laguna: '停在潟湖树干上的鸟', flor: '手中的黄色花朵', jacana: '水边的水雉', coaties: '树下的两只长鼻浣熊', aguila: '树枝上的鱼鹰' },
};
