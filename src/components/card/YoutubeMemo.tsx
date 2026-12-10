import { useEffect, useState } from "react";
import { confirm } from "@tauri-apps/plugin-dialog";

import { noteApi } from "../../api/noteApi";
import type { YoutubeItem, YoutubeNote } from "../../types/note";

export function YoutubeMemo({ noteId }: { noteId: number }) {
  const [items, setItems] = useState<YoutubeItem[]>([]);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadYoutubes();
  }, [noteId]);

  function getYoutubeId(value: string): string | null {
    try {
      const parsed = new URL(value.trim());
      const host = parsed.hostname.replace(/^www\./, "");
      let id: string | null = null;

      if (host === "youtu.be") {
        id = parsed.pathname.split("/")[1];
      } else if (host === "youtube.com" || host === "m.youtube.com") {
        id = parsed.searchParams.get("v");

        if (!id && /^\/(shorts|embed|live)\//.test(parsed.pathname)) {
          id = parsed.pathname.split("/")[2];
        }
      }

      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    } catch {
      return null;
    }
  }

  async function loadYoutubes() {
    try {
      setLoading(true);
      setError("");

      const value: YoutubeNote = await noteApi.listYoutubes(noteId);
      setItems(value.items);
    } catch (error) {
      console.error(error);
      setError("유튜브를 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function selectAndAddYoutube() {
    const videoId = getYoutubeId(url);

    if (!videoId) {
      setError("올바른 유튜브 링크를 입력해주세요.");
      return;
    }

    try {
      setAdding(true);
      setError("");

      await noteApi.addYoutube(
        noteId,
        `https://www.youtube.com/watch?v=${videoId}`,
      );

      setUrl("");
      await loadYoutubes();
    } catch (error) {
      console.error(error);
      setError("유튜브를 추가하지 못했습니다.");
    } finally {
      setAdding(false);
    }
  }

  async function removeYoutube(youtubeId: number) {
    try {
      const confirmed = await confirm("정말로 유튜브를 삭제하시겠습니까?");
      if (!confirmed) return;

      setError("");
      await noteApi.deleteYoutube(youtubeId);
      await loadYoutubes();
    } catch (error) {
      console.error(error);
      setError("유튜브를 삭제하지 못했습니다.");
    }
  }

  if (loading) {
    return <div className="text-muted">불러오는 중...</div>;
  }

  return (
    <div className="p-3">
      {error && (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      )}

      <div className="input-group input-group-sm mb-3">
        <input
          type="url"
          className="form-control"
          placeholder="유튜브 링크 입력"
          value={url}
          disabled={adding}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !adding) {
              void selectAndAddYoutube();
            }
          }}
        />

        <button
          type="button"
          className="btn btn-dark"
          disabled={adding || !url.trim()}
          onClick={() => void selectAndAddYoutube()}
        >
          <i className="bi bi-youtube me-1" />
          {adding ? "추가 중..." : "추가"}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-muted text-center py-4">
          등록된 유튜브가 없습니다.
        </div>
      ) : (
        <div className="row g-2">
          {[...items]
            .sort((a, b) => a.position - b.position)
            .map((item) => (
              <div key={item.id}>
                <div className="card h-100 position-relative">
                  <div className="position-absolute top-0 end-0 text-bg-danger">
                    <button
                      type="button"
                      className="btn btn-danger btn-sm position-absolute top-0 end-0 m-1"
                      style={{ zIndex: 10 }}
                      onClick={() => void removeYoutube(item.id)}
                    >
                      <i className="bi bi-x-lg" />
                    </button>
                  </div>
                  <div className="ratio ratio-16x9">
                    <iframe
                      src={`https://www.youtube.com/embed/${getYoutubeId(item.url)}`}
                      title={`유튜브 ${item.position + 1}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>

                  <div className="card-body p-2">
                    <div
                      className="small text-muted text-truncate"
                      title={item.url}
                    >
                      {item.url}
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
