knobsAmount = 2;

const knobs = []
for (let i = 0; i < knobsAmount; i++) {
    knobs.push(document.querySelector(".knobPercent#n" + i.toString()))
}

const updateEffects = () => {
    for (let knob of knobs) {
        console.log(knob.innerText)
    }
}

document.addEventListener("mousedown", () => {
    document.addEventListener("mousemove", updateEffects)
})
document.addEventListener("mouseup", () => {
    document.removeEventListener("mousemove", updateEffects)
})



const keyboard = new AudioKeys({
    rows: 1
});

const polySynth = new Tone.PolySynth(Tone.Synth);

const tremolo = new Tone.Tremolo(2, 1).toDestination().start();
// const vibrato = new Tone.Vibrato(2, 1).toDestination();

polySynth.connect(tremolo);

keyboard.down((key) => {
    console.log(key);
    polySynth.triggerAttack(key.frequency);
})

keyboard.up((key) => {
    polySynth.triggerRelease(key.frequency);
})

