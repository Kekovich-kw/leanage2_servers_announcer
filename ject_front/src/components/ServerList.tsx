import { useEffect, useState } from "react";
import type { Server } from "../types/server";
import FilterPanel, { type Filters } from "../components/FilterPanel.tsx";
import './styles.css'

const API_URL = import.meta.env.VITE_API_URL;

export default function ServerList() {
  const [servers, setServers] = useState<Server[]>([]);
  const [filtered, setFiltered] = useState<Server[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [error, setError] = useState("");


  const fetchServers = () => {
    fetch(`${API_URL}/servers/`)
      .then((res) => {
        if (!res.ok) throw new Error("Ошибка при загрузке серверов");
        return res.json();
      })
      .then((data) => setServers(data))
      .catch((err) => {
        setError(err.message);
        console.error(err);
      });
  };


  if(error) console.log(error);
  
  useEffect(() => {
    try {
      const servers = fetchServers();
      if (servers as any) {
        setServers(servers as any);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    let res = servers.filter((s) => s.status === true);
    if (filters.type)  res = res.filter((s) => s.description.type === filters.type);
    if (filters.rating) {
      res = res.filter((s) => {
        const raw = Number(s.rating.replace(/^x/i, ""));

        if (/\d+\+/.test(filters.rating!)) {
          const min = Number(filters.rating!.replace("+", ""));
          return !isNaN(raw) && raw >= min;
        }

        if (filters.rating!.includes("-")) {
          const [min, max] = filters.rating!.split("-");
          const mn = Number(min);
          const mx = Number(max);
          return !isNaN(raw) && raw >= mn && raw <= mx;
        }

        return s.rating.toUpperCase() === filters.rating!.toUpperCase();
      });
    }

    if (filters.name) {
      const lower = filters.name.toLowerCase();
      res = res.filter((s) => s.name.toLowerCase().includes(lower));
    }

    setFiltered(res);
  }, [servers, filters]);

  if (!servers.length) return <div className="text-white text-2xl">Здесь может быть размещен ваш сервер!</div>;

  const now = new Date();
  const oneDay = 1000 * 60 * 60 * 24;
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrowStart = new Date(todayStart.getTime() + oneDay);
  const weekAhead = new Date(todayStart.getTime() + 7 * oneDay);
  const weekAgo = new Date(todayStart.getTime() - 7 * oneDay);

  const topServers = filtered.filter((s) => s.description.vip_status === "top");
  const topUpcoming = topServers.filter((s) => new Date(s.open_date) > now);
  const topActive = topServers.filter((s) => new Date(s.open_date) <= now);
  const vip = filtered.filter((s) => s.description.vip_status === "vip");


  const renderServers = (arr: Server[]) =>
    arr.map((s) => (
      <div
        key={s.id}
        onClick={() => window.open(s.url)}
        className={`group cursor-pointer flex justify-between w-full p-2 mb-3 rounded-lg ${
            s.description.vip_status === "top"
                ? "bg-gradient-to-b from-[#9b82d4] to-[#4c00ff] shadow-[#6929ff] shadow-[0px_0px_5px_1px]" 
                : s.description.vip_status === "vip"
                ? "bg-[#9a83ff2a] border border-[#9a83ff] shadow-[#6929ff] shadow-[0px_0px_5px_1px]"
                : "bg-[#00000038]"
            }`}
      >
        <span className="flex flex-1/4 group-hover:underline font-bold items-center justify-start">
          {s.description.vip_status === "top" && ( <span className="s_name_top flex gap-2 justify-center items-center"> <img src="/top.webp" alt="top" className="icon h-[28px]"/> <p>{s.name}</p> 
            
            {s.description.restart && (
              <span className="relative">
              <img
                src="/reload.webp"
                className="ml-2 h-[15px] peer"
                alt="Бонус старт"
              />
              <div className="flex flex-row absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#272430] text-white text-[0.7rem] px-2 py-1 rounded opacity-0 peer-hover:opacity-100 transition-opacity duration-200 z-10 shadow-md pointer-events-none">
                <p className="mr-1 uppercase">Бонус старт c </p> {new Date(s.open_date).toLocaleDateString()}
              </div>
            </span>
            )}

          </span> ) }
          {s.description.vip_status === "vip" && ( <span className="s_name_vip flex gap-2 justify-center items-center"> <p className="bg-[#8956ff] pl-2 pr-2 rounded-xl shadow-[#6929ff] shadow-[0px_0px_5px_1px]">VIP</p> <p>{s.name}</p> 
          
            {s.description.restart && (
              <span className="relative">
              <img
                src="/reload.webp"
                className="ml-2 h-[15px] peer"
                alt="Бонус старт"
              />
              <div className="flex flex-row absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#272430] text-white text-[0.7rem] px-2 py-1 rounded opacity-0 peer-hover:opacity-100 transition-opacity duration-200 z-10 shadow-md pointer-events-none">
                <p className="mr-1 uppercase">Бонус старт c </p> {new Date(s.open_date).toLocaleDateString()}
              </div>
            </span>
            )}

          </span>)}
          {s.description.vip_status === "default" && ( <span className="s_name_default flex justify-center items-center gap-2"> <span className="w-[35px] flex justify-center"> <img src="/POING.webp" className="h-[5px] w-[5px] "/> </span> <p>{s.name}</p> 

            {s.description.restart && (
              <span className="relative">
              <img
                src="/reload.webp"
                className="ml-2 h-[15px] peer"
                alt="Бонус старт"
              />
              <div className="flex flex-row absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#272430] text-white text-[0.7rem] px-2 py-1 rounded opacity-0 peer-hover:opacity-100 transition-opacity duration-200 z-10 shadow-md pointer-events-none">
                <p className="mr-1 uppercase">Бонус старт c </p> {new Date(s.open_date).toLocaleDateString()}
              </div>
            </span>
            )}

          </span>)}
        </span>
        <span className="attributes flex flex-1/4 gap-4 text-sm items-center justify-between">
          <span>{s.rating}</span>
          <span>{s.description.type}</span>
          <span>
            {(() => {
              const [y, m, d] = s.open_date.split("T")[0].split("-");
              return `${d}.${m}.${y.slice(2)}`;
            })()}
          </span>
        </span>
      </div>
    ));

  // === ПЕРВЫЕ ДВЕ КОЛОНКИ ===
  const vipUpcoming = [
    ...topUpcoming,
    ...vip.filter((s) => new Date(s.open_date) > now)
  ].slice(0, 10);


  const vipActive = [
    ...topActive,
    ...vip.filter((s) => new Date(s.open_date) <= now)
  ].slice(0, 10);


  // === ДОПОЛНИТЕЛЬНЫЕ ГРУППЫ ===

  const normal = filtered

  const opensTomorrow = normal.filter(
    (s) =>
      new Date(s.open_date) >= tomorrowStart &&
      new Date(s.open_date) < new Date(tomorrowStart.getTime() + oneDay)
  ).slice(0, 10);
  const opensIn7Days = normal.filter(
    (s) => new Date(s.open_date) >= new Date(tomorrowStart.getTime() + oneDay) &&
           new Date(s.open_date) < weekAhead
  ).slice(0, 10);
  const opensLater = normal
    .filter((s) => new Date(s.open_date) >= weekAhead)
    .slice(0, 10);

  const openedToday = normal.filter(
    (s) =>
      new Date(s.open_date) >= todayStart &&
      new Date(s.open_date) < tomorrowStart
  ).slice(0, 10);
  const openedYesterday = normal.filter(
    (s) =>
      new Date(s.open_date) >= new Date(todayStart.getTime() - oneDay) &&
      new Date(s.open_date) < todayStart
  ).slice(0, 10);
  const opened7Days = normal.filter(
    (s) =>
      new Date(s.open_date) >= weekAgo &&
      new Date(s.open_date) < new Date(todayStart.getTime() - oneDay)
  ).slice(0, 10);
  const openedBefore = normal
    .filter((s) => new Date(s.open_date) < weekAgo)
    .slice(0, 10);

  return (
    <div className="flex flex-row lg:flex-col gap-6">
      <div className="filters_mobile">
        <button
          onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
          className="filters_mobile-button"
        >
          {`<`}
        </button>
      </div>
      <div className="g_servers_container w-3/4 grid xl:grid-cols-2 lg:grid-cols-1 gap-6">
        <span>


        <div className="text-white pb-5">
          <h2 className="uppercase mb-3 pb-3 border-b border-gray-600 text-xl">
            Скоро откроются:
          </h2>
          {renderServers(vipUpcoming)}
        </div>
        {opensTomorrow.length > 0 && (
          <div className="text-white pb-5">
            <h2 className="uppercase mb-3 pb-3 border-b border-gray-600 text-lg">
              Откроются завтра:
            </h2>
            {renderServers(opensTomorrow)}
          </div>
        )}
        {opensIn7Days.length > 0 && (
          <div className="text-white pb-5">
            <h2 className="uppercase mb-3 pb-3 border-b border-gray-600 text-lg">
              ближайшие 7 дней:
            </h2>
            {renderServers(opensIn7Days)}
          </div>
        )}
        {opensLater.length > 0 && (
          <div className="text-white pb-5">
            <h2 className="uppercase mb-3 pb-3 border-b border-gray-600 text-lg">
              Через Неделю и Более:
            </h2>
            {renderServers(opensLater)}
          </div>
        )}
      
        </span>

        <span>

        <div className="text-white pb-5">
          <h2 className="uppercase mb-3 pb-3 border-b border-gray-600 text-xl">
            Уже открытые:
          </h2>
          {renderServers(vipActive)}
        </div>
        {openedToday.length > 0 && (
          <div className="text-white pb-5">
            <h2 className="uppercase mb-3 pb-3 border-b border-gray-600 text-lg">
              Открылись сегодня:
            </h2>
            {renderServers(openedToday)}
          </div>
        )}
        {openedYesterday.length > 0 && (
          <div className="text-white pb-5">
            <h2 className="uppercase mb-3 pb-3 border-b border-gray-600 text-lg">
              Открылись вчера:
            </h2>
            {renderServers(openedYesterday)}
          </div>
        )}
        {opened7Days.length > 0 && (
          <div className="text-white pb-5">
            <h2 className="uppercase mb-3 pb-3 border-b border-gray-600 text-lg">
              предыдущие 7 дней:
            </h2>
            {renderServers(opened7Days)}
          </div>
        )}
        {openedBefore.length > 0 && (
          <div className="text-white pb-5">
            <h2 className="uppercase mb-3 pb-3 border-b border-gray-600 text-lg">
              Неделю Назад и Более
            </h2>
            {renderServers(openedBefore)}
          </div>
        )}

        </span>


      </div>

      {isMobileFilterOpen && (
        <div className="mobile-filter-overlay" onClick={() => setIsMobileFilterOpen(false)}>
          <div className="mobile-filter-panel" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-filter-header">
              <span>Фильтры</span>
              <button onClick={() => setIsMobileFilterOpen(false)} className="close-button">×</button>
            </div>
            <FilterPanel onChange={setFilters} />
          </div>
        </div>
      )}


      <div className="filter_panel flex-1/4 flex flex-col ">
        <FilterPanel onChange={setFilters} />
        
      </div>
    </div>
  );
}
