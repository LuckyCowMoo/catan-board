import { generateBoard, recommendedSettlements } from './generator.js';
import { renderBoardSVG } from './renderer.js';

const playersSelect = document.getElementById('playersSelect');
const shapeSelect = document.getElementById('shapeSelect');
const settlementsSelect = document.getElementById('settlementsSelect');
const generateBtn = document.getElementById('generateBtn');
const boardContainer = document.getElementById('boardContainer');

let userOverrodeSettlements = false;

function syncRecommendedOptions(changedControl) {
  const players = Number(playersSelect.value);
  let shapeId = shapeSelect.value;

  // When switching up to 5 or 6 players from the 19-tile base board, auto-select the 30-tile 6-player board
  if (changedControl === 'players') {
    if (players >= 5 && shapeId === '19') {
      shapeId = '30';
      shapeSelect.value = '30';
    } else if (players <= 4 && shapeId === '30') {
      // Leave custom choice alone unless desired; keep user's chosen shape
    }
  }

  if (!userOverrodeSettlements && settlementsSelect.value !== '0') {
    settlementsSelect.value = String(recommendedSettlements(players, shapeId));
  }
}

function renderNewBoard() {
  const players = Number(playersSelect.value);
  const shapeId = shapeSelect.value;
  const settlementsPerPlayer = Number(settlementsSelect.value);

  const state = generateBoard({
    shapeId,
    players,
    settlementsPerPlayer,
  });

  boardContainer.innerHTML = renderBoardSVG(state);
}

playersSelect.addEventListener('change', () => {
  syncRecommendedOptions('players');
  renderNewBoard();
});

shapeSelect.addEventListener('change', () => {
  syncRecommendedOptions('shape');
  renderNewBoard();
});

settlementsSelect.addEventListener('change', () => {
  userOverrodeSettlements = true;
  renderNewBoard();
});

generateBtn.addEventListener('click', () => {
  renderNewBoard();
});

renderNewBoard();
