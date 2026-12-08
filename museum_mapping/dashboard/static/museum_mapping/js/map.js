console.log('Dashboard script loading...');

// Handle browser extension errors
window.addEventListener('error', function(e) {
    if (e.message && e.message.includes('message channel closed')) {
        e.preventDefault();
        return false;
    }
});

window.addEventListener('unhandledrejection', function(e) {
    if (e.reason && e.reason.message && e.reason.message.includes('message channel closed')) {
        e.preventDefault();
        return false;
    }
});

//weather api url
const WEATHER_URL = (lat, lng) => `api/museums/get_weather/?lat=${lat}&lng=${lng}/`;

// Initialize map
console.log('Initializing map...');
const map = L.map('map').setView([54.5, 15.2], 4);

// Add tile layers
const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
});

// Layer control
const baseLayers = {
    "OpenStreetMap": osmLayer
};

L.control.layers(baseLayers).addTo(map);

// Data layers
let museumsLayer = L.layerGroup().addTo(map);
let regionsLayer = L.layerGroup().addTo(map);
console.log('Data layers initialized');

// Current data
let currentMuseums = [];
let currentRegions = [];

// Utility functions
function showLoading(show) {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = show ? 'block' : 'none';
    }
}

function getMuseumColor(museumType) {
    const colors = {
        "art": '#e74c3c',
        "natural history": '#f39c12',
        "maritime": '#3498db',
        "military": '#afb92c',
        "science": '#13990f',
        "transport": '#9348ac',
        "history": '#a695a4',
        "technology": '#5c0bc0' 
    };
    return colors[museumType] || '#3dcbd5';
}

function getRegionColor(density) {
    if (density > 500) return '#121111';
    if (density > 200) return '#3a3737';
    if (density > 100) return '#7a7373';
    if (density > 50) return '#b5a9a9';
    return '#d3c2c2';
}

function showFeatureInfo(properties, type) {
    const info = document.getElementById('feature-info');
    if (!info) return;

    let content = `<strong>${properties.name || 'Unknown'}</strong><br>`;
    if (type == 'museum') {
        content += `Visitors: ${(properties.visitors || 0).toLocaleString()}<br>`;
        content += `Type: ${properties.museum_type || 'Unknown'}`;
    }
    else {
        content += `Population: ${(properties.total_population || 0).toLocaleString()}<br>`;
        content += `Area: ${(properties.area_km2 || 0).toLocaleString()}<br>`;
        content += `Type: ${properties.region_type || 'Unknown'}`;
    }
    
    info.innerHTML = content;
    info.style.display = 'block';
}

function hideFeatureInfo() {
    const info = document.getElementById('feature-info');
    if (info) {
        info.style.display = 'none';
    }
}

// Data loading functions
async function loadMuseums(filters = {}) {
    console.log('Loading museums with filters:', filters);
    try {
        const params = new URLSearchParams(filters);
        const url = `/api/museums/?${params}`;
        console.log('Fetching:', url);

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Museums response:', data);

        // Handle nested GeoJSON format
        let features = [];
        if (data && data.features) {
            // Check if features is an array directly
            if (Array.isArray(data.features)) {
                features = data.features;
            }
            // Check if features is a nested GeoJSON with its own features array
            else if (data.features.features && Array.isArray(data.features.features)) {
                features = data.features.features;
            }
        } else if (Array.isArray(data)) {
            features = data;
        }

        currentMuseums = features;
        displayMuseums(features);
        console.log(` Loaded ${features.length} museums`);

        return features;
    } catch (error) {
        console.error(' Error loading museums:', error);
        currentMuseums = [];
        return [];
    }
}

async function loadRegions(filters = {}) {
    console.log('Loading regions with filters:', filters);
    try {
        const params = new URLSearchParams(filters);
        const url = `/api/regions/?${params}`;
        console.log('Fetching:', url);

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('Regions response:', data);

        // Handle nested GeoJSON format
        let features = [];
        if (data && data.features) {
            // Check if features is an array directly
            if (Array.isArray(data.features)) {
                features = data.features;
            }
            // Check if features is a nested GeoJSON with its own features array
            else if (data.features.features && Array.isArray(data.features.features)) {
                features = data.features.features;
            }
        } else if (Array.isArray(data)) {
            features = data;
        }

        currentRegions = features;
        displayRegions(features);
        console.log(`Loaded ${features.length} regions`);

        return features;
    } catch (error) {
        console.error('Error loading regions:', error);
        currentRegions = [];
        return [];
    }
}

// Display functions - all museums
function displayMuseums(museums) {
    console.log('Displaying museums:', museums.length);
    museumsLayer.clearLayers();

    if (!Array.isArray(museums)) {
        console.warn('Museums data is not an array:', museums);
        return;
    }

    let displayed = 0;

    museums.forEach((museum, index) => {
        try {
            let coords = null;
            let props = null;

            // Handle GeoJSON format
            if (museum.geometry && museum.geometry.coordinates && museum.properties) {
                coords = museum.geometry.coordinates;
                props = museum.properties;
            }
            // Handle PostGIS string format like "SRID=4326;POINT (-0.1278 51.5074)"
            else if (museum.geometry && typeof museum.geometry === 'string' && museum.properties) {
                const match = museum.geometry.match(/POINT\s*\s*([\s+])\s+([\s]+)\s*/); 
                if (match) {
                    coords = [parseFloat(match[1]), parseFloat(match[2])];
                    props = museum.properties;
                }
            }
            // Handle direct object format
            else if (museum.latitude && museum.longitude) {
                coords = [museum.longitude, museum.latitude];
                props = museum;
            }
            // Handle properties with lat/lng
            else if (museum.properties && museum.properties.latitude && museum.properties.longitude) {
                coords = [museum.properties.longitude, museum.properties.latitude];
                props = museum.properties;
            }

            if (!coords || coords.length < 2) {
                console.warn(`Invalid coordinates for museum ${index}:`, museum);
                return;
            }

            if (!props || !props.name) {
                console.warn(`Invalid properties for museum ${index}:`, museum);
                return;
            }

            // Create marker
            const lat = coords[1];
            const lng = coords[0];
            const visitors = props.visitors || 0;
            const radius = 12;

            const marker = L.circleMarker([lat, lng], {
                radius: radius,
                fillColor: getMuseumColor(props.museum_type),
                color: '#ffffff',
                weight: 1,
                opacity: 1,
                fillOpacity: 0.8
            });

            // Add popup
            const popupContent = `
                <div>
                    <h6>${props.name}, ${props.city || 'Unknown'}</h6>
                    <p><strong>Country:</strong> ${props.country || 'Unknown'}</p>
                    <p><strong>Visitors:</strong> ${visitors.toLocaleString()}</p>
                    <p><strong>Type:</strong> ${props.museum_type || 'Unknown'}</p>
                    <p><strong>Admission price:</strong> €${props.admission.toFixed(2) || 'Unknown'}</p>
                    <p><strong>Established:</strong> ${props.established || 'Unknown'}</p>
                    <p><strong>Opening Hours:</strong> ${props.time_opened || 'Unknown'} - ${props.time_closed || 'Unknown'}</p>
                </div>
            `;

            marker.bindPopup(popupContent);

            //setting up onClick for nearby museums function
            marker.on('click', () => {
                if (proximityMode) runProximitySearch(museum);
            });

            //setting up onClick for weather function
            marker.on('click', () => {
                if (weatherMode) runWeatherSearch(museum);
            });

            // Add event listeners
            marker.on('mouseover', () => showFeatureInfo(props, 'museum'));
            marker.on('mouseout', hideFeatureInfo);

            museumsLayer.addLayer(marker);
            displayed++;

        } catch (error) {
            console.error(`Error displaying museum ${index}:`, error, museum);
        }
    });

    console.log(` Successfully displayed ${displayed} museums`);
}

// Display functions - all regions
function displayRegions(regions) {
    console.log('Displaying regions:', regions.length);
    regionsLayer.clearLayers();

    if (!Array.isArray(regions)) {
        console.warn('Regions data is not an array:', regions);
        return;
    }

    let displayed = 0;

    console.log("before foreach")

    regions.forEach((region, index) => {
        try {
            let geometry = null;
            let props = null;

            // Handle GeoJSON format
            if (region.geometry && region.properties) {
                geometry = region.geometry;
                props = region.properties;
            }
            else if (region.geometry && region.name) {
                geometry = region.geometry;
                props = region;
            }

            //skip if geometry is a PostGIS strings (regions are more complex to parse)
            if (!geometry || typeof geometry === 'string') {
                console.warn(`Skipping region with PostGIS string geometry ${index}:`, region);
                return;
            }

            if (!geometry.coordinates) {
                console.warn(`Invalid geometry for region ${index}:`, region);
                return;
            }

            if (!props || !props.name) {
                console.warn(`Invalid properties for region ${index}:`, museum);
                return;
            }

            //create GeoJSON feature
            const geoJsonFeature = {
                type: 'Feature',
                geometry: geometry,
                properties: props
            };

            const layer = L.geoJSON(geoJsonFeature, {
                style: {
                    fillColor: getRegionColor(props.population_density || 0),
                    weight: 1,
                    opacity: 1,
                    color: '#666666',
                    fillOpacity: 0.5
                }
            });

            // Add popup
            const popupContent = `
                <div>
                    <h6>${props.name}, ${props.country || 'Unknown'}</h6>
                    <p><strong>Type:</strong> ${props.region_type || 'Unknown'}</p>
                    <p><strong>Area:</strong> ${props.area_km2.toFixed(0) || 'Unknown'}km²</p>
                    <p><strong>Total population:</strong> ${props.total_population || 'Unknown'}</p>
                    <p><strong>Population density:</strong> ${props.population_density.toFixed(0) || 'Unknown'} people/km²</p>
                    <div>
                        <h6>Land usage:</h6>
                        <p><strong>Agricultural:</strong> ${props.agricultural_area_pct.toFixed(0)}%</p>
                        <p><strong>Forest:</strong> ${props.forest_area_pct.toFixed(0)}%</p>
                        <p><strong>Urban:</strong> ${props.urban_area_pct.toFixed(0)}%</p>
                    </div>
                </div>
            `;

            layer.bindPopup(popupContent);

            // Add event listeners
            layer.on('mouseover', () => showFeatureInfo(props, 'region'));
            layer.on('mouseout', hideFeatureInfo);

            regionsLayer.addLayer(layer);
            displayed++;

        } catch (error) {
            console.error(`Error displaying region ${index}:`, error, region);
        }
    });

    console.log(`Successfully displayed ${displayed} regions`);
}


// Update summary
function updateResultsSummary() {
    console.log('Updating summary...');

    const museumsCount = Array.isArray(currentMuseums) ? currentMuseums.length : 0;
    const regionsCount = Array.isArray(currentRegions) ? currentRegions.length : 0;

    // Update counts
    const museumsCountEl = document.getElementById('museums-count');
    const regionsCountEl = document.getElementById('regions-count');
    const totalVisEl = document.getElementById('total-visitors');
    const totalPopEl = document.getElementById('total-population');

    if (museumsCountEl) museumsCountEl.textContent = museumsCount;
    if (regionsCountEl) regionsCountEl.textContent = regionsCount;

    // Calculate total visitors and total population
    let totalVisitors = 0;
    let totalPopulation = 0;

    if (Array.isArray(currentMuseums)) {
        totalVisitors += currentMuseums.reduce((sum, museum) => {
            const props = museum.properties || museum;
            return sum + (props.visitors || 0);
        }, 0);
    }

    if (Array.isArray(currentRegions)) {
        totalPopulation += currentRegions.reduce((sum, region) => {
            const props = region.properties || region;
            return sum + (props.total_population || 0);
        }, 0);
    }

    if (totalVisEl) {
        totalVisEl.textContent = totalVisitors.toLocaleString();
    }

    if (totalPopEl) {
        totalPopEl.textContent = totalPopulation.toLocaleString();
    }

    console.log('Summary updated:', { museums: museumsCount, regions: currentRegions, visitors: totalVisitors, population: totalPopulation });
}


// Filter functions
function getCurrentFilters() {
    const museumFilters = {};
    const regionFilters = {};


    //museum filters
    //visitors filters
    const museumVisMin = document.getElementById('visitor-min');
    const museumVisMax = document.getElementById('visitor-max');

    if (museumVisMin && museumVisMin.value) museumFilters.visitors_min = museumVisMin.value;
    if (museumVisMax && museumVisMax.value) museumFilters.visitors_max = museumVisMax.value;

    //admission filters
    const museumAdmMin = document.getElementById('admission-min');
    const museumAdmMax = document.getElementById('admission-max');

    if (museumAdmMin && museumAdmMin.value) museumFilters.admission_min = museumAdmMin.value;
    if (museumAdmMax && museumAdmMax.value) museumFilters.admission_max = museumAdmMax.value;

    //established filters
    const museumEstMin = document.getElementById('established-min');
    const museumEstMax = document.getElementById('established-max');

    if (museumEstMin && museumEstMin.value) museumFilters.established_min = museumEstMin.value;
    if (museumEstMax && museumEstMax.value) museumFilters.established_max = museumEstMax.value;

    //Category filters
    const city = document.getElementById('city-filter');
    const museumType = document.getElementById('museum-type-filter');

    if (city && city.value) museumFilters.city = city.value
    if (museumType && museumType.value) museumFilters.museum_type = museumType.value;


    //region filters
    //population filters
    const regionPopMin = document.getElementById('population-min');
    const regionPopMax = document.getElementById('population-max');

    if (regionPopMin && regionPopMin.value) regionFilters.population_min = regionPopMin.value;
    if (regionPopMax && regionPopMax.value) regionFilters.population_max = regionPopMax.value;

    //population density filters
    const regionDensMin = document.getElementById('density-min');
    const regionDensMax = document.getElementById('density-max');

    if (regionDensMin && regionDensMin.value) regionFilters.density_min = regionDensMin.value;
    if (regionDensMax && regionDensMax.value) regionFilters.density_max = regionDensMax.value;

    //area filters
    const regionAreaMin = document.getElementById('area-min');
    const regionAreaMax = document.getElementById('area-max');

    if (regionAreaMin && regionAreaMin.value) regionFilters.area_min = regionAreaMin.value;
    if (regionAreaMax && regionAreaMax.value) regionFilters.area_max = regionAreaMax.value;

    //land-use filters
    const regionAgriMin = document.getElementById('agricultural-min');
    const regionForMin = document.getElementById('forest-min');
    const regionUrbMin = document.getElementById('urban-min');

    if (regionAgriMin && regionAgriMin.value) regionFilters.agri_min = regionAgriMin.value;
    if (regionForMin && regionForMin.value) regionFilters.forest_min = regionForMin.value;
    if (regionUrbMin && regionUrbMin.value) regionFilters.urban_min = regionUrbMin.value;

    //category filters
    const regionType = document.getElementById('region-type-filter');

    if (regionType && regionType.value) regionFilters.region_type = regionType.value;


    return { museums: museumFilters, regions: regionFilters };
}

async function applyFilters() {
    console.log('Applying filters...');
    showLoading(true);

    try {
        const filters = getCurrentFilters();
        console.log('Filters to apply:', filters);

        await Promise.all([
            loadMuseums(filters.museums),
            loadRegions(filters.regions) 
        ]);

        updateResultsSummary();
    } catch (error) {
        console.error('Error applying filters:', error);
        alert('Error applying filters. Please try again.');
    } finally {
        showLoading(false);
    }
}

function clearFilters() {
    console.log('Clearing filters...');

    // Clear all inputs
    const inputs = document.querySelectorAll('input[type="number"], select');
    inputs.forEach(input => {
        input.value = '';
    });

    // Reset defaults
    const museumVisMin = document.getElementById('museum-vis-min');
    const regionPopMin = document.getElementById('region-pop-min');

    if (museumVisMin) museumVisMin.value = '0';
    if (regionPopMin) regionPopMin.value = '0';


    // Reload data
    loadInitialData();
}

function toggleMuseumsLayer() {
    const checkbox = document.getElementById('show-museums');
    if (checkbox && checkbox.checked) {
        if (!map.hasLayer(museumsLayer)) {
            map.addLayer(museumsLayer);
        }
    } else {
        if (map.hasLayer(museumsLayer)) {
            map.removeLayer(museumsLayer);
        }
    }
}

function toggleRegionsLayer() {
    const checkbox = document.getElementById('show-regions');
    if (checkbox && checkbox.checked) {
        if (!map.hasLayer(regionsLayer)) {
            map.addLayer(regionsLayer);
        }
    } else {
        if (map.hasLayer(regionsLayer)) {
            map.removeLayer(regionsLayer);
        }
    }
}


// Initial data loading
async function loadInitialData() {
    console.log('Loading initial data...');
    showLoading(true);

    try {
        await Promise.all([
            loadMuseums({}),
            loadRegions({})
        ]);

        updateResultsSummary();
        console.log('Initial data loaded successfully');
    } catch (error) {
        console.error('Error loading initial data:', error);
        alert('Error loading data. Please refresh the page.');
    } finally {
        showLoading(false);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM ready, setting up dashboard...');

    // Set up event listeners
    const elements = {
        'apply-filters': applyFilters,
        'clear-filters': clearFilters,
        'show-museums': toggleMuseumsLayer,
        'show-regions': toggleRegionsLayer,
    };

    Object.entries(elements).forEach(([id, handler]) => {
        const element = document.getElementById(id);
        if (element) {
            if (element.type === 'checkbox') {
                element.addEventListener('change', handler);
            } else {
                element.addEventListener('click', handler);
            }
            console.log(`Event listener added for: ${id}`);
        } else {
            console.warn(`Element not found: ${id}`);
        }
    });

    // Load initial data
    loadInitialData();

    //set up for nearby museums
    setupProximitySearch(map);

    //set up for museums weather
    setupWeatherSearch(map);
});

//following functions are all related to nearby api
//nearby museums data
let proximityMode = null;
let searchMarker = null;
let proximityLayer;

//nearby museums function -> setting up map to be ready for click
function setupProximitySearch(map) {
    proximityLayer = L.layerGroup().addTo(map);

    document.getElementById('nearby-museums').addEventListener('click', () => {
        setProximityMode(map, 'nearest');
    });
}

//nearby museums function -> setting to proximity mode
function setProximityMode(map, mode) {
    console.log("setProximityMode");
    proximityMode = proximityMode === mode ? null : mode;
    map.getContainer().style.cursor = 'crosshair';
    clearProximityResults(map);
}

//nearby museums function -> running search
async function runProximitySearch(museum) {

    if (!proximityMode) return;
    // These coordinates come from the selected museum's existing API record.
    const lat = Number(museum.properties.latitude);
    const lng = Number(museum.properties.longitude);
    const radiusKm = Number(500); //arbitrary number -> 500km from museum

    clearProximityResults(map);
    try {
        //calling the api
        const response = await fetch(`/api/museums/nearby/?lat=${lat}&lng=${lng}&distance=${radiusKm}`);

        const data = await response.json();

        searchMarker = L.marker([lat, lng]).addTo(map);
        const museums = data.features;
        const heading = `${museums.length} nearby museums to ${museum.properties.name}`;
        showProximityResults(museums, heading);

        museums.forEach((museum) => L.marker([
            museum.coordinates.lat, museum.coordinates.lng
        ]).addTo(proximityLayer));
    } catch (error) {
        console.log(error.message);
    }
}

//nearby museums function -> showing data
function showProximityResults(museums, heading) {
    console.log("showProximitySearch");
    const results = document.getElementById('nearby-results');

    results.replaceChildren();

    const title = document.createElement('strong');
    title.textContent = heading;
    results.append(title);
    const list = document.createElement('ol');

    museums.forEach((museums) => {
        const item = document.createElement('li');
        item.textContent = `${museums.properties.name}, ${museums.properties.country}`;
        list.append(item);
    });
    results.append(list);
}

//nearby museums function -> dashboard of pre-existing data
function clearProximityResults(map) {
    console.log("clearProximityResults");
    if (searchMarker) map.removeLayer(searchMarker);
    proximityLayer?.clearLayers();
    document.getElementById('nearby-results').replaceChildren();
}


//following functions are all related to weather api
//weather data
let weatherMode = null;
let weatherMarker = null;
let weatherLayer;

//weather function -> setting up map to be ready for click
function setupWeatherSearch(map) {
    weatherLayer = L.layerGroup().addTo(map);

    document.getElementById('weather-museums').addEventListener('click', () => {
        setWeatherMode(map, 'weather');
    });
    
}

//weather function -> setting to proximity mode
function setWeatherMode(map, mode) {
    console.log("setWeatherMode");
    weatherMode = weatherMode === mode ? null : mode;
    map.getContainer().style.cursor = 'crosshair';
    clearWeatherResults(map);
}

//weather function -> running search
async function runWeatherSearch(museum) {
    if (!weatherMode) return;
    // These coordinates come from the selected museum's existing API record.
    const lat = Number(museum.properties.latitude);
    const lng = Number(museum.properties.longitude);

    clearWeatherResults(map);
    try {
        //calling the api
        const response = await fetch(WEATHER_URL(lat, lng));

        const data = await response.json();

        weatherMarker = L.marker([lat, lng]).addTo(map);

        const heading = `Weather at ${museum.properties.name}`;
        showWeatherResults(data, heading);
    } catch (error) {
        console.log(error.message);
    }
}

//weather function -> showing data
function showWeatherResults(weather, heading) {
    console.log("showWeatherResults");
    const results = document.getElementById('weather-results');

    results.replaceChildren();

    const iconUrl = `https://cdn.aerisapi.com/wxblox/icons/${encodeURIComponent(weather.icon)}`;
    const description = escapeHtml(weather.weather);

    const title = document.createElement('strong');
    title.textContent = heading;
    results.append(title);

    const br = document.createElement('br');
    results.append(br);
    
    //adding the icon to results
    const icon = document.createElement('img');
    icon.src = iconUrl;
    icon.alt = description;
    results.append(icon);

    //adding the weather type to results
    const type = document.createElement('p');
    type.textContent = description;
    results.append(type);

    //adding the temperature to results
    const temp = document.createElement('p');
    temp.textContent = `${Number(weather.temp).toFixed(1)}°C`;
    results.append(temp);
}

//weather function -> dashboard of pre-existing data
function clearWeatherResults(map) {
    console.log("clearWeatherResults");
    if (weatherMarker) map.removeLayer(weatherMarker);
    weatherLayer?.clearLayers();
    document.getElementById('weather-results').replaceChildren();
}


// Text from external APIs is escaped before it is placed in popup HTML
    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (character) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[character]));
    }

console.log('Dashboard script loaded');