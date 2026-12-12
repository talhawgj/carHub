/** Checks the file's leading bytes against the declared image MIME type. */
export function matchesImageSignature(b: Uint8Array, mime: string): boolean {
  const at = (i: number, ...v: number[]) => v.every((x, k) => b[i + k] === x);
  switch (mime) {
    case 'image/jpeg':
      return at(0, 0xff, 0xd8, 0xff);
    case 'image/png':
      return at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case 'image/webp':
      return at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50);
    default:
      return false;
  }
}
