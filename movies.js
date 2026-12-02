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
