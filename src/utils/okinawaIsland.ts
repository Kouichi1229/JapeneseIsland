export const OKINAWA_ISLAND_ID = 'okinawa-island';

/** 沖繩旅行島在資料與舊連結中可能使用 travel-island 別名。 */
export function isOkinawaIslandId(id: string | null | undefined) {
  return id === 'okinawa-island' || id === 'travel-island';
}
