export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")        // ganti spasi dengan -
    .replace(/[^\w\-]+/g, "")    // buang semua non-word char
    .replace(/\-\-+/g, "-");     // ganti multiple - jadi satu
}
