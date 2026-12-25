import "p5"
import "./index.css"

import { Chat } from "./Chat"
import { Handwriting } from "./Handwriting"

let desiredWidth = 640
let desiredHeight = 960
let margin = 24

let chat: Chat
let handwriting: Handwriting

let canvasScale: number

let lastMousePressed: number
let mousePressedTimeoutHandler: number

function setup() {
    canvasScale = min(1, min((windowWidth - margin) / desiredWidth, (windowHeight - margin) / desiredHeight));
    createCanvas(canvasScale * desiredWidth, canvasScale * desiredHeight);

    chat = new Chat()
    handwriting = new Handwriting(canvasScale)
}

function draw() {
    chat.update()
    handwriting.update()

    if (!handwriting.wasActive() && chat.getProgress() > 0.7) {
        handwriting.activate()
    }

    background("#fcfcfc")

    push()
    scale(canvasScale)

    chat.display()
    handwriting.display()
    
    pop()
}


function windowResized() {
    canvasScale = min(1, min((windowWidth - margin) / desiredWidth, (windowHeight - margin) / desiredHeight));
    resizeCanvas(canvasScale * desiredWidth, canvasScale * desiredHeight);
    handwriting.resize(canvasScale)
}

function keyPressed() {
    if (code === ENTER && chat.getProgress() > 0) {
        chat.regenerate()
    } else if (code === "Space" && handwriting.wasActive()) {
        handwriting.toggleActive()
    }
}

function mousePressed() {
    const now = millis()
    if (now - lastMousePressed < 300) {
        clearTimeout(mousePressedTimeoutHandler)
        if (chat.getProgress() > 0) {
            chat.regenerate()
        }
    } else {
        mousePressedTimeoutHandler = setTimeout(() => { 
            if (handwriting.wasActive()) handwriting.toggleActive()
        }, 305)
    }

    lastMousePressed = now
}

window.setup = setup
window.draw = draw
window.keyPressed = keyPressed
window.mousePressed = mousePressed
window.windowResized = windowResized
