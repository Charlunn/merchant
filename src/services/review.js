/**
 * 评价服务
 * 职责：提供评价相关的 API
 * 使用者：评价页面
 */
import { get, post, del } from './request'

/**
 * 获取待评价列表
 * @returns {Promise<Array>} 待评价列表
 */
export function getPendingReviews() {
  // 暂时使用 mock 数据，后续对接接口时替换为：
  // return get('/api/reviews/pending')
  
  const mockPendingReviews = [
    {
      id: 'pending_001',
      productId: 'product_001',
      productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款 全新未拆封 官方正品',
      orderTime: '2026-01-18'
    },
    {
      id: 'pending_002',
      productId: 'product_002',
      productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款 全新未拆封 官方正品',
      orderTime: '2026-01-18'
    },
    {
      id: 'pending_003',
      productId: 'product_003',
      productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款 全新未拆封 官方正品',
      orderTime: '2026-01-18'
    },
    {
      id: 'pending_004',
      productId: 'product_004',
      productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片 2025 新款 全新未拆封 官方正品',
      orderTime: '2026-01-18'
    }
  ]
  
  return Promise.resolve(mockPendingReviews)
}

/**
 * 提交评价
 * @param {Object} data 评价数据
 * @returns {Promise<Object>} 评价结果
 */
export function submitReview(data) {
  return post('/api/reviews', data)
}

/**
 * 获取我的评价列表
 * @param {Object} params 查询参数
 * @returns {Promise<Object>} 评价列表
 */
export function getMyReviews(params) {
  // 暂时使用 mock 数据，后续对接接口时替换为：
  // return get('/api/reviews/mine', params)
  
  const mockReviewedList = [
    {
      id: 'review_001',
      productId: 'product_001',
      productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片',
      productSubtitle: '2025 新款 全新未拆封 官方正品',
      rating: 5,
      content: '终于用上了爱马仕橙1tb,再也不会内存不足了,这颜值杠杠的,趁着有活动就入手了,客服态度也很好',
      createTime: '2026-01-19'
    },
    {
      id: 'review_002',
      productId: 'product_002',
      productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片',
      productSubtitle: '2025 新款 全新未拆封 官方正品',
      rating: 5,
      content: '终于用上了爱马仕橙1tb,再也不会内存不足了,这颜值杠杠的,趁着有活动就入手了,客服态度也很好',
      createTime: '2026-01-19'
    },
    {
      id: 'review_003',
      productId: 'product_003',
      productImage: 'https://img.yzcdn.cn/vant/ipad.jpeg',
      productTitle: 'Apple/苹果 iPhone 17 Pro Max 手机 A19 Pro 芯片',
      productSubtitle: '2025 新款 全新未拆封 官方正品',
      rating: 5,
      content: '终于用上了爱马仕橙1tb,再也不会内存不足了,这颜值杠杠的,趁着有活动就入手了,客服态度也很好',
      createTime: '2026-01-19'
    }
  ]
  
  return Promise.resolve(mockReviewedList)
}

/**
 * 删除评价
 * @param {string} reviewId 评价ID
 * @returns {Promise}
 */
export function deleteReview(reviewId) {
  // 暂时模拟删除成功，后续对接接口时替换为：
  // return del(`/api/reviews/${reviewId}`)
  return Promise.resolve({ success: true })
}

/**
 * 获取商品评价列表
 * @param {string} productId 商品ID
 * @param {Object} params 查询参数 { tab, page, limit }
 * @returns {Promise<Object>} 评价列表数据
 */
export function getProductReviews(productId, params = {}) {
  // 当前使用 mock 数据，后续对接接口时替换为：
  // return get(`/api/products/${productId}/reviews`, params)

  const { tab = 'all', page = 1, limit = 10 } = params;

  // Mock 数据
  const mockReviews = [
    {
      id: 'review_001',
      userName: '白雪公主和七个小矮人',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 5,
      content: '质量挺好的,正品保障,商家超有耐心,还送了钢化膜和手机壳',
      createTime: '2026-01-16',
      tags: ['质量好', '发货快'],
      images: [
        'https://img.yzcdn.cn/vant/ipad.jpeg',
        'https://img.yzcdn.cn/vant/cat.jpeg',
        'https://img.yzcdn.cn/vant/ipad.jpeg'
      ],
      hasVideo: false
    },
    {
      id: 'review_002',
      userName: '七个小矮人',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 5,
      content: '真的超出了我的预期!拿到手的时候,就被它的质感惊艳到了,做工非常精细,每一个细节都处理得很好',
      createTime: '2026-01-15',
      tags: ['超出预期'],
      images: [
        'https://img.yzcdn.cn/vant/ipad.jpeg'
      ],
      hasVideo: false
    },
    {
      id: 'review_003',
      userName: '用户昵称001',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 4,
      content: '整体还不错，就是包装有点简陋，但商品本身没问题',
      createTime: '2026-01-14',
      tags: [],
      images: [],
      hasVideo: false
    },
    {
      id: 'review_004',
      userName: '用户昵称002',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 5,
      content: '非常满意，物流很快，商品质量也很好，会回购的',
      createTime: '2026-01-13',
      tags: ['物流快', '质量好'],
      images: [
        'https://img.yzcdn.cn/vant/ipad.jpeg',
        'https://img.yzcdn.cn/vant/cat.jpeg'
      ],
      hasVideo: false
    },
    {
      id: 'review_005',
      userName: '用户昵称003',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 3,
      content: '中规中矩吧，没有特别惊喜，但也没有失望',
      createTime: '2026-01-12',
      tags: [],
      images: [],
      hasVideo: false
    },
    {
      id: 'review_006',
      userName: '用户昵称004',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 2,
      content: '有点失望，和描述不太一样，不过客服态度还可以',
      createTime: '2026-01-11',
      tags: [],
      images: [],
      hasVideo: false
    },
    {
      id: 'review_007',
      userName: '用户昵称005',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 5,
      content: '超级满意！商品质量超出预期，包装精美，服务态度也很好',
      createTime: '2026-01-10',
      tags: ['质量好', '包装精美'],
      images: [
        'https://img.yzcdn.cn/vant/ipad.jpeg',
        'https://img.yzcdn.cn/vant/cat.jpeg',
        'https://img.yzcdn.cn/vant/ipad.jpeg',
        'https://img.yzcdn.cn/vant/cat.jpeg'
      ],
      hasVideo: false
    },
    {
      id: 'review_008',
      userName: '用户昵称006',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 4,
      content: '还不错，性价比高，就是颜色和图片有点色差',
      createTime: '2026-01-09',
      tags: ['性价比高'],
      images: [
        'https://img.yzcdn.cn/vant/ipad.jpeg'
      ],
      hasVideo: false
    },
    {
      id: 'review_009',
      userName: '用户昵称007',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 5,
      content: '非常棒！物流速度快，商品质量好，包装也很用心',
      createTime: '2026-01-08',
      tags: ['物流快', '质量好'],
      images: [
        'https://img.yzcdn.cn/vant/ipad.jpeg',
        'https://img.yzcdn.cn/vant/cat.jpeg'
      ],
      hasVideo: false
    },
    {
      id: 'review_010',
      userName: '用户昵称008',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 1,
      content: '不太满意，商品有瑕疵，虽然给退了但体验不好',
      createTime: '2026-01-07',
      tags: [],
      images: [],
      hasVideo: false
    },
    {
      id: 'review_011',
      userName: '用户昵称009',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 5,
      content: '完美！和描述一致，质量很好，值得推荐',
      createTime: '2026-01-06',
      tags: ['值得推荐'],
      images: [
        'https://img.yzcdn.cn/vant/ipad.jpeg',
        'https://img.yzcdn.cn/vant/cat.jpeg',
        'https://img.yzcdn.cn/vant/ipad.jpeg'
      ],
      hasVideo: false
    },
    {
      id: 'review_012',
      userName: '用户昵称010',
      userAvatar: 'https://img.yzcdn.cn/vant/cat.jpeg',
      rating: 4,
      content: '整体满意，就是配送时间稍微长了一点',
      createTime: '2026-01-05',
      tags: [],
      images: [],
      hasVideo: false
    }
  ];

  // 根据 tab 筛选
  let filteredList = mockReviews;
  if (tab === 'media') {
    filteredList = mockReviews.filter(r => r.images && r.images.length > 0);
  } else if (tab === 'good') {
    filteredList = mockReviews.filter(r => r.rating >= 4);
  } else if (tab === 'medium') {
    filteredList = mockReviews.filter(r => r.rating === 3);
  } else if (tab === 'bad') {
    filteredList = mockReviews.filter(r => r.rating <= 2);
  }

  // 分页
  const start = (page - 1) * limit;
  const end = start + limit;
  const paginatedList = filteredList.slice(start, end);

  // 计算各 tab 的数量
  const allCount = mockReviews.length;
  const mediaCount = mockReviews.filter(r => r.images && r.images.length > 0).length;
  const goodCount = mockReviews.filter(r => r.rating >= 4).length;
  const mediumCount = mockReviews.filter(r => r.rating === 3).length;
  const badCount = mockReviews.filter(r => r.rating <= 2).length;

  // 格式化数量显示
  const formatCount = (count) => {
    if (count >= 10000) {
      return Math.floor(count / 10000) + '万+';
    } else if (count >= 1000) {
      return Math.floor(count / 1000) + '千+';
    } else if (count >= 100) {
      return count + '+';
    }
    return count.toString();
  };

  return Promise.resolve({
    totalCount: 52368,
    tabs: [
      { label: `全部(${formatCount(allCount)})`, value: 'all', count: allCount },
      { label: `图/视频(${formatCount(mediaCount)})`, value: 'media', count: mediaCount },
      { label: `好评(${formatCount(goodCount)})`, value: 'good', count: goodCount },
      { label: `中评(${formatCount(mediumCount)})`, value: 'medium', count: mediumCount },
      { label: `差评(${formatCount(badCount)})`, value: 'bad', count: badCount }
    ],
    list: paginatedList,
    page: page,
    pageSize: limit,
    hasMore: end < filteredList.length
  });
}