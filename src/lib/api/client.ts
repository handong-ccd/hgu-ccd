/**
 * 데이터 소스 스위치
 * - API_BASE_URL 이 없거나 USE_MOCK=true 면 src/data 의 더미 데이터 사용
 * - 백엔드 붙으면 .env.local 에 API_BASE_URL(서버 주소, 끝에 / 와 /api 제외) 넣고 USE_MOCK=false
 * - 이미지·영상이 API 서버와 다른 곳(S3 등)에 있으면 IMAGE_BASE_URLS 에 그 주소 (쉼표로 여러 개, next.config.ts)
 * (빌드할 때 서버 컴포넌트에서만 호출하므로 NEXT_PUBLIC_ 접두사 불필요)
 */
export const USE_MOCK = process.env.USE_MOCK !== "false" || !process.env.API_BASE_URL;

export class ApiError extends Error {
  constructor(
    public readonly path: string,
    public readonly status: number,
    statusText: string,
  ) {
    super(`API ${path} 요청 실패: ${status} ${statusText}`);
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${process.env.API_BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new ApiError(path, res.status, res.statusText);
  return res.json() as Promise<T>;
}

/** 404 면 null, 그 외 오류는 그대로 throw (서버 장애를 "없는 페이지"로 숨기지 않도록) */
export async function apiGetOrNull<T>(path: string): Promise<T | null> {
  try {
    return await apiGet<T>(path);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/**
 * 같은 인자로 부르면 첫 요청 결과(Promise)를 재사용 — 정적 export 빌드에서 페이지마다 같은 API를 반복 호출하지 않게
 * (빌드가 끝나면 사라지는 메모라 데이터가 낡을 일 없음. 개발 서버에서는 매번 새로 요청)
 */
export function buildOnce<A extends unknown[], R>(fn: (...args: A) => Promise<R>): (...args: A) => Promise<R> {
  if (process.env.NODE_ENV === "development") return fn;
  const memo = new Map<string, Promise<R>>();
  return (...args) => {
    const key = JSON.stringify(args);
    let p = memo.get(key);
    if (!p) {
      p = fn(...args);
      memo.set(key, p);
      p.catch(() => memo.delete(key));
    }
    return p;
  };
}
