import { useState, useEffect } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { AVAILABLE_CITIES, useAirAware } from '../context/AirAwareContext';
import { airAwareApi } from '../services/api';

export default function CitySearchBar() {
  const { selectedCity, setSelectedCity } = useAirAware();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [suggestions, setSuggestions] = useState(
    AVAILABLE_CITIES.map((c) => ({ cityId: c.id, name: c.name, state: c.state }))
  );
  const [searching, setSearching] = useState(false);

  const trimmed = query.trim();
  const normalizedQuery = trimmed.toLowerCase();

  useEffect(() => {
    if (!trimmed) {
      setSuggestions(
        AVAILABLE_CITIES.map((c) => ({ cityId: c.id, name: c.name, state: c.state }))
      );
      setSearching(false);
      return;
    }

    // Immediate local filter while remote autocomplete loads
    const localFiltered = AVAILABLE_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(normalizedQuery) ||
        c.state.toLowerCase().includes(normalizedQuery) ||
        c.id.toLowerCase().includes(normalizedQuery)
    ).map((c) => ({ cityId: c.id, name: c.name, state: c.state }));

    setSuggestions(localFiltered);

    if (trimmed.length < 2) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await airAwareApi.searchLocations(trimmed);
        if (!cancelled && Array.isArray(res.data)) {
          setSuggestions(res.data);
        }
      } catch {
        // Keep localFiltered on network error
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [trimmed, normalizedQuery]);

  const exactMatch = suggestions.find(
    (c) => c.name.toLowerCase() === normalizedQuery || c.cityId.toLowerCase() === normalizedQuery
  );

  const handleSelect = (cityId) => {
    setSelectedCity(cityId);
    setQuery('');
    setOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trimmed) return;
    if (exactMatch) {
      handleSelect(exactMatch.cityId);
    } else if (suggestions.length > 0 && trimmed.length >= 2) {
      handleSelect(suggestions[0].cityId);
    } else {
      handleSelect(normalizedQuery.replace(/\s+/g, '-'));
    }
  };

  const currentCityObj = AVAILABLE_CITIES.find((c) => c.id === selectedCity);

  return (
    <div className="relative w-full sm:w-72">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={
            currentCityObj
              ? `${currentCityObj.name}, ${currentCityObj.state}`
              : `Search Indian city (${selectedCity})...`
          }
          className="w-full pl-9 pr-14 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
        />
        {trimmed && (
          <button
            type="submit"
            className="absolute right-1.5 px-2 py-1 text-xs font-semibold text-primary hover:bg-teal-50 rounded-md transition"
          >
            Go
          </button>
        )}
      </form>

      {open && (
        <div className="absolute z-40 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 max-h-72 overflow-auto">
          <div className="px-3 py-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span>{trimmed ? 'Matching Cities' : 'Suggested Indian Cities'}</span>
            {searching && <Loader2 className="w-3 h-3 animate-spin text-primary" />}
          </div>

          {suggestions.length === 0 && !searching && trimmed && (
            <button
              type="button"
              onMouseDown={handleSubmit}
              className="w-full px-3 py-2 text-left text-sm font-medium text-primary hover:bg-teal-50 flex items-center gap-2"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              Search &ldquo;{trimmed}&rdquo;
            </button>
          )}

          {suggestions.map((city) => (
            <button
              key={`${city.cityId}-${city.state}`}
              type="button"
              onMouseDown={() => handleSelect(city.cityId)}
              className={`w-full flex items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50 transition ${
                selectedCity === city.cityId ? 'bg-teal-50/70 text-primary font-medium' : 'text-slate-700'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="truncate">{city.name}</span>
              </span>
              <span className="text-xs text-slate-400 shrink-0 ml-2">{city.state}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
