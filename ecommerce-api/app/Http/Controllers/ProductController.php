<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class ProductController extends Controller
{
    public static function clearCatalogCache(): void
    {
        $store = Cache::store('file');
        $version = (int) $store->get('products.cache_version', 1);
        $store->put('products.cache_version', $version + 1, 86400);
    }

    public function index(Request $request)
    {
        $query = fn () => Product::with(['category', 'variants'])
            ->where('is_active', true)
            ->when($request->category, fn ($q, $slug) =>
                $q->whereHas('category', fn ($c) => $c->where('slug', $slug)))
            ->when($request->search, function ($q, $s) {
                $operator = DB::connection()->getDriverName() === 'pgsql' ? 'ilike' : 'like';
                $q->where('name', $operator, '%' . addcslashes($s, '%_\\') . '%');
            })
            ->latest()
            ->paginate(12);

        if ($request->filled('search')) {
            return $query();
        }

        $store = Cache::store('file');
        $version = (int) $store->get('products.cache_version', 1);
        $category = (string) ($request->category ?: 'all');
        $page = $request->integer('page', 1);

        return response()->json(
            $store->remember("products.v{$version}.cat_{$category}.p_{$page}", 120, fn () => $query()->toArray())
        );
    }

    public function show(string $slug)
    {
        $store = Cache::store('file');
        $version = (int) $store->get('products.cache_version', 1);

        return response()->json(
            $store->remember("products.v{$version}.slug.{$slug}", 120, fn () =>
                Product::with(['category', 'variants'])
                    ->where('slug', $slug)
                    ->where('is_active', true)
                    ->firstOrFail()
                    ->toArray()
            )
        );
    }

    public function adminIndex()
    {
        return Product::with(['category', 'variants'])->latest()->paginate(20);
    }

    public function adminShow(Product $product)
    {
        return $product->load(['category', 'variants']);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'image_url' => 'nullable|string|max:1024',
            'is_active' => 'boolean',
            'variants' => 'required|array|min:1',
            'variants.*.size' => 'required|string|max:20',
            'variants.*.color' => 'required|string|max:50',
            'variants.*.stock' => 'required|integer|min:0',
        ]);

        $this->assertUniqueVariants($data['variants']);

        $product = Product::create([
            ...Arr::except($data, 'variants'),
            'slug' => Str::slug($data['name']) . '-' . Str::lower(Str::random(4)),
        ]);

        $product->variants()->createMany($data['variants']);
        self::clearCatalogCache();

        return response()->json($product->load(['category', 'variants']), 201);
    }

    public function update(Request $request, Product $product)
    {
        $data = $request->validate([
            'category_id' => 'sometimes|exists:categories,id',
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'price' => 'sometimes|numeric|min:0',
            'image_url' => 'nullable|string|max:1024',
            'is_active' => 'sometimes|boolean',
            'variants' => 'sometimes|array|min:1',
            'variants.*.size' => 'required_with:variants|string|max:20',
            'variants.*.color' => 'required_with:variants|string|max:50',
            'variants.*.stock' => 'required_with:variants|integer|min:0',
        ]);

        if (isset($data['variants'])) {
            $this->assertUniqueVariants($data['variants']);
        }

        $product->update(Arr::except($data, 'variants'));

        if (isset($data['variants'])) {
            $keep = [];

            foreach ($data['variants'] as $v) {
                $variant = $product->variants()->updateOrCreate(
                    ['size' => $v['size'], 'color' => $v['color']],
                    ['stock' => $v['stock']]
                );
                $keep[] = $variant->id;
            }

            $product->variants()->whereNotIn('id', $keep)->delete();
        }

        self::clearCatalogCache();

        return $product->load(['category', 'variants']);
    }

    public function destroy(Product $product)
    {
        $product->delete();
        self::clearCatalogCache();

        return response()->noContent();
    }

    // The database has a unique (product, size, color) rule, so catch duplicates early with a clean 422.
    private function assertUniqueVariants(array $variants): void
    {
        $pairs = collect($variants)->map(
            fn ($v) => strtolower(trim($v['size']) . '|' . trim($v['color']))
        );

        if ($pairs->unique()->count() !== $pairs->count()) {
            throw ValidationException::withMessages([
                'variants' => 'Each size and color combination can only appear once.',
            ]);
        }
    }
}