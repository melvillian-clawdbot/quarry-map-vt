// Initialize the map centered on Vermont
const map = L.map('map').setView([44.0, -72.7], 8);

// Add OpenStreetMap tiles
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
}).addTo(map);

// Store markers for filtering
let markers = [];
let selectedQuarry = null;

// Get marker color based on stone type
function getMarkerColor(primaryStone) {
    const colors = {
        granite: '#8b4513',
        marble: '#e8e8e8',
        slate: '#475569',
        mixed: '#667788'
    };
    return colors[primaryStone] || '#4a5568';
}

// Get marker emoji based on stone type
function getMarkerEmoji(primaryStone) {
    const emojis = {
        granite: '🪨',
        marble: '⬜',
        slate: '🔲',
        mixed: '🔷'
    };
    return emojis[primaryStone] || '⛏️';
}

// Create custom icon based on stone type
function createCustomIcon(quarry) {
    const color = getMarkerColor(quarry.primaryStone);
    const emoji = getMarkerEmoji(quarry.primaryStone);
    const borderColor = quarry.status === 'active' ? '#22c55e' : '#ef4444';

    return L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
            background: ${color};
            color: ${quarry.primaryStone === 'marble' ? '#333' : 'white'};
            border-radius: 50%;
            width: 35px;
            height: 35px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            border: 3px solid ${borderColor};
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            font-weight: bold;
        ">${emoji}</div>`,
        iconSize: [35, 35],
        iconAnchor: [17.5, 17.5],
        popupAnchor: [0, -17.5]
    });
}

// Format years in operation
function formatYears(years) {
    return years ? `${years} years` : 'N/A';
}

// Format status
function formatStatus(status) {
    const statusClass = status === 'active' ? 'active' : status === 'inactive' ? 'inactive' : 'unknown';
    const statusText = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown';
    return `<span class="popup-status ${statusClass}">${statusText}</span>`;
}

// Create popup content for a quarry
function createPopupContent(quarry) {
    const stoneTags = quarry.stoneTypes.map(stone =>
        `<span class="stone-tag">${stone}</span>`
    ).join('');

    return `
        <div class="popup-content">
            <div class="popup-title">${quarry.name}</div>
            <div class="popup-location">📍 ${quarry.location}, ${quarry.town}, VT</div>

            <div class="popup-field">
                <div class="popup-label">Website</div>
                <div class="popup-value">
                    ${quarry.website && quarry.website !== 'N/A'
                        ? `<a href="${quarry.website}" target="_blank">${quarry.website}</a>`
                        : 'N/A'}
                </div>
            </div>

            <div class="popup-field">
                <div class="popup-label">Email Contact</div>
                <div class="popup-value">
                    ${quarry.email && quarry.email !== 'N/A'
                        ? `<a href="mailto:${quarry.email}">${quarry.email}</a>`
                        : 'N/A'}
                </div>
            </div>

            <div class="popup-field">
                <div class="popup-label">Types of Stone Available</div>
                <div class="popup-value">
                    <div class="stone-types">${stoneTags}</div>
                </div>
            </div>

            <div class="popup-field">
                <div class="popup-label">Years in Existence</div>
                <div class="popup-value">
                    ${quarry.yearEstablished ? `Established ${quarry.yearEstablished} (${quarry.yearsInOperation} years)` : 'N/A'}
                </div>
            </div>

            <div class="popup-field">
                <div class="popup-label">Status</div>
                <div class="popup-value">
                    ${formatStatus(quarry.status)}
                </div>
            </div>

            ${quarry.notes ? `
                <div class="popup-field">
                    <div class="popup-label">Additional Information</div>
                    <div class="popup-value" style="font-size: 12px; font-style: italic; color: #4a5568;">
                        ${quarry.notes}
                    </div>
                </div>
            ` : ''}
        </div>
    `;
}

// Add markers for all quarries
function addMarkers() {
    vtQuarries.forEach(quarry => {
        const marker = L.marker(quarry.coordinates, {
            icon: createCustomIcon(quarry)
        }).addTo(map);

        marker.bindPopup(createPopupContent(quarry), {
            maxWidth: 350,
            className: 'custom-popup'
        });

        marker.on('click', () => {
            selectQuarry(quarry.id);
        });

        marker.quarryData = quarry;
        markers.push(marker);
    });
}

// Update statistics display
function updateStats() {
    document.getElementById('totalQuarries').textContent = quarryStats.total;
    document.getElementById('activeQuarries').textContent = quarryStats.active;
    document.getElementById('graniteCount').textContent = quarryStats.granite;
    document.getElementById('marbleCount').textContent = quarryStats.marble;
    document.getElementById('slateCount').textContent = quarryStats.slate;
}

// Create sidebar list items
function createSidebarList() {
    const container = document.getElementById('quarryListContainer');

    // Sort quarries: active first, then by name
    const sortedQuarries = [...vtQuarries].sort((a, b) => {
        if (a.status === 'active' && b.status !== 'active') return -1;
        if (a.status !== 'active' && b.status === 'active') return 1;
        return a.name.localeCompare(b.name);
    });

    sortedQuarries.forEach(quarry => {
        const item = document.createElement('div');
        item.className = 'quarry-item';
        item.id = `quarry-item-${quarry.id}`;

        const statusClass = quarry.status === 'active' ? 'active' : quarry.status === 'inactive' ? 'inactive' : 'unknown';
        const statusText = quarry.status ? quarry.status.charAt(0).toUpperCase() + quarry.status.slice(1) : 'Unknown';

        item.innerHTML = `
            <div class="quarry-name">${quarry.name}</div>
            <div class="quarry-location">${quarry.location}, ${quarry.town}</div>
            <div style="margin-top: 6px;">
                <span class="quarry-type">${quarry.primaryStone}</span>
                <span class="quarry-status ${statusClass}">${statusText}</span>
            </div>
        `;

        item.addEventListener('click', () => {
            selectQuarry(quarry.id);
            map.setView(quarry.coordinates, 13);

            // Find and open the marker popup
            const marker = markers.find(m => m.quarryData.id === quarry.id);
            if (marker) {
                marker.openPopup();
            }
        });

        container.appendChild(item);
    });
}

// Select a quarry (highlight in sidebar and on map)
function selectQuarry(quarryId) {
    // Remove previous selection
    document.querySelectorAll('.quarry-item').forEach(item => {
        item.classList.remove('selected');
    });

    // Add selection to clicked item
    const item = document.getElementById(`quarry-item-${quarryId}`);
    if (item) {
        item.classList.add('selected');
        selectedQuarry = quarryId;

        // Scroll item into view
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// Initialize the application
function init() {
    updateStats();
    addMarkers();
    createSidebarList();

    console.log('Vermont Quarries Map loaded successfully');
    console.log(`Total quarries: ${quarryStats.total}`);
    console.log(`Active: ${quarryStats.active}, Inactive: ${quarryStats.inactive}`);
    console.log(`Granite: ${quarryStats.granite}, Marble: ${quarryStats.marble}, Slate: ${quarryStats.slate}`);
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}