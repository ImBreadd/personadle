
> [!NOTE] Note
> Using [PersonaDataRoyal.js](https://github.com/chinhodado/persona5_calculator/blob/master/data/PersonaDataRoyal.js "PersonaDataRoyal.js") from https://github.com/chinhodado/persona5_calculator.
> Link to game https://imbreadd.github.io/P5R-Weakness-guessing/

# Review

Recreation of a game reflecting the gameplay of a popular game known as "[Wordle](https://www.nytimes.com/games/wordle/index.html)".
Wordle is a word-guessing game where players aim to guess a five letter word in 6 or less guesses. After each guess the game provides color-coded feedback for each letter. Green indicating the letter is in the correct position, yellow indicating the letter is in the word but in the wrong position and grey meaning the letter is not in the word at all.
![Wordle example](https://github.com/user-attachments/assets/c9f25e12-5efa-4083-859b-bc1675a52e6b)

Players will win if they guess the word in six or less attempts, if they don't get the word the word is then revealed. The word rotates daily to create a new challenge for players each day.

This project is intended to apply this concept to the world of Persona. I want the player to submit different Persona names, receive feedback, and try to discern the Persona based on it's affinity with the elements.

#### Recreations

This style of game has piqued the interest of many players, including those that may not enjoy word puzzle games. There have already been many recreations of this game in different genres, most involving guessing a character.
###### [Loldle](https://loldle.net/classic)
![Loldle](https://github.com/user-attachments/assets/168deb57-04d2-4a00-93c5-676816ead95c)


###### [Onepiecedle](https://onepiecedle.net/classic)
![Onepiecedle](https://github.com/user-attachments/assets/fb6330c3-d9b6-47bc-ae93-095b4f0521b0)


###### [Pokedle](https://pokedle.net/classic)
![Pokedle](https://github.com/user-attachments/assets/c2411f87-6b6c-4455-ab46-f3fa2b0648f0)


These games also feature their own special game-modes that are more unique to their own universe.

# How it works

A static site in plain HTML, CSS and JavaScript. There is no framework, build step or backend, so opening `index.html` is enough to run it.

#### Game modes
- **Weakness**: guess the Persona from its Arcana and elemental affinities
	- **Daily**: one shared Persona per calendar day
	- **Endless**: a new random Persona each round
- **Outline** and **Quote**: planned

#### Guess evaluation
Each guess is compared with the hidden Persona, one attribute at a time. Every attribute resolves to one of three states:

| Tile | Meaning |
| --- | --- |
| Green | Same value |
| Yellow | Both null, repel or drain the element, but not in the same way |
| Grey | Different value |

A round is won when every attribute matches. Some Personas share an identical profile, so any of them is accepted as the answer.

#### Persona selection
Daily mode needs no server. The roster is shuffled with a fixed seed and indexed by the local date, so every player gets the same result and nothing repeats until the roster runs out. Endless mode picks at random and avoids immediate repeats.

#### Input and state
- Names are normalised before matching, so case, accents and punctuation don't matter
- Suggestions work with both mouse and keyboard
- Daily progress is kept in the browser's local storage and expires with the day

#### Structure
| File | Role |
| --- | --- |
| `index.html` | Main menu |
| `weakness.html` | Weakness mode, daily and endless |
| `script.js` | Game logic and rendering |
| `style.css` | Styling for both pages |
| `PersonaDataRoyal.js` | Persona dataset |

# Conditions
- Box for each element
	- Feedback box for every element upon guessing
- Input box for Persona
- Suggestion box while typing
  
![Suggestion box](https://github.com/user-attachments/assets/1fe6231a-c45d-4155-9683-344c247ce3e4)

- Small picture of each Persona (not added yet)

# Development
#### First Design
![Persona_Weakness_Guessing_Mockup_Troy](https://github.com/user-attachments/assets/9a90a040-d4f4-4acd-b19d-68b434984a5d)

First UI, designed for guessing specifically weaknesses of the given Persona. It features a centre piece for an affinity selector as a way to submit your guess.
##### Pros
- Easy on the eyes
- Resembles the style of [fusion calculators](https://chinhodado.github.io/persona5_calculator/indexRoyal.html#/list)
- Possible alternate game mode idea
##### Cons
- Does not meet the conditions for how the gameplay should be (due to a miscommunication problem on my behalf)
- UI is not intuitive, does not make sense at first glance

#### Second Design
Moved to the guess-and-compare format, with a row of elements and an input box. This stage settled the core loop: pick a Persona, compare affinities, return feedback.

<img width="1915" height="1023" alt="Second design, with a row of element boxes under a guess input" src="https://github.com/user-attachments/assets/98f2dc0d-564e-445a-a81c-b8663639e0f2" />

#### Third Design
The interface was rebuilt around Persona 5's black and red style. An ornate Velvet Room theme was tried first and dropped for something simpler. The layout then went through several rounds of artwork, colour and spacing changes.

On the logic side:
- Invalid and differently formatted names are handled
- Feedback moved from plain text to colour-coded tiles
- Arcana was added to separate Personas with matching affinities
- Weakness was split into daily and endless modes
- The layout adapts to phones and tablets

#### Current state as of 18.12.2026
![Main menu, with dialogue boxes leading to each game mode](docs/main-menu.png)
![Weakness mode, with colour-coded guesses and name suggestions](docs/weakness.png)

#### Next steps
- Outline mode
- Quote mode
- Small picture of each Persona

# Credits
Persona data comes from [persona5_calculator](https://github.com/chinhodado/persona5_calculator). This is an unofficial fan project. Persona 5 and its characters belong to ATLUS and SEGA.
