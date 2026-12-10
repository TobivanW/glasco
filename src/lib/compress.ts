// Shrinks an uploaded photo in the browser before it's sent: longest side at most `max` px, re-encoded as WebP
// (JPEG where the browser can't write WebP). Phone photos of 3–8 MB typically end up around 150–400 KB.
// Returns the original file if it can't be decoded here (e.g. HEIC outside Safari) or if it was already smaller.
export async function compressImage(file: File, max = 1600, quality = 0.75): Promise<File> {
	let bitmap: ImageBitmap;
	try {
		bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); // respects phone rotation
	} catch {
		return file;
	}
	const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(bitmap.width * scale);
	canvas.height = Math.round(bitmap.height * scale);
	canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();

	const encode = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
	let blob = await encode('image/webp');
	if (!blob || blob.type !== 'image/webp') blob = await encode('image/jpeg'); // older Safari can't write WebP
	if (!blob || blob.size >= file.size) return file;

	const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
	return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.' + ext, { type: blob.type });
}
