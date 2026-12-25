import Tokenizer, { models } from "ai-tokenizer"
import * as encodings from "ai-tokenizer/encoding"

import fs from "node:fs"

const model = models["openai/gpt-5"]
const encoding = encodings[model.encoding]
const tokenizer = new Tokenizer(encoding)
const encoder = new TextEncoder()
const decoder = new TextDecoder("utf-8", { ignoreBOM: true })

const data: string = fs.readFileSync("ai.md", { encoding: "utf-8" })
const sections = data.split("\n---\n").map(s => s.trim())

const result: Record<string, Array<Array<string>>> = {}
let currentSection: string = ""
for (const section of sections) {
    if (section.startsWith("#")) {
        currentSection = section.slice(2)
        result[currentSection] = []
    } else {
        const tokenIds = tokenizer.encode(section, "all")
        const tokens = tokenIds.map(id => {
            const value = encoding.decoder[id]
            const bytes = typeof value === "string" ? encoder.encode(value) : value
            return decoder.decode(bytes, { stream: true })
        })

        if (tokens.join("") + decoder.decode() !== section) {
            throw new Error("Tokenizer did not reproduce text")
        }

        result[currentSection].push(tokens)
    }
}

fs.writeFileSync("src/ai.json", JSON.stringify(result))
