import { useState } from "react";
import ADSBanner from "./ADSBanner";

type FilterPanelProps = {
  onChange: (filters: Filters) => void;
};

export type Filters = {
  type?: string;
  rating?: string;
  name?: string;
};

const popularTypeOptions = [
  { label: "Interlude", value: "Interlude" },
  { label: "Interlude+", value: "Interlude+" },
  { label: "High Five", value: "High Five" },
  { label: "Essence", value: "Essence" }
];

const allChronicles = [
  "Interlude", "High Five", "Essence", "Interlude+",
  "Classic", "C4", "Final", "Epilogue", "GoD",
  "Salvation", "C5", "Freya", "Ertheia", "Helios",
  "Orfen", "Fafurion", "Homunculus", "C3", "G.Crusade",
  "Lindvior", "Odyssey"
];

const ratingOptions = [
  { label: "x1-x10", value: "1-10" },
  { label: "x10-x50", value: "10-50" },
  { label: "x50-x100", value: "50-100" },
  { label: "x100-x1000", value: "100-1000" },
  { label: "x1000-x2000", value: "1000-2000" },
  { label: "x2000+", value: "2000+" },
  { label: "GVE", value: "GVE" },
  { label: "RVR", value: "RVR" }
];

export default function FilterPanel({ onChange }: FilterPanelProps) {
  const [filters, setFilters] = useState<Filters>({});

  const toggleFilter = (field: keyof Filters, value: string | undefined) => {
    const newValue = filters[field] === value ? undefined : value;
    const newFilters = { ...filters, [field]: newValue };
    setFilters(newFilters);
    onChange(newFilters);
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value || undefined;
    toggleFilter("type", value);
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value || undefined;
    const newFilters = { ...filters, name: value };
    setFilters(newFilters);
    onChange(newFilters);
  };

  const renderButtons = (
    field: keyof Filters,
    options: { label: string; value: string | undefined }[]
  ) =>
    options.map(({ label, value }) => {
      const active = filters[field] === value;
      return (
        <button
          key={label}
          onClick={() => toggleFilter(field, value)}
          className={`px-4 py-1 rounded mr-2 mb-2 transition cursor-pointer ${
            active
              ? "bg-[rgba(123,123,123,1)] text-white"
              : "bg-[rgba(23,23,23,1)] text-gray-300 hover:bg-gray-600"
          }`}
        >
          {label}
        </button>
      );
    });

  return (
    <div className="p-2 bg-[rgba(13,13,13,0.9)] rounded-xl text-white border border-gray-600">
      <div className="mb-4 border-b border-gray-600 p-2">
        <label className="text-sm text-gray-400 block mb-1">Поиск по названию сервера:</label>
        <input
          type="text"
          value={filters.name || ""}
          onChange={handleNameChange}
          placeholder="Введите название сервера"
          className="w-full p-2 rounded bg-[rgba(23,23,23,1)] text-white border border-gray-500"
        />
      </div>

      <div className="banner m-1 p-2 pr-4 flex justify-center rounded-xl">
        <ADSBanner/>
      </div>

      <div className="mb-4 border-b border-gray-600 p-2">
        <div className="text-sm text-gray-400 mb-1">Популярные хроники:</div>
        <div className="grid grid-cols-2">
          {renderButtons("type", popularTypeOptions)}
        </div>

        <div className="mt-3">
          <label className="text-sm text-gray-400 block mb-1">Все хроники:</label>
          <select
            className="w-full bg-[rgba(23,23,23,1)] text-white p-2 rounded cursor-pointer"
            onChange={handleSelectChange}
            value={filters.type || ""}
          >
            <option value="">Не выбрано</option>
            {allChronicles.map((chronic) => (
              <option key={chronic} value={chronic}>
                {chronic}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-4 border-b border-gray-600 p-2">
        <div className="text-sm text-gray-400 mb-1">Рейты:</div>
        <div className="grid grid-cols-1">
          {renderButtons("rating", ratingOptions)}
        </div>
      </div>

      <div className="p-2">
        <button
          onClick={() => {
            setFilters({});
            onChange({});
          }}
          className="bg-[#592cff] hover:bg-[#5a2cffb4] duration-300 text-white px-4 py-1 rounded cursor-pointer w-full"
        >
          Сбросить фильтры
        </button>
      </div>
      

    </div>
  );
}
