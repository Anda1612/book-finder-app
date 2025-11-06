// Book Finder - script.js
// Implements search against Open Library Search API and renders results.

const searchButton = document.getElementById('search-button');
const keywordInput = document.getElementById('keyword-input');
const resultsContainer = document.getElementById('results-container');

function setLoading(isLoading) {
	if (isLoading) {
		resultsContainer.innerHTML = '<p>Se incarca rezultate...</p>';
	}
}

function showMessage(msg) {
	resultsContainer.innerHTML = `<p>${msg}</p>`;
}

function renderBooks(docs) {
	if (!docs || docs.length === 0) {
		showMessage('Nu s-au gasit rezultate pentru aceasta cautare.');
		return;
	}

	const fragment = document.createDocumentFragment();

	docs.forEach(doc => {
		const title = doc.title || 'Titlu necunoscut';
		const authors = (doc.author_name && doc.author_name.join(', ')) || 'Autor necunoscut';

		// Build cover URL if available
		let coverUrl = '';
		if (doc.cover_i) {
			coverUrl = `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`;
		}

		// Build Open Library link
		const workKey = doc.key || (doc.edition_key && `/books/${doc.edition_key[0]}`) || '';
		const olLink = workKey ? `https://openlibrary.org${workKey}` : null;

		const card = document.createElement('article');
		card.className = 'book-card';

		const img = document.createElement('img');
		img.className = 'book-cover';
		img.alt = coverUrl ? `Coperta pentru ${title}` : 'Fara coperta disponibila';
		img.src = coverUrl || 'https://via.placeholder.com/200x300?text=No+Cover';

		const info = document.createElement('div');
		info.className = 'book-info';

		const h3 = document.createElement('h3');
		h3.className = 'book-title';
		if (olLink) {
			const a = document.createElement('a');
			a.href = olLink;
			a.target = '_blank';
			a.rel = 'noopener noreferrer';
			a.textContent = title;
			h3.appendChild(a);
		} else {
			h3.textContent = title;
		}

		const pAuthor = document.createElement('p');
		pAuthor.className = 'book-author';
		pAuthor.textContent = authors;

		info.appendChild(h3);
		info.appendChild(pAuthor);

		card.appendChild(img);
		card.appendChild(info);

		fragment.appendChild(card);
	});

	resultsContainer.innerHTML = '';
	resultsContainer.appendChild(fragment);
}

async function searchBooks(query) {
	if (!query || query.trim() === '') {
		showMessage('Va rugam sa introduceti un cuvant cheie.');
		return;
	}

	setLoading(true);

	const endpoint = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=20`;

	try {
		const resp = await fetch(endpoint);
		if (!resp.ok) {
			throw new Error(`Server error: ${resp.status}`);
		}
		const data = await resp.json();
		renderBooks(data.docs);
	} catch (err) {
		console.error('Search error', err);
		showMessage('A aparut o eroare de retea sau server. Va rugam incercati mai tarziu.');
	}
}

// Event handlers
searchButton.addEventListener('click', () => {
	const query = keywordInput.value;
	searchBooks(query);
});

// Support pressing Enter in input
keywordInput.addEventListener('keydown', (e) => {
	if (e.key === 'Enter') {
		e.preventDefault();
		searchButton.click();
	}
});

// Optional: focus input on load
keywordInput.focus();

