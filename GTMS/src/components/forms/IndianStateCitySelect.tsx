import { INDIAN_STATES, getCitiesForState } from "@/data/indianLocations";
import { cn } from "@/utils/cn";

const selectClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20";

interface IndianStateCitySelectProps {
  state: string;
  city: string;
  onStateChange: (state: string) => void;
  onCityChange: (city: string) => void;
  required?: boolean;
  stateId?: string;
  cityId?: string;
  className?: string;
}

export function IndianStateCitySelect({
  state,
  city,
  onStateChange,
  onCityChange,
  required = false,
  stateId = "indian-state",
  cityId = "indian-city",
  className,
}: IndianStateCitySelectProps) {
  const cities = state ? getCitiesForState(state) : [];
  const cityInList = city && cities.includes(city);

  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)}>
      <div>
        <label htmlFor={stateId} className="mb-1 block text-xs font-medium text-slate-600">
          State {required ? "*" : ""}
        </label>
        <select
          id={stateId}
          className={selectClass}
          value={state}
          required={required}
          onChange={(e) => {
            onStateChange(e.target.value);
            onCityChange("");
          }}
        >
          <option value="">Select state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={cityId} className="mb-1 block text-xs font-medium text-slate-600">
          City {required ? "*" : ""}
        </label>
        <select
          id={cityId}
          className={selectClass}
          value={cityInList ? city : ""}
          required={required}
          disabled={!state}
          onChange={(e) => onCityChange(e.target.value)}
        >
          <option value="">{state ? "Select city" : "Select state first"}</option>
          {city && !cityInList && <option value={city}>{city}</option>}
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
