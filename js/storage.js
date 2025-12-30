// ============================================
// STORAGE MANAGER
// Verwaltet localStorage für Fortschritt, Einstellungen, etc.
// ============================================

class StorageManager {
    constructor(username = 'default') {
        this.username = username;
        this.STORAGE_KEY = `mathe_lernplattform_${username}`;
        this.initStorage();
    }

    // Initialisiere Storage mit Default-Werten
    initStorage() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            const defaultData = {
                version: '1.0',
                startDate: new Date().toISOString(),
                lessons: {
                    1: { completed: false, progress: 0, timeSpent: 0, lastAccess: null },
                    2: { completed: false, progress: 0, timeSpent: 0, lastAccess: null },
                    3: { completed: false, progress: 0, timeSpent: 0, lastAccess: null },
                    4: { completed: false, progress: 0, timeSpent: 0, lastAccess: null },
                    5: { completed: false, progress: 0, timeSpent: 0, lastAccess: null },
                    6: { completed: false, progress: 0, timeSpent: 0, lastAccess: null }
                },
                quiz: {},
                exercises: {},
                flashcards: {
                    cards: [],
                    lastReview: null
                },
                settings: {
                    darkMode: false,
                    animationSpeed: 'normal'
                },
                stats: {
                    totalTimeSpent: 0,
                    streak: 0,
                    lastLoginDate: new Date().toISOString().split('T')[0]
                }
            };
            
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(defaultData));
        }
    }

    // Hole alle Daten
    getData() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : null;
    }

    // Speichere alle Daten
    saveData(data) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    }

    // Update Lesson Progress
    updateLessonProgress(lessonId, progress) {
        const data = this.getData();
        data.lessons[lessonId].progress = progress;
        data.lessons[lessonId].lastAccess = new Date().toISOString();
        this.saveData(data);
    }

    // Mark Lesson as Completed
    completLesson(lessonId) {
        const data = this.getData();
        data.lessons[lessonId].completed = true;
        data.lessons[lessonId].progress = 100;
        this.saveData(data);
    }

    // Add Time to Lesson
    addLessonTime(lessonId, minutes) {
        const data = this.getData();
        data.lessons[lessonId].timeSpent += minutes;
        data.stats.totalTimeSpent += minutes;
        this.saveData(data);
    }

    // Quiz Answer
    saveQuizAnswer(lessonId, questionId, isCorrect) {
        const data = this.getData();
        const key = `${lessonId}_${questionId}`;
        
        if (!data.quiz[key]) {
            data.quiz[key] = {
                attempts: 0,
                correct: false,
                firstTry: null
            };
        }
        
        data.quiz[key].attempts++;
        
        if (isCorrect && data.quiz[key].firstTry === null) {
            data.quiz[key].firstTry = data.quiz[key].attempts === 1;
        }
        
        if (isCorrect) {
            data.quiz[key].correct = true;
        }
        
        this.saveData(data);
    }

    // Get Quiz Stats for Lesson
    getQuizStats(lessonId) {
        const data = this.getData();
        const quizKeys = Object.keys(data.quiz).filter(key => key.startsWith(`${lessonId}_`));
        
        const total = quizKeys.length;
        const correct = quizKeys.filter(key => data.quiz[key].correct).length;
        
        return { total, correct, percentage: total > 0 ? (correct / total * 100).toFixed(0) : 0 };
    }

    // Learning Goals Checklist
    toggleLearningGoal(lessonId, goalId) {
        const data = this.getData();
        const key = `goals_${lessonId}`;
        
        if (!data.exercises[key]) {
            data.exercises[key] = {};
        }
        
        data.exercises[key][goalId] = !data.exercises[key][goalId];
        this.saveData(data);
        
        // Update lesson progress based on checked goals
        this.updateLessonProgressFromGoals(lessonId);
    }

    // Get Learning Goals State
    getLearningGoalsState(lessonId) {
        const data = this.getData();
        const key = `goals_${lessonId}`;
        return data.exercises[key] || {};
    }

    // Update Progress from Goals
    updateLessonProgressFromGoals(lessonId) {
        const data = this.getData();
        const key = `goals_${lessonId}`;
        const goals = data.exercises[key] || {};
        const totalGoals = Object.keys(goals).length;
        const checkedGoals = Object.values(goals).filter(v => v).length;
        
        if (totalGoals > 0) {
            const progress = Math.round((checkedGoals / totalGoals) * 100);
            this.updateLessonProgress(lessonId, Math.min(progress, 95)); // Max 95% until quiz done
        }
    }

    // Update Streak
    updateStreak() {
        const data = this.getData();
        const today = new Date().toISOString().split('T')[0];
        const lastLogin = data.stats.lastLoginDate;
        
        // Calculate days difference
        const lastDate = new Date(lastLogin);
        const todayDate = new Date(today);
        const diffTime = todayDate - lastDate;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
            // Same day, no change
            return data.stats.streak;
        } else if (diffDays === 1) {
            // Next day, increment streak
            data.stats.streak++;
        } else {
            // Streak broken, reset to 1
            data.stats.streak = 1;
        }
        
        data.stats.lastLoginDate = today;
        this.saveData(data);
        
        return data.stats.streak;
    }

    // Get Overall Progress
    getOverallProgress() {
        const data = this.getData();
        const lessons = Object.values(data.lessons);
        const totalProgress = lessons.reduce((sum, lesson) => sum + lesson.progress, 0);
        return Math.round(totalProgress / lessons.length);
    }

    // Get Completed Lessons Count
    getCompletedCount() {
        const data = this.getData();
        return Object.values(data.lessons).filter(l => l.completed).length;
    }

    // Dark Mode
    setDarkMode(enabled) {
        const data = this.getData();
        data.settings.darkMode = enabled;
        this.saveData(data);
        
        if (enabled) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
    }

    getDarkMode() {
        const data = this.getData();
        return data.settings.darkMode;
    }

    // Flashcard Management
    addFlashcard(front, back) {
        const data = this.getData();
        data.flashcards.cards.push({
            id: Date.now(),
            front,
            back,
            box: 1, // Leitner System: 1-5
            nextReview: new Date().toISOString(),
            correctCount: 0,
            incorrectCount: 0
        });
        this.saveData(data);
    }

    getFlashcards() {
        const data = this.getData();
        return data.flashcards.cards;
    }

    updateFlashcard(id, correct) {
        const data = this.getData();
        const card = data.flashcards.cards.find(c => c.id === id);
        
        if (card) {
            if (correct) {
                card.correctCount++;
                card.box = Math.min(5, card.box + 1);
                // Next review in 2^box days
                const daysUntilReview = Math.pow(2, card.box);
                const nextReview = new Date();
                nextReview.setDate(nextReview.getDate() + daysUntilReview);
                card.nextReview = nextReview.toISOString();
            } else {
                card.incorrectCount++;
                card.box = 1;
                card.nextReview = new Date().toISOString(); // Review immediately
            }
            
            this.saveData(data);
        }
    }

    // Reset Progress
    resetProgress() {
        if (confirm('Wirklich den gesamten Fortschritt zurücksetzen? Dies kann nicht rückgängig gemacht werden.')) {
            localStorage.removeItem(this.STORAGE_KEY);
            this.initStorage();
            window.location.reload();
        }
    }

    // Export Data
    exportData() {
        const data = this.getData();
        const dataStr = JSON.stringify(data, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `lernfortschritt_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        
        URL.revokeObjectURL(url);
    }

    // Import Data
    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
                alert('Fortschritt erfolgreich importiert!');
                window.location.reload();
            } catch (error) {
                alert('Fehler beim Importieren der Datei.');
            }
        };
        reader.readAsText(file);
    }
}

// Global instance - wird von user-system.js initialisiert
let storage;
