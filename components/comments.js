/**
 * Marcado de la sección de comentarios.
 * El listado se rellena desde src/main.js (API).
 */
export function CommentsSection() {
  return `
<section class="comments-section" id="comentarios">
  <div class="wrap">
    <div class="comments-head">
      <div>
        <h2>Comentarios</h2>
        <p class="muted">Lo que dicen quienes ya compraron en Kitty Café.</p>
      </div>
    </div>
    <div class="comments-list" id="comments-list">
      <p class="muted">Cargando comentarios…</p>
    </div>
    <form class="comment-form" id="comment-form">
      <h3>Dejá tu reseña</h3>
      <div class="field">
        <label for="c-name">Nombre</label>
        <input id="c-name" name="name" required maxlength="40" placeholder="Tu nombre">
      </div>
      <div class="field">
        <label>Puntaje</label>
        <div class="stars-input" role="radiogroup" aria-label="Estrellas" id="c-stars">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) =>
                `<button type="button" data-star="${n}" aria-checked="${n === 5}" title="${n} estrellas">★</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="field">
        <label for="c-text">Comentario</label>
        <input id="c-text" name="text" required maxlength="400" placeholder="Contanos tu experiencia…">
      </div>
      <button type="submit" class="btn dark">Publicar comentario</button>
      <p class="form-msg" aria-live="polite"></p>
    </form>
  </div>
</section>`;
}
