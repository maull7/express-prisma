export function requireFields(fields, body) {
  for (const f of fields) {
    if (typeof body[f] !== "string" || body[f].trim() === "") {
      throw new Error(`Field ${f} wajib diisi`);
    }
  }
}
