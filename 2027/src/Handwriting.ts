import { Hint } from "./Hint"

import handwritingSvg from "./resc/handwriting.svg"

export class Handwriting {
    private element
    private svg
    private paths

    private hint

    private activated = false
    private active = false
    private fade = 0
    private running = false
    private nextPath = 0
    private nextPathMs = 0

    private speedFactor = 1.2

    constructor(canvasScale: number) {
        this.element = createElement("div", handwritingSvg)
        this.element.hide()
        this.element.id("handwriting")

        this.svg = select("svg", this.element)!

        this.resize(canvasScale)

        this.paths = selectAll("path", this.element).map(e => e.elt as any as SVGPathElement)

        for (const path of this.paths) {
            const length = path.getTotalLength()
            path.style.strokeDasharray = length + " " + length
            path.style.strokeDashoffset = str(length)
        }

        this.hint = new Hint()
    }

    private resetAnimation() {
        for (const path of this.paths) {
            path.style.animation = ""
        }
        this.nextPath = 0
        this.running = false
    }

    wasActive() { return this.activated }
    isActive() { return this.active }
    activate() { 
        this.activated = true
        this.active = true
        this.running = true
        this.nextPathMs = millis() + 500 * this.speedFactor
        this.element.show()
    }
    deactivate() {
        this.active = false
        this.element.hide()
        this.hint.hide()
        this.resetAnimation()
    }
    toggleActive() {
        if (this.isActive()) this.deactivate()
        else this.activate()
    }

    isRunning() {
        return this.running
    }

    resize(canvasScale: number) {
        this.svg.style("scale", canvasScale)
    }

    update() {
        if (this.running) {
            if (this.fade < 1) {
                this.fade += deltaTime / 1000
            } else {
                const now = millis()
                if (this.nextPath < this.paths.length && now >= this.nextPathMs) {
                    const path = this.paths[this.nextPath]
                    const duration = path.getTotalLength() * this.speedFactor
                    path.style.animation = "draw " + duration + "ms linear"
                    path.style.animationFillMode = "forwards"
    
                    this.nextPathMs = now + duration
                    this.nextPath += 1
                } else if (this.nextPath >= this.paths.length) {
                    this.speedFactor = 0.01
                    this.running = false
                    this.hint.show()
                }
            }
        }

        this.hint.update()
    }

    display() {
        if (this.active) {
            push()
            background(0, this.fade * 212)

            this.hint.display()
            pop()
        }
    }
}
