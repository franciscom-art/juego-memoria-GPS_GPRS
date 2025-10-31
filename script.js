// Definición de los pares de términos y definiciones
const termsData = [
    {id: 1, term: "GSM", definition: "Sistema Global para las Comunicaciones Móviles (2G)."},
    {id: 2, term: "GPRS", definition: "Servicio General de Paquetes vía Radio (Datos móviles en paquetes)."},
    {id: 3, term: "SGSN", definition: "Gestiona la movilidad y el ruteo de paquetes en la red GPRS."},
    {id: 4, term: "GGSN", definition: "Puente entre la red GPRS y la red IP externa (Internet)."},
    {id: 5, term: "BSC", definition: "Controlador de la Estación Base (Gestiona estaciones base)."},
    {id: 6, term: "MSC", definition: "Centro de Conmutación Móvil (Manejo de llamadas de voz)."}
    // Se ha ampliado a 6 pares para un tablero 4x3 o 3x4 (12 cartas)
];

// Estado del juego
let gameCards = [];
let flippedCards = [];
let matchedPairs = 0;
let attempts = 0;
let lockBoard = false; // Bloquea el tablero mientras se comprueba el par

// Elementos del DOM
const gameBoard = document.getElementById('game-board');
const attemptsDisplay = document.getElementById('attempts');
const resetBtn = document.getElementById('reset-btn');
const gameEndMessage = document.getElementById('game-end-message');
const finalMessage = document.getElementById('final-message');
const finalAttempts = document.getElementById('final-attempts');

/**
 * Inicializa el juego: crea las cartas, las mezcla y las renderiza.
 */
function initGame() {
    // 1. Resetear el estado
    gameBoard.innerHTML = "";
    attempts = 0;
    matchedPairs = 0;
    flippedCards = [];
    lockBoard = false;
    attemptsDisplay.textContent = attempts;
    gameEndMessage.classList.add('hidden');
    gameBoard.style.pointerEvents = 'auto'; // Asegura que se pueda hacer clic al inicio

    // 2. Crear el mazo (término y definición para cada par)
    gameCards = [];
    termsData.forEach(item => {
        // Agregar el término
        gameCards.push({
            id: item.id, 
            type: 'term', 
            text: item.term, 
            isFlipped: false, 
            isMatched: false
        });
        // Agregar la definición
        gameCards.push({
            id: item.id, 
            type: 'definition', 
            text: item.definition, 
            isFlipped: false, 
            isMatched: false
        });
    });

    // 3. Mezclar las cartas usando el algoritmo Fisher-Yates (más robusto que Math.random())
    for (let i = gameCards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [gameCards[i], gameCards[j]] = [gameCards[j], gameCards[i]];
    }

    // 4. Renderizar las cartas en el tablero
    gameCards.forEach((cardData, index) => {
        const cardElement = createCardElement(cardData, index);
        gameBoard.appendChild(cardElement);
    });
}

/**
 * Crea el elemento HTML para una carta.
 * @param {Object} cardData - Objeto con los datos de la carta.
 * @param {number} index - Índice de la carta en el array.
 * @returns {HTMLElement} El elemento div de la carta.
 */
function createCardElement(cardData, index) {
    const cardElement = document.createElement('div');
    cardElement.classList.add('card');
    cardElement.dataset.index = index;
    cardElement.dataset.id = cardData.id;
    cardElement.dataset.type = cardData.type;

    const contentElement = document.createElement('div');
    contentElement.classList.add('card-content');
    contentElement.textContent = cardData.text;

    cardElement.appendChild(contentElement);
    cardElement.addEventListener('click', handleCardFlip);
    return cardElement;
}

/**
 * Maneja el evento de clic para voltear una carta.
 * @param {Event} e - Evento de clic.
 */
function handleCardFlip(e) {
    const cardElement = e.currentTarget;
    const index = parseInt(cardElement.dataset.index);
    const cardData = gameCards[index];

    // Condición de salida: tablero bloqueado, carta ya volteada o ya emparejada
    if (lockBoard || cardData.isFlipped || cardData.isMatched) {
        return;
    }

    // Voltear la carta
    cardElement.classList.add('flipped');
    cardData.isFlipped = true;
    flippedCards.push(cardElement);

    if (flippedCards.length === 2) {
        lockBoard = true;
        attempts++;
        attemptsDisplay.textContent = attempts;
        
        // Comprobar si las dos cartas volteadas son un par
        checkMatch();
    }
}

/**
 * Comprueba si las dos cartas volteadas coinciden.
 */
function checkMatch() {
    const [card1, card2] = flippedCards;
    
    // El ID debe coincidir y los tipos deben ser diferentes (término y definición)
    const isMatch = card1.dataset.id === card2.dataset.id && card1.dataset.type !== card2.dataset.type;

    if (isMatch) {
        // Coincidencia: Marcarlas como emparejadas y desbloquear el tablero
        handleMatch(card1, card2);
    } else {
        // No coincidencia: Volver a girarlas después de un breve retraso
        handleMisMatch(card1, card2);
    }
}

/**
 * Maneja el caso de coincidencia (Match).
 * @param {HTMLElement} card1 - Primer elemento de la carta.
 * @param {HTMLElement} card2 - Segundo elemento de la carta.
 */
function handleMatch(card1, card2) {
    // Marcar en el DOM y el estado
    card1.classList.add('matched');
    card2.classList.add('matched');
    
    // Actualizar el estado del juego
    gameCards[card1.dataset.index].isMatched = true;
    gameCards[card2.dataset.index].isMatched = true;

    matchedPairs++;
    
    // Limpiar el estado de volteo y desbloquear
    resetFlippedCards();

    // Comprobar si el juego ha terminado
    if (matchedPairs === termsData.length) {
        setTimeout(endGame, 500);
    }
}

/**
 * Maneja el caso de no coincidencia (MisMatch).
 * @param {HTMLElement} card1 - Primer elemento de la carta.
 * @param {HTMLElement} card2 - Segundo elemento de la carta.
 */
function handleMisMatch(card1, card2) {
    // Esperar 1 segundo antes de voltear de nuevo
    setTimeout(() => {
        // Quitar la clase 'flipped' para ocultar el contenido
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');

        // Actualizar el estado de la carta
        gameCards[card1.dataset.index].isFlipped = false;
        gameCards[card2.dataset.index].isFlipped = false;
        
        // Limpiar el estado de volteo y desbloquear
        resetFlippedCards();
    }, 1000);
}

/**
 * Limpia el array de cartas volteadas y desbloquea el tablero.
 */
function resetFlippedCards() {
    [flippedCards, lockBoard] = [[], false];
}

/**
 * Muestra el mensaje de fin de juego.
 */
function endGame() {
    const finalScore = `¡Felicidades! Completaste el juego en ${attempts} intentos.`;
    
    finalMessage.textContent = "✅ ¡Juego Terminado!";
    finalAttempts.textContent = finalScore;
    gameEndMessage.classList.remove('hidden');

    // Desactivar clics en el tablero al finalizar
    gameBoard.style.pointerEvents = 'none';
}

// -----------------------------------------------------
// Enlazar eventos
// -----------------------------------------------------
resetBtn.addEventListener('click', initGame);

// Iniciar el juego automáticamente al cargar la página
document.addEventListener('DOMContentLoaded', initGame);