import { API_CONFIG, ENDPOINTS } from './config'
import { request, unwrapList } from './apiClient'
import { loadStore, resetStore, saveStore } from './mockStore'
import { modules } from '../data/modules'

const names = Object.keys(modules).filter(name => name !== 'Dashboard')
const endpointFor = name => ENDPOINTS[name]

export async function loadRecords() {
  if (API_CONFIG.useSeedData) return loadStore()
  const entries = await Promise.all(names.map(async name => [name, unwrapList(await request(endpointFor(name)))]))
  return Object.fromEntries(entries)
}

export async function createRecord(name, record, current) {
  if (API_CONFIG.useSeedData) {
    const next = { ...current, [name]: [...(current[name] || []), record] }
    saveStore(next)
    return next
  }
  await request(endpointFor(name), { method: 'POST', body: record })
  return loadRecords()
}

export async function updateRecord(name, id, record, current) {
  if (API_CONFIG.useSeedData) {
    const key = modules[name].fields[0][0]
    const next = { ...current, [name]: (current[name] || []).map(row => String(row[key]) === String(id) ? record : row) }
    saveStore(next)
    return next
  }
  await request(`${endpointFor(name)}/${encodeURIComponent(id)}`, { method: 'PUT', body: record })
  return loadRecords()
}

export async function deleteRecord(name, id, current) {
  if (API_CONFIG.useSeedData) {
    const key = modules[name].fields[0][0]
    const next = { ...current, [name]: (current[name] || []).filter(row => String(row[key]) !== String(id)) }
    saveStore(next)
    return next
  }
  await request(`${endpointFor(name)}/${encodeURIComponent(id)}`, { method: 'DELETE' })
  return loadRecords()
}

export function resetSeedRecords() { return resetStore() }
