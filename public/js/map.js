
maptilersdk.config.apiKey = window.API_KEY;

const map = new maptilersdk.Map({
  container: 'map', // container's id or the HTML element in which the SDK will render the map
  style: maptilersdk.MapStyle.STREETS,
  center: [77.2088, 28.6139], // starting position [lng, lat] Delhi coordinates
  zoom: 14 // starting zoom
});

const marker = new maptilersdk.Marker({color: "red"})
      .setLngLat([77.2088, 28.6139])
      .addTo(map);



// Add circle marker at listing location
if (listing && listing.geometry && listing.geometry.coordinates) {
  const coordinates = listing.geometry.coordinates;
  const lng = coordinates[0];
  const lat = coordinates[1];
  
  // Center map on listing location
  map.setCenter([lng, lat]);
  map.setZoom(13);
  
  // Add red circle
  map.on('load', () => {
    map.addSource('circle-source', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [lng, lat]
        }
      }
    });

    // Add circle layer
    map.addLayer({
      id: 'circle-layer',
      type: 'circle',
      source: 'circle-source',
      paint: {
        'circle-radius': 15,
        'circle-color': '#ff0000',
        'circle-opacity': 0.7,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff'
      }
    });

    // Add popup with "I am here"
    const popup = new maptilersdk.Popup({ offset: 25 }).setHTML(
      '<div style="font-weight: bold; color: red;">I am here</div>'
    );

    // Create marker with popup
    const marker = new maptilersdk.Marker({ color: '#e70808ff' })
      .setLngLat([lng, lat])
      .setPopup(popup)
      .addTo(map);

    // Open popup
    marker.togglePopup();
  });
}
