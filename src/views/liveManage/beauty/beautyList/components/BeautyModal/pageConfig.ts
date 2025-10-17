import { t } from '@/plugins/i18n'

export const getPageConfig = () => {
  const typeOptions = [
    {
      label: t('beautyList.typeOption.filter'),
      value: '0'
    },
    {
      label: t('beautyList.typeOption.beauty'),
      value: '1'
    },
    {
      label: t('beautyList.typeOption.sticker'),
      value: '2'
    },
    {
      label: t('beautyList.typeOption.hand'),
      value: '3'
    },
    {
      label: t('beautyList.typeOption.makeup'),
      value: '4'
    }
  ]

  const platformOptions = [
    {
      label: t('beautyList.common'),
      value: '0'
    },
    {
      label: 'Android',
      value: '1'
    },
    {
      label: 'ios',
      value: '2'
    }
  ]

  const intensityTypeOptions = [
    {
      label: t('beautyList.intensityType.notNeed'),
      value: '0'
    },
    {
      label: t('beautyList.intensityType.notSupport'),
      value: '1'
    },
    {
      label: t('beautyList.intensityType.support'),
      value: '2'
    }
  ]

  const kindOptions = [
    {
      label: t('beautyList.kind.effect'),
      value: '0'
    },
    {
      label: t('beautyList.kind.quality'),
      value: '1'
    },
    {
      label: t('beautyList.kind.algorithm'),
      value: '2'
    }
  ]

  const resourceTypeOptions = [
    {
      label: 'Tag',
      value: '0'
    },
    {
      label: t('beautyList.material'),
      value: '1'
    }
  ]

  return {
    typeOptions,
    platformOptions,
    intensityTypeOptions,
    kindOptions,
    resourceTypeOptions
  }
}
