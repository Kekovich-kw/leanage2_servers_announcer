import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";


const API_URL = import.meta.env.VITE_API_URL;

export type MediaFile = {
  filename: string;
  url: string;
  exists: boolean;
};

export type BannerLink = {
  file: string; 
  url: string;  
};

export default function EditorPanel() {
  const { isAuthorized, logout } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const apiKey = localStorage.getItem("admin_auth_key");

  const [files, setFiles] = useState<MediaFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const [bannerInterval, setBannerInterval] = useState(5); 
  const [banners, setBanners] = useState<BannerLink[]>([]);

  const [servers, setServers] = useState<any[]>([]);

  const [isAddingServer, setIsAddingServer] = useState(false);
  const [newServer, setNewServer] = useState({
    name: "",
    url: "",
    open_date: new Date().toISOString().slice(0,16),
    rating: "",
    status: true,
    description: {
      type: "",
      vip_status: "default",
      restart: "false"
    }
  });

  useEffect(() => {
    if (!isAuthorized) {
      navigate("/admin");
      return;
    }

    setLoading(true);
    fetch(`${API_URL}/servers/`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
      .then(res => res.ok ? res.json() : Promise.reject("Ошибка загрузки серверов"))
      .then((data) => {
        const serversWithExpanded = data.map((s: any) => ({
          ...s,
          expanded: false,
          editingJson: JSON.stringify(s, null, 2), 
        }));
        setServers(serversWithExpanded);
        setError("");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [isAuthorized, navigate, apiKey]);


  useEffect(() => {
    if (!isAuthorized) return;

    fetch(`${API_URL}/media/config`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
      .then(res => res.ok ? res.json() : Promise.reject("Ошибка загрузки конфигурации"))
      .then(data => {
        setBannerInterval(data.interval || 5);
        setBanners(data.banners || []); 
      })
      .catch(e => setError(e.toString()));
  }, [isAuthorized, apiKey]);


  const fetchFiles = () => {
    fetch(`${API_URL}/media/list`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    })
      .then(res => res.ok ? res.json() : Promise.reject("Ошибка загрузки медиа"))
      .then(data => {
        setFiles(data.files || []);
        setBanners(prev => {
          const updated = data.files.map((f: MediaFile) => {
            const existing = prev.find(b => b.file === f.filename);
            return existing || { file: f.filename, url: "" };
          });
          return updated;
        });
      })
      .catch(() => setError("Не удалось загрузить список медиа"));
  };

  useEffect(() => {
    if (isAuthorized) fetchFiles();
  }, [isAuthorized]);

  const handleUpload = async () => {
    if (!selectedFile) return setError("Выберите файл для загрузки");
    const allowedNames = ["banner", "header_desktop", "header_mobile"];
    const fileNameWithoutExt = selectedFile.name.split(".")[0];
    if (!allowedNames.some(name => fileNameWithoutExt.startsWith(name))) {
      return setError("Имя файла должно начинаться с banner, header_desktop или header_mobile");
    }

    setError("");
    setSuccess("");
    setUploading(true);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const res = await fetch(
        `${API_URL}/media/upload/${selectedFile.name}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
          },
          body: formData,
        }
      );
      const data = await res.json();
      if (res.ok) {
        setSuccess("Файл загружен успешно");
        fetchFiles();
      } else {
        setError(data.detail || "Ошибка при загрузке");
      }
    } catch {
      setError("Ошибка сети при загрузке");
    }
    setUploading(false);
  };

  const handleDelete = async (filename: string) => {
    if (!window.confirm(`Удалить ${filename}?`)) return;

    try {
      const res = await fetch(`${API_URL}/media/${filename}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
      });
      if (res.ok) {
        setSuccess(`${filename} удалён`);
        fetchFiles();
      } else {
        setError("Ошибка при удалении");
      }
    } catch {
      setError("Ошибка сети при удалении");
    }
  };

  const handleCreateServer = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`${API_URL}/servers/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify(newServer)
      });

      if (!res.ok) throw new Error("Ошибка создания сервера");

      const created = await res.json();
      setServers(prev => [...prev, created]); 
      setSuccess("Сервер создан ✅");

      setNewServer({
        name: "",
        url: "",
        open_date: new Date().toISOString().slice(0,16),
        rating: "",
        status: true,
        description: { type: "", vip_status: "default", restart: "false" }
      });
      setIsAddingServer(false);
      setTimeout(() => setSuccess(""), 3000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBanners = () => {
    setLoading(true);
    setError("");
    setSuccess("");

    fetch(`${API_URL}/media/config`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ interval: bannerInterval, banners }),
    })
      .then(res => res.ok ? res.json() : Promise.reject("Ошибка при сохранении"))
      .then(() => setSuccess("Конфигурация баннеров сохранена ✅"))
      .catch(e => setError(e.toString()))
      .finally(() => setLoading(false));
  };

  return (
    <div className="p-4 text-white relative max-w-4xl mx-auto">
      <h1 className="text-xl mb-4">Панель администратора</h1>

      <button
        onClick={logout}
        className="absolute top-4 right-4 bg-red-500 px-4 py-2 rounded"
      >
        Выйти
      </button>

      {loading && <p className="mb-2 text-yellow-300">Загрузка...</p>}
      <div className="w-full h-auto bg-gray-800 p-4">
        <br/><b>Подсказка:</b><br/>
        Тело сервера выглядит следующим образом:<br/>
        <span className="p-2 m-2">
          <b>{`{`}</b><br/>
          <i className="ml-4"><b>name:</b> "Название сервера"<br/></i>
          <i className="ml-4"><b>url:</b> "Ссылка на сайт сервера"<br/></i>
          <i className="ml-4"><b>open_date:</b> "Дата открытия сервера (формат datetime, пример: 2023-01-01T00:00:00)"<br/></i>
          <i className="ml-4"><b>rating:</b> "Рейтинг сервера"<br/></i>
          <i className="ml-4"><b>status:</b> "Статус сервера, при true - сервер отображается, при false - скрыт"<br/></i>
          <i className="ml-4"><b>description:</b> <b>{`{`}</b><br/></i>
            <i className="ml-8"><b>type:</b> "Хроника"<br/></i>
            <i className="ml-8"><b>vip_status:</b> "Статус VIP-сервера: top, vip, default"<br/></i>
            <i className="ml-8"><b>restart:</b> "При true - отображает сервер с бонусом старта"<br/></i>
          <b className="ml-4">{`}`}</b>,<br/>
          <b>{`}`}</b>
        </span>
      </div>
  
      <div className="mt-6">
        <h2 className="text-lg mb-2">Список серверов</h2>
        <div className="mb-4">
        <button
          onClick={() => setIsAddingServer(prev => !prev)}
          className="bg-green-600 px-4 py-2 rounded hover:bg-green-700 cursor-pointer"
        >
          + Добавить новый сервер
        </button>

        {isAddingServer && (
          <div className="mt-4 p-4 bg-gray-800 rounded flex flex-col gap-2">
            <input
              type="text"
              placeholder="Название сервера"
              value={newServer.name}
              onChange={e => setNewServer({...newServer, name: e.target.value})}
              className="p-2 rounded bg-gray-900"
            />
            <input
              type="url"
              placeholder="Ссылка на сервер"
              value={newServer.url}
              onChange={e => setNewServer({...newServer, url: e.target.value})}
              className="p-2 rounded bg-gray-900"
            />
            <input
              type="datetime-local"
              placeholder="Дата открытия"
              value={newServer.open_date}
              onChange={e => setNewServer({...newServer, open_date: e.target.value})}
              className="p-2 rounded bg-gray-900"
            />
            <input
              type="text"
              placeholder="Рейтинг (x1, x2...)"
              value={newServer.rating}
              onChange={e => setNewServer({...newServer, rating: e.target.value})}
              className="p-2 rounded bg-gray-900"
            />
            <input
              type="text"
              placeholder="Хроника"
              value={newServer.description.type}
              onChange={e => setNewServer({...newServer, description: {...newServer.description, type: e.target.value}})}
              className="p-2 rounded bg-gray-900"
            />
            <select
              value={newServer.description.vip_status}
              onChange={e => setNewServer({...newServer, description: {...newServer.description, vip_status: e.target.value}})}
              className="p-2 rounded bg-gray-900"
            >
              <option value="default">Default</option>
              <option value="vip">VIP</option>
              <option value="top">TOP</option>
            </select>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={newServer.description.restart === "true"}
                onChange={e => setNewServer({...newServer, description: {...newServer.description, restart: e.target.checked ? "true" : "false"}})}
              />
              Бонус старт
            </label>
            <button
              onClick={handleCreateServer}
              className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 mt-2"
              disabled={loading}
            >
              Создать сервер
            </button>
          </div>
        )}
      </div>
        {servers.length === 0 && <p>Серверов пока нет</p>}
        <ul className="flex flex-col gap-2">
          {servers.map((srv) => (
            <li key={srv.id} className="border rounded p-2 bg-gray-800">
              <button
                className="w-full text-left font-bold hover:underline cursor-pointer flex flex-row"
                onClick={() =>
                  setServers(prev =>
                    prev.map(s => s.id === srv.id ? { ...s, expanded: !s.expanded } : s)
                  )
                }
              >
                {srv.name} <p className="text-gray-500"> ( {srv.rating} ) </p>
              </button>

              {srv.expanded && (
                <>
                  <textarea
                    className="w-full bg-gray-900 text-green-400 font-mono p-2 mt-1 rounded resize-none h-100"
                    value={srv.editingJson}
                    onChange={e =>
                      setServers(prev =>
                        prev.map(s =>
                          s.id === srv.id ? { ...s, editingJson: e.target.value } : s
                        )
                      )
                    }
                  />
                  <button
                    className="bg-blue-600 px-3 py-1 mt-2 rounded hover:bg-blue-700"
                    onClick={async () => {
                      try {
                        const parsed = JSON.parse(srv.editingJson);
                        const res = await fetch(`${API_URL}/servers/${srv.id}`, {
                          method: "PUT", 
                          headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${apiKey}`,
                          },
                          body: JSON.stringify(parsed),
                        });
                        if (!res.ok) throw new Error("Ошибка сохранения");
                        const updated = await res.json();
                        setServers(prev =>
                          prev.map(s => s.id === srv.id ? { ...updated, expanded: true, editingJson: JSON.stringify(updated, null, 2) } : s)
                        );
                        setSuccess("Сервер обновлён ✅");
                        setTimeout(() => setSuccess(""), 3000);
                      } catch (e: any) {
                        setError(e.message);
                      }
                    }}
                  >
                    💾 Сохранить
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>

      {error && <p className="text-red-500 mt-2 fixed right-5 top-5">{error}</p>}
      {success && <p className="text-green-400 mt-2 fixed right-5 top-5">{success}</p>}

      <div className="mt-10 mb-10">
        <h2 className="text-lg mb-4">Управление медиа</h2>
        <p className="m-2"><b>Инструкция:</b> <br/> Для загрузки нужно выбрать картинку с расширением <i>.jpg, .jpeg, .webp, .png</i> {`(оптимально .webp)`}
        <br/>Подготовьте файл с фиксированным названием, например <i>banner.webp</i>
        <br/>(для рекламного баннера допускается постфиксная нумерация, например: banner2.webp, banner3.webp и тд)<br/> 
        <br/><b>Подсказка:</b><br/>
        banner - рекламный баннер<br/>
        header_desktop - шапка на фоне сайта для пк версии<br/>
        header_mobile - шапка на фоне сайта для мобильной версии<br/>
        Загрузите этот файл<br/>
        <i>*убедитесь, что название файла соответствует тому, что указано в инструкции*</i>
        </p>
        <p>Нажмите чтобы выбрать файл: <br/>после выбора файла нажмите кнопку "загрузить"</p>
        <input
          type="file"
          accept=".jpg,.jpeg,.webp,.png"
          onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
          disabled={uploading}
          className="bg-gray-800 px-4 py-2 rounded mr-2 border-1 border-green-600 cursor-pointer"
        />
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="bg-green-600 px-4 py-2 rounded ml-2 hover:bg-green-700 disabled:opacity-50 cursor-pointer"
        >
          {uploading ? "Загружаю..." : "Загрузить"}
        </button>

        <div className="mt-10 mb-10">
        <h2 className="text-lg mb-4">Управление баннерами</h2>
        <ul>
          {files.length === 0 && <li>Нет загруженных файлов</li>}
          {files.map(file => {
            const banner = banners.find(b => b.file === file.filename) || { file: file.filename, url: "" };
            return (
              <li key={file.filename} className="flex items-center gap-2 p-2 border rounded m-2">
                <a href={`${API_URL}${file.url}`} target="_blank" rel="noreferrer" className="underline flex-1/3">
                  {file.filename}
                </a>
                <input
                  type="text"
                  placeholder="Ссылка на баннер"
                  value={banner.url}
                  onChange={e => {
                    setBanners(prev => {
                      const filtered = prev.filter(b => b.file !== file.filename);
                      filtered.push({ file: file.filename, url: e.target.value });
                      return filtered;
                    });
                  }}
                  className="bg-gray-800 text-white px-2 py-1 rounded flex-2/3"
                />
                <button onClick={() => handleDelete(file.filename)} className="text-red-500 cursor-pointer hover:text-red-700">
                  Удалить
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4">
          <label>
            Интервал смены рекламных баннеров (секунды):
            <input
              type="number"
              min={1}
              value={bannerInterval}
              onChange={e => setBannerInterval(Number(e.target.value))}
              className="bg-gray-800 text-white px-2 py-1 rounded ml-2 w-20"
            />
          </label>
        </div>
        <button
          onClick={handleSaveBanners}
          className="bg-blue-600 px-4 py-2 rounded mt-4 hover:bg-blue-700 cursor-pointer"
          disabled={loading}
        >
          💾 Сохранить баннеры
        </button>
      </div>
      </div>
      
    </div>
  );
}
