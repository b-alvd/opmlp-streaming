const API_KEY = 'e96d78e275d57f80529c92668597cfe9';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';
const VIDLINK_BASE = 'https://vidlink.pro/movie/';

let currentCategory = 'popular';

async function fetchMovies(category = 'popular', query = '') {
    const container = document.getElementById('moviesContainer');
    container.innerHTML = '<div class="loading">Chargement...</div>';

    try {
        let url;
        if (query) {
            url = `${BASE_URL}/search/movie?api_key=${API_KEY}&language=fr-FR&query=${encodeURIComponent(query)}`;
        } else {
            url = `${BASE_URL}/movie/${category}?api_key=${API_KEY}&language=fr-FR`;
        }

        const response = await fetch(url);
        const data = await response.json();
        displayMovies(data.results);
    } catch (error) {
        container.innerHTML = '<div class="loading">Erreur de chargement. Veuillez ajouter votre clé API TMDb.</div>';
    }
}

function displayMovies(movies) {
    const container = document.getElementById('moviesContainer');
    
    if (!movies || movies.length === 0) {
        container.innerHTML = '<div class="loading">Aucun film trouvé.</div>';
        return;
    }

    container.innerHTML = movies.map(movie => `
        <div class="movie-card" onclick="playMovie(${movie.id}, '${movie.title.replace(/'/g, "\\'")}')">
            <img src="${movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/200x300?text=No+Image'}" 
                    alt="${movie.title}" 
                    class="movie-poster">
            <div class="movie-info">
                <div class="movie-title">${movie.title}</div>
                <div class="movie-rating">⭐ ${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}</div>
            </div>
        </div>
    `).join('');
}

function playMovie(tmdbId, title) {
    const modal = document.getElementById('playerModal');
    const iframe = document.getElementById('playerFrame');
    const details = document.getElementById('movieDetails');
    
    iframe.src = `${VIDLINK_BASE}${tmdbId}`;
    details.innerHTML = `<h2>🎬 ${title}</h2><p>En cours de lecture...</p>`;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closePlayer() {
    const modal = document.getElementById('playerModal');
    const iframe = document.getElementById('playerFrame');
    
    iframe.src = '';
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Recherche
let searchTimeout;
document.getElementById('searchInput').addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        const query = e.target.value.trim();
        if (query.length > 2) {
            fetchMovies('popular', query);
        } else if (query.length === 0) {
            fetchMovies(currentCategory);
        }
    }, 500);
});

// Onglets de catégories
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentCategory = btn.dataset.category;
        document.getElementById('searchInput').value = '';
        fetchMovies(currentCategory);
    });
});

// Fermer le modal avec Échap
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePlayer();
});

// Chargement initial

fetchMovies('popular');
