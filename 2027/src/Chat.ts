import ai from "./ai.json"

export class Chat {
    private fontSize = 22
    private textMargin = 40
    private textMaxWidth = 640 - 2 * this.textMargin

    private messageFont = "Roboto"
    private responseFont = "Source Serif"

    private prompt = "What should I write on a Christmas card?"
    private responseTokens: string[]

    private state

    private speed = 1

    constructor() {
        this.responseTokens = this.generateTokens()
        this.state = {
            state: "init",
            i: 0,
            updated: millis()
        }
    }

    private generateTokens() {
        return [
            random(ai["praise"]),
            [ "\n\n" ],
            random(ai["suggestions"]),
            [ "\n\n" ],
            random(ai["followup"])
        ].flat()
    }

    private displayMessage(message: string, y: number) {
        push()
        
        textAlign(LEFT, TOP)
        textFont(this.messageFont)
        textSize(this.fontSize)

        const bounds = fontBounds(message, 0, 0, this.textMaxWidth)
        const x = this.textMargin + (this.textMaxWidth - bounds.w)
        
        push()
        noStroke()
        fill("#f3f3f3")
        rect(x - 16, y - 16, bounds.w + 32, bounds.h + 24, 12)
        pop()

        fill(0, 0, 0, 225)

        text(message, x, y, this.textMaxWidth)

        pop()

        return y + bounds.h + 12
    }

    private displayThinking(y: number) {
        push()

        fill("#d97757")
        noStroke()

        const cycleMs = 1000
        const ms = millis() % cycleMs
        let w, h
        if (ms < 0.25 * cycleMs) {
            w = this.fontSize / 2
            h = this.fontSize * map(ms, 0, 0.25 * cycleMs, 0.5, 1)
        } else if (ms < 0.5 * cycleMs) {
            w = this.fontSize / 2
            h = this.fontSize * map(ms, 0.25 * cycleMs, 0.5 * cycleMs, 1, 0.5)
        } else if (ms < 0.75 * cycleMs) {
            w = this.fontSize * map(ms, 0.5 * cycleMs, 0.75 * cycleMs, 0.5, 1)
            h = this.fontSize / 2
        } else {
            w = this.fontSize * map(ms, 0.75 * cycleMs, cycleMs, 1, 0.5)
            h = this.fontSize / 2
        }

        push()
        translate(this.textMargin + this.fontSize / 2, y + this.fontSize / 2)
        rotate(millis() / 6500)

        ellipse(0, 0, w, h)
        pop()

        textAlign(LEFT, CENTER)
        textFont(this.messageFont)
        textSize(this.fontSize)
        fill(0, 0, 0, 110)

        text("Hallucinating", this.textMargin + this.fontSize + 12, y + this.fontSize / 2)

        pop()

        return y + this.fontSize
    }

    private displayResponse(message: string, y: number) {
        push()

        textAlign(LEFT, TOP)
        textFont(this.responseFont)
        textSize(this.fontSize)
        
        fill(0, 0, 0, 225)

        const bounds = fontBounds(message, 0, 0, this.textMaxWidth)
        text(message, this.textMargin, y, this.textMaxWidth)

        pop()

        return y + bounds.h
    }

    private displayMessageBox(message?: string) {
        const placeholder = "Ask your question"
        const txt = message || placeholder 
        push()

        textAlign(LEFT, TOP)
        textFont(this.messageFont)
        textSize(this.fontSize)

        const bounds = fontBounds(txt, 0, 0, this.textMaxWidth)

        stroke(0, 0, 0, 24)
        strokeWeight(2)
        fill("#fff")
        
        rect(this.textMargin - 16, 960 - this.textMargin - bounds.h - 16, this.textMaxWidth + 32, bounds.h + 24, 12)

        noStroke()
        if (message)
            fill(0, 0, 0, 225)
        else
            fill(0, 0, 0, 110)

        text(txt, this.textMargin, 960 - this.textMargin - bounds.h, this.textMaxWidth)

        pop()
    }

    isDone() {
        return this.state.state === "done"
    }

    lastUpdate() {
        return this.state.updated
    }

    getProgress() {
        if (this.state.state === "done") return 1
        else if (this.state.state === "responding") return this.state.i / this.responseTokens.length
        else return 0
    }

    regenerate() {
        this.speed *= 1.1
        this.responseTokens = this.generateTokens()
        this.state = {
            state: "hallucinating",
            i: 0,
            updated: millis()
        }
    }

    setSpeed(speed: number) {
        this.speed = speed
    }

    update() {
        const now = millis()
        const dt = now - this.state.updated
        switch (this.state.state) {
            case "init":
                if (dt > 500) {
                    this.state = { state: "typing", i: 0, updated: now }
                }
                break
            case "typing":
                if (this.state.i < this.prompt.length && dt > 50 / this.speed) {
                    this.state.i += 1
                    this.state.updated = now
                } else if (this.state.i >= this.prompt.length && dt > 500 / this.speed) {
                    this.state = { state: "hallucinating", i: 0, updated: now }
                } 
                break
            case "hallucinating":
                if (dt > 1800 / this.speed) {
                    this.state = { state: "responding", i: 0, updated: now }
                }
                break
            case "responding":
                if (this.state.i < this.responseTokens.length && dt > random(100, 200) / this.speed) {
                    this.state.i += 1
                    this.state.updated = now
                } else if (this.state.i >= this.responseTokens.length) {
                    this.state = { state: "done", i: 0, updated: now }
                } 
                break
        }
    }

    display() {
        let y = this.textMargin

        if (this.state.state !== "init" && this.state.state !== "typing")
            y += this.displayMessage(this.prompt, y)

        if (this.state.state === "hallucinating")
            y += this.displayThinking(y)

        if (this.state.state === "responding")
            this.displayResponse(this.responseTokens.slice(0, floor(this.state.i)).join(""), y)
        else if (this.state.state === "done")
            this.displayResponse(this.responseTokens.join(""), y)

        if (this.state.state === "typing")
            this.displayMessageBox(this.prompt.slice(0, this.state.i))
        else
            this.displayMessageBox()
    }
}
