// Browser side of the resumable upload: parts go straight to R2 with presigned URLs,
// 3 at a time, each retried up to 3 times.
export async function uploadFile(file: File, onProgress: (pct: number) => void, signal?: AbortSignal): Promise<string> {
  const post = async (url: string, body: unknown) => {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error ?? "Muat naik gagal");
    return j;
  };
  const { key, uploadId, partSize, parts } = await post("/api/uploads", { filename: file.name, size: file.size, type: file.type || "video/mp4" });
  const done: Array<{ partNumber: number; etag: string }> = [];
  let sent = 0;
  const numbers = Array.from({ length: parts }, (_, i) => i + 1);
  try {
    for (let i = 0; i < numbers.length; i += 3) {
      const batch = numbers.slice(i, i + 3);
      const { urls } = await post("/api/uploads/sign", { key, uploadId, partNumbers: batch });
      await Promise.all(urls.map(async ({ partNumber, url }: { partNumber: number; url: string }) => {
        const blob = file.slice((partNumber - 1) * partSize, partNumber * partSize);
        for (let attempt = 1; ; attempt++) {
          try {
            const r = await fetch(url, { method: "PUT", body: blob, signal });
            if (!r.ok) throw new Error(`part ${partNumber}: ${r.status}`);
            done.push({ partNumber, etag: r.headers.get("etag") ?? "" });
            sent += blob.size;
            onProgress(Math.round((sent / file.size) * 100));
            return;
          } catch (e) {
            if (attempt >= 3 || signal?.aborted) throw e;
            await new Promise((res) => setTimeout(res, 1000 * attempt));
          }
        }
      }));
    }
    await post("/api/uploads/complete", { key, uploadId, parts: done });
    return key;
  } catch (e) {
    await post("/api/uploads/complete", { key, uploadId, abort: true }).catch(() => {});
    throw e;
  }
}
