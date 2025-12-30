// ============================================
// PROGRESS MANAGER
// Updates progress bars and statistics
// ============================================

class ProgressManager {
    constructor() {
        this.init();
    }

    init() {
        // Update streak on load
        if (storage) {
            storage.updateStreak();
            this.updateAllProgress();
        }
        
        // Track time spent on page
        this.startTimeTracking();
        
        // Update progress every 5 seconds (for real-time updates)
        setInterval(() => this.updateAllProgress(), 5000);
    }

    updateAllProgress() {
        if (!storage) return;
        
        // Overall progress
        const overallProgress = storage.getOverallProgress();
        const progressBar = document.getElementById('overall-progress');
        const progressText = document.getElementById('progress-percentage');
        
        if (progressBar) {
            progressBar.style.width = overallProgress + '%';
        }
        
        if (progressText) {
            progressText.textContent = overallProgress;
        }
        
        // Completed lessons count
        const completedCount = storage.getCompletedCount();
        const completedLessons = document.getElementById('completed-lessons');
        if (completedLessons) {
            completedLessons.textContent = completedCount;
        }
        
        // Total time
        const data = storage.getData();
        if (data && data.stats) {
            const totalTime = data.stats.totalTimeSpent;
            const totalTimeElement = document.getElementById('total-time');
            if (totalTimeElement) {
                totalTimeElement.textContent = totalTime;
            }
            
            // Streak
            const streakElement = document.getElementById('current-streak');
            if (streakElement) {
                streakElement.textContent = data.stats.streak;
            }
        }
        
        // Update lesson cards
        this.updateLessonCards();
        
        // Update current lesson progress (if on lesson page)
        this.updateCurrentLessonProgress();
    }

    updateLessonCards() {
        if (!storage) return;
        
        const data = storage.getData();
        if (!data || !data.lessons) return;
        
        for (let i = 1; i <= 6; i++) {
            const lesson = data.lessons[i];
            const card = document.querySelector(`[data-lesson="${i}"]`);
            
            if (card && lesson) {
                // Update progress bar
                const progressBar = card.querySelector('.lesson-progress-fill');
                if (progressBar) {
                    progressBar.style.width = lesson.progress + '%';
                }
                
                // Update percentage text
                const percentText = card.querySelector('.lesson-percentage');
                if (percentText) {
                    percentText.textContent = lesson.progress + '%';
                }
                
                // Update completed status
                if (lesson.completed) {
                    card.classList.add('completed');
                } else {
                    card.classList.remove('completed');
                }
                
                // Handle unlock logic
                if (i === 1) {
                    card.classList.remove('locked');
                } else {
                    const prevLesson = data.lessons[i - 1];
                    if (prevLesson && prevLesson.completed) {
                        card.classList.remove('locked');
                    } else {
                        card.classList.add('locked');
                    }
                }
            }
        }
    }

    updateCurrentLessonProgress() {
        // Get lesson ID from URL
        const path = window.location.pathname;
        const match = path.match(/stunde-(\d+)\.html/);
        
        if (!match || !storage) return;
        
        const lessonId = parseInt(match[1]);
        const data = storage.getData();
        
        if (!data || !data.lessons || !data.lessons[lessonId]) return;
        
        const lesson = data.lessons[lessonId];
        
        // Update nav progress
        const navProgress = document.querySelector('.nav-progress');
        if (navProgress) {
            navProgress.textContent = lesson.progress + '%';
        }
        
        // Calculate and display detailed progress
        this.calculateDetailedProgress(lessonId);
    }

    calculateDetailedProgress(lessonId) {
        if (!storage) return;
        
        // Get quiz stats
        const quizStats = storage.getQuizStats(lessonId);
        
        // Get learning goals
        const goalsState = storage.getLearningGoalsState(lessonId);
        const totalGoals = Object.keys(goalsState).length;
        const checkedGoals = Object.values(goalsState).filter(v => v).length;
        
        // Calculate combined progress
        let progress = 0;
        
        // 50% from goals
        if (totalGoals > 0) {
            progress += (checkedGoals / totalGoals) * 50;
        }
        
        // 50% from quiz
        if (quizStats.total > 0) {
            progress += (quizStats.correct / quizStats.total) * 50;
        }
        
        progress = Math.round(progress);
        
        // Update storage
        storage.updateLessonProgress(lessonId, progress);
        
        // Check completion (80% quiz + all goals)
        const quizComplete = quizStats.percentage >= 80;
        const goalsComplete = totalGoals > 0 && checkedGoals === totalGoals;
        
        if (quizComplete && goalsComplete && progress >= 100) {
            storage.completeLesson(lessonId);
            this.showCompletionToast(lessonId);
        }
        
        // Update UI
        this.updateCurrentLessonProgress();
    }

    showCompletionToast(lessonId) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #10B981, #059669);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.3);
            z-index: 10000;
            font-size: 1.1rem;
            animation: slideIn 0.3s ease;
        `;
        
        toast.innerHTML = `
            <strong>🎉 Stunde ${lessonId} abgeschlossen!</strong><br>
            ${lessonId < 6 ? 'Stunde ' + (lessonId + 1) + ' ist jetzt freigeschaltet!' : 'Alle Stunden komplett!'}
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    startTimeTracking() {
        // Track time every minute
        setInterval(() => {
            const path = window.location.pathname;
            const match = path.match(/stunde-(\d+)\.html/);
            
            if (match && storage) {
                const lessonId = parseInt(match[1]);
                storage.addLessonTime(lessonId, 1); // 1 minute
            }
        }, 60000); // Every minute
    }
}

// Initialize on DOM ready
if (typeof storage !== 'undefined') {
    const progressManager = new ProgressManager();
}
