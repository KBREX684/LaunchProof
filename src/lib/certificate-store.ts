import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { sampleCertificates, sampleMemoRecords } from './mock-data'
import type {
  SignedLaunchReadyCertificate,
  SolanaMemoTxRecord,
} from './models'

type PersistedCertificateStore = {
  certificates: SignedLaunchReadyCertificate[]
  memoRecords: SolanaMemoTxRecord[]
}

const STORE_FILE = join(process.cwd(), '.launchproof-store', 'store.json')

function emptyStore(): PersistedCertificateStore {
  return {
    certificates: [],
    memoRecords: [],
  }
}

function readPersistedStore(): PersistedCertificateStore {
  if (!existsSync(STORE_FILE)) {
    return emptyStore()
  }

  try {
    const parsed = JSON.parse(readFileSync(STORE_FILE, 'utf8')) as Partial<
      PersistedCertificateStore
    >

    return {
      certificates: Array.isArray(parsed.certificates)
        ? parsed.certificates
        : [],
      memoRecords: Array.isArray(parsed.memoRecords) ? parsed.memoRecords : [],
    }
  } catch {
    return emptyStore()
  }
}

function writePersistedStore(store: PersistedCertificateStore) {
  mkdirSync(dirname(STORE_FILE), { recursive: true })
  writeFileSync(`${STORE_FILE}.tmp`, JSON.stringify(store, null, 2))
  writeFileSync(STORE_FILE, JSON.stringify(store, null, 2))
}

function getCertificateRecords() {
  const records = new Map<string, SignedLaunchReadyCertificate>(
    sampleCertificates.map((record) => [record.certificate.id, record]),
  )

  for (const record of readPersistedStore().certificates) {
    records.set(record.certificate.id, record)
  }

  return records
}

function getMemoRecords() {
  const records = new Map<string, SolanaMemoTxRecord>(
    sampleMemoRecords.map((record) => [record.certificateId, record]),
  )

  for (const record of readPersistedStore().memoRecords) {
    records.set(record.certificateId, record)
  }

  return records
}

export function listCertificateRecords() {
  return Array.from(getCertificateRecords().values())
}

export function getCertificateRecord(id: string) {
  return getCertificateRecords().get(id)
}

export function saveCertificateRecord(record: SignedLaunchReadyCertificate) {
  const store = readPersistedStore()
  const records = new Map<string, SignedLaunchReadyCertificate>(
    store.certificates.map((item) => [item.certificate.id, item]),
  )

  records.set(record.certificate.id, record)
  writePersistedStore({
    ...store,
    certificates: Array.from(records.values()),
  })

  return record
}

export function getMemoRecordByCertificateId(certificateId: string) {
  return getMemoRecords().get(certificateId)
}

export function saveMemoRecord(record: SolanaMemoTxRecord) {
  const store = readPersistedStore()
  const records = new Map<string, SolanaMemoTxRecord>(
    store.memoRecords.map((item) => [item.certificateId, item]),
  )

  records.set(record.certificateId, record)
  writePersistedStore({
    ...store,
    memoRecords: Array.from(records.values()),
  })

  return record
}
