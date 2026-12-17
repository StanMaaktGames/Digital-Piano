if ((screen.width / screen.height) - (16 / 9) != 0) {
    // wrong screen ratio
    console.log("nee")
    document.getElementById("warningPopupBackground").style.display = "block"
}

const knobsAmount = 5
const switchesAmount = 3

const keyboard = new AudioKeys({
    rows: 1
});

const polySynth = new Tone.PolySynth(Tone.Synth);



// initialize effects
const effects = [
    {
        "name": "volume",
        "value": 0,
        "min": -25,
        "max": 25
    },
    {
        "name": "tremoloDepth",
        "value": 0,
        "min": 0,
        "max": 1
    },
    {
        "name": "tremoloFrequency",
        "value": 1,
        "min": 0.1,
        "max": 5
    },
    {
        "name": "reverb",
        "value": 0,
        "min": 0,
        "max": 10
    },
    {
        "name": "pitchShift",
        "value": 0,
        "min": -1,
        "max": 1
    }
]
let switchStates = []

const disconnectEffects = () => {
    polySynth.disconnect()
    pitchShift.disconnect()
    tremolo.disconnect()
    autoWah.disconnect()
    reverb.disconnect()
    volume.disconnect()
}
const connectEffects = () => {
    effectInstances = [pitchShift, tremolo, autoWah, reverb, volume]
    if (!switchStates[0]) {effectInstances.splice(effectInstances.indexOf(autoWah), 1)}
    if (!effects[3].value) {effectInstances.splice(effectInstances.indexOf(reverb), 1)}
    polySynth.chain(...effectInstances, Tone.getDestination())
}

let volume = new Tone.Volume(effects[0].value)
let tremolo = new Tone.Tremolo(effects[2].value, effects[1].value).start()
let reverb = new Tone.Reverb(effects[3].value + 0.001)
let pitchShift = new Tone.PitchShift(effects[4].value)
let autoWah = new Tone.AutoWah(50, 6, -30)
autoWah.Q.value = 6
connectEffects()



// record and play
let recording = 0
let playing = 0
let startTime = 0
let eventLog = []

replayEvent = (currentEvent) => {
    switch (currentEvent.type) {
        case "keydown":
            setTimeout(function() {polySynth.triggerAttack(currentEvent.frequency)}, currentEvent.timing)
            break
        case "keyup":
            setTimeout(function() {polySynth.triggerRelease(currentEvent.frequency)}, currentEvent.timing)
            break
        case "setKnob":
            setTimeout(function() {
                const i = effects.findIndex((element) => element.name == currentEvent.name)
                effects[i].value = currentEvent.value
                updateEffect(i)
                
                const percentage = ((effects[i].value - effects[i].min) / (effects[i].max - effects[i].min)) * 100
                const angle = 3.6 * percentage
                knobHandles[i].style.transform = `rotateZ(${angle}deg)`
                knobPercents[i].innerText = `${Math.round(percentage)}%`
            }, currentEvent.timing)
            break
        case "setSwitch":
            setTimeout(function() {
                const i = 0
                if (switchStates[i] != currentEvent.state) {switchPressed(i)}
            }, currentEvent.timing)
            break
        case "setOctaveOffset":
            setTimeout(function() {octaveOffset = currentEvent.value}, currentEvent.timing)
            break
    }
}

recordSwitch = () => {
    recording = 1 - recording

    if (recording) {
        if (playing) {switchPressed(2)}

        startTime = Date.now()
        eventLog = []
        effects.forEach((effect) => eventLog.push({"type": "setKnob", "timing": 0, "name": effect.name, "value": effect.value}))
        eventLog.push({"type": "setSwitch", "timing": 0, "name": "autoWah", "state": switchStates[0]})
        eventLog.push({"type": "setOctaveOffset", "timing": 0, "value": octaveOffset})
    }
}

playSwitch = () => {
    playing = 1 - playing

    if (playing) {
        if (recording) {switchPressed(1)}

        eventLog.forEach((currentEvent) => replayEvent(currentEvent))
    }
}



// keys
keyboard.down((key) => {
    polySynth.triggerAttack(key.frequency)

    if (recording) {
        eventLog.push({"type": "keydown", "timing": Date.now() - startTime, "frequency": key.frequency})
    }
})
keyboard.up((key) => {
    polySynth.triggerRelease(key.frequency)

    if (recording) {
        eventLog.push({"type": "keyup", "timing": Date.now() - startTime, "frequency": key.frequency})
    }
})

const whiteKeys = document.querySelectorAll(".whiteKey")
const blackKeys = document.querySelectorAll(".blackKey")
const frequencies = [
    {"key": "4c", "frequency": 261.63},
    {"key": "4c#", "frequency": 277.18},
    {"key": "4d", "frequency": 293.66},
    {"key": "4d#", "frequency": 311.13},
    {"key": "4e", "frequency": 329.63},
    {"key": "4f", "frequency": 349.29},
    {"key": "4f#", "frequency": 369.99},
    {"key": "4g", "frequency": 392.00},
    {"key": "4g#", "frequency": 415.30},
    {"key": "4a", "frequency": 440.00},
    {"key": "4a#", "frequency": 466.16},
    {"key": "4b", "frequency": 493.88},
    {"key": "5c", "frequency": 523.25},
    {"key": "5c#", "frequency": 554.37},
    {"key": "5d", "frequency": 587.33},
    {"key": "5d#", "frequency": 622.25},
    {"key": "5e", "frequency": 659.26},
    {"key": "5f", "frequency": 698.46},
    {"key": "5f#", "frequency": 739.99},
    {"key": "5g", "frequency": 783.99},
    {"key": "5g#", "frequency": 831.61},
    {"key": "5a", "frequency": 880.00},
    {"key": "5a#", "frequency": 932.33},
    {"key": "5b", "frequency": 987.77}
]
let lastFrequency = 0
let octaveOffset = 0

for (let i = 0; i < whiteKeys.length; i++) {
    whiteKeys[i].addEventListener("mousedown", () => {
        let frequency = frequencies.find((element) => element.key == whiteKeys[i].id).frequency
        frequency *= Math.pow(2, octaveOffset)
        polySynth.triggerAttack(frequency)
        lastFrequency = frequency

        if (recording) {
            eventLog.push({"type": "keydown", "timing": Date.now() - startTime, "frequency": frequency})
        }
    })
}
for (let i = 0; i < blackKeys.length; i++) {
    blackKeys[i].addEventListener("mousedown", () => {
        let frequency = frequencies.find((element) => element.key == blackKeys[i].id).frequency
        frequency *= Math.pow(2, octaveOffset)
        polySynth.triggerAttack(frequency)
        lastFrequency = frequency

        if (recording) {
            eventLog.push({"type": "keydown", "timing": Date.now() - startTime, "frequency": frequency})
        }
    })
}

document.addEventListener("keydown", (event) => {
    switch (event.key) {
        case "z":
            octaveOffset -= 1
            break
        case "x":
            octaveOffset += 1
            break
    }
})



// knobs
const knobHandles = document.querySelectorAll(".knobButton")
const knobCircles = document.querySelectorAll(".knobCircle")
const knobPercents = document.querySelectorAll(".knobPercent")

let targetID = -1
let mouseDown = false
let updatedPercentage = 0

for (let i = 0; i < knobsAmount; i++) {
    const percentage = ((effects[i].value - effects[i].min) / (effects[i].max - effects[i].min)) * 100
    const angle = 3.6 * percentage
    knobHandles[i].style.transform = `rotateZ(${angle}deg)`
    knobPercents[i].innerText = `${Math.round(percentage)}%`
}

const updateEffect = (i) => {
    disconnectEffects()

    switch (effects[i].name) {
        case "volume":
            volume = new Tone.Volume(effects[0].value)
            break
        case "tremoloFrequency":
        case "tremoloDepth":
            tremolo = new Tone.Tremolo(effects[2].value, effects[1].value).start()
            break
        case "reverb":
            reverb = new Tone.Reverb(effects[3].value + 0.001)
            break
        case "pitchShift":
            pitchShift = new Tone.PitchShift(effects[4].value)
            break
    }

    connectEffects()
}

const setAngle = (unNormalizedAngle) => {
    let angle = unNormalizedAngle < 0 ? unNormalizedAngle + 360 :  unNormalizedAngle
    let anglePercent = Math.round(angle / 360 * 100)
    const previousPercent = Number(knobPercents[targetID].innerText.substring(0, knobPercents[targetID].innerText.length - 1))

    // prevent moving from 0 to 100 or 100 to 0
    if (Math.abs(previousPercent - anglePercent) > 50) {
        if (anglePercent > previousPercent) {
            angle = 0
            anglePercent = 0
        }
        else {
            angle = 360
            anglePercent = 100
        }
    }

    knobHandles[targetID].style.transform = `rotateZ(${angle}deg)`
    knobPercents[targetID].innerText = `${anglePercent}%`
    effects[targetID].value = (effects[targetID].max - effects[targetID].min) * (anglePercent / 100) + effects[targetID].min
}

const handler = (event) => {
    const rect = knobCircles[targetID].getBoundingClientRect()
    const x = event.pageX - (rect.left + rect.width / 2)
    const y = -(event.pageY - (rect.top + rect.height / 2))
    const angle = Math.atan2(y, x) * 180 / Math.PI
    setAngle(-(angle - 90))
}

for (let i = 0; i < knobsAmount; i++) {
    knobHandles[i].addEventListener("mousedown", () => {
        mouseDown = true
        targetID = i
    })
}
document.addEventListener("mouseup", () => {
    mouseDown = false
    if (targetID != -1) {
        updateEffect(targetID)

        if (recording) {
            eventLog.push({"type": "setKnob", "timing": Date.now() - startTime, "name": effects[targetID].name, "value": effects[targetID].value})
        }
    }

    polySynth.triggerRelease(lastFrequency)
    if (recording) {
        eventLog.push({"type": "keyup", "timing": Date.now() - startTime, "frequency": lastFrequency})
    }
})
document.addEventListener("mousemove", () => {
    if (mouseDown) {handler(event)}
})



// switches
const switchDescriptions = document.querySelectorAll(".switchDescription")
const switches = document.querySelectorAll(".switch")
for (let i = 0; i < switchesAmount; i++) {switchStates.push(0)}

const switchPressed = (i) => {
    if (switchStates[i]) {
        // turn off
        switches[i].style.top = "0px"
        switches[i].style.boxShadow = "0px 8px #212529"
    }
    else {
        // turn on
        switches[i].style.top = "8px"
        switches[i].style.boxShadow = "0px 0px"
    }
    
    switchStates[i] = 1 - switchStates[i]

    switch (i) {
        case 1:
            recordSwitch()
            break
        case 2:
            playSwitch()
            break
        default:
            disconnectEffects()
            connectEffects()

            if (recording) {
                eventLog.push({"type": "setSwitch", "timing": Date.now() - startTime, "name": "autoWah", "state": switchStates[i]})
            }
    }
}

for (let i = 0; i < switchesAmount; i++) {
    switches[i].addEventListener("mousedown", () => {
        switchPressed(i)
    })
}



// octave switches
const octaveDownSwitch = document.querySelector("#down")
const octaveUpSwitch = document.querySelector("#up")

octaveDownSwitch.addEventListener("mousedown", () => {
    octaveOffset -= 1
    octaveDownSwitch.style.top = "8px"
    octaveDownSwitch.style.boxShadow = "0px 0px"

    document.addEventListener("mouseup", () => {
        octaveDownSwitch.style.top = "0px"
        octaveDownSwitch.style.boxShadow = "0px 8px #212529"
    })

    if (recording) {
        eventLog.push({"type": "setOctaveOffset", "timing": Date.now() - startTime, "value": octaveOffset})
    }
})

octaveUpSwitch.addEventListener("mousedown", () => {
    octaveOffset += 1
    octaveUpSwitch.style.top = "8px"
    octaveUpSwitch.style.boxShadow = "0px 0px"

    document.addEventListener("mouseup", () => {
        octaveUpSwitch.style.top = "0px"
        octaveUpSwitch.style.boxShadow = "0px 8px #212529"
    })

    if (recording) {
        eventLog.push({"type": "setOctaveOffset", "timing": Date.now() - startTime, "value": octaveOffset})
    }
})