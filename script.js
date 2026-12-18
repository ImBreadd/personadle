// Weakness mode. personaMapRoyal comes from PersonaDataRoyal.js, which is loaded first.

// Same order as the "elems" array of each Persona.
const types = ['Physical', 'Gun', 'Fire', 'Ice', 'Electric', 'Wind', 'Psychic', 'Nuclear', 'Bless', 'Curse'];
const columns = ['Arcana', ...types];

const affinityNames = {
    'wk': 'Weak',
    '-': 'Neutral',
    'rs': 'Resist',
    'nu': 'Null',
    'rp': 'Repel',
    'ab': 'Drain'
};

// Affinities that stop all damage. Two different ones count as a partial match.
const mighty = ['nu', 'rp', 'ab'];

const MAX_SUGGESTIONS = 50;
const DAILY_SEED = 5;
const DAILY_KEY = 'weakness-daily';

const personaNames = Object.keys(personaMapRoyal);
const isDaily = new URLSearchParams(location.search).get('mode') !== 'endless';

// Ignore case, accents, spaces and punctuation, so "arsene" finds "Arsène".
const normalise = (text) => text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

const searchIndex = personaNames.map((name) => ({ name, key: normalise(name) }));

let selectedPersona = '';
let previousGuesses = [];
let gameOver = false;
let activeOption = -1;
let currentDay = today();

const byId = (id) => document.getElementById(id);
const form = byId('guess-form');
const input = byId('guess-input');
const suggestions = byId('suggestions');
const message = byId('message');
const guessList = byId('guesses');
const result = byId('result');

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

/* ---------- Choosing a Persona ---------- */

// Whole days since 1970 on the player's own calendar, so the day changes at their midnight.
function today() {
    const now = new Date();
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}

// Everyone gets the same Persona on the same date. The list is shuffled with a
// fixed seed, so no Persona comes back until all of them have been used.
function dailyPersona(day) {
    let seed = DAILY_SEED;
    const random = () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
    const order = [...personaNames];
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    return order[day % order.length];
}

function randomPersona() {
    // Never pick the same Persona twice in a row.
    const pool = personaNames.filter((name) => name !== selectedPersona);
    return pool[Math.floor(Math.random() * pool.length)];
}

/* ---------- Daily progress ---------- */

// Storage can be blocked by the browser. The game still works without it.
function loadDailyGuesses() {
    try {
        const saved = JSON.parse(localStorage.getItem(DAILY_KEY));
        if (saved.day !== currentDay) return [];
        return saved.guesses.filter((name) => personaNames.includes(name));
    } catch {
        return [];
    }
}

function saveDailyGuesses() {
    try {
        localStorage.setItem(DAILY_KEY, JSON.stringify({ day: currentDay, guesses: previousGuesses }));
    } catch {
        // Progress is kept until the page is closed.
    }
}

/* ---------- Game rules ---------- */

function compareElems(guess, answer) {
    const answerElems = personaMapRoyal[answer].elems;
    return personaMapRoyal[guess].elems.map((elem, i) => {
        if (elem === answerElems[i]) return 'match';
        if (mighty.includes(elem) && mighty.includes(answerElems[i])) return 'partial';
        return 'miss';
    });
}

// One outcome per tile: the Arcana first, then the ten elements.
function compareGuess(guess, answer) {
    const sameArcana = personaMapRoyal[guess].arcana === personaMapRoyal[answer].arcana;
    return [sameArcana ? 'match' : 'miss', ...compareElems(guess, answer)];
}

function startGame() {
    currentDay = today();
    selectedPersona = isDaily ? dailyPersona(currentDay) : randomPersona();
    previousGuesses = [];
    gameOver = false;

    guessList.replaceChildren();
    byId('board').hidden = true;
    result.hidden = true;
    form.hidden = false;
    input.value = '';
    message.textContent = '';
    closeSuggestions();

    if (isDaily) loadDailyGuesses().forEach(addGuess);
}

// Adds a guess to the board and ends the game if it is right.
function addGuess(name) {
    if (gameOver) return;
    const comparison = compareGuess(name, selectedPersona);
    previousGuesses.push(name);
    displayGuess(name, comparison);

    // A few Personas share both Arcana and affinities and cannot be told apart,
    // so matching every tile wins even if the name is different.
    if (comparison.every((outcome) => outcome === 'match')) endGame(name);
}

function submitGuess(name) {
    if (gameOver) return;
    closeSuggestions();

    if (previousGuesses.includes(name)) {
        message.textContent = `You already guessed ${name}.`;
        input.select();
        return;
    }

    input.value = '';
    message.textContent = '';
    addGuess(name);
    if (isDaily) saveDailyGuesses();

    if (!gameOver) {
        input.focus();
    } else if (!isDaily) {
        byId('next').focus();
    }
}

function endGame(winningGuess) {
    gameOver = true;
    const notes = [];
    if (winningGuess !== selectedPersona) notes.push(`${winningGuess} has the same Arcana and affinities, so it counts.`);
    if (isDaily) notes.push('Come back tomorrow for a new Persona.');

    byId('result-name').textContent = selectedPersona;
    byId('result-note').textContent = notes.join(' ');
    byId('next').hidden = isDaily;
    form.hidden = true;
    result.hidden = false;
}

/* ---------- Board ---------- */

function displayGuess(name, comparison) {
    const outcomeText = { match: 'same', partial: 'close', miss: 'different' };
    const row = createElement('li', 'board-grid guess');
    row.append(createElement('span', 'guess-name', name));

    const { arcana, elems } = personaMapRoyal[name];
    const values = [arcana, ...elems.map((elem) => affinityNames[elem])];
    values.forEach((value, i) => {
        const tile = createElement('span', `tile ${comparison[i]}`);
        tile.append(
            createElement('span', 'tile-type', columns[i]),
            createElement('span', 'tile-value', value),
            createElement('span', 'visually-hidden', `, ${outcomeText[comparison[i]]}. `)
        );
        row.append(tile);
    });

    byId('board').hidden = false;
    guessList.prepend(row);
}

/* ---------- Suggestions ---------- */

function findPersonas(text) {
    const query = normalise(text);
    if (!query) return [];
    const available = searchIndex.filter(({ name, key }) => key.includes(query) && !previousGuesses.includes(name));
    // Names that start with the text come before names that only contain it.
    const starts = available.filter(({ key }) => key.startsWith(query));
    const contains = available.filter(({ key }) => !key.startsWith(query));
    return [...starts, ...contains].map(({ name }) => name);
}

function showSuggestions() {
    const names = findPersonas(input.value).slice(0, MAX_SUGGESTIONS);
    suggestions.replaceChildren(...names.map((name, i) => {
        const option = createElement('li', '', name);
        option.id = `option-${i}`;
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', 'false');
        option.dataset.name = name;
        return option;
    }));
    activeOption = -1;
    input.removeAttribute('aria-activedescendant');
    suggestions.hidden = names.length === 0;
    suggestions.scrollTop = 0;
    input.setAttribute('aria-expanded', String(names.length > 0));
}

function closeSuggestions() {
    suggestions.hidden = true;
    activeOption = -1;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
}

function moveActiveOption(step) {
    if (suggestions.hidden) showSuggestions();
    const options = [...suggestions.children];
    if (!options.length) return;

    activeOption = activeOption === -1 && step < 0
        ? options.length - 1
        : (activeOption + step + options.length) % options.length;
    options.forEach((option, i) => option.setAttribute('aria-selected', String(i === activeOption)));
    options[activeOption].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', options[activeOption].id);
}

/* ---------- Events ---------- */

function handleSubmit(event) {
    event.preventDefault();

    if (!suggestions.hidden && activeOption >= 0) {
        submitGuess(suggestions.children[activeOption].dataset.name);
        return;
    }

    const query = normalise(input.value);
    const exact = searchIndex.find(({ key }) => key === query);
    const found = findPersonas(input.value);

    if (!query) {
        message.textContent = 'Type the name of a Persona first.';
    } else if (exact) {
        submitGuess(exact.name);
        return;
    } else if (found.length === 1) {
        submitGuess(found[0]);
        return;
    } else if (found.length > 1) {
        message.textContent = 'Several Personas match. Pick one from the list.';
        showSuggestions();
    } else {
        message.textContent = `No Persona left to guess matches "${input.value.trim()}".`;
    }
    input.focus();
}

form.addEventListener('submit', handleSubmit);

input.addEventListener('input', () => {
    message.textContent = '';
    showSuggestions();
});

input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        moveActiveOption(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Escape') {
        closeSuggestions();
    }
});

input.addEventListener('focus', () => {
    if (input.value) showSuggestions();
});
input.addEventListener('blur', closeSuggestions);

// Keep focus in the input, so blur does not close the list before the click lands.
suggestions.addEventListener('mousedown', (event) => event.preventDefault());
suggestions.addEventListener('click', (event) => {
    const option = event.target.closest('[role="option"]');
    if (option) submitGuess(option.dataset.name);
});

// Holding Enter on the winning guess must not skip straight past the result.
byId('next').addEventListener('keydown', (event) => {
    if (event.repeat) event.preventDefault();
});
byId('next').addEventListener('click', () => {
    startGame();
    input.focus();
});

// A daily page left open overnight moves on to the new Persona.
document.addEventListener('visibilitychange', () => {
    if (isDaily && !document.hidden && today() !== currentDay) startGame();
});

byId(isDaily ? 'tab-daily' : 'tab-endless').setAttribute('aria-current', 'page');
byId('board-head').append(createElement('span', '', 'Persona'), ...columns.map((column) => createElement('span', '', column)));
startGame();
