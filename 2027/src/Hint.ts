export class Hint {
    private started = false
    private delay = 0
    private fade = 0

    show() {
        this.fade = 0
        this.delay = 0
        this.started = true
    }

    hide() {
        this.fade = 0
        this.delay = 0
        this.started = false
    }

    update() {
        if (this.started && this.delay < 5000) {
            this.delay += deltaTime
        } else if (this.started && this.fade < 1) {
            this.fade += deltaTime / 500
        }
    }

    display() {
        push()

        textFont("Roboto", 18)
        textAlign(LEFT, BOTTOM)
        fill(255, this.fade * 255)
        noStroke()
        text("Tap to return to AI\nDouble tap to regenerate", 40, 960 - 40)

        pop()
    }
}