import { useCallback, useEffect, useState } from 'react'

/** 비동기 데이터 로드. data가 undefined면 로딩 중, error가 있으면 실패. */
export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<unknown>(null)
  const [tick, setTick] = useState(0)
  const reload = useCallback(() => setTick((t) => t + 1), [])
  useEffect(() => {
    let alive = true
    setError(null)
    fn()
      .then((v) => alive && setData(v))
      .catch((e) => {
        console.error(e)
        if (alive) setError(e)
      })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])
  return { data, error, reload, setData }
}
