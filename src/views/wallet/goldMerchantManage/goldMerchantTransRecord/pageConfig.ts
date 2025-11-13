import { optionArrayToMap } from '@kiti/utils'
import { t } from '@/plugins/i18n'

export const getCountrySelectData = () => [
  {
    label: t('wallet.goldMerchantTransRecord.middleEastArea'),
    key: 'region_中东区',
    value: 'region_中东区',
    selectable: false,
    children: [
      { label: 'Saudi Arabia(SA)', value: 'SA', key: 'SA' },
      { label: 'United Arab Emirates(AE)', value: 'AE', key: 'AE' },
      { label: 'Kuwait(KW)', value: 'KW', key: 'KW' },
      { label: 'Iraq(IQ)', value: 'IQ', key: 'IQ' },
      { label: 'Qatar(QA)', value: 'QA', key: 'QA' },
      { label: 'Egypt(EG)', value: 'EG', key: 'EG' },
      { label: 'Bahrain(BH)', value: 'BH', key: 'BH' },
      { label: 'Yemen(YE)', value: 'YE', key: 'YE' },
      { label: 'Oman(OM)', value: 'OM', key: 'OM' },
      { label: 'Jordan(JO)', value: 'JO', key: 'JO' },
      { label: 'Syria(SY)', value: 'SY', key: 'SY' },
      { label: 'Lebanon(LB)', value: 'LB', key: 'LB' },
      { label: 'Libya(LY)', value: 'LY', key: 'LY' },
      { label: 'Tunisia(TN)', value: 'TN', key: 'TN' },
      { label: 'Algeria(DZ)', value: 'DZ', key: 'DZ' },
      { label: 'Morocco(MA)', value: 'MA', key: 'MA' },
      { label: 'Sudan(SD)', value: 'SD', key: 'SD' },
      { label: 'Somalia(SO)', value: 'SO', key: 'SO' },
      { label: 'Djibouti(DJ)', value: 'DJ', key: 'DJ' },
      { label: 'Comoros(KM)', value: 'KM', key: 'KM' },
      { label: 'Palestine(PS)', value: 'PS', key: 'PS' },
      { label: 'Iran(IR)', value: 'IR', key: 'IR' },
      { label: 'Israel(IL)', value: 'IL', key: 'IL' }
    ]
  },
  {
    label: t('wallet.goldMerchantTransRecord.russianArea'),
    key: 'region_俄语区',
    value: 'region_俄语区',
    selectable: false,
    children: [{ label: 'Ukraine(UA)', value: 'UA', key: 'UA' }]
  },
  {
    label: t('wallet.goldMerchantTransRecord.onlyOneCountry'),
    key: 'region_只有一个国家的',
    value: 'region_只有一个国家的',
    selectable: false,
    children: [
      { label: 'Indonesia(ID)', value: 'ID', key: 'ID' },
      { label: 'China(CN)', value: 'CN', key: 'CN' },
      { label: 'India(IN)', value: 'IN', key: 'IN' },
      { label: 'Vietnam(VN)', value: 'VN', key: 'VN' },
      { label: 'Korea, South(KR)', value: 'KR', key: 'KR' },
      { label: 'Pakistan(PK)', value: 'PK', key: 'PK' },
      { label: 'Japan(JP)', value: 'JP', key: 'JP' },
      { label: 'Turkey(TR)', value: 'TR', key: 'TR' },
      { label: 'Italy(IT)', value: 'IT', key: 'IT' },
      { label: 'Bangladesh(BD)', value: 'BD', key: 'BD' },
      { label: 'Philippines(PH)', value: 'PH', key: 'PH' },
      { label: 'Poland(PL)', value: 'PL', key: 'PL' },
      { label: 'Romania(RO)', value: 'RO', key: 'RO' },
      { label: 'Singapore(SG)', value: 'SG', key: 'SG' },
      { label: 'Malaysia(MY)', value: 'MY', key: 'MY' },
      { label: 'Brunei(BN)', value: 'BN', key: 'BN' },
      { label: 'Cambodia(KH)', value: 'KH', key: 'KH' },
      { label: 'Myanmar(MM)', value: 'MM', key: 'MM' },
      { label: 'Germany(DE)', value: 'DE', key: 'DE' },
      { label: 'Switzerland(CH)', value: 'CH', key: 'CH' },
      { label: 'Austria(AT)', value: 'AT', key: 'AT' },
      { label: 'Thailand(TH)', value: 'TH', key: 'TH' },
      { label: 'Laos(LA)', value: 'LA', key: 'LA' },
      { label: 'United Kingdom(GB)', value: 'GB', key: 'GB' },
      { label: 'Ireland(IE)', value: 'IE', key: 'IE' },
      { label: 'Taiwan(TW)', value: 'TW', key: 'TW' },
      { label: 'Hong Kong(HK)', value: 'HK', key: 'HK' },
      { label: 'Netherlands(NL)', value: 'NL', key: 'NL' },
      { label: 'Finland(FI)', value: 'FI', key: 'FI' },
      { label: 'Sweden(SE)', value: 'SE', key: 'SE' },
      { label: 'Denmark(DK)', value: 'DK', key: 'DK' },
      { label: 'Norway(NO)', value: 'NO', key: 'NO' },
      { label: 'Spain(ES)', value: 'ES', key: 'ES' },
      { label: 'Portugal(PT)', value: 'PT', key: 'PT' },
      { label: 'France(FR)', value: 'FR', key: 'FR' },
      { label: 'Belgium(BE)', value: 'BE', key: 'BE' }
    ]
  }
]

export const getPageConfig = () => {
  const merchantBuyGoldTypeLabel2Value = [
    {
      value: '6',
      label: t('wallet.goldMerchantTransRecord.pointConversionGold')
    },
    {
      value: '1',
      label: t('wallet.goldMerchantTransRecord.officialGrantGold')
    },
    {
      value: '2',
      label: t('wallet.goldMerchantTransRecord.sell')
    },
    {
      value: '3',
      label: t('wallet.goldMerchantTransRecord.rebate')
    },
    {
      value: '4',
      label: t('wallet.goldMerchantTransRecord.backgroundDeduction')
    },
    {
      value: '5',
      label: t('wallet.goldMerchantTransRecord.withdrawOrder')
    },
    {
      value: '23',
      label: t('wallet.goldMerchantTransRecord.activity')
    },
    {
      value: '7',
      label: t('wallet.goldMerchantTransRecord.transferToChildMerchant')
    },
    {
      value: '8',
      label: t('wallet.goldMerchantTransRecord.receiveFromChildMerchant')
    },
    {
      value: '9',
      label: 'USTD'
    },
    {
      value: '10',
      label: t('wallet.goldMerchantTransRecord.goldExchangePoints')
    }
  ]

  const signOptions = [
    {
      label: t('wallet.goldMerchantTransRecord.income'),
      value: '+'
    },
    {
      label: t('wallet.goldMerchantTransRecord.outcome'),
      value: '-'
    }
  ]

  const merchantChannelType = [
    {
      label: t('wallet.goldMerchantTransRecord.usdPurchase'),
      value: 1
    },
    {
      label: t('wallet.goldMerchantTransRecord.officialWithdraw'),
      value: 2
    },
    {
      label: t('wallet.goldMerchantTransRecord.activity'),
      value: 3
    },
    {
      label: t('wallet.goldMerchantTransRecord.custom'),
      value: 4
    }
  ]

  const merchantTypeOption = [
    {
      label: t('wallet.goldMerchantTransRecord.merchantTypeLevel1'),
      value: 1
    },
    {
      label: t('wallet.goldMerchantTransRecord.merchantTypeLevel2'),
      value: 2
    }
  ]

  const searchColumns: SearchColumns = [
    {
      label: t('common.userNickname'),
      prop: 'nickName'
    },
    {
      label: t('wallet.goldMerchantTransRecord.idNum'),
      prop: 'idNum'
    },
    {
      label: t('wallet.goldMerchantTransRecord.transactionType'),
      prop: 'sign',
      valueType: 'select',
      options: signOptions
    },
    {
      label: t('wallet.goldMerchantTransRecord.getType'),
      prop: 'getType',
      valueType: 'select',
      options: merchantBuyGoldTypeLabel2Value
    },
    {
      label: t('wallet.goldMerchantTransRecord.createTime'),
      prop: 'createTimeRange',
      valueType: 'date-picker',
      fieldProps: {
        type: 'daterange',
        valueFormat: 'YYYY-MM-DD'
      }
    },
    {
      label: t('common.merchantType'),
      prop: 'merchantType',
      valueType: 'select',
      options: merchantTypeOption
    }
  ]

  const tableColumns: TableColumnList = [
    {
      type: 'index',
      label: '#',
      width: 60,
      fixed: 'left'
    },
    {
      label: t('wallet.goldMerchantTransRecord.idNum'),
      prop: 'idNum',
      width: 100,
      fixed: 'left'
    },
    {
      label: t('common.userNickname'),
      prop: 'nickname',
      minWidth: 100
    },
    {
      label: t('common.merchantType'),
      prop: 'merchantType',
      minWidth: 100,
      formatter: row => {
        if (!row.primaryMerchantIdNum) {
          return t('wallet.goldMerchantTransRecord.merchantTypeLevel1')
        }

        return t('wallet.goldMerchantTransRecord.merchantTypeLevel2')
      }
    },
    {
      label: t('common.parentMerchant'),
      prop: 'primaryMerchantNickName',
      minWidth: 120,
      formatter(row, column, cellValue) {
        if (cellValue) {
          return cellValue
        }

        return '-'
      }
    },
    {
      label: t('wallet.goldMerchantTransRecord.parentMerchantId'),
      prop: 'primaryMerchantIdNum',
      minWidth: 120,
      formatter(row, column, cellValue) {
        if (cellValue !== 0) {
          return cellValue
        }

        return '-'
      }
    },
    {
      label: t('wallet.goldMerchantTransRecord.getType'),
      prop: 'getType',
      minWidth: 120,
      formatter: (row, column, cellValue) =>
        optionArrayToMap(merchantBuyGoldTypeLabel2Value)[cellValue] || '-'
    },
    {
      label: t('wallet.goldMerchantTransRecord.ext'),
      prop: 'coinSellToNickname',
      minWidth: 200
    },
    {
      label: t('wallet.goldMerchantTransRecord.coinSellToIdNum'),
      prop: 'coinSellToIdNum',
      minWidth: 120,
      formatter: row => row.coinSellToIdNum || '-'
    },
    {
      label: t('wallet.goldMerchantTransRecord.merchantBuyGoldType'),
      prop: 'merchantBuyGoldType',
      minWidth: 150,
      formatter: (row, column, cellValue) => {
        const statusMap: Record<number, string> = {
          0: '-',
          1: 'USD 充值',
          2: '官方提现',
          3: '活动',
          4: '自定义'
        }

        return statusMap[cellValue] || cellValue
      }
    },
    {
      label: t('wallet.goldMerchantTransRecord.gold'),
      prop: 'gold',
      slot: 'gold',
      minWidth: 100
    },
    {
      label: t('common.goldBalance'),
      prop: 'goldBalance',
      minWidth: 100
    },
    {
      label: t('wallet.goldMerchantTransRecord.operationTitle'),
      prop: 'title',
      minWidth: 180
    },
    {
      label: t('wallet.goldMerchantTransRecord.transactionType'),
      prop: 'sign',
      minWidth: 90,
      formatter: (row, column, cellValue) =>
        optionArrayToMap(signOptions)[cellValue] || '-'
    },
    {
      label: t('wallet.goldMerchantTransRecord.createTime'),
      prop: 'createTime',
      width: 160
    }
  ]

  return {
    merchantBuyGoldTypeLabel2Value,
    searchColumns,
    tableColumns,
    merchantChannelType,
    merchantTypeOption
  }
}
