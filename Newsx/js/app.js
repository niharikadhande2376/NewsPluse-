document.addEventListener('DOMContentLoaded', () => {
    // Basic DOM Elements
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const darkModeToggleMobile = document.getElementById('dark-mode-toggle-mobile');
    const searchToggleBtn = document.getElementById('search-toggle-btn');
    const searchContainer = document.getElementById('search-container');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const htmlEl = document.documentElement;
    const currentYear = document.getElementById('current-year');
    
    // Set Current Year
    if(currentYear) currentYear.textContent = new Date().getFullYear();

    // --- Dark Mode Logic ---
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        htmlEl.classList.add('dark');
    }

    const toggleDarkMode = () => {
        htmlEl.classList.toggle('dark');
        localStorage.setItem('darkMode', htmlEl.classList.contains('dark'));
    };

    if (darkModeToggle) darkModeToggle.addEventListener('click', toggleDarkMode);
    if (darkModeToggleMobile) darkModeToggleMobile.addEventListener('click', toggleDarkMode);

    // --- Navigation Logic ---
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }

    if (searchToggleBtn) {
        searchToggleBtn.addEventListener('click', () => {
            searchContainer.classList.toggle('hidden');
            if(!searchContainer.classList.contains('hidden')) {
                document.getElementById('search-input').focus();
            }
        });
    }

    // --- Back to Top ---
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                backToTopBtn.classList.remove('hidden');
                backToTopBtn.style.opacity = '1';
            } else {
                backToTopBtn.style.opacity = '0';
                setTimeout(() => { if(window.scrollY <= 300) backToTopBtn.classList.add('hidden') }, 300);
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- Render Logic (If on Home Page) ---
    const homeLayout = document.getElementById('home-layout');
    if (homeLayout) {
        renderHomePage();
        setupSearchAndCategories();
        
        // Listen for live news updates
        window.addEventListener('newsUpdated', () => {
            renderHomePage();
            // Re-apply any active filters if needed (simple reload of home layout)
            const activeCategory = document.getElementById('current-category-title').textContent;
            if(!activeCategory.includes('Search') && !activeCategory.includes('News') && homeLayout.classList.contains('hidden') === false) {
                 renderHomePage();
            }
        });
    }
});

function timeSince(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " mins ago";
    return Math.floor(seconds) + " secs ago";
}

function createNewsCard(article, compact = false) {
    return `
        <article class="news-card bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 border border-gray-100 dark:border-gray-700 flex flex-col h-full">
            <div class="relative h-48 overflow-hidden group">
                <img src="${article.image}" alt="${article.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                <div class="absolute top-3 left-3 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                    ${article.category}
                </div>
            </div>
            <div class="p-5 flex flex-col flex-grow">
                <div class="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-2 space-x-2">
                    <span class="font-medium text-gray-700 dark:text-gray-300">${article.source}</span>
                    <span>&bull;</span>
                    <span>${timeSince(article.publishedAt)}</span>
                </div>
                <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-snug line-clamp-2 hover:text-primary transition-colors cursor-pointer" onclick="openArticle('${article.id}')">
                    ${article.title}
                </h3>
                ${!compact ? `<p class="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">${article.description}</p>` : ''}
                <div class="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                    <a href="article.html?id=${article.id}" class="text-primary font-medium text-sm hover:underline flex items-center">
                        Read More <i class="fa-solid fa-arrow-right ml-1"></i>
                    </a>
                    <button class="text-gray-400 hover:text-primary transition" title="Save Article"><i class="fa-regular fa-bookmark"></i></button>
                </div>
            </div>
        </article>
    `;
}

function renderHomePage() {
    const news = getNews();
    if (news.length === 0) return;

    // Sort by date descending
    const sortedNews = [...news].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

    // Breaking Ticker
    const ticker = document.getElementById('breaking-ticker');
    if (ticker) {
        ticker.innerHTML = sortedNews.slice(0, 5).map(item => `
            <div class="ticker__item"><span class="font-bold mr-2">BREAKING:</span> ${item.title}</div>
        `).join('');
    }

    // Featured (First item)
    const featured = sortedNews[0];
    const featuredEl = document.getElementById('featured-article');
    if (featuredEl && featured) {
        featuredEl.innerHTML = `
            <article class="relative h-[400px] lg:h-[500px] rounded-2xl overflow-hidden group shadow-md cursor-pointer" onclick="openArticle('${featured.id}')">
                <img src="${featured.image}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700">
                <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                <div class="absolute bottom-0 left-0 w-full p-6 lg:p-10">
                    <span class="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4 inline-block">${featured.category}</span>
                    <h2 class="text-2xl lg:text-4xl font-bold text-white mb-3 leading-tight group-hover:text-red-200 transition-colors">${featured.title}</h2>
                    <p class="text-gray-300 text-sm lg:text-base hidden md:block mb-4 line-clamp-2 max-w-3xl">${featured.description}</p>
                    <div class="flex items-center text-xs lg:text-sm text-gray-400 space-x-3">
                        <span class="font-medium text-white">${featured.source}</span>
                        <span>&bull;</span>
                        <span>${timeSince(featured.publishedAt)}</span>
                    </div>
                </div>
            </article>
        `;
    }

    // Trending (2nd to 4th items)
    const trendingEl = document.getElementById('trending-articles');
    if (trendingEl) {
        trendingEl.innerHTML = sortedNews.slice(1, 5).map((item, index) => `
            <div class="flex items-start space-x-4 cursor-pointer group" onclick="openArticle('${item.id}')">
                <div class="text-3xl font-bold text-gray-200 dark:text-gray-700">0${index + 1}</div>
                <div>
                    <h4 class="text-sm font-bold text-gray-800 dark:text-gray-200 group-hover:text-primary transition-colors line-clamp-2">${item.title}</h4>
                    <span class="text-xs text-gray-500 mt-1 block">${timeSince(item.publishedAt)}</span>
                </div>
            </div>
        `).join('');
    }

    // National
    const nationalEl = document.getElementById('national-news-grid');
    if (nationalEl) {
        const nationalNews = sortedNews.filter(n => n.category.toLowerCase() === 'national').slice(0, 4);
        if(nationalNews.length) {
            nationalEl.innerHTML = nationalNews.map(item => createNewsCard(item)).join('');
        } else {
            nationalEl.innerHTML = '<p class="text-gray-500 col-span-full">No national news available.</p>';
        }
    }

    // International
    const intlEl = document.getElementById('international-news-grid');
    if (intlEl) {
        const intlNews = sortedNews.filter(n => n.category.toLowerCase() === 'international').slice(0, 4);
        if(intlNews.length) {
            intlEl.innerHTML = intlNews.map(item => createNewsCard(item)).join('');
        } else {
            intlEl.innerHTML = '<p class="text-gray-500 col-span-full">No international news available.</p>';
        }
    }
}

function openArticle(id) {
    window.location.href = `article.html?id=${id}`;
}

function setupSearchAndCategories() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const mobileSearchInput = document.getElementById('mobile-search-input');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const executeSearch = (query) => {
        if(!query.trim()) return;
        renderFilteredResults({ query: query.trim().toLowerCase() });
    };

    if(searchBtn) {
        searchBtn.addEventListener('click', () => executeSearch(searchInput.value));
    }
    if(searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') executeSearch(searchInput.value);
        });
    }
    if(mobileSearchInput) {
        mobileSearchInput.addEventListener('keypress', (e) => {
            if(e.key === 'Enter') executeSearch(mobileSearchInput.value);
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const category = link.getAttribute('data-category');
            
            // Close mobile menu if open
            const mobileMenu = document.getElementById('mobile-menu');
            if(mobileMenu && !mobileMenu.classList.contains('hidden')) {
                mobileMenu.classList.add('hidden');
            }

            if(category === 'all') {
                document.getElementById('home-layout').classList.remove('hidden');
                document.getElementById('filtered-layout').classList.add('hidden');
                document.getElementById('current-category-title').classList.add('hidden');
            } else {
                renderFilteredResults({ category: category });
            }
        });
    });
}

function renderFilteredResults(filters) {
    const homeLayout = document.getElementById('home-layout');
    const filteredLayout = document.getElementById('filtered-layout');
    const grid = document.getElementById('filtered-news-grid');
    const noResults = document.getElementById('no-results');
    const titleEl = document.getElementById('current-category-title');
    
    homeLayout.classList.add('hidden');
    filteredLayout.classList.remove('hidden');
    titleEl.classList.remove('hidden');

    let news = getNews();
    
    if(filters.category) {
        titleEl.textContent = `${filters.category} News`;
        news = news.filter(n => n.category.toLowerCase() === filters.category.toLowerCase());
    } else if(filters.query) {
        titleEl.textContent = `Search Results for "${filters.query}"`;
        news = news.filter(n => 
            n.title.toLowerCase().includes(filters.query) || 
            n.description.toLowerCase().includes(filters.query) ||
            n.category.toLowerCase().includes(filters.query)
        );
    }

    if(news.length === 0) {
        grid.innerHTML = '';
        noResults.classList.remove('hidden');
    } else {
        noResults.classList.add('hidden');
        grid.innerHTML = news.sort((a,b) => new Date(b.publishedAt) - new Date(a.publishedAt))
                            .map(item => createNewsCard(item)).join('');
    }
}
