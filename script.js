const API_KEY = "bd62974b";
const API_URL = "https://www.omdbapi.com/";
const PLACEHOLDER_POSTER =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='600' viewBox='0 0 400 600'%3E%3Crect width='400' height='600' fill='%231e293b'/%3E%3Ctext x='200' y='285' fill='%23ffffff' font-family='Arial' font-size='32' font-weight='700' text-anchor='middle'%3ENo Poster%3C/text%3E%3Ctext x='200' y='330' fill='%2394a3b8' font-family='Arial' font-size='20' text-anchor='middle'%3EImage unavailable%3C/text%3E%3C/svg%3E";

const trendingMovieTitles = [
    "Avatar",
    "Titanic",
    "The Matrix",
    "Joker",
    "Dune",
    "Black Panther",
    "Spider-Man: No Way Home",
    "Top Gun: Maverick",
];

const fallbackMovies = [
    {
        Title: "Inception",
        Year: "2010",
        imdbID: "tt1375666",
        Type: "movie",
        Poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjYwMF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg",
        Rated: "PG-13",
        Runtime: "148 min",
        Genre: "Action, Adventure, Sci-Fi",
        Director: "Christopher Nolan",
        Actors: "Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page",
        Plot: "A skilled thief enters people's dreams to steal secrets and is offered a chance to erase his criminal past.",
        imdbRating: "8.8",
    },
    {
        Title: "Interstellar",
        Year: "2014",
        imdbID: "tt0816692",
        Type: "movie",
        Poster: "https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDUtN2I2NC00NTcxLWEwNDktYTM4MmYwODQ4Y2Y5XkEyXkFqcGc@._V1_SX300.jpg",
        Rated: "PG-13",
        Runtime: "169 min",
        Genre: "Adventure, Drama, Sci-Fi",
        Director: "Christopher Nolan",
        Actors: "Matthew McConaughey, Anne Hathaway, Jessica Chastain",
        Plot: "Explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        imdbRating: "8.7",
    },
    {
        Title: "The Dark Knight",
        Year: "2008",
        imdbID: "tt0468569",
        Type: "movie",
        Poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwNDk2MV5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg",
        Rated: "PG-13",
        Runtime: "152 min",
        Genre: "Action, Crime, Drama",
        Director: "Christopher Nolan",
        Actors: "Christian Bale, Heath Ledger, Aaron Eckhart",
        Plot: "Batman faces the Joker, a criminal mastermind who plunges Gotham City into chaos.",
        imdbRating: "9.0",
    },
    {
        Title: "Avengers: Endgame",
        Year: "2019",
        imdbID: "tt4154796",
        Type: "movie",
        Poster: "https://m.media-amazon.com/images/M/MV5BMTc5MDY0MjU2Nl5BMl5BanBnXkFtZTgwMzQ4NzMxNzM@._V1_SX300.jpg",
        Rated: "PG-13",
        Runtime: "181 min",
        Genre: "Action, Adventure, Drama",
        Director: "Anthony Russo, Joe Russo",
        Actors: "Robert Downey Jr., Chris Evans, Mark Ruffalo",
        Plot: "The Avengers assemble once more to reverse Thanos's devastating snap.",
        imdbRating: "8.4",
    },
];

const elements = {
    body: document.body,
    themeBtn: document.getElementById("themeBtn"),
    movieInput: document.getElementById("movieInput"),
    searchBtn: document.getElementById("searchBtn"),
    loading: document.getElementById("loading"),
    movieContainer: document.getElementById("movieContainer"),
    trendingMovies: document.getElementById("trendingMovies"),
    favoriteMovies: document.getElementById("favoriteMovies"),
    clearHistory: document.getElementById("clearHistory"),
    historyList: document.getElementById("historyList"),
};

let favorites = loadFromStorage("favoriteMovies", []);
let history = loadFromStorage("movieSearchHistory", []);

document.addEventListener("DOMContentLoaded", () => {
    applySavedTheme();
    renderTrendingMovies();
    renderFavorites();
    renderHistory();
});

elements.themeBtn.addEventListener("click", toggleTheme);
elements.searchBtn.addEventListener("click", handleSearch);
elements.movieInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        handleSearch();
    }
});
elements.clearHistory.addEventListener("click", clearSearchHistory);

elements.trendingMovies.addEventListener("click", handleMovieCardClick);
elements.favoriteMovies.addEventListener("click", handleFavoriteCardClick);
elements.movieContainer.addEventListener("click", handleDetailsClick);
elements.historyList.addEventListener("click", handleHistoryClick);

async function handleSearch() {
    const movieName = elements.movieInput.value.trim();

    if (!movieName) {
        showMessage("Please enter a movie name.");
        return;
    }

    setLoading(true);
    addToHistory(movieName);

    try {
        const movie = await fetchMovieByTitle(movieName);

        if (!movie) {
            showMessage("Movie not found. Try another title.");
            return;
        }

        renderMovieDetails(movie);
    } catch (error) {
        showMessage("Something went wrong while searching. Please try again.");
    } finally {
        setLoading(false);
    }
}

async function fetchMovieByTitle(title) {
    if (!hasApiKey()) {
        return findFallbackMovie(title);
    }

    const response = await fetch(
        `${API_URL}?apikey=${API_KEY}&t=${encodeURIComponent(title)}&plot=full`
    );
    const data = await response.json();

    return data.Response === "True" ? data : null;
}

async function fetchMovieById(imdbID) {
    if (!hasApiKey()) {
        return fallbackMovies.find((movie) => movie.imdbID === imdbID) || null;
    }

    const response = await fetch(
        `${API_URL}?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`
    );
    const data = await response.json();

    return data.Response === "True" ? data : null;
}

function renderMovieDetails(movie) {
    const favorite = isFavorite(movie.imdbID);

    elements.movieContainer.innerHTML = `
        <div class="movie-details">
            <img src="${getPoster(movie)}" alt="${escapeHtml(movie.Title)} poster" onerror="this.onerror=null; this.src='${PLACEHOLDER_POSTER}'">

            <div class="movie-info">
                <h2>${escapeHtml(movie.Title)}</h2>

                <div class="movie-meta">
                    <span>${escapeHtml(movie.Year || "N/A")}</span>
                    <span>${escapeHtml(movie.Rated || "N/A")}</span>
                    <span>${escapeHtml(movie.Runtime || "N/A")}</span>
                    <span>${escapeHtml(movie.Genre || "N/A")}</span>
                </div>

                <p><strong>Rating:</strong> ${escapeHtml(movie.imdbRating || "N/A")}</p>
                <p><strong>Director:</strong> ${escapeHtml(movie.Director || "N/A")}</p>
                <p><strong>Actors:</strong> ${escapeHtml(movie.Actors || "N/A")}</p>
                <p><strong>Plot:</strong> ${escapeHtml(movie.Plot || "N/A")}</p>

                <button class="favorite-btn" data-action="toggle-favorite" data-id="${movie.imdbID}">
                    <i class="${favorite ? "fa-solid" : "fa-regular"} fa-heart"></i>
                    ${favorite ? "Remove Favorite" : "Add to Favorite"}
                </button>
            </div>
        </div>
    `;

    elements.movieContainer.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function renderTrendingMovies() {
    elements.trendingMovies.innerHTML = '<div class="empty">Loading trending movies...</div>';

    const movies = hasApiKey()
        ? await fetchTrendingMovies()
        : fallbackMovies;

    elements.trendingMovies.innerHTML = movies.length
        ? movies.map(createMovieCard).join("")
        : '<div class="empty">Trending movies are not available right now.</div>';
}

async function fetchTrendingMovies() {
    const movieRequests = trendingMovieTitles.map((title) => fetchMovieByTitle(title));
    const movies = await Promise.all(movieRequests);

    return movies.filter(Boolean);
}

function createMovieCard(movie) {
    return `
        <div class="movie-card">
            <img src="${getPoster(movie)}" alt="${escapeHtml(movie.Title)} poster" onerror="this.onerror=null; this.src='${PLACEHOLDER_POSTER}'">

            <div class="movie-content">
                <h3>${escapeHtml(movie.Title)}</h3>
                <p><span class="rating">IMDb ${escapeHtml(movie.imdbRating || "N/A")}</span>
                <span class="year">${escapeHtml(movie.Year || "N/A")}</span></p>
                <p>${escapeHtml(movie.Genre || movie.Type || "Movie")}</p>

                <div class="card-buttons">
                    <button class="details-btn" data-action="details" data-id="${movie.imdbID}">
                        Details
                    </button>
                    <button class="fav-btn" data-action="toggle-favorite" data-id="${movie.imdbID}">
                        <i class="${isFavorite(movie.imdbID) ? "fa-solid" : "fa-regular"} fa-heart"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderFavorites() {
    if (!favorites.length) {
        elements.favoriteMovies.innerHTML = '<div class="empty">No favorite movies added.</div>';
        return;
    }

    elements.favoriteMovies.innerHTML = favorites
        .map((movie) => `
            <div class="movie-card">
                <img src="${getPoster(movie)}" alt="${escapeHtml(movie.Title)} poster" onerror="this.onerror=null; this.src='${PLACEHOLDER_POSTER}'">

                <div class="movie-content">
                    <h3>${escapeHtml(movie.Title)}</h3>
                    <p><span class="rating">IMDb ${escapeHtml(movie.imdbRating || "N/A")}</span>
                    <span class="year">${escapeHtml(movie.Year || "N/A")}</span></p>

                    <div class="card-buttons">
                        <button class="details-btn" data-action="details" data-id="${movie.imdbID}">
                            Details
                        </button>
                    </div>

                    <button class="remove-btn" data-action="remove-favorite" data-id="${movie.imdbID}">
                        Remove Favorite
                    </button>
                </div>
            </div>
        `)
        .join("");
}

function renderHistory() {
    elements.historyList.innerHTML = history
        .map((item) => `<li data-title="${escapeHtml(item)}">${escapeHtml(item)}</li>`)
        .join("");
}

function handleMovieCardClick(event) {
    const button = event.target.closest("button");
    if (!button) return;

    handleMovieAction(button.dataset.action, button.dataset.id);
}

function handleFavoriteCardClick(event) {
    const button = event.target.closest("button");
    if (!button) return;

    handleMovieAction(button.dataset.action, button.dataset.id);
}

function handleDetailsClick(event) {
    const button = event.target.closest("button");
    if (!button) return;

    handleMovieAction(button.dataset.action, button.dataset.id);
}

async function handleMovieAction(action, imdbID) {
    if (!action || !imdbID) return;

    if (action === "details") {
        setLoading(true);

        try {
            const movie = await fetchMovieById(imdbID);
            if (movie) renderMovieDetails(movie);
        } finally {
            setLoading(false);
        }
    }

    if (action === "toggle-favorite") {
        const movie = await fetchMovieById(imdbID);
        if (movie) toggleFavorite(movie);
    }

    if (action === "remove-favorite") {
        removeFavorite(imdbID);
    }
}

function handleHistoryClick(event) {
    const item = event.target.closest("li");
    if (!item) return;

    elements.movieInput.value = item.dataset.title;
    handleSearch();
}

function toggleFavorite(movie) {
    if (isFavorite(movie.imdbID)) {
        removeFavorite(movie.imdbID);
        return;
    }

    favorites.unshift(movie);
    saveFavorites();
    renderFavorites();
    renderTrendingMovies();
    renderMovieDetails(movie);
}

function removeFavorite(imdbID) {
    favorites = favorites.filter((movie) => movie.imdbID !== imdbID);
    saveFavorites();
    renderFavorites();
    renderTrendingMovies();

    const currentFavoriteButton = elements.movieContainer.querySelector(
        `[data-action="toggle-favorite"][data-id="${imdbID}"]`
    );

    if (currentFavoriteButton) {
        currentFavoriteButton.innerHTML = '<i class="fa-regular fa-heart"></i> Add to Favorite';
    }
}

function isFavorite(imdbID) {
    return favorites.some((movie) => movie.imdbID === imdbID);
}

function addToHistory(title) {
    history = [title, ...history.filter((item) => item.toLowerCase() !== title.toLowerCase())].slice(0, 10);
    localStorage.setItem("movieSearchHistory", JSON.stringify(history));
    renderHistory();
}

function clearSearchHistory() {
    history = [];
    localStorage.removeItem("movieSearchHistory");
    renderHistory();
}

function toggleTheme() {
    elements.body.classList.toggle("light");
    const isLight = elements.body.classList.contains("light");

    elements.themeBtn.innerHTML = isLight
        ? '<i class="fa-solid fa-sun"></i> Light Mode'
        : '<i class="fa-solid fa-moon"></i> Dark Mode';

    localStorage.setItem("movieTheme", isLight ? "light" : "dark");
}

function applySavedTheme() {
    const savedTheme = localStorage.getItem("movieTheme");

    if (savedTheme === "light") {
        elements.body.classList.add("light");
        elements.themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
    }
}

function saveFavorites() {
    localStorage.setItem("favoriteMovies", JSON.stringify(favorites));
}

function loadFromStorage(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (error) {
        return fallback;
    }
}

function showMessage(message) {
    elements.movieContainer.innerHTML = `<div class="empty">${escapeHtml(message)}</div>`;
}

function setLoading(isLoading) {
    elements.loading.classList.toggle("hidden", !isLoading);
}

function findFallbackMovie(title) {
    const searchTerm = title.toLowerCase();

    return (
        fallbackMovies.find((movie) => movie.Title.toLowerCase() === searchTerm) ||
        fallbackMovies.find((movie) => movie.Title.toLowerCase().includes(searchTerm)) ||
        null
    );
}

function hasApiKey() {
    return API_KEY && API_KEY !== "YOUR_OMDB_API_KEY";
}

function getPoster(movie) {
    return movie.Poster && movie.Poster !== "N/A" ? movie.Poster : PLACEHOLDER_POSTER;
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
