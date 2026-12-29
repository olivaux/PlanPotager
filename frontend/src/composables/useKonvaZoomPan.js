import { ref, computed, onScopeDispose } from 'vue'
import Konva from 'konva'

const MIN_SCALE = 0.3
const MAX_SCALE = 3

export function useKonvaZoomPan(stageSize) {
  const scale = ref(1.2)
  const stagePos = ref({ x: 0, y: 0 })
  // Pinch a deux doigts en cours : le pan du stage est suspendu le temps du geste.
  const pinching = ref(false)

  // Etat a jour de maniere synchrone : plusieurs evenements (wheel, dragmove) peuvent arriver dans la meme frame
  // et chacun doit partir du resultat du precedent. Seule l'ecriture dans les refs (qui declenche le rendu) est
  // regroupee, une fois par frame.
  let latest = { scale: scale.value, pos: stagePos.value }
  let frameId = null

  function scheduleFlush() {
    if (frameId !== null) {
      return
    }
    frameId = requestAnimationFrame(() => {
      frameId = null
      scale.value = latest.scale
      stagePos.value = latest.pos
    })
  }

  onScopeDispose(() => {
    if (frameId !== null) {
      cancelAnimationFrame(frameId)
    }
  })

  const stageConfig = computed(() => ({
    width: stageSize.width,
    height: stageSize.height,
    scaleX: scale.value,
    scaleY: scale.value,
    x: stagePos.value.x,
    y: stagePos.value.y,
    // Repasser a false interrompt aussi un pan deja commence par le premier doigt.
    draggable: !pinching.value,
  }))

  function onStageDragMove(konvaEvent) {
    // Ignore le pan quand on déplace un élément (plante, point de zone...) à l'intérieur du stage.
    if (konvaEvent.target !== konvaEvent.target.getStage()) {
      return
    }
    const stage = konvaEvent.target.getStage()
    latest = { scale: latest.scale, pos: { x: stage.x(), y: stage.y() } }
    scheduleFlush()
  }

  // Applique l'echelle demandee (bornee) en ramenant sous `to` le point du potager qui etait sous `from`
  // (coordonnees relatives au stage).
  function zoomAt(requestedScale, from, to = from) {
    const newScale = Math.min(Math.max(requestedScale, MIN_SCALE), MAX_SCALE)
    const pointTo = {
      x: (from.x - latest.pos.x) / latest.scale,
      y: (from.y - latest.pos.y) / latest.scale,
    }
    latest = {
      scale: newScale,
      pos: {
        x: to.x - pointTo.x * newScale,
        y: to.y - pointTo.y * newScale,
      },
    }
    scheduleFlush()
  }

  function onWheel(konvaEvent) {
    konvaEvent.evt.preventDefault()
    const pointer = konvaEvent.target.getStage().getPointerPosition()
    if (!pointer) {
      return
    }

    const direction = konvaEvent.evt.deltaY > 0 ? -1 : 1
    const factor = 1.05
    zoomAt(direction > 0 ? latest.scale * factor : latest.scale / factor, pointer)
  }

  // --- Pinch-zoom tactile ---
  // Le zoom natif du navigateur agrandirait toute la page et ferait sortir de l'ecran les boutons superposes au
  // canvas : le conteneur du stage l'interdit (touch-action: none) et c'est le stage qui zoome, comme a la molette.
  // Handlers DOM natifs, a poser en phase de capture sur ce conteneur pour passer avant Konva.

  let lastPinch = null // { center, distance } au touchmove precedent

  function onTouchMove(event) {
    if (event.touches.length < 2) {
      return
    }
    // Le geste a deux doigts ne sert qu'au zoom : ni le navigateur ni Konva (drag d'une plante en cours...) ne le
    // recoivent, et il ne doit pas se terminer en tap sur la forme restee sous un doigt.
    event.preventDefault()
    event.stopPropagation()
    Konva._touchListenClick = false
    pinching.value = true

    const rect = event.currentTarget.getBoundingClientRect()
    const a = event.touches[0]
    const b = event.touches[1]
    const center = {
      x: (a.clientX + b.clientX) / 2 - rect.left,
      y: (a.clientY + b.clientY) / 2 - rect.top,
    }
    const distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
    if (lastPinch && lastPinch.distance > 0) {
      zoomAt(latest.scale * (distance / lastPinch.distance), lastPinch.center, center)
    }
    lastPinch = { center, distance }
  }

  function onTouchEnd(event) {
    if (event.touches.length < 2) {
      lastPinch = null
      pinching.value = false
    }
  }

  return { scale, stagePos, stageConfig, onWheel, onStageDragMove, onTouchMove, onTouchEnd }
}
