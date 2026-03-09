/**
 * Mock data - users, points log, feedbacks, banners
 */

const users = [
  {
    id: 'user_001',
    openId: 'wx_openid_mock_001',
    phone: '13800138001',
    nickname: '吃货小王',
    avatar: '/images/avatars/default.png',
    role: 'guest',
    birthday: '1995-06-15',
    staffNo: null,
    password: null,
    permissions: {
      canManageMenu: false,
      canManageOrders: false,
      canManageReviews: false
    },
    points: 1280,
    balance: 200,
    addresses: [
      {
        id: 'addr_001',
        name: '王明',
        phone: '13800138001',
        province: '浙江省',
        city: '杭州市',
        district: '西湖区',
        street: '文三路 188 号东方通信大厦 12F',
        address: '浙江省杭州市西湖区文三路 188 号东方通信大厦 12F',
        isDefault: true
      },
      {
        id: 'addr_002',
        name: '王明',
        phone: '13800138001',
        province: '浙江省',
        city: '杭州市',
        district: '拱墅区',
        street: '莫干山路 100 号',
        address: '浙江省杭州市拱墅区莫干山路 100 号',
        isDefault: false
      }
    ],
    favorites: ['dish_001', 'dish_007', 'dish_004', 'dish_012'],
    preferences: {
      spicy: 'medium',
      sweet: 'normal',
      oily: 'light',
      defaultDineType: 'dine_in',
      allergens: []
    },
    registerTime: '2025-08-10 14:22:00'
  },
  {
    id: 'user_002',
    openId: 'wx_openid_mock_002',
    phone: '13800138002',
    nickname: '美食达人',
    avatar: '/images/avatars/default.png',
    role: 'guest',
    birthday: '1990-11-23',
    staffNo: null,
    password: null,
    permissions: {
      canManageMenu: false,
      canManageOrders: false,
      canManageReviews: false
    },
    points: 860,
    balance: 150,
    addresses: [
      {
        id: 'addr_003',
        name: '赵敏',
        phone: '13800138002',
        province: '浙江省',
        city: '杭州市',
        district: '西湖区',
        street: '翠苑街道翠苑一区 15 幢 302',
        address: '浙江省杭州市西湖区翠苑街道翠苑一区 15 幢 302',
        isDefault: true
      }
    ],
    favorites: ['dish_003', 'dish_005', 'dish_015'],
    preferences: {
      spicy: 'hot',
      sweet: 'less',
      oily: 'normal',
      defaultDineType: 'takeout',
      allergens: ['花生']
    },
    registerTime: '2025-10-02 09:15:00'
  },
  {
    id: 'user_003',
    openId: 'wx_openid_mock_003',
    phone: '13800138003',
    nickname: '嘟嘟',
    avatar: '/images/avatars/default.png',
    role: 'guest',
    birthday: null,
    staffNo: null,
    password: null,
    permissions: {
      canManageMenu: false,
      canManageOrders: false,
      canManageReviews: false
    },
    points: 450,
    balance: 80,
    addresses: [
      {
        id: 'addr_004',
        name: '刘星',
        phone: '13800138003',
        province: '浙江省',
        city: '杭州市',
        district: '西湖区',
        street: '文一西路 998 号海创园 7 号楼 501',
        address: '浙江省杭州市西湖区文一西路 998 号海创园 7 号楼 501',
        isDefault: true
      }
    ],
    favorites: ['dish_002', 'dish_004', 'dish_011', 'dish_014'],
    preferences: {
      spicy: 'mild',
      sweet: 'more',
      oily: 'light',
      defaultDineType: 'dine_in',
      allergens: ['虾']
    },
    registerTime: '2026-01-18 16:40:00'
  },
  {
    id: 'user_004',
    openId: 'wx_openid_mock_004',
    phone: '13800138004',
    nickname: '小李（员工）',
    avatar: '/images/avatars/default.png',
    role: 'staff',
    birthday: '1998-03-08',
    staffNo: 'S2024001',
    password: '123456',
    permissions: {
      canManageMenu: false,
      canManageOrders: true,
      canManageReviews: true
    },
    points: 320,
    balance: 50,
    addresses: [
      {
        id: 'addr_005',
        name: '李小明',
        phone: '13800138004',
        province: '浙江省',
        city: '杭州市',
        district: '西湖区',
        street: '文三路 268 号湘味轩员工宿舍 3 楼',
        address: '浙江省杭州市西湖区文三路 268 号湘味轩员工宿舍 3 楼',
        isDefault: true
      }
    ],
    favorites: ['dish_007', 'dish_004'],
    preferences: {
      spicy: 'normal',
      sweet: 'normal',
      oily: 'normal',
      defaultDineType: 'dine_in',
      allergens: []
    },
    registerTime: '2024-06-01 08:00:00'
  },
  {
    id: 'user_005',
    openId: 'wx_openid_mock_005',
    phone: '13800138005',
    nickname: '张老板',
    avatar: '/images/avatars/default.png',
    role: 'owner',
    birthday: '1985-09-20',
    staffNo: 'M2024001',
    password: '123456',
    permissions: {
      canManageMenu: true,
      canManageOrders: true,
      canManageReviews: true
    },
    points: 560,
    balance: 500,
    addresses: [
      {
        id: 'addr_006',
        name: '张伟',
        phone: '13800138005',
        province: '浙江省',
        city: '杭州市',
        district: '西湖区',
        street: '教工路 88 号欧美中心 A 座 1501',
        address: '浙江省杭州市西湖区教工路 88 号欧美中心 A 座 1501',
        isDefault: true
      }
    ],
    favorites: ['dish_001', 'dish_011'],
    preferences: {
      spicy: 'normal',
      sweet: 'normal',
      oily: 'normal',
      defaultDineType: 'dine_in',
      allergens: []
    },
    registerTime: '2024-01-01 08:00:00'
  },
  {
    id: 'user_006',
    openId: 'wx_openid_mock_006',
    phone: '1772101842',
    nickname: 'cp',
    avatar: '/images/avatars/default.png',
    role: 'guest',
    birthday: null,
    staffNo: null,
    password: null,
    permissions: {
      canManageMenu: false,
      canManageOrders: false,
      canManageReviews: false
    },
    points: 0,
    balance: 49999999,
    addresses: [],
    favorites: [],
    preferences: {
      spicy: '不辣',
      sweet: '正常',
      oily: '正常',
      defaultDineType: 'dine_in',
      allergens: []
    },
    registerTime: '2026-03-06 00:00:00'
  },
  {
    id: 'user_007',
    openId: 'wx_openid_mock_007',
    phone: '',
    nickname: '员工0001',
    avatar: '/images/avatars/default.png',
    role: 'staff',
    birthday: null,
    staffNo: '0001',
    password: '1234',
    permissions: {
      canManageMenu: false,
      canManageOrders: true,
      canManageReviews: true
    },
    points: 0,
    balance: 20000000,
    addresses: [],
    favorites: [],
    preferences: {
      spicy: '不辣',
      sweet: '正常',
      oily: '正常',
      defaultDineType: 'dine_in',
      allergens: []
    },
    registerTime: '2026-03-06 00:00:00'
  }
];

const pointsLog = [
  {
    id: 'pl_001',
    userId: 'user_001',
    type: 'earn',
    amount: 172,
    orderId: 'order_001',
    description: '订单消费获得积分',
    createTime: '2026-03-05 15:40:00'
  },
  {
    id: 'pl_002',
    userId: 'user_001',
    type: 'use',
    amount: -200,
    orderId: 'order_001',
    description: '积分抵扣 2 元',
    createTime: '2026-03-05 14:30:00'
  },
  {
    id: 'pl_003',
    userId: 'user_003',
    type: 'earn',
    amount: 159,
    orderId: 'order_003',
    description: '订单消费获得积分',
    createTime: '2026-03-04 20:10:00'
  },
  {
    id: 'pl_004',
    userId: 'user_003',
    type: 'use',
    amount: -100,
    orderId: 'order_003',
    description: '积分抵扣 1 元',
    createTime: '2026-03-04 18:30:00'
  },
  {
    id: 'pl_005',
    userId: 'user_003',
    type: 'earn',
    amount: 145,
    orderId: 'order_006',
    description: '订单消费获得积分',
    createTime: '2026-03-03 20:05:00'
  },
  {
    id: 'pl_006',
    userId: 'user_003',
    type: 'use',
    amount: -500,
    orderId: 'order_006',
    description: '积分抵扣 5 元',
    createTime: '2026-03-03 19:00:00'
  },
  {
    id: 'pl_007',
    userId: 'user_002',
    type: 'earn',
    amount: 136,
    orderId: 'order_005',
    description: '订单消费获得积分',
    createTime: '2026-03-05 18:00:00'
  },
  {
    id: 'pl_008',
    userId: 'user_001',
    type: 'expire',
    amount: -50,
    orderId: null,
    description: '积分过期清零（2025年度）',
    createTime: '2026-01-01 00:00:00'
  }
];

const feedbacks = [
  {
    id: 'fb_001',
    userId: 'user_001',
    userName: '吃货小王',
    target: 'staff',
    type: '服务态度',
    content: '今天中午的服务员态度特别好，主动帮我们加水换骨碟，希望能继续保持！',
    images: [],
    status: 'replied',
    reply: '感谢您的认可！我们会将您的表扬转达给当班服务员，期待您再次光临。',
    createTime: '2026-03-04 14:00:00'
  },
  {
    id: 'fb_002',
    userId: 'user_002',
    userName: '美食达人',
    target: 'owner',
    type: '菜品建议',
    content: '建议增加一些低卡轻食类的菜品，现在健康饮食越来越受关注，感觉会很受欢迎。另外酸汤肥牛面的酸度可以再提升一点。',
    images: [],
    status: 'read',
    reply: null,
    createTime: '2026-03-03 20:30:00'
  },
  {
    id: 'fb_003',
    userId: 'user_003',
    userName: '嘟嘟',
    target: 'staff',
    type: '环境卫生',
    content: '滨江店二楼靠窗的位置桌面有点粘，地面也不太干净，希望能加强清洁。',
    images: ['/images/feedback/fb_003_1.png'],
    status: 'submitted',
    reply: null,
    createTime: '2026-03-05 10:15:00'
  }
];

const banners = [
  {
    id: 'banner_001',
    storeId: 'store_001',
    imageUrl: '/images/banners/banner_1.png',
    sort: 1,
    enabled: true
  },
  {
    id: 'banner_002',
    storeId: 'store_001',
    imageUrl: '/images/banners/banner_2.png',
    sort: 2,
    enabled: true
  },
  {
    id: 'banner_003',
    storeId: 'store_002',
    imageUrl: '/images/banners/banner_3.png',
    sort: 1,
    enabled: true
  },
  {
    id: 'banner_004',
    storeId: 'store_002',
    imageUrl: '/images/banners/banner_4.png',
    sort: 2,
    enabled: false
  }
];

module.exports = {
  users,
  pointsLog,
  feedbacks,
  banners
};
