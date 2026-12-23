import { useCallback, useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  Check,
  Loader2,
  LocateFixed,
  MapPin,
  Search,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const HYDERABAD_CENTER = { lat: 17.385044, lng: 78.486671 };

const PIN_HTML = `
  <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
    <div style="width:34px;height:34px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:#D92D20;border:2.5px solid #171311;box-shadow:2px 2px 0 #171311;display:flex;align-items:center;justify-content:center;">
      <div style="width:11px;height:11px;border-radius:9999px;background:#F5A623;border:1.5px solid #171311;transform:rotate(45deg);"></div>
    </div>
  </div>
`;

async function reverseGeocode(lat, lng) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.display_name) {
      const short = data.display_name.split(',').slice(0, 3).join(',').trim();
      return short || data.display_name;
    }
  } catch {
    // Fallback to coordinate label when offline or blocked
  }
  return null;
}

export default function MapLocationPicker({
  open,
  onOpenChange,
  initialLocation = null,
  onConfirm,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const leafletRef = useRef(null);

  const [selectedPin, setSelectedPin] = useState(
    initialLocation || {
      lat: HYDERABAD_CENTER.lat,
      lng: HYDERABAD_CENTER.lng,
      accuracy: undefined,
      label: 'Hyderabad (Drag pin or tap map to set exact spot)',
      mapsUrl: `https://maps.google.com/?q=${HYDERABAD_CENTER.lat},${HYDERABAD_CENTER.lng}`,
    }
  );
  const [locating, setLocating] = useState(false);
  const [gpsNotice, setGpsNotice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  const updatePinPosition = useCallback(async (lat, lng, opts = {}) => {
    const roundedLat = Number(lat.toFixed(6));
    const roundedLng = Number(lng.toFixed(6));
    const mapsUrl = `https://maps.google.com/?q=${roundedLat},${roundedLng}`;

    if (markerRef.current) {
      markerRef.current.setLatLng([roundedLat, roundedLng]);
    }
    if (mapInstanceRef.current && opts.fly) {
      mapInstanceRef.current.flyTo([roundedLat, roundedLng], opts.zoom || 16, {
        duration: 0.6,
      });
    }

    setSelectedPin({
      lat: roundedLat,
      lng: roundedLng,
      accuracy: typeof opts.accuracy === 'number' ? opts.accuracy : undefined,
      label: opts.label || `Pin (${roundedLat}, ${roundedLng})`,
      mapsUrl,
    });

    if (!opts.label) {
      const resolved = await reverseGeocode(roundedLat, roundedLng);
      if (resolved) {
        setSelectedPin((prev) =>
          prev.lat === roundedLat && prev.lng === roundedLng
            ? { ...prev, label: resolved }
            : prev
        );
      }
    }
  }, []);

  const detectLiveGPS = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsNotice('Live GPS unavailable in this browser. Search your street or tap on the map.');
      return;
    }

    setLocating(true);
    setGpsNotice('');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = Math.round(pos.coords.accuracy || 0);

        setLocating(false);
        if (accuracy > 400) {
          setGpsNotice(
            `Browser reported approximate location (±${accuracy >= 1000 ? `${(accuracy / 1000).toFixed(1)} km` : `${accuracy}m`}). Drag the red pin or search your street above for your exact drop spot.`
          );
        } else {
          setGpsNotice('');
        }

        await updatePinPosition(lat, lng, {
          fly: true,
          zoom: accuracy > 1000 ? 14 : 16,
          accuracy,
        });
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsNotice('Location permission denied. Search your area above or tap anywhere on the map.');
        } else {
          setGpsNotice('Could not lock GPS signal. Search your area or drag the pin on the map.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [updatePinPosition]);

  // Initialize Leaflet map when modal opens
  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    let resizeObserver = null;
    let invalidateTimer = null;

    const initMap = async () => {
      const leafletMod = await import('leaflet');
      const L = leafletMod.default || leafletMod;
      if (cancelled || !mapContainerRef.current) return;
      leafletRef.current = L;

      const startLat = initialLocation?.lat || HYDERABAD_CENTER.lat;
      const startLng = initialLocation?.lng || HYDERABAD_CENTER.lng;

      const map = L.map(mapContainerRef.current, {
        center: [startLat, startLng],
        zoom: initialLocation ? 16 : 13,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      const pinIcon = L.divIcon({
        className: '',
        html: PIN_HTML,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([startLat, startLng], {
        icon: pinIcon,
        draggable: true,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setGpsNotice('');
        updatePinPosition(pos.lat, pos.lng, { fly: false });
      });

      map.on('click', (e) => {
        setGpsNotice('');
        updatePinPosition(e.latlng.lat, e.latlng.lng, { fly: false });
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;

      // Ensure tiles render cleanly inside Radix Dialog transition
      invalidateTimer = setTimeout(() => {
        map.invalidateSize();
      }, 180);

      if (typeof ResizeObserver !== 'undefined' && mapContainerRef.current) {
        resizeObserver = new ResizeObserver(() => {
          map.invalidateSize();
        });
        resizeObserver.observe(mapContainerRef.current);
      }

      if (initialLocation) {
        setSelectedPin(initialLocation);
      } else {
        // Automatically attempt live GPS selection on open when no pin is set yet
        detectLiveGPS();
      }
    };

    initMap();

    return () => {
      cancelled = true;
      if (invalidateTimer) clearTimeout(invalidateTimer);
      if (resizeObserver) resizeObserver.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, [open, initialLocation, detectLiveGPS, updatePinPosition]);

  const handleSearchPlaces = async () => {
    const q = searchQuery.trim();
    if (!q) return;

    setSearching(true);
    setSearchResults([]);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&viewbox=78.2,17.6,78.7,17.2&q=${encodeURIComponent(q)}`
      );
      if (res.ok) {
        const rows = await res.json();
        setSearchResults(Array.isArray(rows) ? rows : []);
        if (Array.isArray(rows) && rows.length === 0) {
          setGpsNotice('No matching area found. Try adding "Hyderabad" or tap directly on the map.');
        }
      }
    } catch {
      setGpsNotice('Place search unavailable right now. Tap or drag the pin directly on the map.');
    } finally {
      setSearching(false);
    }
  };

  const handlePickSearchResult = (row) => {
    const lat = Number(row.lat);
    const lng = Number(row.lon);
    const shortLabel = row.display_name.split(',').slice(0, 3).join(',').trim();
    setSearchResults([]);
    setGpsNotice('');
    updatePinPosition(lat, lng, { fly: true, zoom: 16, label: shortLabel });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] w-[96vw] max-w-2xl flex-col gap-3 overflow-hidden border-[2px] border-[#171311] bg-[#FAF5EE] p-4 text-[#171311] shadow-[5px_5px_0px_#171311] sm:p-5">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle className="font-display text-xl font-extrabold text-[#171311]">
            Pin Your Drop Location
          </DialogTitle>
          <DialogDescription className="text-xs text-[#5C5148]">
            Use Live GPS, search your street, or tap &amp; drag the red pin anywhere on the map.
          </DialogDescription>
        </DialogHeader>

        {/* Search Bar + Use Live GPS */}
        <div className="space-y-2">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex flex-1 gap-1.5">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5C5148]" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSearchPlaces();
                    }
                  }}
                  placeholder="Search area, street, landmark (e.g. Banjara Hills)..."
                  className="min-h-[42px] border-[1.5px] border-[#171311] bg-white pl-8 text-xs"
                />
              </div>
              <button
                type="button"
                disabled={searching}
                onClick={handleSearchPlaces}
                className="diner-btn inline-flex min-h-[42px] shrink-0 items-center gap-1 rounded-md bg-[#F1E8DA] px-3 text-xs font-bold text-[#171311]"
              >
                {searching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Find'}
              </button>
            </div>

            <button
              type="button"
              disabled={locating}
              onClick={detectLiveGPS}
              className="diner-btn inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#F5A623] px-3.5 text-xs font-extrabold text-[#171311]"
            >
              {locating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Locating...</span>
                </>
              ) : (
                <>
                  <LocateFixed className="h-3.5 w-3.5 text-[#D92D20]" />
                  <span>Use Live GPS</span>
                </>
              )}
            </button>
          </div>

          {searchResults.length > 0 && (
            <ul className="max-h-32 divide-y divide-[#E2D4C0] overflow-y-auto rounded-lg border-[1.5px] border-[#171311] bg-white text-xs shadow-sm">
              {searchResults.map((row) => (
                <li key={row.place_id}>
                  <button
                    type="button"
                    onClick={() => handlePickSearchResult(row)}
                    className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-[#F5A623]/25"
                  >
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D92D20]" />
                    <span className="line-clamp-1 font-medium text-[#171311]">
                      {row.display_name}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {gpsNotice && (
            <div className="flex items-start gap-2 rounded-lg border border-[#F5A623] bg-[#FDF1D6] px-3 py-2 text-[11px] font-medium text-[#7A4600]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D92D20]" />
              <span>{gpsNotice}</span>
            </div>
          )}
        </div>

        {/* Interactive Leaflet Map Container */}
        <div className="relative h-[280px] w-full overflow-hidden rounded-xl border-[1.5px] border-[#171311] bg-[#E2D4C0] sm:h-[340px]">
          <div ref={mapContainerRef} className="h-full w-full z-0" />
        </div>

        {/* Selected Pin Readout + Confirm Button */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2D4C0] bg-white p-3 sm:flex-row sm:items-center">
          <div className="min-w-0 space-y-0.5">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[#171311]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D92D20]" />
              <span className="truncate">{selectedPin.label}</span>
            </p>
            <p className="font-mono text-[11px] tabular-nums text-[#5C5148]">
              {selectedPin.lat}, {selectedPin.lng}
              {selectedPin.accuracy ? ` · Accuracy ±${selectedPin.accuracy}m` : ' · Custom Pin'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onConfirm(selectedPin);
              onOpenChange(false);
            }}
            className={cn(
              'diner-btn inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#15803D] px-4 py-2 text-xs font-extrabold text-white sm:text-sm'
            )}
          >
            <Check className="h-4 w-4" />
            <span>Confirm Location</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
