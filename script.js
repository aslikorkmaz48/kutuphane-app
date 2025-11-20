// Global variables
let allData = [];
let currentFilter = 'all';
let currentSort = 'newest';

// Utility functions
function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.background = type === 'error' ?
        'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' :
        'linear-gradient(135deg, #10b981 0%, #059669 100%)';
    toast.innerHTML = `
        <span>${type === 'error' ? '❌' : '✅'}</span>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function getCategoryIcon(category) {
    const icons = {
        'Roman': '📚',
        'Bilim': '🔬',
        'Tarih': '🏛️',
        'Teknoloji': '💻',
        'Sanat': '🎨',
        'Felsefe': '🤔'
    };
    return icons[category] || '📖';
}

function getMemberLevelIcon(level) {
    const icons = {
        'Standart': '🥉',
        'Gümüş': '🥈',
        'Altın': '🥇',
        'Platin': '💎'
    };
    return icons[level] || '🥉';
}

function getMemberLevelStyle(level) {
    const styles = {
        'Standart': 'background: #fef3c7; color: #92400e;',
        'Gümüş': 'background: #e5e7eb; color: #374151;',
        'Altın': 'background: #fef08a; color: #713f12;',
        'Platin': 'background: #ddd6fe; color: #5b21b6;'
    };
    return styles[level] || styles['Standart'];
}

// Tab switching
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
    document.getElementById(`section-${tabName}`).classList.remove('hidden');

    if (tabName === 'loans') {
        updateLoanSelects();
    }
    if (tabName === 'analytics') {
        renderAnalytics();
    }
}

// Initialize dates
function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('loan-date').value = today;

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    document.getElementById('loan-due-date').value = dueDate.toISOString().split('T')[0];
}

// Form handlers
function handleBookSubmit(e) {
    e.preventDefault();

    const books = allData.filter(d => d.type === 'book');
    if (books.length >= 999) {
        showToast('❌ Maksimum 999 kitap eklenebilir', 'error');
        return;
    }

    const btn = document.getElementById('add-book-btn');
    btn.disabled = true;
    btn.innerHTML = '<div class="loading-spinner"></div><span>Ekleniyor...</span>';

    setTimeout(() => {
        const bookData = {
            id: generateId(),
            type: 'book',
            title: document.getElementById('book-title').value,
            author: document.getElementById('book-author').value,
            isbn: document.getElementById('book-isbn').value,
            category: document.getElementById('book-category').value,
            publisher: document.getElementById('book-publisher').value,
            year: document.getElementById('book-year').value,
            status: 'available',
            rating: 0,
            loanCount: 0,
            createdAt: new Date().toISOString()
        };

        allData.push(bookData);
        showToast('✅ Kitap başarıyla eklendi!', 'success');
        document.getElementById('book-form').reset();
        renderAll();

        btn.disabled = false;
        btn.innerHTML = '<span>✨ Kitap Ekle</span>';
    }, 500);
}

function handleMemberSubmit(e) {
    e.preventDefault();

    const members = allData.filter(d => d.type === 'member');
    if (members.length >= 999) {
        showToast('❌ Maksimum 999 üye eklenebilir', 'error');
        return;
    }

    const btn = document.getElementById('add-member-btn');
    btn.disabled = true;
    btn.innerHTML = '<div class="loading-spinner"></div><span>Kaydediliyor...</span>';

    setTimeout(() => {
        const memberData = {
            id: generateId(),
            type: 'member',
            memberName: document.getElementById('member-name').value,
            memberEmail: document.getElementById('member-email').value,
            memberPhone: document.getElementById('member-phone').value,
            memberAddress: document.getElementById('member-address').value,
            memberLevel: document.getElementById('member-level').value,
            loanCount: 0,
            createdAt: new Date().toISOString()
        };

        allData.push(memberData);
        showToast('✅ Üye başarıyla kaydedildi!', 'success');
        document.getElementById('member-form').reset();
        renderAll();

        btn.disabled = false;
        btn.innerHTML = '<span>✨ Üye Kaydet</span>';
    }, 500);
}

function handleLoanSubmit(e) {
    e.preventDefault();

    const loans = allData.filter(d => d.type === 'loan' && d.status === 'active');
    if (loans.length >= 999) {
        showToast('❌ Maksimum 999 aktif ödünç kaydı olabilir', 'error');
        return;
    }

    const btn = document.getElementById('add-loan-btn');
    btn.disabled = true;
    btn.innerHTML = '<div class="loading-spinner"></div><span>İşleniyor...</span>';

    setTimeout(() => {
        const bookId = document.getElementById('loan-book').value;
        const memberId = document.getElementById('loan-member').value;
        const book = allData.find(d => d.id === bookId);
        const member = allData.find(d => d.id === memberId);

        const loanData = {
            id: generateId(),
            type: 'loan',
            bookId: bookId,
            memberId: memberId,
            title: book.title,
            author: book.author,
            isbn: book.isbn,
            memberName: member.memberName,
            memberEmail: member.memberEmail,
            borrowDate: document.getElementById('loan-date').value,
            dueDate: document.getElementById('loan-due-date').value,
            status: 'active',
            createdAt: new Date().toISOString()
        };

        allData.push(loanData);

        book.status = 'borrowed';
        book.loanCount = (book.loanCount || 0) + 1;
        member.loanCount = (member.loanCount || 0) + 1;

        showToast('✅ Ödünç işlemi başarılı!', 'success');
        document.getElementById('loan-form').reset();
        setDefaultDates();
        renderAll();

        btn.disabled = false;
        btn.innerHTML = '<span>✨ Ödünç Ver</span>';
    }, 500);
}

function handleReturn(loanId) {
    const loan = allData.find(d => d.id === loanId);
    const book = allData.find(d => d.id === loan.bookId);

    loan.status = 'returned';
    loan.returnDate = new Date().toISOString().split('T')[0];

    const today = new Date();
    const dueDate = new Date(loan.dueDate);
    const daysLate = Math.max(0, Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24)));
    loan.daysLate = daysLate;

    if (book) {
        book.status = 'available';
    }

    if (daysLate > 0) {
        showToast(`⚠️ Kitap iade edildi! ${daysLate} gün gecikme var.`, 'success');
    } else {
        showToast('✅ Kitap zamanında iade edildi!', 'success');
    }

    renderAll();
}

function handleDelete(itemId) {
    const item = allData.find(d => d.id === itemId);

    // Confirmation modal
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3 class="text-2xl font-bold mb-4">⚠️ Silme Onayı</h3>
            <p class="text-gray-600 mb-6">Bu kaydı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.</p>
            <div class="flex gap-3">
                <button onclick="this.closest('.modal').remove()" class="btn flex-1" style="background: #e5e7eb; color: #374151;">
                    İptal
                </button>
                <button onclick="confirmDelete('${itemId}')" class="btn flex-1" style="background: #ef4444; color: white;">
                    Sil
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function confirmDelete(itemId) {
    document.querySelector('.modal').remove();

    const index = allData.findIndex(d => d.id === itemId);
    if (index !== -1) {
        allData.splice(index, 1);
        showToast('✅ Kayıt silindi!', 'success');
        renderAll();
    }
}

function handleSearch(query) {
    if (!query || query.length < 2) {
        document.getElementById('search-results').classList.add('hidden');
        return;
    }

    const books = allData.filter(d => d.type === 'book' &&
        (d.title.toLowerCase().includes(query.toLowerCase()) ||
            d.author.toLowerCase().includes(query.toLowerCase())));

    const members = allData.filter(d => d.type === 'member' &&
        d.memberName.toLowerCase().includes(query.toLowerCase()));

    const resultsDiv = document.getElementById('search-results');

    if (books.length === 0 && members.length === 0) {
        resultsDiv.innerHTML = '<div class="p-4 text-center text-gray-500">Sonuç bulunamadı</div>';
        resultsDiv.classList.remove('hidden');
        return;
    }

    let html = '';

    if (books.length > 0) {
        html += '<div class="p-3 bg-gray-50 font-bold text-sm">📚 Kitaplar</div>';
        books.slice(0, 5).forEach(book => {
            html += `
                <div class="search-result-item" onclick="switchTab('books'); document.getElementById('search-results').classList.add('hidden');">
                    <div class="font-semibold">${book.title}</div>
                    <div class="text-sm text-gray-500">${book.author}</div>
                </div>
            `;
        });
    }

    if (members.length > 0) {
        html += '<div class="p-3 bg-gray-50 font-bold text-sm">👥 Üyeler</div>';
        members.slice(0, 5).forEach(member => {
            html += `
                <div class="search-result-item" onclick="switchTab('members'); document.getElementById('search-results').classList.add('hidden');">
                    <div class="font-semibold">${member.memberName}</div>
                    <div class="text-sm text-gray-500">${member.memberEmail}</div>
                </div>
            `;
        });
    }

    resultsDiv.innerHTML = html;
    resultsDiv.classList.remove('hidden');
}

function updateLoanSelects() {
    const books = allData.filter(d => d.type === 'book' && d.status === 'available');
    const members = allData.filter(d => d.type === 'member');

    const bookSelect = document.getElementById('loan-book');
    bookSelect.innerHTML = '<option value="">Kitap seçiniz</option>';
    books.forEach(book => {
        bookSelect.innerHTML += `<option value="${book.id}">${book.title} - ${book.author}</option>`;
    });

    const memberSelect = document.getElementById('loan-member');
    memberSelect.innerHTML = '<option value="">Üye seçiniz</option>';
    members.forEach(member => {
        memberSelect.innerHTML += `<option value="${member.id}">${member.memberName} (${member.memberLevel || 'Standart'})</option>`;
    });
}

function exportData() {
    const data = {
        exportDate: new Date().toISOString(),
        books: allData.filter(d => d.type === 'book'),
        members: allData.filter(d => d.type === 'member'),
        loans: allData.filter(d => d.type === 'loan')
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kutuphane-yedek-${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    showToast('✅ Veriler dışa aktarıldı!', 'success');
}

// Render functions
function renderAll() {
    updateStats();
    renderBooks();
    renderMembers();
    renderLoans();
}

function updateStats() {
    const books = allData.filter(d => d.type === 'book');
    const members = allData.filter(d => d.type === 'member');
    const activeLoans = allData.filter(d => d.type === 'loan' && d.status === 'active');
    const availableBooks = books.filter(b => b.status === 'available');

    const today = new Date();
    const overdueLoans = activeLoans.filter(loan => new Date(loan.dueDate) < today);

    document.getElementById('stat-total-books').textContent = books.length;
    document.getElementById('stat-total-members').textContent = members.length;
    document.getElementById('stat-active-loans').textContent = activeLoans.length;
    document.getElementById('stat-available-books').textContent = availableBooks.length;
    document.getElementById('stat-overdue').textContent = overdueLoans.length;

    document.getElementById('progress-books').style.width = `${Math.min(100, (books.length / 999) * 100)}%`;
    document.getElementById('progress-members').style.width = `${Math.min(100, (members.length / 999) * 100)}%`;
    document.getElementById('progress-loans').style.width = `${Math.min(100, (activeLoans.length / 100) * 100)}%`;
    document.getElementById('progress-available').style.width = books.length > 0 ? `${(availableBooks.length / books.length) * 100}%` : '0%';
    document.getElementById('progress-overdue').style.width = activeLoans.length > 0 ? `${(overdueLoans.length / activeLoans.length) * 100}%` : '0%';

    document.getElementById('books-badge').textContent = books.length;
    document.getElementById('members-badge').textContent = members.length;
    document.getElementById('loans-badge').textContent = activeLoans.length;

    document.getElementById('book-capacity').textContent = 999 - books.length;
    document.getElementById('member-capacity').textContent = 999 - members.length;
}

function renderBooks() {
    let books = allData.filter(d => d.type === 'book');

    // Apply filters
    if (currentFilter !== 'all') {
        if (currentFilter === 'available') {
            books = books.filter(b => b.status === 'available');
        } else if (currentFilter === 'borrowed') {
            books = books.filter(b => b.status === 'borrowed');
        } else {
            books = books.filter(b => b.category && b.category.toLowerCase() === currentFilter);
        }
    }

    // Apply sorting
    switch (currentSort) {
        case 'newest':
            books.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
        case 'oldest':
            books.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            break;
        case 'title-asc':
            books.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'title-desc':
            books.sort((a, b) => b.title.localeCompare(a.title));
            break;
        case 'author':
            books.sort((a, b) => a.author.localeCompare(b.author));
            break;
    }

    const container = document.getElementById('books-list');
    document.getElementById('books-count').textContent = `${books.length} kitap`;

    if (books.length === 0) {
        container.innerHTML = `
            <div class="col-span-full empty-state">
                <div class="empty-state-icon">📚</div>
                <h3 class="text-xl font-bold mb-2">Kitap Bulunamadı</h3>
                <p>Filtreye uygun kitap yok veya henüz kitap eklenmemiş</p>
            </div>
        `;
        return;
    }

    container.innerHTML = books.map(book => `
        <div class="card animate-fade-in">
            <div class="flex justify-between items-start mb-3">
                <div class="flex-1">
                    <div class="flex items-center gap-2 mb-2">
                        <span class="text-2xl">${getCategoryIcon(book.category)}</span>
                        <h3 class="font-bold text-lg text-gray-800">${book.title}</h3>
                    </div>
                    <p class="text-gray-600 mb-1">✍️ ${book.author}</p>
                    <p class="text-sm text-gray-500 mb-1">🏢 ${book.publisher} • 📅 ${book.year}</p>
                    <p class="text-xs text-gray-400">ISBN: ${book.isbn}</p>
                    
                    <div class="flex items-center gap-2 mt-3">
                        <span class="badge" style="background: ${book.status === 'available' ? '#dcfce7' : '#fef3c7'}; color: ${book.status === 'available' ? '#166534' : '#92400e'};">
                            ${book.status === 'available' ? '✅ Mevcut' : '📤 Ödünçte'}
                        </span>
                        <span class="badge" style="background: #e0e7ff; color: #3730a3;">
                            📊 ${book.loanCount || 0} ödünç
                        </span>
                    </div>
                </div>
            </div>
            
            <div class="flex gap-2">
                <button onclick="viewBookDetails('${book.id}')" class="btn flex-1" style="background: #f3f4f6; color: #374151; font-size: 14px;">
                    👁️ Detay
                </button>
                <button onclick="handleDelete('${book.id}')" class="btn" style="background: #fecaca; color: #991b1b; font-size: 14px;">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
}

function renderMembers() {
    const members = allData.filter(d => d.type === 'member');
    const container = document.getElementById('members-list');
    document.getElementById('members-count').textContent = `${members.length} üye`;

    if (members.length === 0) {
        container.innerHTML = `
            <div class="col-span-full empty-state">
                <div class="empty-state-icon">👥</div>
                <h3 class="text-xl font-bold mb-2">Üye Bulunamadı</h3>
                <p>Henüz üye kaydı yapılmamış</p>
            </div>
        `;
        return;
    }

    container.innerHTML = members.map(member => {
        const activeLoans = allData.filter(d => d.type === 'loan' && d.memberId === member.id && d.status === 'active');

        return `
            <div class="card animate-fade-in">
                <div class="flex justify-between items-start mb-3">
                    <div class="flex-1">
                        <div class="flex items-center gap-3 mb-2">
                            <span class="text-3xl">👤</span>
                            <div>
                                <h3 class="font-bold text-lg text-gray-800">${member.memberName}</h3>
                                <span class="badge mt-1" style="${getMemberLevelStyle(member.memberLevel)}">
                                    ${getMemberLevelIcon(member.memberLevel)} ${member.memberLevel || 'Standart'}
                                </span>
                            </div>
                        </div>
                        <p class="text-gray-600 mb-1">📧 ${member.memberEmail}</p>
                        <p class="text-sm text-gray-500 mb-1">📱 ${member.memberPhone}</p>
                        <p class="text-xs text-gray-400">🏠 ${member.memberAddress}</p>
                        
                        <div class="flex items-center gap-2 mt-3">
                            <span class="badge" style="background: #dbeafe; color: #1e40af;">
                                📖 ${activeLoans.length} aktif
                            </span>
                            <span class="badge" style="background: #e0e7ff; color: #3730a3;">
                                📚 ${member.loanCount || 0} toplam
                            </span>
                        </div>
                    </div>
                </div>
                
                <div class="flex gap-2">
                    <button onclick="viewMemberDetails('${member.id}')" class="btn flex-1" style="background: #f3f4f6; color: #374151; font-size: 14px;">
                        👁️ Detay
                    </button>
                    <button onclick="handleDelete('${member.id}')" class="btn" style="background: #fecaca; color: #991b1b; font-size: 14px;">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function renderLoans() {
    const loans = allData.filter(d => d.type === 'loan' && d.status === 'active');
    const container = document.getElementById('loans-list');
    document.getElementById('loans-count').textContent = `${loans.length} ödünç`;

    if (loans.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📖</div>
                <h3 class="text-xl font-bold mb-2">Aktif Ödünç Yok</h3>
                <p>Şu anda ödünç verilmiş kitap bulunmuyor</p>
            </div>
        `;
        return;
    }

    const today = new Date();

    container.innerHTML = loans.map(loan => {
        const dueDate = new Date(loan.dueDate);
        const daysLeft = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        const isOverdue = daysLeft < 0;
        const isNearDue = daysLeft <= 3 && daysLeft >= 0;

        let statusBadge = '';
        if (isOverdue) {
            statusBadge = `<span class="badge" style="background: #fecaca; color: #991b1b;">🚨 ${Math.abs(daysLeft)} gün gecikti!</span>`;
        } else if (isNearDue) {
            statusBadge = `<span class="badge" style="background: #fef3c7; color: #92400e;">⚠️ ${daysLeft} gün kaldı</span>`;
        } else {
            statusBadge = `<span class="badge" style="background: #dcfce7; color: #166534;">✅ ${daysLeft} gün kaldı</span>`;
        }

        return `
            <div class="card animate-fade-in">
                <div class="flex justify-between items-start">
                    <div class="flex-1">
                        <div class="flex items-center gap-2 mb-2">
                            <span class="text-2xl">📖</span>
                            <h3 class="font-bold text-lg text-gray-800">${loan.title}</h3>
                        </div>
                        <p class="text-gray-600 mb-1">✍️ ${loan.author}</p>
                        <p class="text-sm text-gray-500 mb-2">👤 ${loan.memberName}</p>
                        
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="badge" style="background: #e0e7ff; color: #3730a3;">
                                📅 ${new Date(loan.borrowDate).toLocaleDateString('tr-TR')}
                            </span>
                            ${statusBadge}
                        </div>
                    </div>
                    
                    <button onclick="handleReturn('${loan.id}')" class="btn" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white;">
                        <span>✅ İade Al</span>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function renderAnalytics() {
    const books = allData.filter(d => d.type === 'book');
    const members = allData.filter(d => d.type === 'member');
    const loans = allData.filter(d => d.type === 'loan');

    // Category Distribution
    const categories = {};
    books.forEach(book => {
        const cat = book.category || 'Diğer';
        categories[cat] = (categories[cat] || 0) + 1;
    });

    const categoryContainer = document.getElementById('category-chart');
    if (Object.keys(categories).length === 0) {
        categoryContainer.innerHTML = '<p class="text-gray-500 text-center py-8">Henüz kategori verisi yok</p>';
    } else {
        categoryContainer.innerHTML = Object.entries(categories).map(([cat, count]) => {
            const percentage = (count / books.length) * 100;
            return `
                <div class="mb-4">
                    <div class="flex justify-between mb-2">
                        <span class="font-semibold">${cat}</span>
                        <span class="font-bold text-blue-600">${count} (${percentage.toFixed(1)}%)</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${percentage}%;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Top Books
    const topBooks = [...books].sort((a, b) => (b.loanCount || 0) - (a.loanCount || 0)).slice(0, 5);
    const topBooksContainer = document.getElementById('top-books');
    if (topBooks.length === 0) {
        topBooksContainer.innerHTML = '<p class="text-gray-500 text-center py-8">Henüz ödünç verisi yok</p>';
    } else {
        topBooksContainer.innerHTML = topBooks.map((book, index) => `
            <div class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition">
                <div class="text-2xl font-bold text-gray-400">#${index + 1}</div>
                <div class="flex-1">
                    <div class="font-semibold text-gray-800">${book.title}</div>
                    <div class="text-sm text-gray-500">${book.author}</div>
                </div>
                <div class="badge" style="background: #dbeafe; color: #1e40af;">
                    ${book.loanCount || 0} ödünç
                </div>
            </div>
        `).join('');
    }

    // Member Stats
    const memberLevels = {};
    members.forEach(member => {
        const level = member.memberLevel || 'Standart';
        memberLevels[level] = (memberLevels[level] || 0) + 1;
    });

    const memberStatsContainer = document.getElementById('member-stats');
    if (Object.keys(memberLevels).length === 0) {
        memberStatsContainer.innerHTML = '<p class="text-gray-500 text-center py-8">Henüz üye verisi yok</p>';
    } else {
        memberStatsContainer.innerHTML = Object.entries(memberLevels).map(([level, count]) => {
            const percentage = (count / members.length) * 100;
            return `
                <div class="mb-4">
                    <div class="flex justify-between mb-2">
                        <span class="font-semibold">${getMemberLevelIcon(level)} ${level}</span>
                        <span class="font-bold text-purple-600">${count} (${percentage.toFixed(1)}%)</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="background: linear-gradient(90deg, #8b5cf6, #7c3aed); width: ${percentage}%;"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Recent Activity
    const recentActivity = [...allData]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);

    const activityContainer = document.getElementById('recent-activity');
    if (recentActivity.length === 0) {
        activityContainer.innerHTML = '<p class="text-gray-500 text-center py-8">Henüz aktivite yok</p>';
    } else {
        activityContainer.innerHTML = recentActivity.map(activity => {
            let icon = '📄';
            let text = '';

            if (activity.type === 'book') {
                icon = '📚';
                text = `"${activity.title}" eklendi`;
            } else if (activity.type === 'member') {
                icon = '👤';
                text = `${activity.memberName} kaydoldu`;
            } else if (activity.type === 'loan') {
                icon = activity.status === 'active' ? '📤' : '📥';
                text = `"${activity.title}" ${activity.status === 'active' ? 'ödünç verildi' : 'iade edildi'}`;
            }

            return `
                <div class="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition">
                    <span class="text-2xl">${icon}</span>
                    <div class="flex-1">
                        <div class="font-medium text-gray-800">${text}</div>
                        <div class="text-xs text-gray-500">${new Date(activity.createdAt).toLocaleString('tr-TR')}</div>
                    </div>
                </div>
            `;
        }).join('');
    }
}

function viewBookDetails(bookId) {
    const book = allData.find(d => d.id === bookId);
    const bookLoans = allData.filter(d => d.type === 'loan' && d.bookId === bookId);

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="flex items-center gap-3 mb-6">
                <span class="text-4xl">${getCategoryIcon(book.category)}</span>
                <div>
                    <h3 class="text-2xl font-bold">${book.title}</h3>
                    <p class="text-gray-600">✍️ ${book.author}</p>
                </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4 mb-6">
                <div>
                    <div class="text-sm text-gray-500 mb-1">ISBN</div>
                    <div class="font-semibold">${book.isbn}</div>
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-1">Kategori</div>
                    <div class="font-semibold">${book.category}</div>
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-1">Yayınevi</div>
                    <div class="font-semibold">${book.publisher}</div>
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-1">Yıl</div>
                    <div class="font-semibold">${book.year}</div>
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-1">Durum</div>
                    <span class="badge" style="background: ${book.status === 'available' ? '#dcfce7' : '#fef3c7'}; color: ${book.status === 'available' ? '#166534' : '#92400e'};">
                        ${book.status === 'available' ? '✅ Mevcut' : '📤 Ödünçte'}
                    </span>
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-1">Toplam Ödünç</div>
                    <div class="font-semibold">${bookLoans.length} kez</div>
                </div>
            </div>
            
            <button onclick="this.closest('.modal').remove()" class="btn w-full" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;">
                Kapat
            </button>
        </div>
    `;
    document.body.appendChild(modal);
}

function viewMemberDetails(memberId) {
    const member = allData.find(d => d.id === memberId);
    const memberLoans = allData.filter(d => d.type === 'loan' && d.memberId === memberId);
    const activeLoans = memberLoans.filter(l => l.status === 'active');

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="flex items-center gap-3 mb-6">
                <span class="text-4xl">👤</span>
                <div>
                    <h3 class="text-2xl font-bold">${member.memberName}</h3>
                    <span class="badge mt-1" style="${getMemberLevelStyle(member.memberLevel)}">
                        ${getMemberLevelIcon(member.memberLevel)} ${member.memberLevel || 'Standart'}
                    </span>
                </div>
            </div>
            
            <div class="grid grid-cols-2 gap-4 mb-6">
                <div class="col-span-2">
                    <div class="text-sm text-gray-500 mb-1">E-posta</div>
                    <div class="font-semibold">${member.memberEmail}</div>
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-1">Telefon</div>
                    <div class="font-semibold">${member.memberPhone}</div>
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-1">Üyelik Tarihi</div>
                    <div class="font-semibold">${new Date(member.createdAt).toLocaleDateString('tr-TR')}</div>
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-1">Aktif Ödünç</div>
                    <div class="font-semibold">${activeLoans.length} kitap</div>
                </div>
                <div>
                    <div class="text-sm text-gray-500 mb-1">Toplam Ödünç</div>
                    <div class="font-semibold">${memberLoans.length} kitap</div>
                </div>
            </div>
            
            ${activeLoans.length > 0 ? `
                <div class="mb-6">
                    <h4 class="font-bold mb-3">📚 Aktif Ödünçler</h4>
                    ${activeLoans.map(loan => `
                        <div class="p-3 bg-gray-50 rounded-lg mb-2">
                            <div class="font-semibold">${loan.title}</div>
                            <div class="text-sm text-gray-500">İade: ${new Date(loan.dueDate).toLocaleDateString('tr-TR')}</div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            
            <button onclick="this.closest('.modal').remove()" class="btn w-full" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white;">
                Kapat
            </button>
        </div>
    `;
    document.body.appendChild(modal);
}

// Event setup
function setupEvents() {
    // Tab switching
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');
            switchTab(targetTab);
        });
    });

    // Forms
    document.getElementById('book-form').addEventListener('submit', handleBookSubmit);
    document.getElementById('member-form').addEventListener('submit', handleMemberSubmit);
    document.getElementById('loan-form').addEventListener('submit', handleLoanSubmit);

    // Filters
    document.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.getAttribute('data-filter');
            renderBooks();
        });
    });

    document.getElementById('clear-filters').addEventListener('click', () => {
        currentFilter = 'all';
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        document.querySelector('[data-filter="all"]').classList.add('active');
        renderBooks();
    });

    // Sort
    document.getElementById('sort-books').addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderBooks();
    });

    // Search
    let searchTimeout;
    document.getElementById('global-search').addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => handleSearch(e.target.value), 300);
    });

    // Stats toggle
    document.getElementById('stats-btn').addEventListener('click', () => {
        const stats = document.getElementById('stats-dashboard');
        stats.style.display = stats.style.display === 'none' ? 'block' : 'none';
    });

    // Export
    document.getElementById('export-btn').addEventListener('click', exportData);

    // Close search results when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-box')) {
            document.getElementById('search-results').classList.add('hidden');
        }
    });
}

// Initialize app
function init() {
    setupEvents();
    setDefaultDates();
    renderAll();
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);

// Make functions globally accessible for onclick handlers
window.switchTab = switchTab;
window.handleReturn = handleReturn;
window.handleDelete = handleDelete;
window.confirmDelete = confirmDelete;
window.viewBookDetails = viewBookDetails;
window.viewMemberDetails = viewMemberDetails;