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
  
  

</html>
