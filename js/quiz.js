// ============================================
// QUIZ MANAGER
// Interaktive Quizze mit sofortigem Feedback
// ============================================

class QuizManager {
    constructor(lessonId) {
        this.lessonId = lessonId;
        this.initQuizzes();
    }

    initQuizzes() {
        document.querySelectorAll('.quiz-card').forEach(card => {
            this.setupQuizCard(card);
        });
    }

    setupQuizCard(card) {
        const questionId = card.dataset.question;
        const options = card.querySelectorAll('.quiz-option');
        const feedbackDiv = card.querySelector('.quiz-feedback');
        
        options.forEach(option => {
            option.addEventListener('click', (e) => {
                this.handleAnswer(e, card, options, feedbackDiv, questionId);
            });
        });
    }

    handleAnswer(event, card, options, feedbackDiv, questionId) {
        const clickedOption = event.target;
        const isCorrect = clickedOption.dataset.correct === 'true';
        
        // Disable all options after first click
        options.forEach(opt => {
            opt.style.pointerEvents = 'none';
        });
        
        // Show correct/incorrect styling
        if (isCorrect) {
            clickedOption.classList.add('correct');
            feedbackDiv.innerHTML = '✅ <strong>Richtig!</strong> Sehr gut gemacht!';
            feedbackDiv.classList.add('success');
            feedbackDiv.classList.remove('hidden');
            
            // Save to storage
            storage.saveQuizAnswer(this.lessonId, questionId, true);
            
            // Celebration animation
            this.celebrate(clickedOption);
        } else {
            clickedOption.classList.add('incorrect');
            
            // Show which one was correct
            options.forEach(opt => {
                if (opt.dataset.correct === 'true') {
                    opt.classList.add('correct');
                }
            });
            
            // Get hint from data attribute or show generic message
            const hint = clickedOption.dataset.hint || 'Versuche es nochmal bei einer anderen Aufgabe!';
            feedbackDiv.innerHTML = `❌ <strong>Nicht ganz.</strong> ${hint}`;
            feedbackDiv.classList.add('error');
            feedbackDiv.classList.remove('hidden');
            
            // Save to storage
            storage.saveQuizAnswer(this.lessonId, questionId, false);
        }
        
        // Update overall quiz progress
        this.updateQuizProgress();
    }

    celebrate(element) {
        // Simple confetti effect
        element.style.animation = 'pulse 0.5s';
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    }

    updateQuizProgress() {
        const stats = storage.getQuizStats(this.lessonId);
        const quizProgressElement = document.getElementById('quiz-progress');
        
        if (quizProgressElement && stats.total > 0) {
            quizProgressElement.textContent = `${stats.correct}/${stats.total} richtig (${stats.percentage}%)`;
        }
        
        // Update lesson progress calculation (calls Progress Manager)
        if (typeof progressManager !== 'undefined') {
            progressManager.calculateDetailedProgress(this.lessonId);
        }
        
        // If all quiz questions answered correctly (80%+), show completion
        if (stats.total > 0 && stats.percentage >= 80) {
            this.showCompletionMessage();
        }
    }

    showCompletionMessage() {
        const message = document.createElement('div');
        message.className = 'completion-message';
        message.innerHTML = `
            <div style="background: #D1FAE5; border: 2px solid #10B981; border-radius: 12px; padding: 2rem; margin: 2rem 0; text-align: center;">
                <h3 style="color: #065F46; margin-bottom: 1rem;">🎉 Glückwunsch!</h3>
                <p style="color: #065F46;">Du hast diese Stunde erfolgreich abgeschlossen!</p>
                <a href="../index.html" class="btn btn-primary" style="margin-top: 1rem; display: inline-block;">
                    Zurück zur Übersicht →
                </a>
            </div>
        `;
        
        const quizSection = document.querySelector('.quiz-section');
        if (quizSection && !document.querySelector('.completion-message')) {
            quizSection.appendChild(message);
            message.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    // Reset quiz (for retry)
    resetQuiz() {
        document.querySelectorAll('.quiz-option').forEach(option => {
            option.classList.remove('correct', 'incorrect');
            option.style.pointerEvents = 'auto';
        });
        
        document.querySelectorAll('.quiz-feedback').forEach(feedback => {
            feedback.classList.add('hidden');
        });
    }
}

// Multiple Choice with multiple correct answers
class MultiSelectQuiz {
    constructor(lessonId, questionId, correctAnswers) {
        this.lessonId = lessonId;
        this.questionId = questionId;
        this.correctAnswers = new Set(correctAnswers);
        this.selectedAnswers = new Set();
        this.init();
    }

    init() {
        const container = document.querySelector(`[data-multiselect="${this.questionId}"]`);
        if (!container) return;
        
        const options = container.querySelectorAll('.multiselect-option');
        const submitBtn = container.querySelector('.multiselect-submit');
        const feedbackDiv = container.querySelector('.quiz-feedback');
        
        options.forEach(option => {
            option.addEventListener('click', () => {
                const value = option.dataset.value;
                
                if (this.selectedAnswers.has(value)) {
                    this.selectedAnswers.delete(value);
                    option.classList.remove('selected');
                } else {
                    this.selectedAnswers.add(value);
                    option.classList.add('selected');
                }
            });
        });
        
        submitBtn.addEventListener('click', () => {
            this.checkAnswers(options, feedbackDiv);
        });
    }

    checkAnswers(options, feedbackDiv) {
        const isCorrect = this.setsEqual(this.selectedAnswers, this.correctAnswers);
        
        options.forEach(option => {
            const value = option.dataset.value;
            option.style.pointerEvents = 'none';
            
            if (this.correctAnswers.has(value)) {
                option.classList.add('correct');
            }
            
            if (this.selectedAnswers.has(value) && !this.correctAnswers.has(value)) {
                option.classList.add('incorrect');
            }
        });
        
        if (isCorrect) {
            feedbackDiv.innerHTML = '✅ <strong>Perfekt!</strong> Alle richtigen Antworten ausgewählt!';
            feedbackDiv.classList.add('success');
            storage.saveQuizAnswer(this.lessonId, this.questionId, true);
        } else {
            feedbackDiv.innerHTML = '❌ <strong>Nicht ganz.</strong> Schau dir die grün markierten Antworten an.';
            feedbackDiv.classList.add('error');
            storage.saveQuizAnswer(this.lessonId, this.questionId, false);
        }
        
        feedbackDiv.classList.remove('hidden');
    }

    setsEqual(a, b) {
        if (a.size !== b.size) return false;
        for (let item of a) {
            if (!b.has(item)) return false;
        }
        return true;
    }
}

// Fill-in-the-blank Quiz
class FillBlankQuiz {
    constructor(lessonId, questionId, correctAnswer) {
        this.lessonId = lessonId;
        this.questionId = questionId;
        this.correctAnswer = correctAnswer.toLowerCase().trim();
        this.init();
    }

    init() {
        const container = document.querySelector(`[data-fillblank="${this.questionId}"]`);
        if (!container) return;
        
        const input = container.querySelector('.fillblank-input');
        const submitBtn = container.querySelector('.fillblank-submit');
        const feedbackDiv = container.querySelector('.quiz-feedback');
        
        submitBtn.addEventListener('click', () => {
            this.checkAnswer(input, feedbackDiv);
        });
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.checkAnswer(input, feedbackDiv);
            }
        });
    }

    checkAnswer(input, feedbackDiv) {
        const userAnswer = input.value.toLowerCase().trim();
        const isCorrect = userAnswer === this.correctAnswer;
        
        input.disabled = true;
        
        if (isCorrect) {
            input.style.borderColor = '#10B981';
            input.style.background = '#D1FAE5';
            feedbackDiv.innerHTML = '✅ <strong>Richtig!</strong>';
            feedbackDiv.classList.add('success');
            storage.saveQuizAnswer(this.lessonId, this.questionId, true);
        } else {
            input.style.borderColor = '#EF4444';
            input.style.background = '#FEE2E2';
            feedbackDiv.innerHTML = `❌ <strong>Nicht ganz.</strong> Die richtige Antwort ist: <strong>${this.correctAnswer}</strong>`;
            feedbackDiv.classList.add('error');
            storage.saveQuizAnswer(this.lessonId, this.questionId, false);
        }
        
        feedbackDiv.classList.remove('hidden');
    }
}
