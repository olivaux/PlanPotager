<script setup>
import { computed } from 'vue'

// Apercu d'une matrice de legumes : un rond par legume, dans un rectangle qui s'adapte aux colonnes et aux lignes.
// Boutons : colonnes a gauche (-1) et a droite (+1), lignes en haut (-1) et en bas (+1).
const props = defineProps({
  columns: { type: Number, required: true },
  rows: { type: Number, required: true },
  max: { type: Number, required: true },
})
const emit = defineEmits(['change'])

// Zone fixe (en px) dans laquelle le rectangle est centre : les boutons ne bougent pas d'un clic a l'autre.
const AREA_WIDTH = 176
const AREA_HEIGHT = 140
const MAX_CELL = 34

// Les ronds gardent leur taille tant que tout tient dans la zone, puis retrecissent.
const cell = computed(() => Math.min(MAX_CELL, AREA_WIDTH / props.columns, AREA_HEIGHT / props.rows))
const total = computed(() => props.columns * props.rows)

function change(columnDelta, rowDelta) {
  emit('change', { columns: props.columns + columnDelta, rows: props.rows + rowDelta })
}
</script>

<template>
  <div class="matrix-editor">
    <button
      type="button"
      class="step top"
      :disabled="rows <= 1"
      title="Retirer une ligne"
      aria-label="Retirer une ligne"
      @click="change(0, -1)"
    >
      −1
    </button>
    <button
      type="button"
      class="step left"
      :disabled="columns <= 1"
      title="Retirer une colonne"
      aria-label="Retirer une colonne"
      @click="change(-1, 0)"
    >
      −1
    </button>

    <div class="area" :style="{ width: `${AREA_WIDTH}px`, height: `${AREA_HEIGHT}px` }">
      <!-- Une unite du viewBox = une case. Le motif evite un noeud par rond (jusqu'a max x max). -->
      <svg
        :width="columns * cell"
        :height="rows * cell"
        :viewBox="`0 0 ${columns} ${rows}`"
        role="img"
        :aria-label="`${columns} colonnes sur ${rows} lignes`"
      >
        <defs>
          <pattern id="matrix-dot" width="1" height="1" patternUnits="userSpaceOnUse">
            <circle cx="0.5" cy="0.5" r="0.38" />
          </pattern>
        </defs>
        <rect :width="columns" :height="rows" fill="url(#matrix-dot)" />
      </svg>
    </div>

    <button
      type="button"
      class="step right"
      :disabled="columns >= max"
      title="Ajouter une colonne"
      aria-label="Ajouter une colonne"
      @click="change(1, 0)"
    >
      +1
    </button>
    <button
      type="button"
      class="step bottom"
      :disabled="rows >= max"
      title="Ajouter une ligne"
      aria-label="Ajouter une ligne"
      @click="change(0, 1)"
    >
      +1
    </button>

    <p class="summary" aria-live="polite">
      {{ columns }} × {{ rows }} = <strong>{{ total }}</strong> {{ total > 1 ? 'légumes' : 'légume' }}
    </p>
  </div>
</template>

<style scoped>
.matrix-editor {
  display: grid;
  grid-template-areas:
    '. top .'
    'left area right'
    '. bottom .'
    'summary summary summary';
  justify-content: center;
  place-items: center;
  gap: 6px;
}

.area {
  grid-area: area;
  display: flex;
  align-items: center;
  justify-content: center;
}

.area svg {
  box-sizing: content-box;
  flex-shrink: 0;
  border: 2px solid var(--accent-border);
  border-radius: 6px;
  background: var(--accent-bg);
}

.area circle {
  fill: var(--success);
}

.step {
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid var(--accent-border);
  background: var(--bg);
  color: var(--text-h);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
  /* Des taps rapproches ne doivent pas zoomer la page. */
  touch-action: manipulation;
}

.step:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.top {
  grid-area: top;
}

.left {
  grid-area: left;
}

.right {
  grid-area: right;
}

.bottom {
  grid-area: bottom;
}

.summary {
  grid-area: summary;
  margin: 0;
  font-size: 14px;
}

.summary strong {
  color: var(--text-h);
}
</style>
