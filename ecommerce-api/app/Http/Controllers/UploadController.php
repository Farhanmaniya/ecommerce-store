<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class UploadController extends Controller
{
    public function store(Request $request)
    {
        $request->validate(['image' => 'required|image|max:3072']);

        $file = $request->file('image');
        $cloudinary = $this->resolveCloudinaryConfig();

        if ($cloudinary !== null) {
            return response()->json([
                'url' => $this->uploadToCloudinary($file->getRealPath(), $file->getClientOriginalName(), $cloudinary),
            ]);
        }

        $path = $file->store('products', 'public');

        return response()->json(['url' => asset('storage/' . $path)]);
    }

    /**
     * Resolve Cloudinary credentials from CLOUDINARY_URL or individual env keys.
     *
     * @return array{cloud_name: string, api_key: string, api_secret: string, folder: string}|null
     */
    private function resolveCloudinaryConfig(): ?array
    {
        $config = config('services.cloudinary');
        $folder = trim((string) ($config['folder'] ?? 'ecommerce-clothing/products'), '/');

        if (! empty($config['url'])) {
            $parsed = parse_url($config['url']);
            if (! empty($parsed['host']) && ! empty($parsed['user']) && ! empty($parsed['pass'])) {
                return [
                    'cloud_name' => $parsed['host'],
                    'api_key' => $parsed['user'],
                    'api_secret' => $parsed['pass'],
                    'folder' => $folder,
                ];
            }
        }

        if (! empty($config['cloud_name']) && ! empty($config['api_key']) && ! empty($config['api_secret'])) {
            return [
                'cloud_name' => $config['cloud_name'],
                'api_key' => $config['api_key'],
                'api_secret' => $config['api_secret'],
                'folder' => $folder,
            ];
        }

        return null;
    }

    /**
     * Upload an image to Cloudinary using signed REST upload and return its HTTPS URL.
     */
    private function uploadToCloudinary(string $filePath, string $originalName, array $cloudinary): string
    {
        $timestamp = time();
        $paramsToSign = [
            'folder' => $cloudinary['folder'],
            'timestamp' => $timestamp,
        ];
        ksort($paramsToSign);

        $signatureBase = collect($paramsToSign)
            ->map(fn ($value, $key) => "{$key}={$value}")
            ->implode('&');
        $signature = sha1($signatureBase . $cloudinary['api_secret']);

        $response = Http::timeout(30)
            ->withOptions(['verify' => ! app()->environment('local')])
            ->attach('file', fopen($filePath, 'r'), $originalName)
            ->post("https://api.cloudinary.com/v1_1/{$cloudinary['cloud_name']}/image/upload", [
                'api_key' => $cloudinary['api_key'],
                'timestamp' => $timestamp,
                'folder' => $cloudinary['folder'],
                'signature' => $signature,
            ]);

        if (! $response->successful() || ! $response->json('secure_url')) {
            throw ValidationException::withMessages([
                'image' => 'Image upload to Cloudinary failed. Please check Cloudinary credentials.',
            ]);
        }

        return $response->json('secure_url');
    }
}
