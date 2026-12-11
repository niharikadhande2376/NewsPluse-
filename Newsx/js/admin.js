let currentDeleteId = null;

document.addEventListener('DOMContentLoaded', () => {
    updateDashboard();
    
    document.getElementById('article-form').addEventListener('submit', handleFormSubmit);
    
    window.addEventListener('newsUpdated', () => {
        if (!document.getElementById('section-dashboard').classList.contains('hidden')) {
            updateDashboard();
        }
    });
});

function updateDashboard() {
    const news = getNews();
    
    // Update Stats
    document.getElementById('stat-total').textContent = news.length;
    document.getElementById('stat-national').textContent = news.filter(n => n.category === 'National').length;
    document.getElementById('stat-intl').textContent = news.filter(n => n.category === 'International').length;

    // Render Table
    const tbody = document.getElementById('recent-articles-table');
    const sortedNews = [...news].sort((a,b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    
    tbody.innerHTML = sortedNews.map(item => `
        <tr class="border-b hover:bg-gray-50">
            <td class="py-3 px-4">
                <div class="font-medium text-gray-800 line-clamp-1" title="${item.title}">${item.title}</div>
            </td>
            <td class="py-3 px-4">
                <span class="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs font-medium">${item.category}</span>
            </td>
            <td class="py-3 px-4 text-gray-500 text-xs">${new Date(item.publishedAt).toLocaleDateString()}</td>
            <td class="py-3 px-4 text-right space-x-2">
                <button onclick="editArticle('${item.id}')" class="text-blue-500 hover:text-blue-700" title="Edit"><i class="fa-solid fa-pen-to-square"></i></button>
                <button onclick="promptDelete('${item.id}')" class="text-red-500 hover:text-red-700" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function showSection(sectionId) {
    document.getElementById('section-dashboard').classList.add('hidden');
    document.getElementById('section-form').classList.add('hidden');
    
    if (sectionId === 'dashboard' || sectionId === 'manage-articles') {
        document.getElementById('section-dashboard').classList.remove('hidden');
        document.getElementById('page-title').textContent = 'Dashboard Overview';
        updateDashboard();
    } else if (sectionId === 'add-article') {
        document.getElementById('section-form').classList.remove('hidden');
        document.getElementById('page-title').textContent = 'Add/Edit Article';
        document.getElementById('form-title').textContent = 'Add New Article';
        document.getElementById('article-form').reset();
        document.getElementById('edit-id').value = '';
    }
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('edit-id').value;
    const title = document.getElementById('input-title').value;
    const category = document.getElementById('input-category').value;
    const source = document.getElementById('input-source').value;
    const image = document.getElementById('input-image').value;
    const desc = document.getElementById('input-desc').value;
    
    let news = getNews();
    
    if (id) {
        // Edit
        const index = news.findIndex(n => n.id === id);
        if (index > -1) {
            news[index] = { ...news[index], title, category, source, image, description: desc };
        }
    } else {
        // Add
        const newArticle = {
            id: Date.now().toString(),
            title,
            category,
            source,
            author: source,
            image,
            description: desc,
            publishedAt: new Date().toISOString(),
            url: '#'
        };
        news.push(newArticle);
    }
    
    saveNews(news);
    showSection('dashboard');
}

function editArticle(id) {
    const news = getNews();
    const article = news.find(n => n.id === id);
    if (!article) return;
    
    showSection('add-article');
    document.getElementById('form-title').textContent = 'Edit Article';
    
    document.getElementById('edit-id').value = article.id;
    document.getElementById('input-title').value = article.title;
    document.getElementById('input-category').value = article.category;
    document.getElementById('input-source').value = article.source;
    document.getElementById('input-image').value = article.image;
    document.getElementById('input-desc').value = article.description;
}

function promptDelete(id) {
    currentDeleteId = id;
    const modal = document.getElementById('delete-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeDeleteModal() {
    currentDeleteId = null;
    const modal = document.getElementById('delete-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

document.getElementById('confirm-delete-btn').addEventListener('click', () => {
    if (currentDeleteId) {
        let news = getNews();
        news = news.filter(n => n.id !== currentDeleteId);
        saveNews(news);
        closeDeleteModal();
        updateDashboard();
    }
});
