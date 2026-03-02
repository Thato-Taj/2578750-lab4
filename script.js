const searchBtn = document.getElementById('search-btn');
const searchInput = document.getElementById('country-input');
const infoSection = document.getElementById('country-info');
const borderSection = document.getElementById('bordering-countries');
const loader = document.getElementById('loading-spinner');
const errorDiv = document.getElementById('error-message');

// Initial setup: hide elements that shouldn't be seen yet
loader.classList.add('hidden');
errorDiv.classList.add('hidden');

/**
 * Helper to clear the UI before a new search
 */
function resetUI() {
    errorDiv.classList.add('hidden');
    errorDiv.textContent = '';
    infoSection.innerHTML = '';
    borderSection.innerHTML = '';
    // Hide the main card background until data is loaded
    infoSection.style.display = 'none'; 
}

async function searchCountry(countryName) {
    try {
        resetUI();
        loader.classList.remove('hidden');

        // 1. Fetch Main Country Data
        const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}`);
        
        if (!response.ok) {
            if (response.status === 404) throw new Error('Country not found. Please check your spelling.');
            throw new Error('Something went wrong with the API.');
        }
        
        const data = await response.json();

        // 2. EDGE CASE FIX: Finding the best match
        // Filter the results to find a country where the common or official name exactly matches the input
        const country = data.find(c => 
            c.name.common.toLowerCase() === countryName.toLowerCase() || 
            c.name.official.toLowerCase() === countryName.toLowerCase()
        ) || data[0]; // Fallback to first result if no exact match is found

        // 3. Render Main Country Card
        infoSection.style.display = 'block';
        infoSection.innerHTML = `
            <img src="${country.flags.svg}" alt="${country.name.common} flag" style="width: 250px; display: block; margin: 0 auto;">
            <h2>${country.name.common}</h2>
            <p><strong>Capital:</strong> ${country.capital ? country.capital[0] : 'No official capital'}</p>
            <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
            <p><strong>Region:</strong> ${country.region}</p>
        `;

        // 4. Handle Borders
        if (country.borders && country.borders.length > 0) {
            borderSection.innerHTML = '<h3>Bordering Countries:</h3>';
            
            // Fetch all border details using the country codes (alpha endpoint)
            const borderPromises = country.borders.map(code => 
                fetch(`https://restcountries.com/v3.1/alpha/${code}`).then(res => res.json())
            );
            
            const borderDataArray = await Promise.all(borderPromises);

            borderDataArray.forEach((borderResult) => {
                const borderCountry = borderResult[0];
                const neighborDiv = document.createElement('div');
                neighborDiv.className = 'neighbor-item';
                // Using your existing styles.css classes
                neighborDiv.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                        <img src="${borderCountry.flags.svg}" alt="${borderCountry.name.common}" width="50" style="border: 1px solid #ddd">
                        <span>${borderCountry.name.common}</span>
                    </div>
                `;
                borderSection.appendChild(neighborDiv);
            });
        } else {
            borderSection.innerHTML = '<p><em>This country is an island or has no land borders.</em></p>';
        }

    } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
        infoSection.style.display = 'none';
    } finally {
        loader.classList.add('hidden');
    }
}

// --- Event Listeners ---

searchBtn.addEventListener('click', () => {
    const val = searchInput.value.trim();
    if (val) searchCountry(val);
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const val = searchInput.value.trim();
        if (val) searchCountry(val);
    }
});