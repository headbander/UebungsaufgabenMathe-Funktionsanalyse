// ============================================
// USER SYSTEM
// Mehrere Benutzer können parallel arbeiten
// ============================================

class UserSystem {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Check if user is already selected
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = savedUser;
            // Initialize storage with current user
            window.storage = new StorageManager(savedUser);
            this.hideUserSelector();
        } else {
            // Initialize with default storage for now
            window.storage = new StorageManager('default');
            this.showUserSelector();
        }
    }

    showUserSelector() {
        // Create user selector modal
        const existing = document.getElementById('user-selector-modal');
        if (existing) return;

        const modal = document.createElement('div');
        modal.id = 'user-selector-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.9);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        modal.innerHTML = `
            <div style="
                background: var(--bg-card);
                border-radius: 16px;
                padding: 3rem;
                max-width: 500px;
                width: 90%;
                text-align: center;
            ">
                <h2 style="margin-bottom: 1rem;">👤 Wer möchte lernen?</h2>
                <p style="color: var(--text-secondary); margin-bottom: 2rem;">
                    Wähle dein Profil oder erstelle ein neues.
                </p>
                
                <div id="user-list" style="margin-bottom: 2rem;">
                    ${this.getUserListHTML()}
                </div>
                
                <div style="border-top: 1px solid var(--border); padding-top: 2rem; margin-top: 2rem;">
                    <h3 style="margin-bottom: 1rem;">Neues Profil erstellen:</h3>
                    <input 
                        type="text" 
                        id="new-user-name" 
                        placeholder="Dein Name" 
                        style="
                            width: 100%;
                            padding: 0.75rem;
                            font-size: 1.1rem;
                            border: 2px solid var(--border);
                            border-radius: 8px;
                            margin-bottom: 1rem;
                        "
                        onkeypress="if(event.key==='Enter') userSystem.createUser()"
                    >
                    <button 
                        class="btn btn-primary" 
                        onclick="userSystem.createUser()"
                        style="width: 100%; font-size: 1.1rem;"
                    >
                        Profil erstellen 🚀
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        document.getElementById('new-user-name').focus();
    }

    hideUserSelector() {
        const modal = document.getElementById('user-selector-modal');
        if (modal) {
            modal.remove();
        }
    }

    getUserListHTML() {
        const users = this.getAllUsers();
        
        if (users.length === 0) {
            return '<p style="color: var(--text-secondary); font-style: italic;">Noch keine Profile vorhanden.</p>';
        }

        return users.map(user => `
            <button 
                class="user-profile-btn" 
                onclick="userSystem.selectUser('${user}')"
                style="
                    width: 100%;
                    padding: 1rem;
                    margin-bottom: 0.5rem;
                    background: var(--bg);
                    border: 2px solid var(--border);
                    border-radius: 8px;
                    font-size: 1.1rem;
                    cursor: pointer;
                    transition: all 0.2s;
                "
                onmouseover="this.style.borderColor='var(--primary)'"
                onmouseout="this.style.borderColor='var(--border)'"
            >
                👤 ${user}
            </button>
        `).join('');
    }

    getAllUsers() {
        const usersData = localStorage.getItem('appUsers');
        return usersData ? JSON.parse(usersData) : [];
    }

    createUser() {
        const nameInput = document.getElementById('new-user-name');
        const name = nameInput.value.trim();

        if (!name) {
            alert('Bitte gib einen Namen ein!');
            return;
        }

        const users = this.getAllUsers();
        
        if (users.includes(name)) {
            alert('Dieser Name existiert bereits!');
            return;
        }

        users.push(name);
        localStorage.setItem('appUsers', JSON.stringify(users));

        this.selectUser(name);
    }

    selectUser(username) {
        this.currentUser = username;
        localStorage.setItem('currentUser', username);
        
        // Switch storage context
        window.storage = new StorageManager(username);
        
        this.hideUserSelector();
        
        // Reload page to refresh data
        window.location.reload();
    }

    switchUser() {
        localStorage.removeItem('currentUser');
        this.currentUser = null;
        this.showUserSelector();
    }

    getCurrentUserName() {
        return this.currentUser || 'Gast';
    }

    deleteUser(username) {
        if (!confirm(`Möchtest du das Profil "${username}" wirklich löschen?`)) {
            return;
        }

        // Remove from users list
        let users = this.getAllUsers();
        users = users.filter(u => u !== username);
        localStorage.setItem('appUsers', JSON.stringify(users));

        // Remove user data
        localStorage.removeItem(`lernplattform_${username}`);

        // If current user was deleted, show selector
        if (this.currentUser === username) {
            this.switchUser();
        }

        alert('Profil gelöscht!');
    }
}

// Global instance
const userSystem = new UserSystem();

// Ensure storage always exists (fallback to default if no user selected yet)
if (!window.storage) {
    window.storage = new StorageManager('default');
}
