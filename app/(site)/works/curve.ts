// Hover for the carousel cards: the card grows a little and its edges bow, like a curved screen.
// One shared WebGL canvas moves into whichever card is touched and draws it as a bendable sheet.
const PAD = 24 // bleed around the card for the moving edges; matches the track's vertical padding
const COLS = 40
const ROWS = 2

const VERTEX = `
attribute vec2 uv;
uniform vec2 size;
uniform float strength;
varying vec2 vUv;
void main() {
  vec2 from = uv * 2.0 - 1.0; // -1..1 from the centre of the card
  vec2 p = from * size * 0.5 * (1.0 + 0.035 * strength);
  p.y += from.y * (1.0 - from.x * from.x) * 11.0 * strength; // top and bottom bow outward
  vUv = uv;
  gl_Position = vec4(p / (size * 0.5 + ${PAD}.0) * vec2(1.0, -1.0), 0.0, 1.0);
}`

const FRAGMENT = `
precision mediump float;
uniform sampler2D card;
varying vec2 vUv;
void main() {
  gl_FragColor = texture2D(card, vUv);
}`

export function curve(list: HTMLElement) {
  const canvas = document.createElement("canvas")
  canvas.className = "work-curve"
  canvas.setAttribute("aria-hidden", "true")
  const gl = canvas.getContext("webgl")
  if (!gl) return () => {}

  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {}
  gl.useProgram(program)

  const points: number[] = []
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const [a, b, c, d] = [x / COLS, y / ROWS, (x + 1) / COLS, (y + 1) / ROWS]
    points.push(a, b, c, b, a, d, a, d, c, b, c, d)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const uniform = { size: at("size"), strength: at("strength") }

  let card: HTMLElement | null = null
  let media: HTMLImageElement | HTMLVideoElement | null = null
  let frame = 0
  let strength = 0, target = 0, idle = 0

  // The card as it looks at rest (cover crop, rounded corners, hairline), so the sheet can stand in for it.
  const bake = (image: HTMLImageElement | HTMLVideoElement, width: number, height: number) => {
    const sheet = document.createElement("canvas")
    const ratio = Math.min(window.devicePixelRatio, 2)
    sheet.width = width * ratio
    sheet.height = height * ratio
    const draw = sheet.getContext("2d")!
    draw.scale(ratio, ratio)
    draw.beginPath()
    draw.roundRect(0, 0, width, height, 16)
    draw.fillStyle = "#f3f4f6"
    draw.fill()
    draw.clip()
    const [sourceW, sourceH] = "videoWidth" in image ? [image.videoWidth, image.videoHeight] : [image.naturalWidth, image.naturalHeight]
    const cover = Math.max(width / sourceW, height / sourceH)
    const [w, h] = [sourceW * cover, sourceH * cover]
    draw.drawImage(image, (width - w) / 2, (height - h) / 2, w, h)
    draw.strokeStyle = "#ececee"
    draw.lineWidth = 2
    draw.stroke()
    canvas.width = (width + PAD * 2) * ratio
    canvas.height = (height + PAD * 2) * ratio
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet)
    gl.uniform2f(uniform.size, width, height)
  }

  const rest = () => {
    cancelAnimationFrame(frame)
    clearTimeout(idle)
    frame = 0
    strength = target = 0
    delete card?.dataset.curve
    canvas.remove()
    card = null
  }

  const tick = () => {
    strength += (target - strength) * 0.11
    if (!target && strength < 0.004) return rest()
    // A playing card: take the sheet's picture from the current frame each time.
    const playing = media instanceof HTMLVideoElement && !media.paused
    if (playing) bake(media!, card!.offsetWidth, card!.offsetHeight)
    gl.uniform1f(uniform.strength, strength)
    gl.drawArrays(gl.TRIANGLES, 0, points.length / 2)
    card!.dataset.curve = ""
    frame = !playing && Math.abs(target - strength) < 0.002 ? 0 : requestAnimationFrame(tick)
  }
  const wake = () => { frame ||= requestAnimationFrame(tick) }

  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch" && event.type !== "pointerdown") return
    clearTimeout(idle)
    const next = (event.target as Element).closest<HTMLElement>(".work-card")
    if (!next) return release()
    const video = next.querySelector("video")
    const image = video && video.readyState >= 2 ? video : next.querySelector("img")
    if (!image || (image instanceof HTMLImageElement && (!image.complete || !image.naturalWidth))) return
    if (next !== card) {
      rest()
      card = next
      media = image
      bake(image, next.offsetWidth, next.offsetHeight)
      next.append(canvas)
    }
    target = 1
    wake()
  }
  const release = () => { target = 0; if (card) wake() }
  const releaseSoon = () => { clearTimeout(idle); idle = window.setTimeout(release, 140) }
  const leave = (event: PointerEvent) => { if (event.pointerType !== "touch") release() }
  const lift = (event: PointerEvent) => { if (event.pointerType === "touch") release() }
  const events = [["pointermove", move], ["pointerdown", move], ["pointerleave", leave], ["pointerup", lift], ["pointercancel", releaseSoon], ["click", rest]] as const // a swipe cancels the pointer, hence pointercancel and scroll
  for (const [name, handler] of events) list.addEventListener(name, handler as EventListener)
  list.addEventListener("scroll", releaseSoon, { passive: true })
  return () => {
    rest()
    for (const [name, handler] of events) list.removeEventListener(name, handler as EventListener)
    list.removeEventListener("scroll", releaseSoon)
    gl.getExtension("WEBGL_lose_context")?.loseContext()
  }
}
