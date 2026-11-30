const knobsAmount = 3;

const buttons = []
const circles = []
const percents = []

let targetID = -1
let mouseDown = false
let updatedPercentage = 0



// initialize piano
const keyboard = new AudioKeys({
    rows: 1
});

const polySynth = new Tone.PolySynth(Tone.Synth);

keyboard.down((key) => {
    console.log(key)
    polySynth.triggerAttack(key.frequency)
})
keyboard.up((key) => {
    polySynth.triggerRelease(key.frequency)
})



// initialize effects
const effects = [
    {
        "name": "volume",
        "value": 0,
        "min": -25,
        "max": 25
    },
    {
        "name": "tremoloFrequency",
        "value": 1,
        "min": 0.1,
        "max": 5
    },
    {
        "name": "tremoloDepth",
        "value": 0,
        "min": 0,
        "max": 1
    }
]

const disconnectEffects = () => {
    polySynth.disconnect(tremolo)
    tremolo.disconnect(volume)
}
const connectEffects = () => {
    polySynth.connect(tremolo)
    tremolo.connect(volume)
    volume.toDestination()
}

let volume = new Tone.Volume(effects[0].value)
let tremolo = new Tone.Tremolo(effects[1].value, effects[2].value).start()
connectEffects()



// knobs
for (let i = 0; i < knobsAmount; i++) {
    buttons.push(document.querySelector(".knobButton#n" + i.toString()))
    circles.push(document.querySelector(".knobCircle#n" + i.toString()))
    percents.push(document.querySelector(".knobPercent#n" + i.toString()))

    const percentage = ((effects[i].value - effects[i].min) / (effects[i].max - effects[i].min)) * 100
    const angle = 3.6 * percentage
    buttons[i].style.transform = `rotateZ(${angle}deg)`
    percents[i].innerText = `${Math.round(percentage)}%`
}

const updateEffect = () => {
    console.log(effects[targetID])

    disconnectEffects()

    switch (effects[targetID].name) {
        case "volume":
            volume = new Tone.Volume(effects[0].value)
        case "tremoloFrequency":
        case "tremoloDepth":
            tremolo = new Tone.Tremolo(effects[1].value, effects[2].value).start()
    }

    connectEffects()
}

const setAngle = (unNormalizedAngle) => {
    let angle = unNormalizedAngle < 0 ? unNormalizedAngle + 360 :  unNormalizedAngle
    let anglePercent = Math.round(angle / 360 * 100)
    const previousPercent = Number(percents[targetID].innerText.substring(0, percents[targetID].innerText.length - 1))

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

    buttons[targetID].style.transform = `rotateZ(${angle}deg)`
    percents[targetID].innerText = `${anglePercent}%`
    effects[targetID].value = (effects[targetID].max - effects[targetID].min) * (anglePercent / 100) + effects[targetID].min
}

const handler = (event) => {
    const rect = circles[targetID].getBoundingClientRect()
    const x = event.pageX - (rect.left + rect.width / 2)
    const y = -(event.pageY - (rect.top + rect.height / 2))
    const angle = Math.atan2(y, x) * 180 / Math.PI
    setAngle(-(angle - 90))
}

for (let i = 0; i < knobsAmount; i++) {
    buttons[i].addEventListener("mousedown", () => {
        mouseDown = true
        targetID = i
    })
}
document.addEventListener("mouseup", () => {
    mouseDown = false
    if (targetID != -1) updateEffect()
})
document.addEventListener("mousemove", () => {
    if (mouseDown) {handler(event)}
})

// youtube: Lopiacode
