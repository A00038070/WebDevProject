// Base URLs for TMDB API and poster images (API_KEY comes from js/config.js)
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

// Storage keys for saving across pages
const WATCHLIST_KEY = "movieCatalogueWatchlist";
const REVIEWS_KEY = "movieCatalogueReviews";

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

// Function to fetch movie lists from TMDB.
function getMovies(endpoint, extraQuery) {
    let url = BASE_URL + endpoint + "?api_key=" + API_KEY + "&language=en-US";

    if (extraQuery) {
        url = url + extraQuery;
    }

    return fetch(url)
        .then(function(response) {
            if (!response.ok) {
                throw new Error("Network response was not up to par.");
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

// Add a movie to the watchlist
function addToWatchlist(movie) {
    if (isMovieInList(watchlist, movie.id)) {
        alert(movie.title + " is already in your watchlist buckaroo.");
        return;
    }

    watchlist.push(movie);
    saveList(WATCHLIST_KEY, watchlist);
    alert(movie.title + " added to watchlist!");
}

// Add a rating & review object from a movie card
function addReview(movie) {
    const ratingInput = prompt("Rate \"" + movie.title + "\" out of 5 stars:");
    if (ratingInput === null || ratingInput.trim() === "") {
        return;
    }

    const commentInput = prompt("Write a short review for \"" + movie.title + "\":");
    const reviewText = commentInput ? commentInput.trim() : "";

    const reviewObj = {
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path || "",
        rating: ratingInput.trim(),
        review: reviewText,
        watchStatus: "Watched",
        recommended: true
    };

    reviews.push(reviewObj);
    saveList(REVIEWS_KEY, reviews);
    alert("Saved your review for " + movie.title + "!");
}

// Remove item by index using splice
function removeMovieByIndex(movieList, index) {
    movieList.splice(index, 1);
}

// Display movies (search and discover)
function showMovies(movies, containerId, showActions) {
    const container = document.getElementById(containerId);
    if (!container) {
        return;
    }

    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }

    if (!movies || movies.length === 0) {
        const emptyBox = document.createElement("div");
        emptyBox.className = "NOmoviesfound";

        const msg = document.createElement("p");
        msg.textContent = "No movies found.";
        emptyBox.appendChild(msg);

        const emptyImg = document.createElement("img");
        emptyImg.src = "images/noresults.png";
        emptyImg.alt = "No movies found";
        emptyBox.appendChild(emptyImg);

        container.appendChild(emptyBox);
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

    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }

    if (watchlist.length === 0) {
        const emptyMsg = document.createElement("p");
        emptyMsg.className = "NOwatchlist";
        emptyMsg.textContent = "Your watchlist is empty.";
        container.appendChild(emptyMsg);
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

// Edit an existing review object in the reviews array and update DOM
function editReviewItem(index) {
    const item = reviews[index];
    if (!item) {
        return;
    }

    const updatedRating = prompt("Update rating out of 5 for \"" + item.title + "\":", item.rating);
    if (updatedRating === null || updatedRating.trim() === "") {
        return;
    }

    const updatedComment = prompt("Update review for \"" + item.title + "\":", item.review);
    if (updatedComment === null) {
        return;
    }

    item.rating = updatedRating.trim();
    item.review = updatedComment.trim();

    saveList(REVIEWS_KEY, reviews);
    renderReviews();
}

// Render the reviews array of objects into #reviewsContainer
function renderReviews() {
    const container = document.getElementById("reviewsContainer");
    if (!container) {
        return;
    }

    while (container.firstChild) {
        container.removeChild(container.firstChild);
    }

    if (reviews.length === 0) {
        const emptyReview = document.createElement("p");
        emptyReview.className = "NOwatchlist";
        emptyReview.textContent = "You have not reviewed any movies yet.";
        container.appendChild(emptyReview);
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
        userRating.textContent = "Your Rating: " + item.rating + "/5";
        card.appendChild(userRating);

        const statusLine = document.createElement("p");
        statusLine.textContent = "Status: " + (item.watchStatus || "Watched") + (item.recommended ? " | Recommended" : "");
        card.appendChild(statusLine);

        const userReview = document.createElement("p");
        userReview.className = "reviewbox";
        userReview.textContent = item.review ? item.review : "No written review.";
        card.appendChild(userReview);

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.textContent = "Edit Review";
        editBtn.addEventListener("click", function() {
            editReviewItem(i);
        });
        card.appendChild(editBtn);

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
function updateMovieBox(container, movie, includeDetails) {
    if (!container || !movie) {
        return;
    }

    let img = container.querySelector("img");
    if (!img) {
        img = document.createElement("img");
        container.appendChild(img);
    }

    if (movie.poster_path) {
        img.src = IMAGE_URL + movie.poster_path;
        img.alt = movie.title + " poster";
        img.style.display = "block";
    } else {
        img.removeAttribute("src");
        img.alt = movie.title;
        img.style.display = "none";
    }

    if (includeDetails) {
        let title = container.querySelector("h3");
        let rating = container.querySelector("p");

        if (!title || !rating) {
            title = document.createElement("h3");
            rating = document.createElement("p");
            container.appendChild(title);
            container.appendChild(rating);
        }

        title.textContent = movie.title;
        rating.textContent = "Rating: " + movie.vote_average;
    }
}

// Display the previous, current, and next movies in order
function showFeaturedStrip(movies, currentIndex, prevBox, mainBox, nextBox) {
    const total = movies.length;
    const prevIndex = (currentIndex - 1 + total) % total;
    const nextIndex = (currentIndex + 1) % total;

    updateMovieBox(prevBox, movies[prevIndex], false);
    updateMovieBox(mainBox, movies[currentIndex], true);
    updateMovieBox(nextBox, movies[nextIndex], false);
}

// HOME PAGE: Cycle through recently released movies ("/movie/now_playing")
function setupHomeFeaturedMovie() {
    const mainBox = document.getElementById("featuredMovie");
    if (!mainBox) {
        return;
    }

    const prevBox = document.getElementById("prevMovie");
    const nextBox = document.getElementById("nextMovie");

    getMovies("/movie/now_playing")
        .then(function(movies) {
            if (!movies || movies.length === 0) {
                mainBox.textContent = "No recent movies available.";
                return;
            }

            let currentIndex = 0;

            showFeaturedStrip(movies, currentIndex, prevBox, mainBox, nextBox);

            setInterval(function() {
                currentIndex = (currentIndex + 1) % movies.length;
                showFeaturedStrip(movies, currentIndex, prevBox, mainBox, nextBox);
            }, 6000);
        })
        .catch(function(error) {
            console.log("Error loading featured movie:", error);
            mainBox.textContent = "Could not load recent movie.";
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
        if (query === "" || query.length < 2) {
            return;
        }

        const extraQuery = "&query=" + encodeURIComponent(query) + "&include_adult=false";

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

// DISCOVER PAGE: Load popular, top-rated, and genre movie lists
function setupDiscoverPage() {
    const popularContainer = document.getElementById("popularMovies");
    const topRatedContainer = document.getElementById("topRatedMovies");

    if (popularContainer) {
        getMovies("/movie/popular")
            .then(function(movies) {
                showMovies(movies.slice(0, 15), "popularMovies", true);
            })
            .catch(function(error) {
                console.log("Popular movies error:", error);
                popularContainer.textContent = "Could not load popular movies.";
            });
    }

    if (topRatedContainer) {
        getMovies("/movie/top_rated")
            .then(function(movies) {
                showMovies(movies.slice(0, 15), "topRatedMovies", true);
            })
            .catch(function(error) {
                console.log("Top rated movies error:", error);
                topRatedContainer.textContent = "Could not load top-rated movies.";
            });
    }

    const genreSelect = document.getElementById("genreSelect");
    const genreContainer = document.getElementById("genreMovies");

    if (genreSelect && genreContainer) {
        function loadSelectedGenre() {
            const genreId = genreSelect.value;
            getMovies("/discover/movie", "&with_genres=" + genreId)
                .then(function(movies) {
                    showMovies(movies.slice(0, 10), "genreMovies", true);
                })
                .catch(function(error) {
                    console.log("Genre movies error:", error);
                    genreContainer.textContent = "Could not load genre movies.";
                });
        }

        loadSelectedGenre();
        genreSelect.addEventListener("change", loadSelectedGenre);
    }
}

// REVIEWS PAGE: Handle #reviewForm submission and render saved reviews
function setupReviewsPage() {
    const reviewForm = document.getElementById("reviewForm");

    if (reviewForm) {
        reviewForm.addEventListener("submit", function(event) {
            event.preventDefault();

            const titleInput = document.getElementById("reviewTitle");
            const ratingSelect = document.getElementById("reviewRating");
            const checkedStatus = document.querySelector('input[name="watchStatus"]:checked');
            const recommendCheck = document.getElementById("reviewRecommend");
            const commentInput = document.getElementById("reviewComment");

            const titleVal = titleInput ? titleInput.value.trim() : "";
            if (titleVal === "") {
                alert("Please enter a movie title.");
                return;
            }

            const newReviewObj = {
                id: Date.now(),
                title: titleVal,
                poster_path: "",
                rating: ratingSelect ? ratingSelect.value : "5",
                review: commentInput ? commentInput.value.trim() : "",
                watchStatus: checkedStatus ? checkedStatus.value : "Watched",
                recommended: recommendCheck ? recommendCheck.checked : false
            };

            reviews.push(newReviewObj);
            saveList(REVIEWS_KEY, reviews);
            reviewForm.reset();
            renderReviews();
        });
    }

    if (document.getElementById("reviewsContainer")) {
        renderReviews();
    }
}

function setupWatchlistPage() {
    if (document.getElementById("watchlistContainer")) {
        renderWatchlist();
    }
}



// Run setup functions once the DOM is ready
document.addEventListener("DOMContentLoaded", function() {
    setupHomeFeaturedMovie();
    setupSearchPage();
    setupDiscoverPage();
    setupWatchlistPage();
    setupReviewsPage();

    const burgerMenu = document.getElementById("burgerMenu");
    const navLinks = document.querySelector(".linknav");
    if (burgerMenu && navLinks) {
        burgerMenu.addEventListener("click", function() {
            navLinks.classList.toggle("open");
        });
    }
});
