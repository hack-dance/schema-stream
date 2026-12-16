# schema-stream

[Documentation](https://schema.stream) · [Getting started](https://schema.stream/docs) ·
[Examples](https://schema.stream/examples) · [Playground](https://schema.stream/playground)

Watch the fields in your Zod schema stream into your UI as JSON arrives. `schema-stream` is a
streaming JSON parser for TypeScript. It turns Web Streams and async iterables into typed snapshots
so you can render partial strings, nested objects, and arrays before the response is complete.

## Install

```sh
npm install schema-stream zod
# or
bun add schema-stream zod
```

## Parse a stream

```ts
import { SchemaStream } from "schema-stream"
import { z } from "zod"

const schema = z.object({ title: z.string(), score: z.number() })
const parser = new SchemaStream(schema)

async function* chunks() {
  yield '{"title":"Hel'
  yield 'lo","score":42}'
}

for await (const snapshot of parser.iterate(chunks())) {
  console.log(snapshot)
}
```

```json
{"title":"Hel","score":null}
{"title":"Hello","score":42}
```

Zod supplies types and initial placeholders. The parser does not validate snapshots. If you need
validation, call `schema.parse()` on the final value.

By default, `iterate()` yields a snapshot for each input chunk. Use
[snapshot policies](https://schema.stream/docs/snapshot-policies) to change that cadence or
[completion events](https://schema.stream/docs/completion-events) to act when a value is complete.

Supports Node.js and Bun, ESM and CommonJS, Zod 3.25+, Zod 4, and Zod Mini.

## License

MIT
