import { PAGInit } from 'libpag'

let PAGModule: any | null = null
let PAGModulePromise: Promise<any> | null = null

export function usePag() {
  const getPag = async () => {
    if (PAGModule) {
      return PAGModule
    }
    if (PAGModulePromise) {
      return PAGModulePromise
    }

    PAGModulePromise = PAGInit().then(mod => {
      PAGModule = mod
      return mod
    })

    return PAGModulePromise
  }

  return { getPag }
}
