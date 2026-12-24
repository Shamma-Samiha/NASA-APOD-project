const count = 10;

const apiUrl = `https://science.nasa.gov/wp-json/wp/v2/apod-basic?page=1&per_page=${count}`;

let resultsArray = [];

// Get 10 pictures from NASA API
async function getNasaPictures() {
    try {
        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        resultsArray = await response.json();

        console.log(resultsArray);

    } catch (error) {
        console.log(error);
    }
}

// On Load
getNasaPictures();