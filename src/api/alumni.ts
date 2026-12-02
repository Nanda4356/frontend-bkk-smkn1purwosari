import Api from "./index";

function buatFormData(data: Record<string, any>, metode?: string) {
  const formData = new FormData();
  Object.entries(data).forEach(([nama, nilai]) => {
    if (nilai !== null && nilai !== undefined && nilai !== "")
      formData.append(nama, nilai);
  });
  if (metode) formData.append("_method", metode);
  return formData;
}

export function pesanError(error: any): string {
  const data = error.response?.data;
  return data?.errors
    ? (Object.values(data.errors)[0] as string[])[0]
    : data?.message || "Terjadi kesalahan.";
}

// Error 422 per field, untuk ditampilkan di bawah input.
export function errorPerField(error: any): Record<string, string> {
  const daftar =
    error.response?.status === 422 ? error.response.data?.errors : null;
  if (!daftar) return {};
  return Object.fromEntries(
    Object.entries(daftar).map(([field, pesan]: any) => [field, pesan[0]]),
  );
}

export const alumniApi = {
  jurusan: () => Api.get("/jurusan").then((r) => r.data),
  list: (params?: Record<string, any>) =>
    Api.get("/admin/alumni", { params }).then((r) => r.data),
  stats: () => Api.get("/admin/alumni/stats").then((r) => r.data),
  show: (id: number) => Api.get(`/admin/alumni/${id}`).then((r) => r.data.data),
  create: (data: Record<string, any>) =>
    Api.post("/admin/alumni", buatFormData(data)).then((r) => r.data.data),
  update: (id: number, data: Record<string, any>) =>
    Api.post(`/admin/alumni/${id}`, buatFormData(data, "PUT")).then(
      (r) => r.data.data,
    ),
  remove: (id: number) => Api.delete(`/admin/alumni/${id}`),
  verifikasi: (id: number) =>
    Api.post(`/admin/alumni/${id}/verifikasi`).then((r) => r.data.data),
  mintaPerbaikan: (id: number, alasan: string) =>
    Api.post(`/admin/alumni/${id}/minta-perbaikan`, { alasan }).then(
      (r) => r.data.data,
    ),
};
