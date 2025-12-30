// ============================================
// MAIN SCRIPT
// Global functions and initialization
// ============================================

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Wait for storage to be initialized
    if (!window.storage) {
        console.log('Waiting for storage initialization...');
        setTimeout(initializeApp, 100);
        return;
    }
    
    // Apply dark mode if enabled
    if (storage.getDarkMode()) {
        document.documentElement.setAttribute('data-theme', 'dark');
        updateDarkModeStatus();
    }
    
    // Initialize progress display
    if (typeof progressManager !== 'undefined') {
        progressManager.updateAllProgress();
    }
    
    // Setup learning goal checkboxes
    setupLearningGoals();
    
    // Add smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ============================================
// DARK MODE
// ============================================

function toggleDarkMode() {
    const isDark = storage.getDarkMode();
    storage.setDarkMode(!isDark);
    updateDarkModeStatus();
}

function updateDarkModeStatus() {
    const statusElement = document.getElementById('dark-mode-status');
    if (statusElement) {
        statusElement.textContent = storage.getDarkMode() ? 'Deaktivieren' : 'Aktivieren';
    }
}

// ============================================
// SPEED CHALLENGE
// ============================================

function openSpeedChallenge() {
    // Remove existing modal if any
    const existing = document.getElementById('speed-modal');
    if (existing) {
        existing.remove();
    }
    
    // Create modal
    const modal = document.createElement('div');
    modal.id = 'speed-modal';
    modal.innerHTML = `
        <div class="modal-overlay" onclick="closeSpeedChallenge()"></div>
        <div class="modal-content">
            <div class="modal-header">
                <h2>⚡ Speed-Challenge</h2>
                <button class="modal-close" onclick="closeSpeedChallenge()">✕</button>
            </div>
            <div class="modal-body">
                <div id="speed-start-screen">
                    <p style="font-size: 1.2rem; margin-bottom: 2rem;">
                        Löse <strong>10 Ableitungsaufgaben</strong> so schnell wie möglich!
                    </p>
                    <p style="color: var(--text-secondary); margin-bottom: 2rem;">
                        ⏱️ Zeit läuft mit • ✓ Jede Antwort zählt • 🏆 Versuche unter 5 Minuten!
                    </p>
                    <button class="btn btn-primary" onclick="startSpeedChallenge()" style="font-size: 1.2rem;">
                        Challenge starten! 🚀
                    </button>
                </div>
                <div id="speed-challenge-screen" class="hidden">
                    <div class="speed-timer" id="speed-timer">00:00</div>
                    <div class="speed-progress" id="speed-progress">Frage 0/10</div>
                    <div id="speed-question-container"></div>
                </div>
                <div id="speed-results-screen" class="hidden">
                    <h3>🎉 Challenge abgeschlossen!</h3>
                    <div class="speed-stats">
                        <div class="stat">
                            <span class="stat-value" id="speed-time-result">0:00</span>
                            <span class="stat-label">Zeit</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value" id="speed-correct-result">0</span>
                            <span class="stat-label">Richtig</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value" id="speed-score-result">0</span>
                            <span class="stat-label">Punkte</span>
                        </div>
                    </div>
                    <button class="btn btn-primary" onclick="startSpeedChallenge()">
                        Nochmal! 🔄
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function closeSpeedChallenge() {
    const modal = document.getElementById('speed-modal');
    if (modal) {
        modal.remove();
    }
    
    if (window.speedChallengeTimer) {
        clearInterval(window.speedChallengeTimer);
    }
}

function startSpeedChallenge() {
    // Hide start screen, show challenge screen
    document.getElementById('speed-start-screen').classList.add('hidden');
    document.getElementById('speed-challenge-screen').classList.remove('hidden');
    document.getElementById('speed-results-screen').classList.add('hidden');
    
    // Generate 10 random questions
    const questions = generateSpeedQuestions(10);
    
    // Initialize challenge state
    window.speedChallengeState = {
        questions: questions,
        currentQuestion: 0,
        correctAnswers: 0,
        startTime: Date.now(),
        answers: []
    };
    
    // Start timer
    startSpeedTimer();
    
    // Show first question
    showNextSpeedQuestion();
}

function generateSpeedQuestions(count) {
    const questions = [];
    const templates = [
        { f: 'x²', fp: '2x', coef: false },
        { f: 'x³', fp: '3x²', coef: false },
        { f: 'x⁴', fp: '4x³', coef: false },
        { f: 'x⁵', fp: '5x⁴', coef: false },
        { f: 'x²', fp: 'cx', coef: true },
        { f: 'x³', fp: 'cx²', coef: true },
        { f: 'x² + x', fp: '2x + 1', coef: false },
        { f: 'x³ - x', fp: '3x² - 1', coef: false }
    ];
    
    for (let i = 0; i < count; i++) {
        const template = templates[Math.floor(Math.random() * templates.length)];
        
        if (template.coef) {
            const c = Math.floor(Math.random() * 9) + 2;
            questions.push({
                function: `${c}${template.f}`,
                answer: template.fp.replace('c', 2 * c)
            });
        } else {
            questions.push({
                function: template.f,
                answer: template.fp
            });
        }
    }
    
    return questions;
}

function showNextSpeedQuestion() {
    const state = window.speedChallengeState;
    const question = state.questions[state.currentQuestion];
    
    document.getElementById('speed-progress').textContent = 
        `Frage ${state.currentQuestion + 1}/10`;
    
    document.getElementById('speed-question-container').innerHTML = `
        <div class="speed-question">
            <p style="font-size: 1.5rem; margin-bottom: 1rem;">
                Leite ab: <strong>f(x) = ${question.function}</strong>
            </p>
            <div style="margin-bottom: 1rem;">
                <span>f'(x) = </span>
                <input type="text" id="speed-answer-input" 
                       placeholder="Deine Antwort" 
                       style="padding: 0.75rem; font-size: 1.2rem; border: 2px solid var(--border); border-radius: 8px; width: 200px;"
                       onkeypress="if(event.key === 'Enter') submitSpeedAnswer()">
            </div>
            <button class="btn btn-primary" onclick="submitSpeedAnswer()">
                Antwort absenden →
            </button>
            <div id="speed-feedback" style="margin-top: 1rem;"></div>
        </div>
    `;
    
    document.getElementById('speed-answer-input').focus();
}

function submitSpeedAnswer() {
    const state = window.speedChallengeState;
    const question = state.questions[state.currentQuestion];
    const input = document.getElementById('speed-answer-input');
    const submitBtn = document.querySelector('#speed-question-container button');
    
    // Disable input and button during feedback
    if (input) input.disabled = true;
    if (submitBtn) submitBtn.disabled = true;
    
    let userAnswer = input.value.trim().toLowerCase();
    const correctAnswer = question.answer.toLowerCase();
    
    // Normalize input: Convert x^4 to x⁴, x^2 to x², etc.
    userAnswer = normalizeAnswer(userAnswer);
    const normalizedCorrect = normalizeAnswer(correctAnswer);
    
    const isCorrect = userAnswer === normalizedCorrect || 
                     userAnswer.replace(/\s+/g, '') === normalizedCorrect.replace(/\s+/g, '');
    
    if (isCorrect) {
        state.correctAnswers++;
    }
    
    state.answers.push({ question: question.function, userAnswer, correctAnswer, isCorrect });
    state.currentQuestion++;
    
    // Show clear feedback with styling
    const feedback = document.getElementById('speed-feedback');
    if (isCorrect) {
        feedback.innerHTML = `
            <div style="background: #DEF7EC; border: 2px solid #10B981; border-radius: 8px; padding: 1rem; margin-top: 1rem;">
                <span style="color: #047857; font-weight: bold; font-size: 1.2rem;">✓ Richtig!</span>
            </div>
        `;
    } else {
        feedback.innerHTML = `
            <div style="background: #FEE2E2; border: 2px solid #EF4444; border-radius: 8px; padding: 1rem; margin-top: 1rem;">
                <span style="color: #DC2626; font-weight: bold; font-size: 1.2rem;">✗ Falsch!</span><br>
                <span style="color: #991B1B; margin-top: 0.5rem; display: inline-block;">
                    Richtig wäre: <strong>${question.answer}</strong>
                </span>
            </div>
        `;
    }
    
    // Wait longer before next question (1.5 seconds instead of 0.8)
    setTimeout(() => {
        if (state.currentQuestion < 10) {
            showNextSpeedQuestion();
        } else {
            finishSpeedChallenge();
        }
    }, 1500);
}

function normalizeAnswer(answer) {
    // Convert ^ notation to unicode superscripts
    // x^2 → x², x^3 → x³, x^4 → x⁴, etc.
    answer = answer.replace(/\^0/g, '⁰');
    answer = answer.replace(/\^1/g, '¹');
    answer = answer.replace(/\^2/g, '²');
    answer = answer.replace(/\^3/g, '³');
    answer = answer.replace(/\^4/g, '⁴');
    answer = answer.replace(/\^5/g, '⁵');
    answer = answer.replace(/\^6/g, '⁶');
    answer = answer.replace(/\^7/g, '⁷');
    answer = answer.replace(/\^8/g, '⁸');
    answer = answer.replace(/\^9/g, '⁹');
    answer = answer.replace(/\^10/g, '¹⁰');
    
    // Accept * or · as multiplication (convert to nothing for comparison)
    answer = answer.replace(/\*/g, '');
    answer = answer.replace(/·/g, '');
    
    // Remove all whitespace for comparison
    return answer.replace(/\s+/g, '').toLowerCase();
}

function startSpeedTimer() {
    const timerElement = document.getElementById('speed-timer');
    
    window.speedChallengeTimer = setInterval(() => {
        const elapsed = Date.now() - window.speedChallengeState.startTime;
        const minutes = Math.floor(elapsed / 60000);
        const seconds = Math.floor((elapsed % 60000) / 1000);
        timerElement.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, 100);
}

function finishSpeedChallenge() {
    clearInterval(window.speedChallengeTimer);
    
    const state = window.speedChallengeState;
    const elapsed = Date.now() - state.startTime;
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    
    // Calculate score
    const timeBonus = Math.max(0, 300 - Math.floor(elapsed / 1000)); // Max 300 bonus points for under 5 min
    const correctBonus = state.correctAnswers * 100;
    const totalScore = correctBonus + timeBonus;
    
    // Show results
    document.getElementById('speed-challenge-screen').classList.add('hidden');
    document.getElementById('speed-results-screen').classList.remove('hidden');
    
    document.getElementById('speed-time-result').textContent = 
        `${minutes}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('speed-correct-result').textContent = `${state.correctAnswers}/10`;
    document.getElementById('speed-score-result').textContent = totalScore;
}

// ============================================
// LEARNING GOALS
// ============================================

function setupLearningGoals() {
    const checkboxes = document.querySelectorAll('.checklist input[type="checkbox"]');
    
    checkboxes.forEach((checkbox, index) => {
        const lessonId = progressManager?.getCurrentLessonId();
        if (!lessonId) return;
        
        const goalId = `goal_${index}`;
        checkbox.id = goalId;
        
        // Restore state
        const goalsState = storage.getLearningGoalsState(lessonId);
        if (goalsState[goalId]) {
            checkbox.checked = true;
        }
        
        // Add change listener
        checkbox.addEventListener('change', () => {
            storage.toggleLearningGoal(lessonId, goalId);
            progressManager.calculateLessonProgress();
        });
    });
}

// ============================================
// RESET PROGRESS
// ============================================

function resetProgress() {
    storage.resetProgress();
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatTime(minutes) {
    if (minutes < 60) {
        return `${minutes} Min.`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}min`;
}

// ============================================
// PWA SERVICE WORKER REGISTRATION
// ============================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => {
                console.log('✓ Service Worker registered:', registration);
            })
            .catch(error => {
                console.log('Service Worker not available (optional):', error.message);
            });
    });
}

// ============================================
// INSTALL PROMPT (PWA)
// ============================================

let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    
    // Show custom install button (optional)
    const installBtn = document.getElementById('install-app-btn');
    if (installBtn) {
        installBtn.style.display = 'block';
        installBtn.addEventListener('click', () => {
            deferredPrompt.prompt();
            deferredPrompt.userChoice.then((choiceResult) => {
                if (choiceResult.outcome === 'accepted') {
                    console.log('User accepted the install prompt');
                }
                deferredPrompt = null;
            });
        });
    }
});
