import { computeBoardSpec, generateBoard, recommendedSettlements } from './generator.js';
import { renderBoardSVG } from './renderer.js';

const playersSelect = document.getElementById('playersSelect');
const tilesSlider = document.getElementById('tilesSlider');
const tilesValue = document.getElementById('tilesValue');
const noDesertsToggle = document.getElementById('noDesertsToggle');
const settlementsSelect = document.getElementById('settlementsSelect');
const generateBtn = document.getElementById('generateBtn');
const boardContainer = document.getElementById('boardContainer');

let userOverrodeSettlements = false;

function updateTilesReadout() {
  const spec = computeBoardSpec(Number(tilesSlider.value), noDesertsToggle.checked);
  const parts = [`${spec.tileCount}`, `(${spec.sidesLabel})`];
  if (spec.lakeCount > 0) {
    parts.push(`· ${spec.lakeCount} lake${spec.lakeCount === 1 ? '' : 's'}`);
  }
  tilesValue.textContent = parts.join(' ');
  return spec;
}

function syncRecommendedOptions(changedControl) {
  const players = Number(playersSelect.value);
  let tileCount = Number(tilesSlider.value);

  // When switching up to 5 or 6 players from the 19-tile base board, auto-bump to the 30-tile 6-player board
  if (changedControl === 'players' && players >= 5 && tileCount <= 19) {
    tileCount = 30;
    tilesSlider.value = '30';
  }

  const spec = updateTilesReadout();

  if (!userOverrodeSettlements && settlementsSelect.value !== '0') {
    settlementsSelect.value = String(recommendedSettlements(players, spec.shapeId));
  }
}

function renderNewBoard() {
  const players = Number(playersSelect.value);
  const tileCount = Number(tilesSlider.value);
  const removeDeserts = noDesertsToggle.checked;
  const settlementsPerPlayer = Number(settlementsSelect.value);

  updateTilesReadout();

  const state = generateBoard({
    tileCount,
    removeDeserts,
    players,
    settlementsPerPlayer,
  });

  boardContainer.innerHTML = renderBoardSVG(state);
}

playersSelect.addEventListener('change', () => {
  syncRecommendedOptions('players');
  renderNewBoard();
});

tilesSlider.addEventListener('input', () => {
  syncRecommendedOptions('tiles');
  renderNewBoard();
});

noDesertsToggle.addEventListener('change', () => {
  updateTilesReadout();
  renderNewBoard();
});

settlementsSelect.addEventListener('change', () => {
  userOverrodeSettlements = true;
  renderNewBoard();
});

generateBtn.addEventListener('click', () => {
  renderNewBoard();
});

updateTilesReadout();
renderNewBoard();
