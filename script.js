document.addEventListener('DOMContentLoaded', () => {
    const noteForm = document.getElementById('note-form');
    const noteTitleInput = document.getElementById('note-title');
    const noteContentInput = document.getElementById('note-content');
    const notesGrid = document.getElementById('notes-grid');

    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    const editNoteId = document.getElementById('edit-note-id');
    const editNoteTitle = document.getElementById('edit-note-title');
    const editNoteContent = document.getElementById('edit-note-content');
    const closeModalBtn = document.getElementById('close-modal');

    // Load notes from LocalStorage
    let notes = JSON.parse(localStorage.getItem('aura_notes')) || [];

    // Save to LocalStorage
    const saveNotes = () => {
        localStorage.setItem('aura_notes', JSON.stringify(notes));
    };

    // Format Date
    const formatDate = (dateString) => {
        const options = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString('ko-KR', options);
    };

    // Escape HTML to prevent XSS
    const escapeHTML = (str) => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    };

    // Render Notes
    const renderNotes = () => {
        notesGrid.innerHTML = '';
        
        if (notes.length === 0) {
            notesGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; color: var(--text-secondary);">
                    <i class="fa-regular fa-folder-open" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p>아직 메모가 없습니다. 첫 번째 메모를 작성해보세요!</p>
                </div>
            `;
            return;
        }

        notes.forEach((note, index) => {
            const delay = index * 0.05; // Staggered animation
            const noteEl = document.createElement('div');
            noteEl.className = 'note-card glass-panel';
            noteEl.style.animation = `fadeUp 0.5s ease-out ${delay}s both`;
            noteEl.innerHTML = `
                <div class="note-header">
                    <h3 class="note-title">${escapeHTML(note.title)}</h3>
                    <div class="note-actions">
                        <button class="icon-btn edit" onclick="openEditModal('${note.id}')" title="수정">
                            <i class="fa-solid fa-pen"></i>
                        </button>
                        <button class="icon-btn delete" onclick="deleteNote('${note.id}')" title="삭제">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
                <div class="note-content">${escapeHTML(note.content)}</div>
                <div class="note-footer">
                    <span>${formatDate(note.createdAt)}</span>
                    ${note.updatedAt ? `<span><i class="fa-solid fa-pen-clip"></i> ${formatDate(note.updatedAt)}</span>` : ''}
                </div>
            `;
            notesGrid.appendChild(noteEl);
        });
    };

    // Add Note
    noteForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = noteTitleInput.value.trim();
        const content = noteContentInput.value.trim();
        
        if (!title || !content) return;

        const newNote = {
            id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
            title,
            content,
            createdAt: new Date().toISOString()
        };

        notes.unshift(newNote);
        saveNotes();
        
        // Reset and Focus
        noteForm.reset();
        noteTitleInput.focus();
        
        renderNotes();
    });

    // Delete Note
    window.deleteNote = (id) => {
        const confirmDelete = confirm('이 메모를 정말 삭제하시겠습니까?');
        if (confirmDelete) {
            notes = notes.filter(note => note.id !== id);
            saveNotes();
            renderNotes();
        }
    };

    // Open Edit Modal
    window.openEditModal = (id) => {
        const note = notes.find(n => n.id === id);
        if (note) {
            editNoteId.value = note.id;
            editNoteTitle.value = note.title;
            editNoteContent.value = note.content;
            editModal.classList.add('active');
            editNoteTitle.focus();
        }
    };

    // Close Edit Modal
    const closeModal = () => {
        editModal.classList.remove('active');
    };

    closeModalBtn.addEventListener('click', closeModal);
    
    // Close modal on click outside
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeModal();
        }
    });

    // Save Edited Note
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = editNoteId.value;
        const newTitle = editNoteTitle.value.trim();
        const newContent = editNoteContent.value.trim();
        
        if (!newTitle || !newContent) return;

        const noteIndex = notes.findIndex(n => n.id === id);
        if (noteIndex !== -1) {
            notes[noteIndex].title = newTitle;
            notes[noteIndex].content = newContent;
            notes[noteIndex].updatedAt = new Date().toISOString();
            saveNotes();
            renderNotes();
            closeModal();
        }
    });

    // Initial Render
    renderNotes();
});
