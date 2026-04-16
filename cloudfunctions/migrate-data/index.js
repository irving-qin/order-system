/**
 * migrate-data cloud function - Import mock data to cloud database
 *
 * One-time use: imports all mock data to cloud collections
 * Call this function after creating cloud database collections
 */

const cloud = require('wx-server-sdk')
cloud.init()

const db = cloud.database()
const _ = db.command

// Mock data - copied from mock/*.js files

const mockStores = [
  {
    _id: 'store_001',
    id: 'store_001',
    name: '湘味轩（文三路旗舰店）',
    address: '杭州市西湖区文三路 268 号一层',
    phone: '0571-88001234',
    businessHours: '10:30-21:30',
    status: 'open',
    sort: 1,
    deleted: false
  },
  {
    _id: 'store_002',
    id: 'store_002',
    name: '湘味轩（滨江店）',
    address: '杭州市滨江区江南大道 1088 号二层',
    phone: '0571-88005678',
    businessHours: '10:00-22:00',
    status: 'closed',
    sort: 2,
    deleted: false
  }
]

const mockCategories = [
  { _id: 'cat_01', id: 'cat_01', name: '招牌推荐', sort: 1, deleted: false },
  { _id: 'cat_02', id: 'cat_02', name: '主食', sort: 2, deleted: false },
  { _id: 'cat_03', id: 'cat_03', name: '小炒', sort: 3, deleted: false },
  { _id: 'cat_04', id: 'cat_04', name: '汤品', sort: 4, deleted: false },
  { _id: 'cat_05', id: 'cat_05', name: '饮品', sort: 5, deleted: false },
  { _id: 'cat_06', id: 'cat_06', name: '甜点', sort: 6, deleted: false }
]

const mockDishes = [
  // 招牌推荐
  {
    _id: 'dish_001', id: 'dish_001', categoryId: 'cat_01',
    name: '秘制剁椒鱼头',
    description: '选用千岛湖有机鲢鱼头，搭配自家腌制剁椒，大火蒸制 12 分钟，鲜辣入味，肉质细嫩。',
    ingredients: ['鲢鱼头', '剁椒', '蒜蓉', '生姜', '豆豉', '香葱'],
    allergens: ['鱼'],
    images: ['/images/dishes/dish_001.png', '/images/dishes/dish_001_2.png'],
    thumbnail: '/images/dishes/thumb_001.png',
    storeMenus: { store_001: { price: 68, available: true }, store_002: { price: 72, available: true } },
    tags: ['招牌', '辣'], energy: 580, remark: '整鱼头约1.2斤，建议2-3人享用',
    salesCount: { today: 35, week: 210, month: 860 }, sort: 1, deleted: false
  },
  {
    _id: 'dish_002', id: 'dish_002', categoryId: 'cat_01',
    name: '铁板黑椒牛柳',
    description: '精选澳洲谷饲牛里脊，大火爆炒锁住肉汁，搭配洋葱与青红椒，铁板滋滋上桌。',
    ingredients: ['牛里脊', '洋葱', '青椒', '红椒', '黑胡椒'],
    allergens: [], images: ['/images/dishes/dish_002.png'], thumbnail: '/images/dishes/thumb_002.png',
    storeMenus: { store_001: { price: 58, available: true }, store_002: { price: 58, available: false } },
    tags: ['招牌', '人气'], energy: 520, remark: '铁板上桌，注意防烫',
    salesCount: { today: 28, week: 175, month: 720 }, sort: 2, deleted: false
  },
  {
    _id: 'dish_003', id: 'dish_003', categoryId: 'cat_01',
    name: '口水鸡',
    description: '农家走地鸡煮至刚熟，冰水浸透保持嫩滑，淋上由二十余种香料熬制的红油料汁。',
    ingredients: ['走地鸡', '花生碎', '芝麻', '红油', '花椒', '香菜'],
    allergens: ['花生'], images: ['/images/dishes/dish_003.png'], thumbnail: '/images/dishes/thumb_003.png',
    storeMenus: { store_001: { price: 42, available: true }, store_002: { price: 42, available: true } },
    tags: ['招牌', '辣', '凉菜'], energy: 380, remark: '含花生碎，花生过敏者慎点',
    salesCount: { today: 40, week: 260, month: 1050 }, sort: 3, deleted: false
  },
  // 主食
  {
    _id: 'dish_004', id: 'dish_004', categoryId: 'cat_02',
    name: '腊味煲仔饭',
    description: '丝苗米砂锅慢煨，配自制广式腊肠与腊肉，锅底一层金黄锅巴香脆可口。',
    ingredients: ['丝苗米', '广式腊肠', '腊肉', '青菜心', '酱油'],
    allergens: [], images: ['/images/dishes/dish_004.png'], thumbnail: '/images/dishes/thumb_004.png',
    storeMenus: { store_001: { price: 32, available: true }, store_002: { price: 32, available: true } },
    tags: ['主食', '人气'], energy: 650, remark: '现煲现做，需等候约15分钟',
    salesCount: { today: 52, week: 340, month: 1380 }, sort: 1, deleted: false
  },
  {
    _id: 'dish_005', id: 'dish_005', categoryId: 'cat_02',
    name: '酸汤肥牛面',
    description: '手擀宽面配以酸辣高汤与肥牛卷，汤底由番茄、泡椒、酸笋慢炖而成，开胃解馋。',
    ingredients: ['手擀面', '肥牛卷', '番茄', '酸笋', '泡椒', '金针菇'],
    allergens: ['麸质'], images: ['/images/dishes/dish_005.png'], thumbnail: '/images/dishes/thumb_005.png',
    storeMenus: { store_001: { price: 36, available: true }, store_002: { price: 38, available: true } },
    tags: ['主食', '辣', '酸'], energy: 580, remark: '酸度可选：微酸/中酸/重酸',
    salesCount: { today: 30, week: 190, month: 780 }, sort: 2, deleted: false
  },
  {
    _id: 'dish_006', id: 'dish_006', categoryId: 'cat_02',
    name: '扬州炒饭',
    description: '经典蛋炒饭，粒粒分明，搭配火腿丁、虾仁、玉米粒与青豆，色香味俱全。',
    ingredients: ['米饭', '鸡蛋', '火腿', '虾仁', '玉米粒', '青豆'],
    allergens: ['蛋', '虾'], images: ['/images/dishes/dish_006.png'], thumbnail: '/images/dishes/thumb_006.png',
    storeMenus: { store_001: { price: 22, available: true }, store_002: { price: 22, available: true } },
    tags: ['主食'], energy: 480, remark: '可加蛋，每加一个蛋+2元',
    salesCount: { today: 45, week: 300, month: 1200 }, sort: 3, deleted: false
  },
  // 小炒
  {
    _id: 'dish_007', id: 'dish_007', categoryId: 'cat_03',
    name: '农家小炒肉',
    description: '五花肉薄片与螺丝椒同炒，猛火爆香，咸鲜微辣，下饭神器。',
    ingredients: ['五花肉', '螺丝椒', '蒜苗', '豆豉', '生抽'],
    allergens: [], images: ['/images/dishes/dish_007.png'], thumbnail: '/images/dishes/thumb_007.png',
    storeMenus: { store_001: { price: 38, available: true }, store_002: { price: 38, available: true } },
    tags: ['辣', '下饭'], energy: 450, remark: '辣度可选：微辣/中辣/特辣',
    salesCount: { today: 38, week: 245, month: 980 }, sort: 1, deleted: false
  },
  {
    _id: 'dish_008', id: 'dish_008', categoryId: 'cat_03',
    name: '干煸四季豆',
    description: '四季豆炸至表面微皱，再与肉末、干辣椒、花椒同炒，焦香扑鼻。',
    ingredients: ['四季豆', '猪肉末', '干辣椒', '花椒', '芽菜'],
    allergens: [], images: ['/images/dishes/dish_008.png'], thumbnail: '/images/dishes/thumb_008.png',
    storeMenus: { store_001: { price: 28, available: true }, store_002: { price: 28, available: true } },
    tags: ['辣'], energy: 320, remark: '素菜中的经典下饭菜',
    salesCount: { today: 22, week: 150, month: 600 }, sort: 2, deleted: false
  },
  {
    _id: 'dish_009', id: 'dish_009', categoryId: 'cat_03',
    name: '蒜蓉西兰花',
    description: '新鲜西兰花焯水后以蒜蓉清炒，口感爽脆，清淡健康。',
    ingredients: ['西兰花', '蒜蓉', '食用油', '盐'],
    allergens: [], images: ['/images/dishes/dish_009.png'], thumbnail: '/images/dishes/thumb_009.png',
    storeMenus: { store_001: { price: 22, available: true }, store_002: { price: 22, available: true } },
    tags: ['清淡', '素菜'], energy: 120, remark: '低卡健康，适合减脂期',
    salesCount: { today: 18, week: 120, month: 500 }, sort: 3, deleted: false
  },
  // 汤品
  {
    _id: 'dish_010', id: 'dish_010', categoryId: 'cat_04',
    name: '番茄鸡蛋汤',
    description: '新鲜番茄与鸡蛋的经典搭配，汤色红亮，酸甜适口，撒上香葱点缀。',
    ingredients: ['番茄', '鸡蛋', '香葱', '盐', '香油'],
    allergens: ['蛋'], images: ['/images/dishes/dish_010.png'], thumbnail: '/images/dishes/thumb_010.png',
    storeMenus: { store_001: { price: 16, available: true }, store_002: { price: 16, available: true } },
    tags: ['清淡', '经典'], energy: 90, remark: '一人份约300ml',
    salesCount: { today: 25, week: 160, month: 640 }, sort: 1, deleted: false
  },
  {
    _id: 'dish_011', id: 'dish_011', categoryId: 'cat_04',
    name: '菌菇老鸭煲',
    description: '老鸭与茶树菇、竹荪、香菇等菌菇文火慢炖三小时，汤浓味醇，滋补养生。',
    ingredients: ['老鸭', '茶树菇', '竹荪', '香菇', '枸杞', '姜片'],
    allergens: [], images: ['/images/dishes/dish_011.png'], thumbnail: '/images/dishes/thumb_011.png',
    storeMenus: { store_001: { price: 58, available: true }, store_002: { price: 62, available: false } },
    tags: ['滋补', '煲汤'], energy: 420, remark: '慢炖3小时，限量供应，售完即止',
    salesCount: { today: 12, week: 80, month: 320 }, sort: 2, deleted: false
  },
  // 饮品
  {
    _id: 'dish_012', id: 'dish_012', categoryId: 'cat_05',
    name: '冰镇酸梅汤',
    description: '乌梅、山楂、陈皮、甘草熬煮，冰镇后饮用，消暑解腻，酸甜开胃。',
    ingredients: ['乌梅', '山楂', '陈皮', '甘草', '冰糖'],
    allergens: [], images: ['/images/dishes/dish_012.png'], thumbnail: '/images/dishes/thumb_012.png',
    storeMenus: { store_001: { price: 12, available: true }, store_002: { price: 12, available: true } },
    tags: ['冷饮', '解腻'], energy: 80, remark: '甜度可选：少糖/正常/多糖',
    salesCount: { today: 60, week: 400, month: 1600 }, sort: 1, deleted: false
  },
  {
    _id: 'dish_013', id: 'dish_013', categoryId: 'cat_05',
    name: '鲜榨西瓜汁',
    description: '当季新鲜西瓜现榨，不加水不加糖，清甜爽口，大杯满足。',
    ingredients: ['西瓜'], allergens: [],
    images: ['/images/dishes/dish_013.png'], thumbnail: '/images/dishes/thumb_013.png',
    storeMenus: { store_001: { price: 15, available: true }, store_002: { price: 15, available: true } },
    tags: ['冷饮', '鲜榨'], energy: 95, remark: '现榨鲜果汁，不加水不加糖',
    salesCount: { today: 32, week: 200, month: 800 }, sort: 2, deleted: false
  },
  // 甜点
  {
    _id: 'dish_014', id: 'dish_014', categoryId: 'cat_06',
    name: '红糖糍粑',
    description: '糯米手工捣制成粑，油炸至金黄酥脆，裹上红糖浆与黄豆粉，外酥里糯。',
    ingredients: ['糯米', '红糖', '黄豆粉', '食用油'],
    allergens: ['大豆'], images: ['/images/dishes/dish_014.png'], thumbnail: '/images/dishes/thumb_014.png',
    storeMenus: { store_001: { price: 18, available: true }, store_002: { price: 18, available: true } },
    tags: ['甜点', '人气'], energy: 350, remark: '趁热食用口感更佳',
    salesCount: { today: 28, week: 180, month: 720 }, sort: 1, deleted: false
  },
  {
    _id: 'dish_015', id: 'dish_015', categoryId: 'cat_06',
    name: '芒果椰汁西米露',
    description: '泰国小台芒果肉搭配Q弹西米与浓香椰汁，冰凉细腻，饭后甜蜜一刻。',
    ingredients: ['芒果', '西米', '椰汁', '炼乳'],
    allergens: ['乳制品'], images: ['/images/dishes/dish_015.png'], thumbnail: '/images/dishes/thumb_015.png',
    storeMenus: { store_001: { price: 20, available: true }, store_002: { price: 20, available: true } },
    tags: ['甜点', '冷饮'], energy: 220, remark: '冰镇甜品，不可做热饮',
    salesCount: { today: 15, week: 95, month: 380 }, sort: 2, deleted: false
  },
  {
    _id: 'dish_016', id: 'dish_016', categoryId: 'cat_06',
    name: '桂花雪梨银耳羹',
    description: '雪梨与银耳小火慢炖至软糯，加入桂花与冰糖，润肺养颜，老少皆宜。',
    ingredients: ['雪梨', '银耳', '桂花', '冰糖', '枸杞'],
    allergens: [], images: ['/images/dishes/dish_016.png'], thumbnail: '/images/dishes/thumb_016.png',
    storeMenus: { store_001: { price: 16, available: true }, store_002: { price: 16, available: true } },
    tags: ['甜点', '滋补', '热饮'], energy: 150, remark: '可做冷/热，默认热饮',
    salesCount: { today: 10, week: 65, month: 260 }, sort: 3, deleted: false
  },
  // 更多菜品
  {
    _id: 'dish_017', id: 'dish_017', categoryId: 'cat_01',
    name: '水煮牛肉', description: '精选黄牛后腿肉薄切，入锅水煮断生，铺满花椒干辣椒，热油浇淋，麻辣鲜香。',
    ingredients: ['黄牛肉', '豆芽', '莴笋', '干辣椒', '花椒', '蒜片'], allergens: [],
    images: ['/images/dishes/dish_017.png'], thumbnail: '/images/dishes/thumb_017.png',
    storeMenus: { store_001: { price: 52, available: true }, store_002: { price: 55, available: true } },
    tags: ['招牌', '辣', '下饭'], energy: 490, remark: '麻辣度可选',
    salesCount: { today: 26, week: 168, month: 680 }, sort: 4, deleted: false
  },
  {
    _id: 'dish_018', id: 'dish_018', categoryId: 'cat_03',
    name: '宫保鸡丁', description: '鸡腿肉切丁滑油，与油炸花生米、干辣椒段爆炒，荔枝味调汁，酸甜微辣。',
    ingredients: ['鸡腿肉', '花生米', '干辣椒', '黄瓜丁', '葱段', '醋'], allergens: ['花生'],
    images: ['/images/dishes/dish_018.png'], thumbnail: '/images/dishes/thumb_018.png',
    storeMenus: { store_001: { price: 36, available: true }, store_002: { price: 36, available: true } },
    tags: ['经典', '辣', '下饭'], energy: 410, remark: '含花生，花生过敏者慎点',
    salesCount: { today: 33, week: 215, month: 870 }, sort: 4, deleted: false
  },
  {
    _id: 'dish_019', id: 'dish_019', categoryId: 'cat_02',
    name: '重庆小面', description: '碱水面条劲道弹牙，搭配秘制红油底料、芽菜肉末与花生碎，一碗地道山城味。',
    ingredients: ['碱水面', '红油', '芽菜', '猪肉末', '花生碎', '葱花'], allergens: ['麸质', '花生'],
    images: ['/images/dishes/dish_019.png'], thumbnail: '/images/dishes/thumb_019.png',
    storeMenus: { store_001: { price: 18, available: true }, store_002: { price: 20, available: true } },
    tags: ['主食', '辣', '人气'], energy: 520, remark: '辣度可选，可加卤蛋+3元',
    salesCount: { today: 48, week: 310, month: 1250 }, sort: 4, deleted: false
  },
  {
    _id: 'dish_020', id: 'dish_020', categoryId: 'cat_04',
    name: '酸辣汤', description: '豆腐丝、木耳丝、笋丝与蛋花共煮，醋香胡椒香交织，酸辣开胃，热气腾腾。',
    ingredients: ['豆腐', '木耳', '竹笋', '鸡蛋', '香醋', '胡椒粉'], allergens: ['蛋'],
    images: ['/images/dishes/dish_020.png'], thumbnail: '/images/dishes/thumb_020.png',
    storeMenus: { store_001: { price: 14, available: true }, store_002: { price: 14, available: true } },
    tags: ['汤品', '酸辣', '经典'], energy: 110, remark: '一人份约350ml，酸度可调',
    salesCount: { today: 20, week: 135, month: 540 }, sort: 3, deleted: false
  },
  {
    _id: 'dish_021', id: 'dish_021', categoryId: 'cat_05',
    name: '桂花乌龙茶', description: '精选高山乌龙茶叶现泡，加入干桂花慢煮，茶香与花香交融，回甘悠长。',
    ingredients: ['乌龙茶叶', '干桂花', '冰糖'], allergens: [],
    images: ['/images/dishes/dish_021.png'], thumbnail: '/images/dishes/thumb_021.png',
    storeMenus: { store_001: { price: 10, available: true }, store_002: { price: 10, available: true } },
    tags: ['热饮', '茶饮', '清香'], energy: 35, remark: '可选冷/热，默认热饮',
    salesCount: { today: 15, week: 98, month: 390 }, sort: 3, deleted: false
  },
  {
    _id: 'dish_022', id: 'dish_022', categoryId: 'cat_06',
    name: '双皮奶', description: '水牛奶小火煮沸晾凉结皮，与蛋清混合再次蒸制，双层奶皮嫩滑如凝脂，奶香浓郁。',
    ingredients: ['水牛奶', '鸡蛋清', '白砂糖'], allergens: ['蛋', '乳制品'],
    images: ['/images/dishes/dish_022.png'], thumbnail: '/images/dishes/thumb_022.png',
    storeMenus: { store_001: { price: 16, available: true }, store_002: { price: 16, available: true } },
    tags: ['甜点', '经典', '奶香'], energy: 180, remark: '可加红豆/芒果/椰果，每份+2元',
    salesCount: { today: 19, week: 125, month: 500 }, sort: 4, deleted: false
  }
]

const mockUsers = [
  {
    _id: 'user_001', id: 'user_001', openId: 'wx_openid_mock_001',
    phone: '13800138001', nickname: '吃货小王', avatar: '/images/avatars/default.png',
    role: 'guest', birthday: '1995-06-15', staffNo: null, password: null,
    disabled: false, deleted: false,
    permissions: { canManageMenu: false, canManageOrders: false, canManageReviews: false },
    points: 1280, balance: 200,
    preferences: { spicy: 'medium', sweet: 'normal', oily: 'light', defaultDineType: 'dine_in', allergens: [] },
    registerTime: '2025-08-10 14:22:00'
  },
  {
    _id: 'user_002', id: 'user_002', openId: 'wx_openid_mock_002',
    phone: '13800138002', nickname: '美食达人', avatar: '/images/avatars/default.png',
    role: 'guest', birthday: '1990-11-23', staffNo: null, password: null,
    disabled: false, deleted: false,
    permissions: { canManageMenu: false, canManageOrders: false, canManageReviews: false },
    points: 860, balance: 150,
    preferences: { spicy: 'hot', sweet: 'less', oily: 'normal', defaultDineType: 'takeout', allergens: ['花生'] },
    registerTime: '2025-10-02 09:15:00'
  },
  {
    _id: 'user_003', id: 'user_003', openId: 'wx_openid_mock_003',
    phone: '13800138003', nickname: '嘟嘟', avatar: '/images/avatars/default.png',
    role: 'guest', birthday: null, staffNo: null, password: null,
    disabled: false, deleted: false,
    permissions: { canManageMenu: false, canManageOrders: false, canManageReviews: false },
    points: 450, balance: 80,
    preferences: { spicy: 'mild', sweet: 'more', oily: 'light', defaultDineType: 'dine_in', allergens: ['虾'] },
    registerTime: '2026-01-18 16:40:00'
  },
  {
    _id: 'user_004', id: 'user_004', openId: 'wx_openid_mock_004',
    phone: '13800138004', nickname: '小李（员工）', avatar: '/images/avatars/default.png',
    role: 'staff', birthday: '1998-03-08', staffNo: 'S2024001', password: '123456',
    disabled: false, deleted: false,
    permissions: { canManageMenu: false, canManageOrders: true, canManageReviews: true },
    points: 320, balance: 50,
    preferences: { spicy: 'normal', sweet: 'normal', oily: 'normal', defaultDineType: 'dine_in', allergens: [] },
    registerTime: '2024-06-01 08:00:00',
    historicalRoles: [{ role: 'staff', staffNo: 'S2024001', from: '2024-06-01 08:00:00', to: null }]
  },
  {
    _id: 'user_005', id: 'user_005', openId: 'wx_openid_mock_005',
    phone: '13800138005', nickname: '张老板', avatar: '/images/avatars/default.png',
    role: 'owner', birthday: '1985-09-20', staffNo: 'M2024001', password: '123456',
    disabled: false, deleted: false,
    permissions: { canManageMenu: true, canManageOrders: true, canManageReviews: true },
    points: 560, balance: 500,
    preferences: { spicy: 'normal', sweet: 'normal', oily: 'normal', defaultDineType: 'dine_in', allergens: [] },
    registerTime: '2024-01-01 08:00:00'
  },
  {
    _id: 'user_006', id: 'user_006', openId: 'wx_openid_mock_006',
    phone: '13800138006', nickname: '小王（厨师）', avatar: '/images/avatars/default.png',
    role: 'staff', birthday: '1992-07-15', staffNo: 'S2024002', password: '123456',
    disabled: false, deleted: false,
    permissions: { canManageMenu: true, canManageOrders: false, canManageReviews: false },
    points: 0, balance: 0,
    preferences: { spicy: 'normal', sweet: 'normal', oily: 'normal', defaultDineType: 'dine_in', allergens: [] },
    registerTime: '2024-03-01 10:00:00',
    historicalRoles: [{ role: 'staff', staffNo: 'S2024002', from: '2024-03-01 10:00:00', to: null }]
  }
]

const mockAddresses = [
  { _id: 'addr_001', id: 'addr_001', userId: 'user_001', name: '王明', phone: '13800138001',
    province: '浙江省', city: '杭州市', district: '西湖区',
    street: '文三路 188 号东方通信大厦 12F',
    address: '浙江省杭州市西湖区文三路 188 号东方通信大厦 12F', isDefault: true },
  { _id: 'addr_002', id: 'addr_002', userId: 'user_001', name: '王明', phone: '13800138001',
    province: '浙江省', city: '杭州市', district: '拱墅区',
    street: '莫干山路 100 号',
    address: '浙江省杭州市拱墅区莫干山路 100 号', isDefault: false },
  { _id: 'addr_003', id: 'addr_003', userId: 'user_002', name: '赵敏', phone: '13800138002',
    province: '浙江省', city: '杭州市', district: '西湖区',
    street: '翠苑街道翠苑一区 15 幢 302',
    address: '浙江省杭州市西湖区翠苑街道翠苑一区 15 幢 302', isDefault: true },
  { _id: 'addr_004', id: 'addr_004', userId: 'user_003', name: '刘星', phone: '13800138003',
    province: '浙江省', city: '杭州市', district: '西湖区',
    street: '文一西路 998 号海创园 7 号楼 501',
    address: '浙江省杭州市西湖区文一西路 998 号海创园 7 号楼 501', isDefault: true },
  { _id: 'addr_005', id: 'addr_005', userId: 'user_004', name: '李小明', phone: '13800138004',
    province: '浙江省', city: '杭州市', district: '西湖区',
    street: '文三路 268 号湘味轩员工宿舍 3 楼',
    address: '浙江省杭州市西湖区文三路 268 号湘味轩员工宿舍 3 楼', isDefault: true },
  { _id: 'addr_006', id: 'addr_006', userId: 'user_005', name: '张伟', phone: '13800138005',
    province: '浙江省', city: '杭州市', district: '西湖区',
    street: '教工路 88 号欧美中心 A 座 1501',
    address: '浙江省杭州市西湖区教工路 88 号欧美中心 A 座 1501', isDefault: true }
]

const mockFavorites = [
  { _id: 'fav_001', userId: 'user_001', dishId: 'dish_001', createTime: '2025-08-10 14:22:00' },
  { _id: 'fav_002', userId: 'user_001', dishId: 'dish_007', createTime: '2025-08-10 14:22:00' },
  { _id: 'fav_003', userId: 'user_001', dishId: 'dish_004', createTime: '2025-08-10 14:22:00' },
  { _id: 'fav_004', userId: 'user_001', dishId: 'dish_012', createTime: '2025-08-10 14:22:00' },
  { _id: 'fav_005', userId: 'user_002', dishId: 'dish_003', createTime: '2025-10-02 09:15:00' },
  { _id: 'fav_006', userId: 'user_002', dishId: 'dish_005', createTime: '2025-10-02 09:15:00' },
  { _id: 'fav_007', userId: 'user_002', dishId: 'dish_015', createTime: '2025-10-02 09:15:00' },
  { _id: 'fav_008', userId: 'user_003', dishId: 'dish_002', createTime: '2026-01-18 16:40:00' },
  { _id: 'fav_009', userId: 'user_003', dishId: 'dish_004', createTime: '2026-01-18 16:40:00' },
  { _id: 'fav_010', userId: 'user_003', dishId: 'dish_011', createTime: '2026-01-18 16:40:00' },
  { _id: 'fav_011', userId: 'user_003', dishId: 'dish_014', createTime: '2026-01-18 16:40:00' },
  { _id: 'fav_012', userId: 'user_004', dishId: 'dish_007', createTime: '2024-06-01 08:00:00' },
  { _id: 'fav_013', userId: 'user_004', dishId: 'dish_004', createTime: '2024-06-01 08:00:00' },
  { _id: 'fav_014', userId: 'user_005', dishId: 'dish_001', createTime: '2024-01-01 08:00:00' },
  { _id: 'fav_015', userId: 'user_005', dishId: 'dish_011', createTime: '2024-01-01 08:00:00' }
]

const mockPointsLog = [
  { _id: 'pl_001', userId: 'user_001', type: 'earn', amount: 172, orderId: 'order_001',
    balance: 1280, description: '订单消费获得积分', createTime: '2026-03-05 15:40:00' },
  { _id: 'pl_002', userId: 'user_001', type: 'use', amount: -200, orderId: 'order_001',
    balance: 1108, description: '积分抵扣 2 元', createTime: '2026-03-05 14:30:00' },
  { _id: 'pl_003', userId: 'user_003', type: 'earn', amount: 159, orderId: 'order_003',
    balance: 450, description: '订单消费获得积分', createTime: '2026-03-04 20:10:00' },
  { _id: 'pl_004', userId: 'user_003', type: 'use', amount: -100, orderId: 'order_003',
    balance: 350, description: '积分抵扣 1 元', createTime: '2026-03-04 18:30:00' },
  { _id: 'pl_005', userId: 'user_003', type: 'earn', amount: 145, orderId: 'order_006',
    balance: 495, description: '订单消费获得积分', createTime: '2026-03-03 20:05:00' },
  { _id: 'pl_006', userId: 'user_003', type: 'use', amount: -500, orderId: 'order_006',
    balance: -5, description: '积分抵扣 5 元', createTime: '2026-03-03 19:00:00' },
  { _id: 'pl_007', userId: 'user_002', type: 'earn', amount: 136, orderId: 'order_005',
    balance: 860, description: '订单消费获得积分', createTime: '2026-03-05 18:00:00' },
  { _id: 'pl_008', userId: 'user_001', type: 'expire', amount: -50, orderId: null,
    balance: 1230, description: '积分过期清零（2025年度）', createTime: '2026-01-01 00:00:00' }
]

const mockReviews = [
  { _id: 'rev_001', dishId: 'dish_001', userId: 'user_001', userName: '吃货小王', rating: 5,
    content: '剁椒鱼头真的绝了！鱼肉特别嫩，辣度刚刚好，强烈推荐！',
    tags: ['味道好', '分量足', '推荐'], visible: true, createTime: '2026-03-05 12:30:00' },
  { _id: 'rev_002', dishId: 'dish_003', userId: 'user_002', userName: '美食达人', rating: 4,
    content: '口水鸡的红油料汁很香，鸡肉嫩滑，就是稍微有点咸，整体不错。',
    tags: ['味道好', '稍咸'], visible: true, createTime: '2026-03-04 19:45:00' },
  { _id: 'rev_003', dishId: 'dish_004', userId: 'user_003', userName: '嘟嘟', rating: 5,
    content: '煲仔饭的锅巴太好吃了，腊味很香，米饭粒粒分明，下次还来！',
    tags: ['味道好', '锅巴香', '回头客'], visible: true, createTime: '2026-03-04 13:10:00' },
  { _id: 'rev_004', dishId: 'dish_007', userId: 'user_001', userName: '吃货小王', rating: 5,
    content: '小炒肉下饭一绝！五花肉不腻，辣椒够香，配米饭能吃两碗。',
    tags: ['下饭', '味道好', '推荐'], visible: true, createTime: '2026-03-03 12:55:00' },
  { _id: 'rev_005', dishId: 'dish_002', userId: 'user_003', userName: '嘟嘟', rating: 4,
    content: '铁板牛柳味道不错，黑椒味很浓，牛肉也很嫩，就是上菜稍微慢了点。',
    tags: ['味道好', '上菜慢'], visible: true, createTime: '2026-03-03 18:30:00' },
  { _id: 'rev_006', dishId: 'dish_012', userId: 'user_002', userName: '美食达人', rating: 5,
    content: '酸梅汤特别解腻，吃完辣菜来一杯太舒服了，价格也实惠。',
    tags: ['解腻', '性价比高'], visible: true, createTime: '2026-03-02 20:00:00' },
  { _id: 'rev_007', dishId: 'dish_014', userId: 'user_001', userName: '吃货小王', rating: 3,
    content: '红糖糍粑外面脆脆的不错，但感觉里面不够软糯，红糖可以再多一些。',
    tags: ['一般', '红糖少'], visible: true, createTime: '2026-03-01 13:20:00' },
  { _id: 'rev_008', dishId: 'dish_011', userId: 'user_003', userName: '嘟嘟', rating: 5,
    content: '菌菇老鸭煲炖得很到位，汤非常鲜，鸭肉软烂脱骨，天冷喝一碗暖胃。',
    tags: ['汤鲜', '滋补', '推荐'], visible: false, createTime: '2026-02-28 19:15:00' }
]

const mockOrders = [
  {
    _id: 'order_001', id: 'order_001', orderNo: '20260305143000001',
    userId: 'user_001', storeId: 'store_001', storeName: '湘味轩（文三路旗舰店）',
    type: 'dine_in', tableNo: 'A12', address: null,
    items: [
      { dishId: 'dish_001', name: '秘制剁椒鱼头', thumbnail: '/images/dishes/thumb_001.png', price: 68, quantity: 1, isPack: false },
      { dishId: 'dish_007', name: '农家小炒肉', thumbnail: '/images/dishes/thumb_007.png', price: 38, quantity: 1, isPack: false },
      { dishId: 'dish_006', name: '扬州炒饭', thumbnail: '/images/dishes/thumb_006.png', price: 22, quantity: 2, isPack: false },
      { dishId: 'dish_012', name: '冰镇酸梅汤', thumbnail: '/images/dishes/thumb_012.png', price: 12, quantity: 2, isPack: false }
    ],
    subtotal: 174, packFee: 0, deliveryFee: 0, pointsUsed: 200, pointsDiscount: 2, totalAmount: 172,
    status: 'completed', payStatus: 'paid', paymentMethod: 'combined', balancePaid: 50, wechatPaid: 122,
    payTime: '2026-03-05 14:30:00', deleted: false,
    notes: [{ content: '剁椒鱼头少辣，谢谢', createTime: '2026-03-05 14:30:00' }],
    review: { rating: 5, content: '菜品都很新鲜，味道很棒，服务也很周到！', tags: ['味道好', '服务好', '环境好'], createTime: '2026-03-05 15:40:00' },
    createTime: '2026-03-05 14:30:00'
  },
  {
    _id: 'order_002', id: 'order_002', orderNo: '20260305121500002',
    userId: 'user_002', storeId: 'store_001', storeName: '湘味轩（文三路旗舰店）',
    type: 'takeout', tableNo: null, address: { name: '赵敏', phone: '13800138002', address: '杭州市西湖区翠苑街道翠苑一区 15 幢 302' },
    items: [
      { dishId: 'dish_003', name: '口水鸡', thumbnail: '/images/dishes/thumb_003.png', price: 42, quantity: 1, isPack: true },
      { dishId: 'dish_005', name: '酸汤肥牛面', thumbnail: '/images/dishes/thumb_005.png', price: 36, quantity: 1, isPack: true },
      { dishId: 'dish_013', name: '鲜榨西瓜汁', thumbnail: '/images/dishes/thumb_013.png', price: 15, quantity: 1, isPack: false }
    ],
    subtotal: 93, packFee: 2, deliveryFee: 5, pointsUsed: 0, pointsDiscount: 0, totalAmount: 100,
    status: 'delivering', payStatus: 'paid', paymentMethod: 'wechat', balancePaid: 0, wechatPaid: 100,
    payTime: '2026-03-05 12:15:00', deleted: false,
    notes: [{ content: '不要放香菜', createTime: '2026-03-05 12:15:00' }],
    review: null, createTime: '2026-03-05 12:15:00'
  },
  {
    _id: 'order_003', id: 'order_003', orderNo: '20260304183000003',
    userId: 'user_003', storeId: 'store_001', storeName: '湘味轩（文三路旗舰店）',
    type: 'dine_in_pack', tableNo: 'B05', address: null,
    items: [
      { dishId: 'dish_002', name: '铁板黑椒牛柳', thumbnail: '/images/dishes/thumb_002.png', price: 58, quantity: 1, isPack: false },
      { dishId: 'dish_009', name: '蒜蓉西兰花', thumbnail: '/images/dishes/thumb_009.png', price: 22, quantity: 1, isPack: false },
      { dishId: 'dish_004', name: '腊味煲仔饭', thumbnail: '/images/dishes/thumb_004.png', price: 32, quantity: 1, isPack: false },
      { dishId: 'dish_008', name: '干煸四季豆', thumbnail: '/images/dishes/thumb_008.png', price: 28, quantity: 1, isPack: true },
      { dishId: 'dish_014', name: '红糖糍粑', thumbnail: '/images/dishes/thumb_014.png', price: 18, quantity: 1, isPack: true }
    ],
    subtotal: 158, packFee: 2, deliveryFee: 0, pointsUsed: 100, pointsDiscount: 1, totalAmount: 159,
    status: 'completed', payStatus: 'paid', paymentMethod: 'balance', balancePaid: 159, wechatPaid: 0,
    payTime: '2026-03-04 18:30:00', deleted: false,
    notes: [], review: { rating: 4, content: '打包的四季豆回去吃还是脆的，煲仔饭锅巴绝了。', tags: ['味道好', '打包方便'], createTime: '2026-03-04 20:10:00' },
    createTime: '2026-03-04 18:30:00'
  },
  {
    _id: 'order_004', id: 'order_004', orderNo: '20260304120000004',
    userId: 'user_001', storeId: 'store_002', storeName: '湘味轩（滨江店）',
    type: 'dine_in', tableNo: 'C03', address: null,
    items: [
      { dishId: 'dish_011', name: '菌菇老鸭煲', thumbnail: '/images/dishes/thumb_011.png', price: 62, quantity: 1, isPack: false },
      { dishId: 'dish_010', name: '番茄鸡蛋汤', thumbnail: '/images/dishes/thumb_010.png', price: 16, quantity: 1, isPack: false },
      { dishId: 'dish_006', name: '扬州炒饭', thumbnail: '/images/dishes/thumb_006.png', price: 22, quantity: 1, isPack: false }
    ],
    subtotal: 100, packFee: 0, deliveryFee: 0, pointsUsed: 0, pointsDiscount: 0, totalAmount: 100,
    status: 'completed', payStatus: 'paid', paymentMethod: 'wechat', balancePaid: 0, wechatPaid: 100,
    payTime: '2026-03-04 12:00:00', deleted: false,
    notes: [{ content: '鸭煲不要放枸杞', createTime: '2026-03-04 12:00:00' }],
    review: null,
    refund: { items: [{ dishId: 'dish_010', name: '番茄鸡蛋汤', quantity: 1 }], amount: 16, reason: '汤品等待时间太长，要求退款', createTime: '2026-03-04 12:35:00' },
    createTime: '2026-03-04 12:00:00'
  },
  {
    _id: 'order_005', id: 'order_005', orderNo: '20260305180000005',
    userId: 'user_002', storeId: 'store_001', storeName: '湘味轩（文三路旗舰店）',
    type: 'dine_in', tableNo: 'A08', address: null,
    items: [
      { dishId: 'dish_001', name: '秘制剁椒鱼头', thumbnail: '/images/dishes/thumb_001.png', price: 68, quantity: 1, isPack: false },
      { dishId: 'dish_008', name: '干煸四季豆', thumbnail: '/images/dishes/thumb_008.png', price: 28, quantity: 1, isPack: false },
      { dishId: 'dish_015', name: '芒果椰汁西米露', thumbnail: '/images/dishes/thumb_015.png', price: 20, quantity: 2, isPack: false }
    ],
    subtotal: 136, packFee: 0, deliveryFee: 0, pointsUsed: 0, pointsDiscount: 0, totalAmount: 136,
    status: 'cooking', payStatus: 'paid', paymentMethod: 'combined', balancePaid: 36, wechatPaid: 100,
    payTime: '2026-03-05 18:00:00', deleted: false,
    notes: [{ content: '西米露少冰', createTime: '2026-03-05 18:00:00' }],
    review: null, createTime: '2026-03-05 18:00:00'
  },
  {
    _id: 'order_006', id: 'order_006', orderNo: '20260303190000006',
    userId: 'user_003', storeId: 'store_001', storeName: '湘味轩（文三路旗舰店）',
    type: 'takeout', tableNo: null, address: { name: '刘星', phone: '13800138003', address: '杭州市西湖区文一西路 998 号海创园 7 号楼 501' },
    items: [
      { dishId: 'dish_007', name: '农家小炒肉', thumbnail: '/images/dishes/thumb_007.png', price: 38, quantity: 1, isPack: true },
      { dishId: 'dish_009', name: '蒜蓉西兰花', thumbnail: '/images/dishes/thumb_009.png', price: 22, quantity: 1, isPack: true },
      { dishId: 'dish_004', name: '腊味煲仔饭', thumbnail: '/images/dishes/thumb_004.png', price: 32, quantity: 2, isPack: true },
      { dishId: 'dish_016', name: '桂花雪梨银耳羹', thumbnail: '/images/dishes/thumb_016.png', price: 16, quantity: 1, isPack: true }
    ],
    subtotal: 140, packFee: 5, deliveryFee: 5, pointsUsed: 500, pointsDiscount: 5, totalAmount: 145,
    status: 'completed', payStatus: 'paid', paymentMethod: 'balance', balancePaid: 145, wechatPaid: 0,
    payTime: '2026-03-03 19:00:00', deleted: false,
    notes: [{ content: '煲仔饭多要点锅巴', createTime: '2026-03-03 19:00:00' }, { content: '放门口即可，谢谢', createTime: '2026-03-03 19:00:00' }],
    review: { rating: 5, content: '外卖包装很用心，菜品到手还是热的，煲仔饭味道跟堂食一样好！', tags: ['包装好', '味道好', '配送快'], createTime: '2026-03-03 20:05:00' },
    createTime: '2026-03-03 19:00:00'
  },
  {
    _id: 'order_007', id: 'order_007', orderNo: '20260305120000007',
    userId: 'user_004', storeId: 'store_001', storeName: '湘味轩（文三路旗舰店）',
    type: 'dine_in', tableNo: 'A03', address: null,
    items: [
      { dishId: 'dish_007', name: '农家小炒肉', thumbnail: '/images/dishes/thumb_007.png', price: 38, quantity: 1, isPack: false },
      { dishId: 'dish_004', name: '腊味煲仔饭', thumbnail: '/images/dishes/thumb_004.png', price: 32, quantity: 1, isPack: false },
      { dishId: 'dish_012', name: '冰镇酸梅汤', thumbnail: '/images/dishes/thumb_012.png', price: 12, quantity: 1, isPack: false }
    ],
    subtotal: 82, packFee: 0, deliveryFee: 0, pointsUsed: 0, pointsDiscount: 0, totalAmount: 82,
    status: 'completed', payStatus: 'paid', paymentMethod: 'wechat', balancePaid: 0, wechatPaid: 82,
    payTime: '2026-03-05 12:00:00', deleted: false,
    notes: [{ content: '小炒肉多加点辣椒', createTime: '2026-03-05 12:00:00' }],
    review: { rating: 5, content: '员工餐也一样好吃，小炒肉永远的神！', tags: ['味道好', '下饭'], createTime: '2026-03-05 13:00:00' },
    createTime: '2026-03-05 12:00:00'
  },
  {
    _id: 'order_008', id: 'order_008', orderNo: '20260304190000008',
    userId: 'user_005', storeId: 'store_001', storeName: '湘味轩（文三路旗舰店）',
    type: 'takeout', tableNo: null, address: { name: '张伟', phone: '13800138005', address: '杭州市西湖区教工路 88 号欧美中心 A 座 1501' },
    items: [
      { dishId: 'dish_001', name: '秘制剁椒鱼头', thumbnail: '/images/dishes/thumb_001.png', price: 68, quantity: 1, isPack: true },
      { dishId: 'dish_011', name: '菌菇老鸭煲', thumbnail: '/images/dishes/thumb_011.png', price: 58, quantity: 1, isPack: true },
      { dishId: 'dish_006', name: '扬州炒饭', thumbnail: '/images/dishes/thumb_006.png', price: 22, quantity: 2, isPack: true }
    ],
    subtotal: 170, packFee: 4, deliveryFee: 5, pointsUsed: 0, pointsDiscount: 0, totalAmount: 179,
    status: 'completed', payStatus: 'paid', paymentMethod: 'combined', balancePaid: 79, wechatPaid: 100,
    payTime: '2026-03-04 19:00:00', deleted: false,
    notes: [{ content: '鱼头少辣，炒饭多放一个蛋', createTime: '2026-03-04 19:00:00' }],
    review: { rating: 4, content: '自己店的菜打包回去吃，鱼头还是一样好吃，就是外卖汤有点洒了。', tags: ['味道好', '包装待改进'], createTime: '2026-03-04 20:30:00' },
    createTime: '2026-03-04 19:00:00'
  },
  {
    _id: 'order_009', id: 'order_009', orderNo: '20260305200000009',
    userId: 'user_001', storeId: 'store_001', storeName: '湘味轩（文三路旗舰店）',
    type: 'dine_in', tableNo: 'A15', address: null,
    items: [
      { dishId: 'dish_003', name: '口水鸡', thumbnail: '/images/dishes/thumb_003.png', price: 42, quantity: 1, isPack: false },
      { dishId: 'dish_007', name: '农家小炒肉', thumbnail: '/images/dishes/thumb_007.png', price: 38, quantity: 1, isPack: false },
      { dishId: 'dish_006', name: '扬州炒饭', thumbnail: '/images/dishes/thumb_006.png', price: 22, quantity: 1, isPack: false }
    ],
    subtotal: 102, packFee: 0, deliveryFee: 0, pointsUsed: 0, pointsDiscount: 0, totalAmount: 102,
    status: 'unpaid', payStatus: 'unpaid', paymentMethod: null, balancePaid: 0, wechatPaid: 0,
    payTime: null, deleted: false, notes: [], review: null, refund: null,
    createTime: '2026-03-05 20:00:00'
  }
]

const mockBanners = [
  { _id: 'banner_001', storeId: 'store_001', imageUrl: '/images/banners/banner_1.png', sort: 1, enabled: true, deleted: false },
  { _id: 'banner_002', storeId: 'store_001', imageUrl: '/images/banners/banner_2.png', sort: 2, enabled: true, deleted: false },
  { _id: 'banner_003', storeId: 'store_002', imageUrl: '/images/banners/banner_3.png', sort: 1, enabled: true, deleted: false },
  { _id: 'banner_004', storeId: 'store_002', imageUrl: '/images/banners/banner_4.png', sort: 2, enabled: false, deleted: false }
]

const mockFeedbacks = [
  { _id: 'fb_001', userId: 'user_001', userName: '吃货小王', target: 'staff', type: '服务态度',
    content: '今天中午的服务员态度特别好，主动帮我们加水换骨碟，希望能继续保持！',
    images: [], status: 'replied',
    reply: '感谢您的认可！我们会将您的表扬转达给当班服务员，期待您再次光临。',
    createTime: '2026-03-04 14:00:00', deleted: false },
  { _id: 'fb_002', userId: 'user_002', userName: '美食达人', target: 'owner', type: '菜品建议',
    content: '建议增加一些低卡轻食类的菜品，现在健康饮食越来越受关注，感觉会很受欢迎。另外酸汤肥牛面的酸度可以再提升一点。',
    images: [], status: 'read', reply: null, createTime: '2026-03-03 20:30:00', deleted: false },
  { _id: 'fb_003', userId: 'user_003', userName: '嘟嘟', target: 'staff', type: '环境卫生',
    content: '滨江店二楼靠窗的位置桌面有点粘，地面也不太干净，希望能加强清洁。',
    images: ['/images/feedback/fb_003_1.png'], status: 'submitted', reply: null,
    createTime: '2026-03-05 10:15:00', deleted: false }
]

exports.main = async (event, context) => {
  const { collections } = event
  const results = {}

  // Default to importing all collections if not specified
  const toImport = collections || ['stores', 'categories', 'dishes', 'users', 'addresses', 'favorites', 'points_log', 'reviews', 'orders', 'banners', 'feedbacks']

  try {
    // Import stores
    if (toImport.includes('stores')) {
      const res = await db.collection('stores').add({ data: mockStores })
      results.stores = { imported: res.ids?.length || mockStores.length }
    }

    // Import categories
    if (toImport.includes('categories')) {
      const res = await db.collection('categories').add({ data: mockCategories })
      results.categories = { imported: res.ids?.length || mockCategories.length }
    }

    // Import dishes
    if (toImport.includes('dishes')) {
      const res = await db.collection('dishes').add({ data: mockDishes })
      results.dishes = { imported: res.ids?.length || mockDishes.length }
    }

    // Import users
    if (toImport.includes('users')) {
      const res = await db.collection('users').add({ data: mockUsers })
      results.users = { imported: res.ids?.length || mockUsers.length }
    }

    // Import addresses
    if (toImport.includes('addresses')) {
      const res = await db.collection('addresses').add({ data: mockAddresses })
      results.addresses = { imported: res.ids?.length || mockAddresses.length }
    }

    // Import favorites
    if (toImport.includes('favorites')) {
      const res = await db.collection('favorites').add({ data: mockFavorites })
      results.favorites = { imported: res.ids?.length || mockFavorites.length }
    }

    // Import points_log
    if (toImport.includes('points_log')) {
      const res = await db.collection('points_log').add({ data: mockPointsLog })
      results.points_log = { imported: res.ids?.length || mockPointsLog.length }
    }

    // Import reviews
    if (toImport.includes('reviews')) {
      const res = await db.collection('reviews').add({ data: mockReviews })
      results.reviews = { imported: res.ids?.length || mockReviews.length }
    }

    // Import orders
    if (toImport.includes('orders')) {
      const res = await db.collection('orders').add({ data: mockOrders })
      results.orders = { imported: res.ids?.length || mockOrders.length }
    }

    // Import banners
    if (toImport.includes('banners')) {
      const res = await db.collection('banners').add({ data: mockBanners })
      results.banners = { imported: res.ids?.length || mockBanners.length }
    }

    // Import feedbacks
    if (toImport.includes('feedbacks')) {
      const res = await db.collection('feedbacks').add({ data: mockFeedbacks })
      results.feedbacks = { imported: res.ids?.length || mockFeedbacks.length }
    }

    return {
      success: true,
      message: 'Data migration completed',
      results: results
    }
  } catch (err) {
    console.error('Migration error:', err)
    return {
      success: false,
      error: err.message || 'Migration failed',
      results: results
    }
  }
}