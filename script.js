
const resultsNav = document.getElementById('resultsNav');
const favoritesNav = document.getElementById('favoritesNav');
const imagesContainer = document.querySelector('.images-container');
const saveConfirmed = document.querySelector('.save-confirmed');
const loader = document.querySelector('.loader');

const [favoritesBtn, loadMoreBtn] =
    resultsNav.querySelectorAll('.clickable');

const backBtn = favoritesNav.querySelector('.clickable');


// NASA API AETUP
const count = 10;

const apiUrl = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic';

let pageNumber = 1;
let isLoading = false;
let saveTimer;

const resultsArray = [];
let favorites = {};

// Get Favorites from localStorage
try {
    favorites = JSON.parse(localStorage.getItem('nasaFavorites')) || {};
} catch (error) {
    console.warn('Could not read favorites.', error);
}

// Remove HTML tags from NASA description
function plainText(html) {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    return doc.body.textContent.trim();
}

// Create DOM Elements
function createDOMNodes(items, page) {

    items.forEach((result) => {

        if (!result.url?.startsWith('https://')) return;

        // Card Container
        const card = document.createElement('div');
        card.classList.add('card');

        // Link
        const link = document.createElement('a');
        link.href = result.url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'View on NASA';

        // Image
        if (result.media_type === 'image' &&
            result.hdurl?.startsWith('https://')) {

            const image = document.createElement('img');

            image.alt = plainText(result.title);
            image.loading = 'lazy';
            image.classList.add('card-img-top');

            image.onerror = () => {
                link.href = result.url;
                link.textContent = 'View on NASA';
            };

            link.href = result.hdurl;
            link.replaceChildren(image);
            image.src = result.hdurl;
        }

        // Card Body
        const cardBody = document.createElement('div');
        cardBody.classList.add('card-body');

        // Card Title
        const cardTitle = document.createElement('h5');
        cardTitle.classList.add('card-title');
        cardTitle.textContent = plainText(result.title);

        // Save Text
        const saveText = document.createElement('button');
        saveText.type = 'button';
        saveText.classList.add('clickable');

        if (page === 'favorites') {

            saveText.textContent = 'Remove Favorite';

            saveText.onclick = () => {
                removeFavorite(result.url);
            };

        } else {

            saveText.disabled = Boolean(favorites[result.url]);

            saveText.textContent = saveText.disabled
                ? 'Saved'
                : 'Add to Favorites';

            saveText.onclick = () => {
                saveFavorite(result, saveText);
            };
        }

        // Card Text
        const cardText = document.createElement('p');
        cardText.classList.add('card-text');
        cardText.textContent = plainText(result.explanation);

        // Footer Container
        const footer = document.createElement('small');
        footer.classList.add('text-muted');

        // Date
        const date = document.createElement('strong');
        date.textContent = result.date;

        // Copyright
        const copyrightResult = result.copyright || '';

        // Append
        footer.append(date, ' ', copyrightResult);

        cardBody.append(
            cardTitle,
            saveText,
            cardText,
            footer
        );

        card.append(link, cardBody);

        imagesContainer.appendChild(card);

    });
}

// Update DOM
function updateDOM(page) {

    if (isLoading) return;

    const showFavorites = page === 'favorites';

    saveConfirmed.classList.add('hidden');

    resultsNav.classList.toggle('hidden', showFavorites);

    favoritesNav.classList.toggle('hidden', !showFavorites);

    imagesContainer.textContent = '';

    const currentArray = showFavorites
        ? Object.values(favorites)
        : resultsArray;

    if (showFavorites && currentArray.length === 0) {
        imagesContainer.textContent = 'No favorites yet.';
    }

    createDOMNodes(currentArray, page);
}

// Add Result to Favorites
function saveFavorite(result, button) {

    if (favorites[result.url]) return;

    const {
        url,
        hdurl,
        media_type,
        title,
        explanation,
        date,
        copyright
    } = result;

    favorites[url] = {
        url,
        hdurl,
        media_type,
        title,
        explanation,
        date,
        copyright
    };

    // Set Favorites in localStorage
    try {
        localStorage.setItem(
            'nasaFavorites',
            JSON.stringify(favorites)
        );

    } catch (error) {

        delete favorites[url];
        alert('Could not save this favorite.');
        return;
    }

    button.textContent = 'Saved';
    button.disabled = true;

    // Show Save Confirmation for 2 Seconds
    saveConfirmed.classList.remove('hidden');

    clearTimeout(saveTimer);

    saveTimer = setTimeout(() => {
        saveConfirmed.classList.add('hidden');
    }, 2000);
}

// Remove Item from Favorites
function removeFavorite(itemUrl) {

    const item = favorites[itemUrl];

    delete favorites[itemUrl];

    // Update localStorage
    try {
        localStorage.setItem(
            'nasaFavorites',
            JSON.stringify(favorites)
        );

    } catch (error) {

        favorites[itemUrl] = item;
        alert('Could not remove this favorite.');
        return;
    }

    updateDOM('favorites');
}

// Get 10 pictures from NASA API
async function getNasaPictures() {

    if (isLoading) return;

    isLoading = true;

    loader.classList.remove('hidden');

    try {
        const response = await fetch(`${apiUrl}?page=${pageNumber}&per_page=${count}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        // Prevent duplicate cards
        const newItems = data.filter((item) =>
            item.url?.startsWith('https://') &&
            !resultsArray.some((old) => old.url === item.url)
        );

        createDOMNodes(newItems, 'results');

        resultsArray.push(...newItems);

        pageNumber++;

        if (data.length < count) {
            loadMoreBtn.classList.add('hidden');
        }

        if (!resultsArray.length) {
            imagesContainer.textContent = 'No posts available.';
        }

    } catch (error) {
        console.log(error);
        alert('Could not load NASA posts. Click Load More to retry.');

    } finally {

        loader.classList.add('hidden');
        isLoading = false;
    }
}

// Event Listeners
favoritesBtn.onclick = () => {
    updateDOM('favorites');
};

loadMoreBtn.onclick = getNasaPictures;

backBtn.textContent = 'Back to Results';

backBtn.onclick = () => {
    updateDOM('results');
};

// On Load
imagesContainer.textContent = '';
getNasaPictures();