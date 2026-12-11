// Initial Mock Data (Fallback)
const fallbackNews = [
    {
        id: '1',
        title: 'India Successfully Launches Next-Gen Communications Satellite',
        description: 'ISRO has successfully placed the new communication satellite into orbit, significantly boosting the country\'s broadband infrastructure and capabilities.',
        image: 'https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'Science',
        source: 'Space India',
        author: 'Dr. Ramesh Kumar',
        publishedAt: new Date(Date.now() - 3600000).toISOString(),
        url: '#'
    }
];

// Helper to get stored news
function getNews() {
    return JSON.parse(localStorage.getItem('newsData')) || fallbackNews;
}

// Helper to save news
function saveNews(newsArray) {
    localStorage.setItem('newsData', JSON.stringify(newsArray));
}

// Fetch live news from public API
async function fetchLiveNews() {
    try {
        console.log("Fetching live Indian news via RSS...");
        
        // Define endpoints using RSS2JSON to parse Times of India (TOI) RSS feeds
        // This guarantees authentic Indian news, actual timestamps, and bypasses CORS/SSL issues
        const endpoints = [
            { url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftimesofindia.indiatimes.com%2Frssfeeds%2F-2128936835.cms', cat: 'National' },
            { url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftimesofindia.indiatimes.com%2Frssfeeds%2F1898055.cms', cat: 'Business' },
            { url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftimesofindia.indiatimes.com%2Frssfeeds%2F66949542.cms', cat: 'Technology' },
            { url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftimesofindia.indiatimes.com%2Frssfeeds%2F4719148.cms', cat: 'Sports' },
            { url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftimesofindia.indiatimes.com%2Frssfeeds%2F1081479906.cms', cat: 'Entertainment' },
            { url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftimesofindia.indiatimes.com%2Frssfeeds%2F-2128672765.cms', cat: 'Science' },
            { url: 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Ftimesofindia.indiatimes.com%2Frssfeeds%2F296589292.cms', cat: 'International' }
        ];

        let freshNews = [];
        let idCounter = 1;

        // Fetch all categories simultaneously
        const promises = endpoints.map(async (endpoint) => {
            try {
                const response = await fetch(endpoint.url);
                if (!response.ok) return;
                const data = await response.json();

                if (data.status === 'ok' && data.items) {
                    data.items.forEach(item => {
                        // Create a clean description by stripping HTML tags from the RSS output
                        const tempDiv = document.createElement("div");
                        tempDiv.innerHTML = item.description || "";
                        const cleanDesc = tempDiv.textContent || tempDiv.innerText || "Click to read full story on the original source website.";

                        // Try to find image from enclosure, thumbnail, or regex inside description
                        let imageUrl = 'https://images.unsplash.com/photo-1546422904-90eab23c3d7e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                        if (item.enclosure && item.enclosure.link) {
                            imageUrl = item.enclosure.link;
                        } else if (item.thumbnail) {
                            imageUrl = item.thumbnail;
                        } else {
                            const imgMatch = item.description.match(/src="([^"]+)"/);
                            if (imgMatch) imageUrl = imgMatch[1];
                        }

                        // Use actual pubDate, fallback to now if missing
                        let pubDateStr = item.pubDate;
                        // Replace spaces if necessary so it parses correctly in JS Date
                        const dt = pubDateStr ? new Date(pubDateStr) : new Date();

                        freshNews.push({
                            id: (idCounter++).toString(),
                            title: item.title,
                            description: cleanDesc.substring(0, 200) + (cleanDesc.length > 200 ? '...' : ''),
                            image: imageUrl,
                            category: endpoint.cat,
                            source: 'Times of India',
                            author: item.author || 'TOI News',
                            publishedAt: dt.toISOString(),
                            url: item.link || '#'
                        });
                    });
                }
            } catch (err) {
                console.error(`Failed to fetch ${endpoint.cat}:`, err);
            }
        });

        await Promise.all(promises);

        if (freshNews.length > 0) {
            saveNews(freshNews);
            console.log("Live Indian news updated successfully with actual timestamps!");
            // Dispatch a custom event to tell the app to re-render
            window.dispatchEvent(new Event('newsUpdated'));
        }
    } catch (error) {
        console.error("Failed to fetch live news:", error);
        // On first load, if we have nothing, set fallback
        if (!localStorage.getItem('newsData')) {
            saveNews(fallbackNews);
        }
    }
}

// Initial fetch if empty, otherwise fetch immediately
if (!localStorage.getItem('newsData')) {
    fetchLiveNews();
} else {
    // Optionally fetch right away to get the latest
    fetchLiveNews();
}

// Set up 15-minute interval (15 * 60 * 1000 = 900000 ms)
setInterval(fetchLiveNews, 900000);
