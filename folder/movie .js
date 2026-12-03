// Base URLs for TMDB API and poster images (API_KEY comes from js/config.js)
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

// Storage keys for saving across pages
const WATCHLIST_KEY = "movieCatalogueWatchlist";
const REVIEWS_KEY = "movieCatalogueReviews";


/* these dozen or so lines are what make it so that the ifnormation returns and persists beyond page refresh or naviagating between pages.
 Without this, the lists would always refresh and be empty. */

// Load saved arrays from localStorage when the page opens
let watchlist = loadList(WATCHLIST_KEY);
let reviews = loadList(REVIEWS_KEY);

// Load a JSON array from localStorage (returns an empty array if nothing is saved yet)
function loadList(storageKey) {
    const savedData = localStorage.getItem(storageKey);
    if (!savedData) {
        return [];
    }
    return JSON.parse(savedData);
}

// Save an array to localStorage as JSON text
function saveList(storageKey, listData) {
    localStorage.setItem(storageKey, JSON.stringify(listData));
}








// Reusable function to fetch movie lists from TMDB
// Returns a Promise so calling code can handle the results with .then()
function getMovies(endpoint, extraQuery) {
    let url = BASE_URL + endpoint + "?api_key=" + API_KEY + "&language=en-US";

    if (extraQuery) {
        url = url + extraQuery;
    }

    return fetch(url)
        .then(function(response) {
            if (!response.ok) {
                throw new Error("Network response was not ok");
            }
            return response.json();
        })
        .then(function(data) {
            return data.results;
        });
}

// Helper function to check if a movie is already in a given array
function isMovieInList(movieList, movieId) {
    for (let i = 0; i < movieList.length; i++) {
        if (movieList[i].id === movieId) {
            return true;
        }
    }
    return false;
}

// Add a movie to the watchlist array and save across pages
function addToWatchlist(movie) {
    if (isMovieInList(watchlist, movie.id)) {
        alert(movie.title + " is already in your watchlist.");
        return;
    }

    watchlist.push(movie);
    saveList(WATCHLIST_KEY, watchlist);
    console.log("Watchlist:", watchlist);
    alert(movie.title + " added to watchlist!");
}

// Add a rating/review for a movie into the reviews array and save across pages
function addReview(movie) {
    const ratingInput = prompt("Rate \"" + movie.title + "\" out of 10:");
    if (ratingInput === null || ratingInput.trim() === "") {
        return;
    }

    const commentInput = prompt("Write a short review for \"" + movie.title + "\":");
    const reviewText = commentInput ? commentInput.trim() : "";

    const reviewItem = {
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        rating: ratingInput.trim(),
        review: reviewText
    };

    reviews.push(reviewItem);
    saveList(REVIEWS_KEY, reviews);
    console.log("Reviews:", reviews);
    alert("Saved your review for " + movie.title + "!");
}

// Remove an item from an array by index (using splice from lecture notes)
function removeMovieByIndex(movieList, index) {
    movieList.splice(index, 1);
}

// Display an array of movies inside a chosen container element
function showMovies(movies, containerId, showActions) {
    const container = document.getElementById(containerId);
    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (!movies || movies.length === 0) {
        container.textContent = "No movies found.";
        return;
    }

    movies.forEach(function(movie) {
        const card = document.createElement("div");
        card.className = "movieFrame";

        if (movie.poster_path) {
            const img = document.createElement("img");
            img.src = IMAGE_URL + movie.poster_path;
            img.alt = movie.title + " poster";
            card.appendChild(img);
        }

        const title = document.createElement("h3");
        title.textContent = movie.title;
        card.appendChild(title);

        const rating = document.createElement("p");
        rating.textContent = "Rating: " + movie.vote_average;
        card.appendChild(rating);

        if (showActions) {
            const watchlistBtn = document.createElement("button");
            watchlistBtn.type = "button";
            watchlistBtn.textContent = "Add to Watchlist";
            watchlistBtn.addEventListener("click", function() {
                addToWatchlist(movie);
            });

            const reviewBtn = document.createElement("button");
            reviewBtn.type = "button";
            reviewBtn.textContent = "Rate / Review";
            reviewBtn.addEventListener("click", function() {
                addReview(movie);
            });

            card.appendChild(watchlistBtn);
            card.appendChild(reviewBtn);
        }

        container.appendChild(card);
    });
}

// Render the watchlist array into #watchlistContainer
function renderWatchlist() {
    const container = document.getElementById("watchlistContainer");
    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (watchlist.length === 0) {
        container.textContent = "Your watchlist is empty.";
        return;
    }

    for (let i = 0; i < watchlist.length; i++) {
        const movie = watchlist[i];

        const card = document.createElement("div");
        card.className = "movieFrame";

        if (movie.poster_path) {
            const img = document.createElement("img");
            img.src = IMAGE_URL + movie.poster_path;
            img.alt = movie.title + " poster";
            card.appendChild(img);
        }

        const title = document.createElement("h3");
        title.textContent = movie.title;
        card.appendChild(title);

        const rating = document.createElement("p");
        rating.textContent = "TMDB Rating: " + movie.vote_average;
        card.appendChild(rating);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", function() {
            removeMovieByIndex(watchlist, i);
            saveList(WATCHLIST_KEY, watchlist);
            renderWatchlist();
        });
        card.appendChild(removeBtn);

        container.appendChild(card);
    }
}

// Render the reviews array into #reviewsContainer
function renderReviews() {
    const container = document.getElementById("reviewsContainer");
    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (reviews.length === 0) {
        container.textContent = "You have not reviewed any movies yet.";
        return;
    }

    for (let i = 0; i < reviews.length; i++) {
        const item = reviews[i];

        const card = document.createElement("div");
        card.className = "movieFrame";

        if (item.poster_path) {
            const img = document.createElement("img");
            img.src = IMAGE_URL + item.poster_path;
            img.alt = item.title + " poster";
            card.appendChild(img);
        }

        const title = document.createElement("h3");
        title.textContent = item.title;
        card.appendChild(title);

        const userRating = document.createElement("p");
        userRating.textContent = "Your Rating: " + item.rating + "/10";
        card.appendChild(userRating);

        const userReview = document.createElement("p");
        userReview.textContent = item.review ? "Review: " + item.review : "No written review.";
        card.appendChild(userReview);

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "Delete Review";
        deleteBtn.addEventListener("click", function() {
            removeMovieByIndex(reviews, i);
            saveList(REVIEWS_KEY, reviews);
            renderReviews();
        });
        card.appendChild(deleteBtn);

        container.appendChild(card);
    }
}

// HOME PAGE: Cycles through recently released movies ("/movie/now_playing")
function setupHomeFeaturedMovie() {
    const featuredContainer = document.getElementById("featuredMovie");
    if (!featuredContainer) {
        return;
    }

    getMovies("/movie/now_playing")
        .then(function(movies) {
            if (!movies || movies.length === 0) {
                featuredContainer.textContent = "No recent movies available.";
                return;
            }

            let currentIndex = 0;

            // Show the first movie right away, then cycle every 5 seconds
            showMovies([movies[currentIndex]], "featuredMovie", false);

            setInterval(function() {
                currentIndex = (currentIndex + 1) % movies.length;
                showMovies([movies[currentIndex]], "featuredMovie", false);
            }, 8000);
        })
        .catch(function(error) {
            console.log("Error loading featured movie:", error);
            featuredContainer.textContent = "Could not load recent movie.";
        });
}

// SEARCH PAGE: Search for movies when the form is submitted
function setupSearchPage() {
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("movieSearch");

    if (!searchForm || !searchInput) {
        return;
    }

    searchForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const query = searchInput.value.trim();
        if (query === "") {
            alert("Please enter a movie title.");
            return;
        }

        const extraQuery = "&query=" + query + "&include_adult=false";

        getMovies("/search/movie", extraQuery)
            .then(function(movies) {
                showMovies(movies, "searchResults", true);
            })
            .catch(function(error) {
                console.log("Search error:", error);
                alert("There was a problem searching for movies.");
            });
    });
}

// DISCOVER PAGE: Load popular and top-rated movie lists
function setupDiscoverPage() {
    const popularContainer = document.getElementById("popularMovies");
    const topRatedContainer = document.getElementById("topRatedMovies");

    if (popularContainer) {
        getMovies("/movie/popular")
            .then(function(movies) {
                showMovies(movies.slice(0, 10), "popularMovies", true);
            })
            .catch(function(error) {
                console.log("Popular movies error:", error);
                popularContainer.textContent = "Could not load popular movies.";
            });
    }

    if (topRatedContainer) {
        getMovies("/movie/top_rated")
            .then(function(movies) {
                showMovies(movies.slice(0, 10), "topRatedMovies", true);
            })
            .catch(function(error) {
                console.log("Top rated movies error:", error);
                topRatedContainer.textContent = "Could not load top-rated movies.";
            });
    }
}

function setupWatchlistPage() {
    if (document.getElementById("watchlistContainer")) {
        renderWatchlist();
    }
}

function setupReviewsPage() {
    if (document.getElementById("reviewsContainer")) {
        renderReviews();
    }
}

// Run setup functions depending on which elements exist on the current page
setupHomeFeaturedMovie();
setupSearchPage();
setupDiscoverPage();
setupWatchlistPage();
setupReviewsPage();
