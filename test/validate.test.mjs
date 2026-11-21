import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import {
  OFFICIAL_BASE_URL,
  findLookAlikes,
  readConfig,
  validateConfig,
  validateReadme,
} from "../scripts/validate.mjs"

test("the config points OpenCode at the official AnyRouter base URL", () => {
  const config = validateConfig(readConfig())
  assert.equal(config.provider.anyrouter.options.baseURL, OFFICIAL_BASE_URL)
})

test("the config never references a look-alike domain", () => {
  const hits = findLookAlikes(JSON.stringify(readConfig()))
  assert.deepEqual(hits, [])
})

test("a config with a look-alike base URL is rejected", () => {
  assert.throws(
    () =>
      validateConfig({
        provider: {
          anyrouter: { options: { baseURL: "https://anyrouter.top/api/v1" } },
        },
      }),
    /anyrouter\.top|must use baseURL/,
  )
})

test("the README shows the official base URL and no look-alike", () => {
  validateReadme(readFileSync(new URL("../README.md", import.meta.url), "utf8"))
})
