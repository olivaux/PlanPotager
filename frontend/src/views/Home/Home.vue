<script setup>
import gardenImage from '../../assets/logo.png'
import plantImage from '../../assets/Carotte.png'
</script>

<template>
  <div class="page page-medium">
    <h1>Bienvenue</h1>

    <nav class="tiles" aria-label="Accueil">
      <RouterLink :to="{ name: 'garden-list' }" class="tile">
        <img :src="gardenImage" alt="" />
        Mes Potagers
      </RouterLink>

      <RouterLink :to="{ name: 'plant-list' }" class="tile">
        <img :src="plantImage" alt="" />
        Mes Plantes
      </RouterLink>

      <!-- A remplacer par un RouterLink vers /article quand Article/ArticleList.vue existera. -->
      <button type="button" class="tile" disabled>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 6C10 4.5 7 4 3 4v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14" />
        </svg>
        Articles
        <span class="soon">Bientôt disponible</span>
      </button>
    </nav>
  </div>
</template>

<style scoped>
.tiles {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.tile {
  display: flex;
  align-items: center;
  gap: 16px;
  box-sizing: border-box;
  width: 100%;
  min-height: 88px;
  padding: 12px 20px;
  border-radius: 12px;
  border: 2px solid var(--accent-border);
  background: var(--accent-bg);
  color: var(--text-h);
  font: inherit;
  font-size: 20px;
  font-weight: 500;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: box-shadow 0.3s;
}

.tile:not(:disabled):hover {
  box-shadow: var(--shadow);
}

.tile:disabled {
  border-color: var(--border);
  background: none;
  color: var(--text);
  cursor: not-allowed;
}

.tile img,
.tile svg {
  width: 56px;
  height: 56px;
  flex-shrink: 0;
}

.tile img {
  object-fit: contain;
}

.tile svg {
  box-sizing: border-box;
  padding: 8px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linejoin: round;
}

.soon {
  margin-left: auto;
  font-size: 14px;
  font-weight: 400;
}
</style>
