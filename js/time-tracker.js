// ============================================
// VERBESSERTE ZEITERFASSUNG
// Nutzt Page Visibility API
// ============================================

class TimeTracker {
    constructor() {
        this.isActive = true;
        this.lastActivity = Date.now();
        this.sessionStart = Date.now();
        this.init();
    }

    init() {
        // Page Visibility API
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pause();
            } else {
                this.resume();
            }
        });

        // Activity tracking (mouse, keyboard, touch)
        ['mousemove', 'keypress', 'click', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, () => {
                this.lastActivity = Date.now();
            });
        });

        // Check every minute if user is still active
        setInterval(() => this.checkActivity(), 60000);
    }

    pause() {
        if (!this.isActive) return;
        
        this.isActive = false;
        const sessionTime = Math.floor((Date.now() - this.sessionStart) / 1000);
        
        // Save session time
        const lessonId = this.getCurrentLessonId();
        if (lessonId) {
            storage.addLessonTime(lessonId, sessionTime);
        }
        
        console.log(`⏸️ Pause - Session: ${sessionTime}s`);
    }

    resume() {
        if (this.isActive) return;
        
        this.isActive = true;
        this.sessionStart = Date.now();
        this.lastActivity = Date.now();
        
        console.log('▶️ Resume');
    }

    checkActivity() {
        const inactiveDuration = Date.now() - this.lastActivity;
        const INACTIVE_THRESHOLD = 5 * 60 * 1000; // 5 minutes
        
        if (inactiveDuration > INACTIVE_THRESHOLD && this.isActive) {
            this.pause();
        }
    }

    getCurrentLessonId() {
        const path = window.location.pathname;
        const match = path.match(/stunde-(\d+)\.html/);
        return match ? parseInt(match[1]) : null;
    }

    getSessionTime() {
        if (!this.isActive) return 0;
        return Math.floor((Date.now() - this.sessionStart) / 1000);
    }
}

// Global instance
const timeTracker = new TimeTracker();
