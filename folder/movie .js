const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

async function fetchMovies(endpoint, parameters = "") {
    const url = BASE_URL + endpoint
        + "?api_key=" + API_KEY
        + "&language=en-US" + parameters;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("API error: " + response.status);
    }

    const data = await response.json();

    return data.results;
}



// physical display.
function displayMovies(movies, containerId, showButtons = true) {
    const container = document.getElementById(containerId);

    container.innerHTML = "";

    if (movies.length === 0) {
        container.textContent = "No movies found.";
        return;
    }

    movies.forEach(function(movie) {

        const card = document.createElement("div");
        card.className = "movie-card";

        if (movie.poster_path) {
            const poster = document.createElement("img");
            poster.src = IMAGE_URL + movie.poster_path;
            poster.alt = movie.title;
            card.appendChild(poster);
        }

        const title = document.createElement("h3");
        title.textContent = movie.title;
        card.appendChild(title);

        const rating = document.createElement("p");
        rating.textContent = "TMDB Rating: " + movie.vote_average;
        card.appendChild(rating);

        if (showButtons) {
            const watchlistButton = document.createElement("button");
            watchlistButton.textContent = "Add to Watchlist";

            watchlistButton.addEventListener("click", function() {
                saveMovie(movie, "watchlist");
            });

            const favouriteButton = document.createElement("button");
            favouriteButton.textContent = "Add to Favourites";

            favouriteButton.addEventListener("click", function() {
                saveMovie(movie, "favourites");
            });

            card.appendChild(watchlistButton);
            card.appendChild(favouriteButton);
        }

        container.appendChild(card);
    });
}


// this next part is for the search function basically. (search page)
const searchForm = document.getElementById("searchForm");

if (searchForm) {
    searchForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const searchTerm = document
            .getElementById("movieSearch").value.trim();

        if (searchTerm === "") {
            alert("Please enter a movie name.");
            return;
        }

        try {
            const movies = await fetchMovies(
                "/search/movie",
                "&query=" + encodeURIComponent(searchTerm)
                + "&include_adult=false"
            );

            displayMovies(movies, "searchResults");

        } catch (error) {
            alert("Unable to retrieve movies.");
            console.log(error);
        }
    });
}



//discovery queue. also image display.
async function loadMovies(endpoint, containerId) {

    try {
        const movies = await fetchMovies(endpoint);

        displayMovies(movies.slice(0, 10), containerId);

    } catch (error) {
        document.getElementById(containerId).textContent =
            "Unable to load movies.";

        console.log(error);
    }
}

if (document.getElementById("popularMovies")) {
    loadMovies("/movie/popular", "popularMovies");
}

if (document.getElementById("topRatedMovies")) {
    loadMovies("/movie/top_rated", "topRatedMovies");
}



// (bonus possible page) discovery / movie recommendation
async function loadMovies(endpoint, containerId) {

    try {
        const movies = await fetchMovies(endpoint);

        displayMovies(movies.slice(0, 10), containerId);

    } catch (error) {
        document.getElementById(containerId).textContent =
            "Unable to load movies.";

        console.log(error);
    }
}

if (document.getElementById("popularMovies")) {
    loadMovies("/movie/popular", "popularMovies");
}

if (document.getElementById("topRatedMovies")) {
    loadMovies("/movie/top_rated", "topRatedMovies");
}


// get saved
function getSavedMovies(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

function saveMovie(movie, listName) {

    const movies = getSavedMovies(listName);

    const alreadySaved = movies.some(function(savedMovie) {
        return savedMovie.id === movie.id;
    });

    if (alreadySaved) {
        alert("This movie is already saved.");
        return;
    }

    movies.push(movie);

    localStorage.setItem(
        listName,
        JSON.stringify(movies)
    );

    saveRecentMovie(movie, listName);

    alert(movie.title + " added to " + listName);
}



// totototototo
function saveRecentMovie(movie, action) {

    let recentMovies = getSavedMovies("recentMovies");

    recentMovies = recentMovies.filter(function(item) {
        return item.id !== movie.id;
    });

    recentMovies.unshift({
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        action: action,
        date: new Date().toISOString()
    });

    recentMovies = recentMovies.slice(0, 5);

    localStorage.setItem(
        "recentMovies",
        JSON.stringify(recentMovies)
    );
}






// mysterious mystery code
if (document.getElementById("recentMovies")) {

    const recentMovies = getSavedMovies("recentMovies");

    displayMovies(recentMovies, "recentMovies", false);
}
