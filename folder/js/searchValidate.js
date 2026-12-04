$(document).ready(function() {
    $("#searchForm").validate({
        rules: {
            movieSearch: {
                required: true,
                minlength: 2
            }
        },
        messages: {
            movieSearch: {
                required: "Please enter a movie title.",
                minlength: "Type at least 2 characters to search."
            }
        },
        errorClass: "searchError",
        errorElement: "span"
    });
});
