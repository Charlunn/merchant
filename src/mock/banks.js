/**
 * 银行数据 Mock
 * 只包含3家银行：中国银行、中国农业银行、中国交通银行
 */

export const banks = [
  {
    id: 'boc',
    bankKey: 'boc',
    bankName: '中国银行',
    last4: '8888',
    cardType: '储蓄卡',
    cardNoMasked: '1477 2588 3699 0000',
    iconSrc: '/static/wallet/bank-china.png',
    bgImage: '/static/wallet/card-bg-china.png',
    bgType: 'red'
  },
  {
    id: 'abc',
    bankKey: 'abc',
    bankName: '中国农业银行',
    last4: '6666',
    cardType: '储蓄卡',
    cardNoMasked: '1477 2588 3699 0000',
    iconSrc: '/static/wallet/bank-agricultural.png',
    bgImage: '/static/wallet/card-bg-agricultural.png',
    bgType: 'green'
  },
  {
    id: 'bcm',
    bankKey: 'bcm',
    bankName: '中国交通银行',
    last4: '9999',
    cardType: '储蓄卡',
    cardNoMasked: '1477 2588 3699 0000',
    iconSrc: '/static/wallet/bank-communications.png',
    bgImage: '/static/wallet/card-bg-communications.png',
    bgType: 'blue'
  }
]
