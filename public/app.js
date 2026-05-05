const images = ["/skisend.png", "/about-bg.png"]
let i = 0

function rotate() {
  const el = document.querySelector(".rotating-bg")
  if (!el) return

  el.style.backgroundImage = `url(${images[i]})`

  setInterval(() => {
    i = (i + 1) % images.length
    el.style.backgroundImage = `url(${images[i]})`
  }, 8000)
}

rotate()

document.body.addEventListener("htmx:afterSwap", rotate)