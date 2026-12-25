/**
 * Theme registry. To add a theme: add its wording to resources/data/themes.json, write
 * resources/js/themes/<id>.js (art, see shared.js) and resources/css/themes/<id>.css
 * (colors), then import both here and in resources/css/app.css.
 */
import moorings from './moorings.js';
import parked from './parked.js';
import scoops from './scoops.js';
import campsite from './campsite.js';
import spacedock from './spacedock.js';
import garden from './garden.js';
import pets from './pets.js';
import picnic from './picnic.js';
import holiday from './holiday.js';

export default [moorings, parked, scoops, campsite, spacedock, garden, pets, picnic, holiday];
