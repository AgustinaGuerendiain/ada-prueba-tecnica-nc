import http from "./http";

export async function getHotels() {
  const { data } = await http.get("/api/hotels");
  return data;
}
