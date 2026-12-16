import { describe, expect, test } from "bun:test"
import { join, sep } from "node:path"
import {
  collectCanonicalDocuments,
  rewriteStagedLinks,
  stagedDemoAssetNames
} from "../scripts/docs/prepare"

const repositoryRoot = join(import.meta.dir, "..")
const source = join(repositoryRoot, "docs", "integrations", "link-probe.md")
const exampleTarget = join(repositoryRoot, "examples", "progressive-json.ts")
const canonicalTarget = join(repositoryRoot, "docs", "snapshot-policies.md")
const stagedTarget = join(repositoryRoot, "site", "content", "docs", "snapshot-policies.md")

function rewrite(content: string): string {
  return rewriteStagedLinks({
    content,
    repositoryTargets: new Map([[exampleTarget, false]]),
    source,
    sourceToDestination: new Map([[canonicalTarget, stagedTarget]])
  })
}

describe("documentation staging links", () => {
  test("rewrites reference definitions for repository artifacts", () => {
    const content = [
      "Read the [progressive example][example].",
      "",
      '[example]: ../../examples/progressive-json.ts "Runnable source"'
    ].join("\n")

    expect(rewrite(content)).toContain(
      '[example]: https://github.com/hack-dance/schema-stream/blob/main/examples/progressive-json.ts "Runnable source"'
    )
  })

  test("rewrites angle-wrapped definitions for staged pages", () => {
    const content = [
      "Read [snapshot policies][policies].",
      "",
      "[policies]: <../snapshot-policies.md#modes>"
    ].join("\n")

    expect(rewrite(content)).toContain("[policies]: </docs/snapshot-policies#modes>")
  })

  test("links from index pages resolve under their own route without a trailing slash", () => {
    const content = rewriteStagedLinks({
      content: "[Policies](./snapshot-policies.md) and [Integrations](./integrations/)",
      repositoryTargets: new Map(),
      source: join(repositoryRoot, "docs", "index.md"),
      sourceToDestination: new Map([
        [canonicalTarget, stagedTarget],
        [
          join(repositoryRoot, "docs", "integrations", "README.md"),
          join(repositoryRoot, "site", "content", "docs", "integrations", "index.md")
        ]
      ])
    })

    expect(content).toBe(
      "[Policies](/docs/snapshot-policies) and [Integrations](/docs/integrations)"
    )
  })

  test("preserves external reference definitions", () => {
    const content = "[repository]: https://github.com/hack-dance/schema-stream"

    expect(rewrite(content)).toBe(content)
  })
})

describe("public documentation corpus", () => {
  test("excludes contributor and benchmark engineering material", () => {
    const sources = collectCanonicalDocuments().map(document => document.source)
    const benchmarkRoot = `${join(repositoryRoot, "docs", "benchmarks")}${sep}`

    expect(sources).not.toContain(join(repositoryRoot, "CONTRIBUTING.md"))
    expect(sources.some(path => path.startsWith(benchmarkRoot))).toBe(false)
    expect(sources).not.toContain(join(repositoryRoot, "README.md"))
  })

  test("uses the full getting started guide for the docs index", () => {
    const index = collectCanonicalDocuments().find(page => page.destinationRelative === "index.md")
    expect(index?.source).toBe(join(repositoryRoot, "docs", "index.md"))
  })

  test("stages the README loop and docs video from canonical media", async () => {
    expect(stagedDemoAssetNames).toEqual([
      "schema-stream-demo.gif",
      "schema-stream-demo.mp4",
      "schema-stream-demo-poster.jpg"
    ])

    for (const assetName of stagedDemoAssetNames) {
      expect(Bun.file(join(repositoryRoot, "docs", "assets", assetName)).size).toBeGreaterThan(0)
    }
  })
})
