import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { dirname, join } from "node:path"

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")

export const OFFICIAL_BASE_URL = "https://anyrouter.dev/api/v1"
export const OFFICIAL_MESSAGES_URL = "https://anyrouter.dev/api"

/** Hosts that copy the AnyRouter name. A config must never point at one. */
export const LOOK_ALIKE_HOSTS = [
  "anyrouter.top",
  "any-router.com",
  "anyrouter.io",
  "anyrouters.com",
  "anyrouter.cc",
  "anyrouter.cfd",
]

export function readConfig(path = join(ROOT, "opencode.json")) {
  return JSON.parse(readFileSync(path, "utf8"))
}

export function providerNames(config) {
  return Object.keys(config.provider ?? {})
}

export function baseUrls(config) {
  return Object.values(config.provider ?? {}).map((p) => p?.options?.baseURL)
}

export function findLookAlikes(text) {
  return LOOK_ALIKE_HOSTS.filter((host) => text.includes(host))
}

/** Throws on the first problem. Returns the checked config on success. */
export function validateConfig(config) {
  const names = providerNames(config)
  if (!names.includes("anyrouter")) {
    throw new Error(`opencode.json has no "anyrouter" provider (found: ${names.join(", ") || "none"})`)
  }
  const urls = baseUrls(config)
  if (!urls.includes(OFFICIAL_BASE_URL)) {
    throw new Error(`the anyrouter provider must use baseURL ${OFFICIAL_BASE_URL} (found: ${urls.join(", ")})`)
  }
  const raw = JSON.stringify(config)
  const hits = findLookAlikes(raw)
  if (hits.length > 0) {
    throw new Error(`opencode.json references a non-official domain: ${hits.join(", ")}`)
  }
  return config
}

export function validateReadme(text) {
  const hits = findLookAlikes(text)
  if (hits.length > 0) {
    throw new Error(`README references a non-official domain: ${hits.join(", ")}`)
  }
  if (!text.includes(OFFICIAL_BASE_URL)) {
    throw new Error(`README must show the official base URL ${OFFICIAL_BASE_URL}`)
  }
}
