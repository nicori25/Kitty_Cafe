/**
 * Sección de ubicación de la tienda.
 * Editá dirección, horarios y el iframe del mapa si cambia el local.
 */
/**
 * Sección de ubicación de la tienda.
 */

export const STORE = {
  name: 'Kitty Café Store',
  address: 'Leandro N. Alem 348, Monte Grande, Buenos Aires, Argentina',
  hours: 'Lun a Sáb 10:00 – 20:00 · Dom 11:00 – 18:00',
  phone: '+54 11 4567-8900',
  email: 'hola@kittycafe.com',

  mapEmbed: '<iframe src="https://www.google.com/maps/embed?pb=!4v1796094010239!6m8!1m7!1slnEwLauWq_kDOYXxnwohWw!2m2!1d-34.81777583844768!2d-58.46716831715921!3f54.96!4f0!5f0.7820865974627469" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>'
};

export function LocationSection() {
  const s = STORE;

  return `
<section class="location-section" id="ubicacion">
  <div class="wrap location-grid">
    <div class="location-info">

      <h2>Nuestra ubicación</h2>

      <p class="muted">
        Pasá a conocer el showroom o retirá tu pedido por el local.
      </p>

      <div class="location-row">
        <span class="ico" aria-hidden="true">📍</span>
        <div>
          <strong>${s.name}</strong><br>
          ${s.address}
        </div>
      </div>

      <div class="location-row">
        <span class="ico" aria-hidden="true">🕒</span>
        <div>${s.hours}</div>
      </div>

      <div class="location-row">
        <span class="ico" aria-hidden="true">📞</span>
        <div>
          <a href="tel:${s.phone.replace(/\s/g, '')}">
            ${s.phone}
          </a>
        </div>
      </div>

      <div class="location-row">
        <span class="ico" aria-hidden="true">✉️</span>
        <div>
          <a href="mailto:${s.email}">${s.email}</a>
        </div>
      </div>

      <a class="btn"
         href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.address)}"
         target="_blank"
         rel="noopener">
        Cómo llegar
      </a>

    </div>

    <div class="location-map">
      <iframe
        title="Mapa de ${s.name}"
        src="${s.mapEmbed}"
        width="100%"
        height="350"
        style="border:0;"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
        allowfullscreen>
      </iframe>
    </div>

  </div>
</section>`;
}