console.log(knobsAmount)

const buttons = []
const circles = []
const percents = []

let targetID = 0
let mouseDown = false

for (let i = 0; i < knobsAmount; i++) {
    buttons.push(document.querySelector(".knobButton#n" + i.toString()))
    circles.push(document.querySelector(".knobCircle#n" + i.toString()))
    percents.push(document.querySelector(".knobPercent#n" + i.toString()))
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
    effects[targetID].value = 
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
})
document.addEventListener("mousemove", () => {
    if (mouseDown) {handler(event)}
})

// youtube: Lopiacode