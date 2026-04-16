/**
 * Mock data - orders
 */

var orders = [
  {
    id: 'order_001',
    orderNo: '20260305143000001',
    userId: 'user_001',
    storeId: 'store_001',
    storeName: '湘味轩（文三路旗舰店）',
    type: 'dine_in',
    tableNo: 'A12',
    address: null,
    items: [
      {
        dishId: 'dish_001',
        name: '秘制剁椒鱼头',
        thumbnail: '/images/dishes/thumb_001.png',
        price: 68,
        quantity: 1,
        isPack: false
      },
      {
        dishId: 'dish_007',
        name: '农家小炒肉',
        thumbnail: '/images/dishes/thumb_007.png',
        price: 38,
        quantity: 1,
        isPack: false
      },
      {
        dishId: 'dish_006',
        name: '扬州炒饭',
        thumbnail: '/images/dishes/thumb_006.png',
        price: 22,
        quantity: 2,
        isPack: false
      },
      {
        dishId: 'dish_012',
        name: '冰镇酸梅汤',
        thumbnail: '/images/dishes/thumb_012.png',
        price: 12,
        quantity: 2,
        isPack: false
      }
    ],
    subtotal: 174,
    packFee: 0,
    deliveryFee: 0,
    pointsUsed: 200,
    pointsDiscount: 2,
    totalAmount: 172,
    status: 'completed',
    payStatus: 'paid',
    paymentMethod: 'combined',
    balancePaid: 50,
    wechatPaid: 122,
    payTime: '2026-03-05 14:30:00',
    deleted: false,
    deleteTime: null,
    notes: [
      { content: '剁椒鱼头少辣，谢谢', createTime: '2026-03-05 14:30:00' }
    ],
    review: {
      rating: 5,
      content: '菜品都很新鲜，味道很棒，服务也很周到！',
      tags: ['味道好', '服务好', '环境好'],
      createTime: '2026-03-05 15:40:00'
    },
    refund: null,
    createTime: '2026-03-05 14:30:00'
  },
  {
    id: 'order_002',
    orderNo: '20260305121500002',
    userId: 'user_002',
    storeId: 'store_001',
    storeName: '湘味轩（文三路旗舰店）',
    type: 'takeout',
    tableNo: null,
    address: {
      name: '赵敏',
      phone: '13800138002',
      address: '杭州市西湖区翠苑街道翠苑一区 15 幢 302'
    },
    items: [
      {
        dishId: 'dish_003',
        name: '口水鸡',
        thumbnail: '/images/dishes/thumb_003.png',
        price: 42,
        quantity: 1,
        isPack: true
      },
      {
        dishId: 'dish_005',
        name: '酸汤肥牛面',
        thumbnail: '/images/dishes/thumb_005.png',
        price: 36,
        quantity: 1,
        isPack: true
      },
      {
        dishId: 'dish_013',
        name: '鲜榨西瓜汁',
        thumbnail: '/images/dishes/thumb_013.png',
        price: 15,
        quantity: 1,
        isPack: false
      }
    ],
    subtotal: 93,
    packFee: 2,
    deliveryFee: 5,
    pointsUsed: 0,
    pointsDiscount: 0,
    totalAmount: 100,
    status: 'delivering',
    payStatus: 'paid',
    paymentMethod: 'wechat',
    balancePaid: 0,
    wechatPaid: 100,
    payTime: '2026-03-05 12:15:00',
    deleted: false,
    deleteTime: null,
    notes: [
      { content: '不要放香菜', createTime: '2026-03-05 12:15:00' }
    ],
    review: null,
    refund: null,
    createTime: '2026-03-05 12:15:00'
  },
  {
    id: 'order_003',
    orderNo: '20260304183000003',
    userId: 'user_003',
    storeId: 'store_001',
    storeName: '湘味轩（文三路旗舰店）',
    type: 'dine_in_pack',
    tableNo: 'B05',
    address: null,
    items: [
      {
        dishId: 'dish_002',
        name: '铁板黑椒牛柳',
        thumbnail: '/images/dishes/thumb_002.png',
        price: 58,
        quantity: 1,
        isPack: false
      },
      {
        dishId: 'dish_009',
        name: '蒜蓉西兰花',
        thumbnail: '/images/dishes/thumb_009.png',
        price: 22,
        quantity: 1,
        isPack: false
      },
      {
        dishId: 'dish_004',
        name: '腊味煲仔饭',
        thumbnail: '/images/dishes/thumb_004.png',
        price: 32,
        quantity: 1,
        isPack: false
      },
      {
        dishId: 'dish_008',
        name: '干煸四季豆',
        thumbnail: '/images/dishes/thumb_008.png',
        price: 28,
        quantity: 1,
        isPack: true
      },
      {
        dishId: 'dish_014',
        name: '红糖糍粑',
        thumbnail: '/images/dishes/thumb_014.png',
        price: 18,
        quantity: 1,
        isPack: true
      }
    ],
    subtotal: 158,
    packFee: 2,
    deliveryFee: 0,
    pointsUsed: 100,
    pointsDiscount: 1,
    totalAmount: 159,
    status: 'completed',
    payStatus: 'paid',
    paymentMethod: 'balance',
    balancePaid: 159,
    wechatPaid: 0,
    payTime: '2026-03-04 18:30:00',
    deleted: false,
    deleteTime: null,
    notes: [],
    review: {
      rating: 4,
      content: '打包的四季豆回去吃还是脆的，煲仔饭锅巴绝了。',
      tags: ['味道好', '打包方便'],
      createTime: '2026-03-04 20:10:00'
    },
    refund: null,
    createTime: '2026-03-04 18:30:00'
  },
  {
    id: 'order_004',
    orderNo: '20260304120000004',
    userId: 'user_001',
    storeId: 'store_002',
    storeName: '湘味轩（滨江店）',
    type: 'dine_in',
    tableNo: 'C03',
    address: null,
    items: [
      {
        dishId: 'dish_011',
        name: '菌菇老鸭煲',
        thumbnail: '/images/dishes/thumb_011.png',
        price: 62,
        quantity: 1,
        isPack: false
      },
      {
        dishId: 'dish_010',
        name: '番茄鸡蛋汤',
        thumbnail: '/images/dishes/thumb_010.png',
        price: 16,
        quantity: 1,
        isPack: false
      },
      {
        dishId: 'dish_006',
        name: '扬州炒饭',
        thumbnail: '/images/dishes/thumb_006.png',
        price: 22,
        quantity: 1,
        isPack: false
      }
    ],
    subtotal: 100,
    packFee: 0,
    deliveryFee: 0,
    pointsUsed: 0,
    pointsDiscount: 0,
    totalAmount: 100,
    status: 'completed',
    payStatus: 'paid',
    paymentMethod: 'wechat',
    balancePaid: 0,
    wechatPaid: 100,
    payTime: '2026-03-04 12:00:00',
    deleted: false,
    deleteTime: null,
    notes: [
      { content: '鸭煲不要放枸杞', createTime: '2026-03-04 12:00:00' }
    ],
    review: null,
    refund: {
      items: [
        { dishId: 'dish_010', name: '番茄鸡蛋汤', quantity: 1 }
      ],
      amount: 16,
      reason: '汤品等待时间太长，要求退款',
      createTime: '2026-03-04 12:35:00'
    },
    createTime: '2026-03-04 12:00:00'
  },
  {
    id: 'order_005',
    orderNo: '20260305180000005',
    userId: 'user_002',
    storeId: 'store_001',
    storeName: '湘味轩（文三路旗舰店）',
    type: 'dine_in',
    tableNo: 'A08',
    address: null,
    items: [
      {
        dishId: 'dish_001',
        name: '秘制剁椒鱼头',
        thumbnail: '/images/dishes/thumb_001.png',
        price: 68,
        quantity: 1,
        isPack: false
      },
      {
        dishId: 'dish_008',
        name: '干煸四季豆',
        thumbnail: '/images/dishes/thumb_008.png',
        price: 28,
        quantity: 1,
        isPack: false
      },
      {
        dishId: 'dish_015',
        name: '芒果椰汁西米露',
        thumbnail: '/images/dishes/thumb_015.png',
        price: 20,
        quantity: 2,
        isPack: false
      }
    ],
    subtotal: 136,
    packFee: 0,
    deliveryFee: 0,
    pointsUsed: 0,
    pointsDiscount: 0,
    totalAmount: 136,
    status: 'cooking',
    payStatus: 'paid',
    paymentMethod: 'combined',
    balancePaid: 36,
    wechatPaid: 100,
    payTime: '2026-03-05 18:00:00',
    deleted: false,
    deleteTime: null,
    notes: [
      { content: '西米露少冰', createTime: '2026-03-05 18:00:00' }
    ],
    review: null,
    refund: null,
    createTime: '2026-03-05 18:00:00'
  },
  {
    id: 'order_006',
    orderNo: '20260303190000006',
    userId: 'user_003',
    storeId: 'store_001',
    storeName: '湘味轩（文三路旗舰店）',
    type: 'takeout',
    tableNo: null,
    address: {
      name: '刘星',
      phone: '13800138003',
      address: '杭州市西湖区文一西路 998 号海创园 7 号楼 501'
    },
    items: [
      {
        dishId: 'dish_007',
        name: '农家小炒肉',
        thumbnail: '/images/dishes/thumb_007.png',
        price: 38,
        quantity: 1,
        isPack: true
      },
      {
        dishId: 'dish_009',
        name: '蒜蓉西兰花',
        thumbnail: '/images/dishes/thumb_009.png',
        price: 22,
        quantity: 1,
        isPack: true
      },
      {
        dishId: 'dish_004',
        name: '腊味煲仔饭',
        thumbnail: '/images/dishes/thumb_004.png',
        price: 32,
        quantity: 2,
        isPack: true
      },
      {
        dishId: 'dish_016',
        name: '桂花雪梨银耳羹',
        thumbnail: '/images/dishes/thumb_016.png',
        price: 16,
        quantity: 1,
        isPack: true
      }
    ],
    subtotal: 140,
    packFee: 5,
    deliveryFee: 5,
    pointsUsed: 500,
    pointsDiscount: 5,
    totalAmount: 145,
    status: 'completed',
    payStatus: 'paid',
    paymentMethod: 'balance',
    balancePaid: 145,
    wechatPaid: 0,
    payTime: '2026-03-03 19:00:00',
    deleted: false,
    deleteTime: null,
    notes: [
      { content: '煲仔饭多要点锅巴', createTime: '2026-03-03 19:00:00' },
      { content: '放门口即可，谢谢', createTime: '2026-03-03 19:00:00' }
    ],
    review: {
      rating: 5,
      content: '外卖包装很用心，菜品到手还是热的，煲仔饭味道跟堂食一样好！',
      tags: ['包装好', '味道好', '配送快'],
      createTime: '2026-03-03 20:05:00'
    },
    refund: null,
    createTime: '2026-03-03 19:00:00'
  }
];

// Staff order (user_004)
orders.push({
  id: 'order_007',
  orderNo: '20260305120000007',
  userId: 'user_004',
  storeId: 'store_001',
  storeName: '湘味轩（文三路旗舰店）',
  type: 'dine_in',
  tableNo: 'A03',
  address: null,
  items: [
    {
      dishId: 'dish_007',
      name: '农家小炒肉',
      thumbnail: '/images/dishes/thumb_007.png',
      price: 38,
      quantity: 1,
      isPack: false
    },
    {
      dishId: 'dish_004',
      name: '腊味煲仔饭',
      thumbnail: '/images/dishes/thumb_004.png',
      price: 32,
      quantity: 1,
      isPack: false
    },
    {
      dishId: 'dish_012',
      name: '冰镇酸梅汤',
      thumbnail: '/images/dishes/thumb_012.png',
      price: 12,
      quantity: 1,
      isPack: false
    }
  ],
  subtotal: 82,
  packFee: 0,
  deliveryFee: 0,
  pointsUsed: 0,
  pointsDiscount: 0,
  totalAmount: 82,
  status: 'completed',
  payStatus: 'paid',
  paymentMethod: 'wechat',
  balancePaid: 0,
  wechatPaid: 82,
  payTime: '2026-03-05 12:00:00',
  deleted: false,
  deleteTime: null,
  notes: [
    { content: '小炒肉多加点辣椒', createTime: '2026-03-05 12:00:00' }
  ],
  review: {
    rating: 5,
    content: '员工餐也一样好吃，小炒肉永远的神！',
    tags: ['味道好', '下饭'],
    createTime: '2026-03-05 13:00:00'
  },
  refund: null,
  createTime: '2026-03-05 12:00:00'
});

// Owner order (user_005)
orders.push({
  id: 'order_008',
  orderNo: '20260304190000008',
  userId: 'user_005',
  storeId: 'store_001',
  storeName: '湘味轩（文三路旗舰店）',
  type: 'takeout',
  tableNo: null,
  address: {
    name: '张伟',
    phone: '13800138005',
    address: '杭州市西湖区教工路 88 号欧美中心 A 座 1501'
  },
  items: [
    {
      dishId: 'dish_001',
      name: '秘制剁椒鱼头',
      thumbnail: '/images/dishes/thumb_001.png',
      price: 68,
      quantity: 1,
      isPack: true
    },
    {
      dishId: 'dish_011',
      name: '菌菇老鸭煲',
      thumbnail: '/images/dishes/thumb_011.png',
      price: 58,
      quantity: 1,
      isPack: true
    },
    {
      dishId: 'dish_006',
      name: '扬州炒饭',
      thumbnail: '/images/dishes/thumb_006.png',
      price: 22,
      quantity: 2,
      isPack: true
    }
  ],
  subtotal: 170,
  packFee: 4,
  deliveryFee: 5,
  pointsUsed: 0,
  pointsDiscount: 0,
  totalAmount: 179,
  status: 'completed',
  payStatus: 'paid',
  paymentMethod: 'combined',
  balancePaid: 79,
  wechatPaid: 100,
  payTime: '2026-03-04 19:00:00',
  deleted: false,
  deleteTime: null,
  notes: [
    { content: '鱼头少辣，炒饭多放一个蛋', createTime: '2026-03-04 19:00:00' }
  ],
  review: {
    rating: 4,
    content: '自己店的菜打包回去吃，鱼头还是一样好吃，就是外卖汤有点洒了。',
    tags: ['味道好', '包装待改进'],
    createTime: '2026-03-04 20:30:00'
  },
  refund: null,
  createTime: '2026-03-04 19:00:00'
});

// Unpaid test order (user_001)
orders.push({
  id: 'order_009',
  orderNo: '20260305200000009',
  userId: 'user_001',
  storeId: 'store_001',
  storeName: '湘味轩（文三路旗舰店）',
  type: 'dine_in',
  tableNo: 'A15',
  address: null,
  items: [
    {
      dishId: 'dish_003',
      name: '口水鸡',
      thumbnail: '/images/dishes/thumb_003.png',
      price: 42,
      quantity: 1,
      isPack: false
    },
    {
      dishId: 'dish_007',
      name: '农家小炒肉',
      thumbnail: '/images/dishes/thumb_007.png',
      price: 38,
      quantity: 1,
      isPack: false
    },
    {
      dishId: 'dish_006',
      name: '扬州炒饭',
      thumbnail: '/images/dishes/thumb_006.png',
      price: 22,
      quantity: 1,
      isPack: false
    }
  ],
  subtotal: 102,
  packFee: 0,
  deliveryFee: 0,
  pointsUsed: 0,
  pointsDiscount: 0,
  totalAmount: 102,
  status: 'unpaid',
  payStatus: 'unpaid',
  paymentMethod: null,
  balancePaid: 0,
  wechatPaid: 0,
  payTime: null,
  deleted: false,
  deleteTime: null,
  notes: [],
  review: null,
  refund: null,
  createTime: '2026-03-05 20:00:00'
});

module.exports = {
  orders: orders
};
