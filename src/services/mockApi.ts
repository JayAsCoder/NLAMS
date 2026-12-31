import { createSeedData } from '../data/seed'
import type { AppData, Parcel, Project } from '../types'

const DATA_KEY = 'nlams-demo-data-v1'
const sleep = (ms = 180) => new Promise(resolve => window.setTimeout(resolve, ms))

/**
 * Mock REST adapter. UI modules call this boundary rather than embedding
 * external-provider responses. Replace individual methods with live adapters
 * once provider contracts and credentials are available.
 */
export const mockApi = {
  async load(): Promise<AppData> {
    await sleep()
    const raw = localStorage.getItem(DATA_KEY)
    if (raw) return JSON.parse(raw) as AppData
    const data = createSeedData()
    localStorage.setItem(DATA_KEY, JSON.stringify(data))
    return data
  },
  async persist(data: AppData): Promise<AppData> {
    await sleep(70)
    localStorage.setItem(DATA_KEY, JSON.stringify(data))
    return data
  },
  async reset(): Promise<AppData> {
    await sleep(260)
    const data = createSeedData()
    localStorage.setItem(DATA_KEY, JSON.stringify(data))
    return data
  },
  async getProjects(): Promise<Project[]> { return (await this.load()).projects },
  async getProject(id: string): Promise<Project | undefined> { return (await this.load()).projects.find(p => p.id === id) },
  async getParcels(): Promise<Parcel[]> { return (await this.load()).parcels },
  async getParcel(idOrUlpin: string): Promise<Parcel | undefined> { return (await this.load()).parcels.find(p => p.id === idOrUlpin || p.ulpin === idOrUlpin) },
  async getLandRecord(ulpin: string) {
    const parcel = await this.getParcel(ulpin)
    if (!parcel) throw new Error('Parcel not found in Demo Land Records API')
    return { ulpin: parcel.ulpin, surveyNumber: parcel.surveyNumber, area: parcel.area, landUse: parcel.landUse, recordStatus: 'Record matched — demo', ownerReferences: [parcel.ownerReference], mutationStatus: 'No pending mutation — demo', lastUpdated: new Date().toISOString(), source: 'Demo Land Records API' }
  },
}
