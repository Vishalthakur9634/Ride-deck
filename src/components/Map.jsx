import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, ZoomControl, Circle, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';

// ─── Custom SVG Icons ────────────────────────────────────────────────────────

const pickupIcon = L.divIcon({
  html: `<div style="
    width:16px;height:16px;background:#1F6F5F;border-radius:50%;
    border:3px solid white;box-shadow:0 2px 8px rgba(31,111,95,0.5);
    animation:marker-float 2s ease-in-out infinite;
  "></div>`,
  className: '',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const dropoffIcon = L.divIcon({
  html: `<div style="
    width:16px;height:16px;background:#FF5252;border-radius:3px;
    border:3px solid white;box-shadow:0 2px 8px rgba(255,82,82,0.5);
    transform:rotate(45deg);
  "></div>`,
  className: '',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

const createDriverIcon = (isAnimated = true) => L.divIcon({
  html: `
    <div class="driver-marker-container" style="width:44px;height:44px;position:relative;">
      ${isAnimated ? `<div class="driver-marker-ping" style="
        position:absolute;inset:0;border-radius:50%;
        background:rgba(31,111,95,0.25);
        animation:marker-ping 1.5s cubic-bezier(0,0,0.2,1) infinite;
      "></div>` : ''}
      <div class="driver-marker-inner" style="
        position:absolute;inset:4px;
        background:#1F6F5F;border-radius:50%;
        border:2.5px solid #F0E9B6;
        display:flex;align-items:center;justify-content:center;
        box-shadow:0 4px 12px rgba(31,111,95,0.45);
      ">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F0E9B6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
          <circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>
        </svg>
      </div>
    </div>`,
  className: '',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

const nearbyDriverIcon = L.divIcon({
  html: `<div style="
    width:32px;height:32px;position:relative;
    background:#1F6F5F;border-radius:50%;
    border:2px solid rgba(240,233,182,0.8);
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 2px 8px rgba(31,111,95,0.35);
  ">
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#F0E9B6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
      <circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>
    </svg>
  </div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

// ─── Routing Component ────────────────────────────────────────────────────────

const Routing = ({ pickup, dropoff, onRouteFound }) => {
  const map = useMap();
  const routingControlRef = useRef(null);
  const onRouteFoundRef = useRef(onRouteFound);

  useEffect(() => { onRouteFoundRef.current = onRouteFound; }, [onRouteFound]);

  useEffect(() => {
    if (!map) return;
    let control;
    try {
      control = L.Routing.control({
        waypoints: [L.latLng(pickup[0], pickup[1]), L.latLng(dropoff[0], dropoff[1])],
        lineOptions: {
          styles: [
            { color: '#1F6F5F', weight: 5, opacity: 0.9 },
            { color: '#6FCF97', weight: 3, opacity: 0.6, dashArray: '8, 6' }
          ]
        },
        show: false,
        addWaypoints: false,
        routeWhileDragging: false,
        draggableWaypoints: false,
        fitSelectedRoutes: true,
        createMarker: () => null,
      }).addTo(map);

      control.on('routesfound', (e) => {
        const routes = e.routes;
        if (routes?.length > 0 && onRouteFoundRef.current) {
          onRouteFoundRef.current({
            distance: routes[0].summary.totalDistance,
            duration: routes[0].summary.totalTime,
            coordinates: routes[0].coordinates,
          });
        }
      });

      control.on('routingerror', (e) => console.debug('Routing error:', e.error));
      routingControlRef.current = control;
    } catch (err) {
      console.error('Routing init error:', err);
    }

    return () => {
      const c = routingControlRef.current;
      if (c) {
        routingControlRef.current = null;
        try {
          c.setWaypoints([]);
          if (map?.getContainer()) {
            try { map.removeControl(c); } catch (e) { /* ignore */ }
          }
        } catch (e) { console.debug('Routing cleanup:', e); }
      }
    };
  }, [map]);

  useEffect(() => {
    if (routingControlRef.current?.getPlan() && pickup && dropoff) {
      try {
        routingControlRef.current.setWaypoints([
          L.latLng(pickup[0], pickup[1]),
          L.latLng(dropoff[0], dropoff[1]),
        ]);
      } catch (err) { console.warn('Waypoint update error:', err); }
    }
  }, [pickup, dropoff]);

  return null;
};

// ─── Animated Driver Marker ───────────────────────────────────────────────────

const AnimatedDriverMarker = ({ position, animated = true }) => {
  const markerRef = useRef(null);
  const prevPosition = useRef(position);
  const animFrameRef = useRef(null);

  useEffect(() => {
    if (!markerRef.current || !position) return;
    const prev = prevPosition.current;
    if (!prev) { prevPosition.current = position; return; }

    const startTime = performance.now();
    const duration = 1500; // 1.5s smooth interpolation

    const animate = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Ease in-out cubic
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

      const lat = prev[0] + (position[0] - prev[0]) * eased;
      const lng = prev[1] + (position[1] - prev[1]) * eased;
      markerRef.current?.setLatLng([lat, lng]);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        prevPosition.current = position;
      }
    };

    cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animFrameRef.current);
  }, [position]);

  if (!position) return null;

  return (
    <Marker
      ref={markerRef}
      position={position}
      icon={createDriverIcon(animated)}
    >
      <Popup>Your Driver</Popup>
    </Marker>
  );
};

// ─── Map Fit/Recenter ─────────────────────────────────────────────────────────

const RecenterMap = ({ pickup, dropoff, markers, bottomPadding }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const bounds = L.latLngBounds([]);
    if (pickup?.[0] !== undefined) bounds.extend(pickup);
    if (dropoff?.[0] !== undefined) bounds.extend(dropoff);
    markers?.forEach(m => { if (m.position?.[0] !== undefined) bounds.extend(m.position); });

    if (bounds.isValid()) {
      map.flyToBounds(bounds, {
        paddingTopLeft: [60, 60],
        paddingBottomRight: [60, bottomPadding || 60],
        maxZoom: 15,
        duration: 1.2,
      });
    }
  }, [pickup, dropoff, markers, map, bottomPadding]);

  return null;
};

// ─── Main Map Component ───────────────────────────────────────────────────────

const Map = ({
  center = [28.6139, 77.2090],
  zoom = 13,
  markers = [],
  pickup,
  dropoff,
  driverLocation,
  onRouteFound,
  children,
  bottomPadding = 50,
  heatmapData = [],
  nearbyDrivers = [],
}) => {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom={true}
      zoomControl={false}
      className="h-full w-full z-0"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ZoomControl position="bottomright" />
      <RecenterMap pickup={pickup} dropoff={dropoff} markers={markers} bottomPadding={bottomPadding} />

      {/* Heat zones */}
      {heatmapData.map((data, i) => (
        <Circle
          key={i}
          center={[data.lat, data.lng]}
          radius={data.radius || 1000}
          pathOptions={{ fillColor: data.color || '#1F6F5F', fillOpacity: 0.15, color: 'transparent' }}
        />
      ))}

      {/* Nearby driver dots (discovery phase) */}
      {nearbyDrivers.map((driver, i) => (
        driver.currentLocation?.coordinates && (
          <Marker
            key={`nearby-${i}`}
            position={[driver.currentLocation.coordinates[1], driver.currentLocation.coordinates[0]]}
            icon={nearbyDriverIcon}
          >
            <Popup>
              <div className="text-xs font-bold text-[#1F6F5F]">{driver.name || 'Driver'}</div>
            </Popup>
          </Marker>
        )
      ))}

      {/* Animated live driver marker (during ride) */}
      {driverLocation?.lat && driverLocation?.lng && (
        <AnimatedDriverMarker position={[driverLocation.lat, driverLocation.lng]} />
      )}

      {/* Custom markers (e.g. ride requests on driver dashboard) */}
      {markers.map((marker, index) => {
        if (!marker.position || marker.position[0] === undefined) return null;
        const icon = marker.icon === 'car' ? createDriverIcon(false) : undefined;
        return (
          <Marker key={index} position={marker.position} icon={icon}>
            <Popup>{marker.popup}</Popup>
          </Marker>
        );
      })}

      {/* Pickup marker */}
      {pickup?.[0] !== undefined && !dropoff && (
        <Marker position={pickup} icon={pickupIcon}>
          <Popup>Pickup</Popup>
        </Marker>
      )}

      {/* Both pickup + dropoff + routing */}
      {pickup?.[0] !== undefined && dropoff?.[0] !== undefined && (
        <>
          <Marker position={pickup} icon={pickupIcon}><Popup>Pickup</Popup></Marker>
          <Marker position={dropoff} icon={dropoffIcon}><Popup>Dropoff</Popup></Marker>
          <Routing pickup={pickup} dropoff={dropoff} onRouteFound={onRouteFound} />
        </>
      )}

      {children}
    </MapContainer>
  );
};

export default Map;
