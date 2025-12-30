// ============================================
// FLASHCARD MANAGER
// Spaced Repetition System (Leitner)
// ============================================

class FlashcardManager {
    constructor() {
        this.currentCard = null;
        this.reviewQueue = [];
        this.init();
    }

    init() {
        this.loadDefaultCards();
        this.updateReviewQueue();
    }

    loadDefaultCards() {
        // Check if we already have cards
        const cards = storage.getFlashcards();
        
        if (cards.length === 0) {
            // Add default cards for Ableitungsregeln
            const defaultCards = [
                { front: 'f(x) = x²', back: "f'(x) = 2x" },
                { front: 'f(x) = x³', back: "f'(x) = 3x²" },
                { front: 'f(x) = x⁴', back: "f'(x) = 4x³" },
                { front: 'f(x) = x⁵', back: "f'(x) = 5x⁴" },
                { front: 'f(x) = 3x²', back: "f'(x) = 6x" },
                { front: 'f(x) = 5x³', back: "f'(x) = 15x²" },
                { front: 'f(x) = x² + x', back: "f'(x) = 2x + 1" },
                { front: 'f(x) = x³ - 2x', back: "f'(x) = 3x² - 2" },
                { front: 'f(x) = 2x³ + 4x² - 5', back: "f'(x) = 6x² + 8x" },
                { front: 'f(x) = x⁴ - 3x² + 7', back: "f'(x) = 4x³ - 6x" },
                { front: 'f(x) = 7', back: "f'(x) = 0" },
                { front: 'f(x) = -x²', back: "f'(x) = -2x" },
                { front: 'f(x) = ½x⁴', back: "f'(x) = 2x³" },
                { front: 'f(x) = x', back: "f'(x) = 1" },
                { front: 'Potenzregel: xⁿ → ?', back: 'n·xⁿ⁻¹' }
            ];
            
            defaultCards.forEach(card => {
                storage.addFlashcard(card.front, card.back);
            });
        }
    }

    updateReviewQueue() {
        const allCards = storage.getFlashcards();
        const now = new Date();
        
        // Filter cards that are due for review
        this.reviewQueue = allCards.filter(card => {
            const nextReview = new Date(card.nextReview);
            return nextReview <= now;
        });
        
        // Shuffle queue
        this.reviewQueue = this.shuffleArray(this.reviewQueue);
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    openFlashcardModal() {
        this.updateReviewQueue();
        
        if (this.reviewQueue.length === 0) {
            alert('🎉 Super! Alle Karten sind aktuell. Komm morgen wieder!');
            return;
        }
        
        this.currentCard = this.reviewQueue[0];
        this.showModal();
    }

    showModal() {
        // Remove existing modal if any
        const existing = document.getElementById('flashcard-modal');
        if (existing) {
            existing.remove();
        }
        
        // Create modal
        const modal = document.createElement('div');
        modal.id = 'flashcard-modal';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="flashcardManager.closeModal()"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2>🎴 Flash-Cards</h2>
                    <button class="modal-close" onclick="flashcardManager.closeModal()">✕</button>
                </div>
                <div class="modal-body">
                    <div class="flashcard-container">
                        <div class="flashcard" id="flashcard" onclick="flashcardManager.flipCard()">
                            <div class="flashcard-front">
                                <div class="flashcard-label">Frage:</div>
                                <div class="flashcard-content">${this.currentCard.front}</div>
                                <div class="flashcard-hint">👆 Klicken zum Umdrehen</div>
                            </div>
                            <div class="flashcard-back hidden">
                                <div class="flashcard-label">Antwort:</div>
                                <div class="flashcard-content">${this.currentCard.back}</div>
                            </div>
                        </div>
                    </div>
                    <div class="flashcard-progress">
                        Karte ${this.reviewQueue.indexOf(this.currentCard) + 1} von ${this.reviewQueue.length}
                    </div>
                    <div class="flashcard-buttons hidden" id="flashcard-buttons">
                        <button class="btn btn-error" onclick="flashcardManager.answerCard(false)">
                            ❌ Falsch
                        </button>
                        <button class="btn btn-success" onclick="flashcardManager.answerCard(true)">
                            ✅ Richtig
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Add styles
        this.addModalStyles();
    }

    flipCard() {
        const front = document.querySelector('.flashcard-front');
        const back = document.querySelector('.flashcard-back');
        const buttons = document.getElementById('flashcard-buttons');
        
        if (front && back) {
            front.classList.toggle('hidden');
            back.classList.toggle('hidden');
            
            // Show buttons when card is flipped
            if (back.classList.contains('hidden')) {
                buttons.classList.add('hidden');
            } else {
                buttons.classList.remove('hidden');
            }
        }
    }

    answerCard(correct) {
        // Update card in storage
        storage.updateFlashcard(this.currentCard.id, correct);
        
        // Remove current card from queue
        this.reviewQueue.shift();
        
        // Show next card or close
        if (this.reviewQueue.length > 0) {
            this.currentCard = this.reviewQueue[0];
            this.updateModalCard();
        } else {
            this.closeModal();
            alert('🎉 Toll! Du hast alle Karten für heute durchgearbeitet!');
        }
    }

    updateModalCard() {
        const flashcard = document.getElementById('flashcard');
        flashcard.innerHTML = `
            <div class="flashcard-front">
                <div class="flashcard-label">Frage:</div>
                <div class="flashcard-content">${this.currentCard.front}</div>
                <div class="flashcard-hint">👆 Klicken zum Umdrehen</div>
            </div>
            <div class="flashcard-back hidden">
                <div class="flashcard-label">Antwort:</div>
                <div class="flashcard-content">${this.currentCard.back}</div>
            </div>
        `;
        
        document.querySelector('.flashcard-progress').textContent = 
            `Karte ${this.reviewQueue.indexOf(this.currentCard) + 1} von ${this.reviewQueue.length}`;
        
        document.getElementById('flashcard-buttons').classList.add('hidden');
    }

    closeModal() {
        const modal = document.getElementById('flashcard-modal');
        if (modal) {
            modal.remove();
        }
    }

    addModalStyles() {
        if (document.getElementById('flashcard-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'flashcard-styles';
        style.textContent = `
            .modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.7);
                z-index: 1000;
            }
            
            .modal-content {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: var(--bg-card);
                border-radius: 16px;
                padding: 2rem;
                max-width: 600px;
                width: 90%;
                max-height: 90vh;
                overflow-y: auto;
                z-index: 1001;
                box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
            }
            
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
            }
            
            .modal-header h2 {
                margin: 0;
            }
            
            .modal-close {
                background: none;
                border: none;
                font-size: 2rem;
                cursor: pointer;
                color: var(--text-secondary);
                line-height: 1;
            }
            
            .modal-close:hover {
                color: var(--error);
            }
            
            .flashcard-container {
                perspective: 1000px;
                margin-bottom: 1.5rem;
            }
            
            .flashcard {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 16px;
                padding: 3rem 2rem;
                min-height: 300px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: transform 0.3s ease;
                color: white;
                text-align: center;
            }
            
            .flashcard:hover {
                transform: scale(1.02);
            }
            
            .flashcard-label {
                font-size: 0.875rem;
                text-transform: uppercase;
                letter-spacing: 0.1em;
                opacity: 0.8;
                margin-bottom: 1rem;
            }
            
            .flashcard-content {
                font-size: 2rem;
                font-weight: 700;
                font-family: 'Courier New', monospace;
            }
            
            .flashcard-hint {
                margin-top: 2rem;
                font-size: 0.875rem;
                opacity: 0.7;
            }
            
            .flashcard-progress {
                text-align: center;
                color: var(--text-secondary);
                margin-bottom: 1.5rem;
            }
            
            .flashcard-buttons {
                display: flex;
                gap: 1rem;
            }
            
            .flashcard-buttons .btn {
                flex: 1;
                font-size: 1.1rem;
            }
            
            .btn-error {
                background: var(--error);
                color: white;
            }
            
            .btn-error:hover {
                background: #DC2626;
            }
            
            .btn-success {
                background: var(--success);
                color: white;
            }
            
            .btn-success:hover {
                background: #059669;
            }
        `;
        
        document.head.appendChild(style);
    }
}

// Global instance
const flashcardManager = new FlashcardManager();

// Global function to open flashcards
function openFlashcards() {
    flashcardManager.openFlashcardModal();
}
