/**
 * Mock data - menu categories, dishes, and reviews
 */

var categories = [
  { id: 'cat_01', name: '招牌推荐', sort: 1 },
  { id: 'cat_02', name: '主食', sort: 2 },
  { id: 'cat_03', name: '小炒', sort: 3 },
  { id: 'cat_04', name: '汤品', sort: 4 },
  { id: 'cat_05', name: '饮品', sort: 5 },
  { id: 'cat_06', name: '甜点', sort: 6 }
];

var dishes = [
  // ---------- 招牌推荐 ----------
  {
    id: 'dish_001',
    categoryId: 'cat_01',
    name: '秘制剁椒鱼头',
    description: '选用千岛湖有机鲢鱼头，搭配自家腌制剁椒，大火蒸制 12 分钟，鲜辣入味，肉质细嫩。',
    ingredients: ['鲢鱼头', '剁椒', '蒜蓉', '生姜', '豆豉', '香葱'],
    allergens: ['鱼'],
    images: ['/images/dishes/dish_001.png', '/images/dishes/dish_001_2.png'],
    thumbnail: '/images/dishes/thumb_001.png',
    storeMenus: {
      store_001: { price: 68, available: true },
      store_002: { price: 72, available: true }
    },
    tags: ['招牌', '辣'],
    energy: 580,
    remark: '整鱼头约1.2斤，建议2-3人享用',
    salesCount: { today: 35, week: 210, month: 860 }
  },
  {
    id: 'dish_002',
    categoryId: 'cat_01',
    name: '铁板黑椒牛柳',
    description: '精选澳洲谷饲牛里脊，大火爆炒锁住肉汁，搭配洋葱与青红椒，铁板滋滋上桌。',
    ingredients: ['牛里脊', '洋葱', '青椒', '红椒', '黑胡椒'],
    allergens: [],
    images: ['/images/dishes/dish_002.png'],
    thumbnail: '/images/dishes/thumb_002.png',
    storeMenus: {
      store_001: { price: 58, available: true },
      store_002: { price: 58, available: false }
    },
    tags: ['招牌', '人气'],
    energy: 520,
    remark: '铁板上桌，注意防烫',
    salesCount: { today: 28, week: 175, month: 720 }
  },
  {
    id: 'dish_003',
    categoryId: 'cat_01',
    name: '口水鸡',
    description: '农家走地鸡煮至刚熟，冰水浸透保持嫩滑，淋上由二十余种香料熬制的红油料汁。',
    ingredients: ['走地鸡', '花生碎', '芝麻', '红油', '花椒', '香菜'],
    allergens: ['花生'],
    images: ['/images/dishes/dish_003.png'],
    thumbnail: '/images/dishes/thumb_003.png',
    storeMenus: {
      store_001: { price: 42, available: true },
      store_002: { price: 42, available: true }
    },
    tags: ['招牌', '辣', '凉菜'],
    energy: 380,
    remark: '含花生碎，花生过敏者慎点',
    salesCount: { today: 40, week: 260, month: 1050 }
  },

  // ---------- 主食 ----------
  {
    id: 'dish_004',
    categoryId: 'cat_02',
    name: '腊味煲仔饭',
    description: '丝苗米砂锅慢煨，配自制广式腊肠与腊肉，锅底一层金黄锅巴香脆可口。',
    ingredients: ['丝苗米', '广式腊肠', '腊肉', '青菜心', '酱油'],
    allergens: [],
    images: ['/images/dishes/dish_004.png'],
    thumbnail: '/images/dishes/thumb_004.png',
    storeMenus: {
      store_001: { price: 32, available: true },
      store_002: { price: 32, available: true }
    },
    tags: ['主食', '人气'],
    energy: 650,
    remark: '现煲现做，需等候约15分钟',
    salesCount: { today: 52, week: 340, month: 1380 }
  },
  {
    id: 'dish_005',
    categoryId: 'cat_02',
    name: '酸汤肥牛面',
    description: '手擀宽面配以酸辣高汤与肥牛卷，汤底由番茄、泡椒、酸笋慢炖而成，开胃解馋。',
    ingredients: ['手擀面', '肥牛卷', '番茄', '酸笋', '泡椒', '金针菇'],
    allergens: ['麸质'],
    images: ['/images/dishes/dish_005.png'],
    thumbnail: '/images/dishes/thumb_005.png',
    storeMenus: {
      store_001: { price: 36, available: true },
      store_002: { price: 38, available: true }
    },
    tags: ['主食', '辣', '酸'],
    energy: 580,
    remark: '酸度可选：微酸/中酸/重酸',
    salesCount: { today: 30, week: 190, month: 780 }
  },
  {
    id: 'dish_006',
    categoryId: 'cat_02',
    name: '扬州炒饭',
    description: '经典蛋炒饭，粒粒分明，搭配火腿丁、虾仁、玉米粒与青豆，色香味俱全。',
    ingredients: ['米饭', '鸡蛋', '火腿', '虾仁', '玉米粒', '青豆'],
    allergens: ['蛋', '虾'],
    images: ['/images/dishes/dish_006.png'],
    thumbnail: '/images/dishes/thumb_006.png',
    storeMenus: {
      store_001: { price: 22, available: true },
      store_002: { price: 22, available: true }
    },
    tags: ['主食'],
    energy: 480,
    remark: '可加蛋，每加一个蛋+2元',
    salesCount: { today: 45, week: 300, month: 1200 }
  },

  // ---------- 小炒 ----------
  {
    id: 'dish_007',
    categoryId: 'cat_03',
    name: '农家小炒肉',
    description: '五花肉薄片与螺丝椒同炒，猛火爆香，咸鲜微辣，下饭神器。',
    ingredients: ['五花肉', '螺丝椒', '蒜苗', '豆豉', '生抽'],
    allergens: [],
    images: ['/images/dishes/dish_007.png'],
    thumbnail: '/images/dishes/thumb_007.png',
    storeMenus: {
      store_001: { price: 38, available: true },
      store_002: { price: 38, available: true }
    },
    tags: ['辣', '下饭'],
    energy: 450,
    remark: '辣度可选：微辣/中辣/特辣',
    salesCount: { today: 38, week: 245, month: 980 }
  },
  {
    id: 'dish_008',
    categoryId: 'cat_03',
    name: '干煸四季豆',
    description: '四季豆炸至表面微皱，再与肉末、干辣椒、花椒同炒，焦香扑鼻。',
    ingredients: ['四季豆', '猪肉末', '干辣椒', '花椒', '芽菜'],
    allergens: [],
    images: ['/images/dishes/dish_008.png'],
    thumbnail: '/images/dishes/thumb_008.png',
    storeMenus: {
      store_001: { price: 28, available: true },
      store_002: { price: 28, available: true }
    },
    tags: ['辣'],
    energy: 320,
    remark: '素菜中的经典下饭菜',
    salesCount: { today: 22, week: 150, month: 600 }
  },
  {
    id: 'dish_009',
    categoryId: 'cat_03',
    name: '蒜蓉西兰花',
    description: '新鲜西兰花焯水后以蒜蓉清炒，口感爽脆，清淡健康。',
    ingredients: ['西兰花', '蒜蓉', '食用油', '盐'],
    allergens: [],
    images: ['/images/dishes/dish_009.png'],
    thumbnail: '/images/dishes/thumb_009.png',
    storeMenus: {
      store_001: { price: 22, available: true },
      store_002: { price: 22, available: true }
    },
    tags: ['清淡', '素菜'],
    energy: 120,
    remark: '低卡健康，适合减脂期',
    salesCount: { today: 18, week: 120, month: 500 }
  },

  // ---------- 汤品 ----------
  {
    id: 'dish_010',
    categoryId: 'cat_04',
    name: '番茄鸡蛋汤',
    description: '新鲜番茄与鸡蛋的经典搭配，汤色红亮，酸甜适口，撒上香葱点缀。',
    ingredients: ['番茄', '鸡蛋', '香葱', '盐', '香油'],
    allergens: ['蛋'],
    images: ['/images/dishes/dish_010.png'],
    thumbnail: '/images/dishes/thumb_010.png',
    storeMenus: {
      store_001: { price: 16, available: true },
      store_002: { price: 16, available: true }
    },
    tags: ['清淡', '经典'],
    energy: 90,
    remark: '一人份约300ml',
    salesCount: { today: 25, week: 160, month: 640 }
  },
  {
    id: 'dish_011',
    categoryId: 'cat_04',
    name: '菌菇老鸭煲',
    description: '老鸭与茶树菇、竹荪、香菇等菌菇文火慢炖三小时，汤浓味醇，滋补养生。',
    ingredients: ['老鸭', '茶树菇', '竹荪', '香菇', '枸杞', '姜片'],
    allergens: [],
    images: ['/images/dishes/dish_011.png'],
    thumbnail: '/images/dishes/thumb_011.png',
    storeMenus: {
      store_001: { price: 58, available: true },
      store_002: { price: 62, available: false }
    },
    tags: ['滋补', '煲汤'],
    energy: 420,
    remark: '慢炖3小时，限量供应，售完即止',
    salesCount: { today: 12, week: 80, month: 320 }
  },

  // ---------- 饮品 ----------
  {
    id: 'dish_012',
    categoryId: 'cat_05',
    name: '冰镇酸梅汤',
    description: '乌梅、山楂、陈皮、甘草熬煮，冰镇后饮用，消暑解腻，酸甜开胃。',
    ingredients: ['乌梅', '山楂', '陈皮', '甘草', '冰糖'],
    allergens: [],
    images: ['/images/dishes/dish_012.png'],
    thumbnail: '/images/dishes/thumb_012.png',
    storeMenus: {
      store_001: { price: 12, available: true },
      store_002: { price: 12, available: true }
    },
    tags: ['冷饮', '解腻'],
    energy: 80,
    remark: '甜度可选：少糖/正常/多糖',
    salesCount: { today: 60, week: 400, month: 1600 }
  },
  {
    id: 'dish_013',
    categoryId: 'cat_05',
    name: '鲜榨西瓜汁',
    description: '当季新鲜西瓜现榨，不加水不加糖，清甜爽口，大杯满足。',
    ingredients: ['西瓜'],
    allergens: [],
    images: ['/images/dishes/dish_013.png'],
    thumbnail: '/images/dishes/thumb_013.png',
    storeMenus: {
      store_001: { price: 15, available: true },
      store_002: { price: 15, available: true }
    },
    tags: ['冷饮', '鲜榨'],
    energy: 95,
    remark: '现榨鲜果汁，不加水不加糖',
    salesCount: { today: 32, week: 200, month: 800 }
  },

  // ---------- 甜点 ----------
  {
    id: 'dish_014',
    categoryId: 'cat_06',
    name: '红糖糍粑',
    description: '糯米手工捣制成粑，油炸至金黄酥脆，裹上红糖浆与黄豆粉，外酥里糯。',
    ingredients: ['糯米', '红糖', '黄豆粉', '食用油'],
    allergens: ['大豆'],
    images: ['/images/dishes/dish_014.png'],
    thumbnail: '/images/dishes/thumb_014.png',
    storeMenus: {
      store_001: { price: 18, available: true },
      store_002: { price: 18, available: true }
    },
    tags: ['甜点', '人气'],
    energy: 350,
    remark: '趁热食用口感更佳',
    salesCount: { today: 28, week: 180, month: 720 }
  },
  {
    id: 'dish_015',
    categoryId: 'cat_06',
    name: '芒果椰汁西米露',
    description: '泰国小台芒果肉搭配Q弹西米与浓香椰汁，冰凉细腻，饭后甜蜜一刻。',
    ingredients: ['芒果', '西米', '椰汁', '炼乳'],
    allergens: ['乳制品'],
    images: ['/images/dishes/dish_015.png'],
    thumbnail: '/images/dishes/thumb_015.png',
    storeMenus: {
      store_001: { price: 20, available: true },
      store_002: { price: 20, available: true }
    },
    tags: ['甜点', '冷饮'],
    energy: 220,
    remark: '冰镇甜品，不可做热饮',
    salesCount: { today: 15, week: 95, month: 380 }
  },
  {
    id: 'dish_016',
    categoryId: 'cat_06',
    name: '桂花雪梨银耳羹',
    description: '雪梨与银耳小火慢炖至软糯，加入桂花与冰糖，润肺养颜，老少皆宜。',
    ingredients: ['雪梨', '银耳', '桂花', '冰糖', '枸杞'],
    allergens: [],
    images: ['/images/dishes/dish_016.png'],
    thumbnail: '/images/dishes/thumb_016.png',
    storeMenus: {
      store_001: { price: 16, available: true },
      store_002: { price: 16, available: true }
    },
    tags: ['甜点', '滋补', '热饮'],
    energy: 150,
    remark: '可做冷/热，默认热饮',
    salesCount: { today: 10, week: 65, month: 260 }
  },

  // ---------- 新增菜品 ----------
  {
    id: 'dish_017',
    categoryId: 'cat_01',
    name: '水煮牛肉',
    description: '精选黄牛后腿肉薄切，入锅水煮断生，铺满花椒干辣椒，热油浇淋，麻辣鲜香。',
    ingredients: ['黄牛肉', '豆芽', '莴笋', '干辣椒', '花椒', '蒜片'],
    allergens: [],
    images: ['/images/dishes/dish_017.png'],
    thumbnail: '/images/dishes/thumb_017.png',
    storeMenus: {
      store_001: { price: 52, available: true },
      store_002: { price: 55, available: true }
    },
    tags: ['招牌', '辣', '下饭'],
    energy: 490,
    remark: '麻辣度可选：微麻微辣/中麻中辣/特麻特辣',
    salesCount: { today: 26, week: 168, month: 680 }
  },
  {
    id: 'dish_018',
    categoryId: 'cat_03',
    name: '宫保鸡丁',
    description: '鸡腿肉切丁滑油，与油炸花生米、干辣椒段爆炒，荔枝味调汁，酸甜微辣。',
    ingredients: ['鸡腿肉', '花生米', '干辣椒', '黄瓜丁', '葱段', '醋'],
    allergens: ['花生'],
    images: ['/images/dishes/dish_018.png'],
    thumbnail: '/images/dishes/thumb_018.png',
    storeMenus: {
      store_001: { price: 36, available: true },
      store_002: { price: 36, available: true }
    },
    tags: ['经典', '辣', '下饭'],
    energy: 410,
    remark: '含花生，花生过敏者慎点',
    salesCount: { today: 33, week: 215, month: 870 }
  },
  {
    id: 'dish_019',
    categoryId: 'cat_02',
    name: '重庆小面',
    description: '碱水面条劲道弹牙，搭配秘制红油底料、芽菜肉末与花生碎，一碗地道山城味。',
    ingredients: ['碱水面', '红油', '芽菜', '猪肉末', '花生碎', '葱花'],
    allergens: ['麸质', '花生'],
    images: ['/images/dishes/dish_019.png'],
    thumbnail: '/images/dishes/thumb_019.png',
    storeMenus: {
      store_001: { price: 18, available: true },
      store_002: { price: 20, available: true }
    },
    tags: ['主食', '辣', '人气'],
    energy: 520,
    remark: '辣度可选：微辣/中辣/特辣，可加卤蛋+3元',
    salesCount: { today: 48, week: 310, month: 1250 }
  },
  {
    id: 'dish_020',
    categoryId: 'cat_04',
    name: '酸辣汤',
    description: '豆腐丝、木耳丝、笋丝与蛋花共煮，醋香胡椒香交织，酸辣开胃，热气腾腾。',
    ingredients: ['豆腐', '木耳', '竹笋', '鸡蛋', '香醋', '胡椒粉'],
    allergens: ['蛋'],
    images: ['/images/dishes/dish_020.png'],
    thumbnail: '/images/dishes/thumb_020.png',
    storeMenus: {
      store_001: { price: 14, available: true },
      store_002: { price: 14, available: true }
    },
    tags: ['汤品', '酸辣', '经典'],
    energy: 110,
    remark: '一人份约350ml，酸度可调',
    salesCount: { today: 20, week: 135, month: 540 }
  },
  {
    id: 'dish_021',
    categoryId: 'cat_05',
    name: '桂花乌龙茶',
    description: '精选高山乌龙茶叶现泡，加入干桂花慢煮，茶香与花香交融，回甘悠长。',
    ingredients: ['乌龙茶叶', '干桂花', '冰糖'],
    allergens: [],
    images: ['/images/dishes/dish_021.png'],
    thumbnail: '/images/dishes/thumb_021.png',
    storeMenus: {
      store_001: { price: 10, available: true },
      store_002: { price: 10, available: true }
    },
    tags: ['热饮', '茶饮', '清香'],
    energy: 35,
    remark: '可选冷/热，默认热饮',
    salesCount: { today: 15, week: 98, month: 390 }
  },
  {
    id: 'dish_022',
    categoryId: 'cat_06',
    name: '双皮奶',
    description: '水牛奶小火煮沸晾凉结皮，与蛋清混合再次蒸制，双层奶皮嫩滑如凝脂，奶香浓郁。',
    ingredients: ['水牛奶', '鸡蛋清', '白砂糖'],
    allergens: ['蛋', '乳制品'],
    images: ['/images/dishes/dish_022.png'],
    thumbnail: '/images/dishes/thumb_022.png',
    storeMenus: {
      store_001: { price: 16, available: true },
      store_002: { price: 16, available: true }
    },
    tags: ['甜点', '经典', '奶香'],
    energy: 180,
    remark: '可加红豆/芒果/椰果，每份+2元',
    salesCount: { today: 19, week: 125, month: 500 }
  }
];

var reviews = [
  {
    id: 'rev_001',
    dishId: 'dish_001',
    userId: 'user_001',
    userName: '吃货小王',
    rating: 5,
    content: '剁椒鱼头真的绝了！鱼肉特别嫩，辣度刚刚好，强烈推荐！',
    tags: ['味道好', '分量足', '推荐'],
    visible: true,
    createTime: '2026-03-05 12:30:00'
  },
  {
    id: 'rev_002',
    dishId: 'dish_003',
    userId: 'user_002',
    userName: '美食达人',
    rating: 4,
    content: '口水鸡的红油料汁很香，鸡肉嫩滑，就是稍微有点咸，整体不错。',
    tags: ['味道好', '稍咸'],
    visible: true,
    createTime: '2026-03-04 19:45:00'
  },
  {
    id: 'rev_003',
    dishId: 'dish_004',
    userId: 'user_003',
    userName: '嘟嘟',
    rating: 5,
    content: '煲仔饭的锅巴太好吃了，腊味很香，米饭粒粒分明，下次还来！',
    tags: ['味道好', '锅巴香', '回头客'],
    visible: true,
    createTime: '2026-03-04 13:10:00'
  },
  {
    id: 'rev_004',
    dishId: 'dish_007',
    userId: 'user_001',
    userName: '吃货小王',
    rating: 5,
    content: '小炒肉下饭一绝！五花肉不腻，辣椒够香，配米饭能吃两碗。',
    tags: ['下饭', '味道好', '推荐'],
    visible: true,
    createTime: '2026-03-03 12:55:00'
  },
  {
    id: 'rev_005',
    dishId: 'dish_002',
    userId: 'user_003',
    userName: '嘟嘟',
    rating: 4,
    content: '铁板牛柳味道不错，黑椒味很浓，牛肉也很嫩，就是上菜稍微慢了点。',
    tags: ['味道好', '上菜慢'],
    visible: true,
    createTime: '2026-03-03 18:30:00'
  },
  {
    id: 'rev_006',
    dishId: 'dish_012',
    userId: 'user_002',
    userName: '美食达人',
    rating: 5,
    content: '酸梅汤特别解腻，吃完辣菜来一杯太舒服了，价格也实惠。',
    tags: ['解腻', '性价比高'],
    visible: true,
    createTime: '2026-03-02 20:00:00'
  },
  {
    id: 'rev_007',
    dishId: 'dish_014',
    userId: 'user_001',
    userName: '吃货小王',
    rating: 3,
    content: '红糖糍粑外面脆脆的不错，但感觉里面不够软糯，红糖可以再多一些。',
    tags: ['一般', '红糖少'],
    visible: true,
    createTime: '2026-03-01 13:20:00'
  },
  {
    id: 'rev_008',
    dishId: 'dish_011',
    userId: 'user_003',
    userName: '嘟嘟',
    rating: 5,
    content: '菌菇老鸭煲炖得很到位，汤非常鲜，鸭肉软烂脱骨，天冷喝一碗暖胃。',
    tags: ['汤鲜', '滋补', '推荐'],
    visible: false,
    createTime: '2026-02-28 19:15:00'
  }
];

module.exports = {
  categories: categories,
  dishes: dishes,
  reviews: reviews
};
