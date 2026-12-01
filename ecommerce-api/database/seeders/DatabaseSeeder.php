<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    private const TOPS = ['S', 'M', 'L', 'XL'];
    private const WAIST = ['28', '30', '32', '34', '36'];

    public function run(): void
    {
        $this->seedUsers();
        $this->seedCatalog();
    }

    private function seedUsers(): void
    {
        $admin = User::firstOrNew(['email' => 'admin@example.com']);
        $admin->name = 'Admin';
        $admin->password = 'password123';
        $admin->role = 'admin';
        $admin->save();

        User::firstOrCreate(
            ['email' => 'customer@example.com'],
            ['name' => 'Customer', 'password' => 'password123']
        );
    }

    private function seedCatalog(): void
    {
        foreach ($this->catalog() as $categoryName => $products) {
            $category = Category::firstOrCreate(
                ['slug' => Str::slug($categoryName)],
                ['name' => $categoryName]
            );

            foreach ($products as [$name, $price, $description, $colors, $sizes]) {
                $slug = Str::slug($name);

                $product = Product::firstOrCreate(
                    ['slug' => $slug],
                    [
                        'category_id' => $category->id,
                        'name' => $name,
                        'description' => $description,
                        'price' => $price,
                        'image_url' => $this->imageFor($slug),
                    ]
                );

                if (! $product->wasRecentlyCreated) {
                    continue;
                }

                foreach ($colors as $color) {
                    foreach ($sizes as $size) {
                        $product->variants()->create([
                            'color' => $color,
                            'size' => $size,
                            // Repeatable pseudo-random stock from 0 to 25, so a few sizes are low or sold out
                            'stock' => crc32("{$slug}|{$color}|{$size}") % 26,
                        ]);
                    }
                }
            }
        }
    }

    // Uses a photo only if the file exists in ecommerce-web/public/products, named <product-slug>.jpg
    private function imageFor(string $slug): ?string
    {
        foreach (['jpg', 'jpeg', 'png', 'webp'] as $ext) {
            if (file_exists(base_path("../ecommerce-web/public/products/{$slug}.{$ext}"))) {
                return "/products/{$slug}.{$ext}";
            }
        }

        return null;
    }

    private function catalog(): array
    {
        return [
            'T-Shirts' => [
                ['Everyday Cotton Tee', 599, 'Soft cotton jersey tee with a regular fit. A plain crew neck that works on its own or as a layer.', ['Black', 'White', 'Olive'], self::TOPS],
                ['Oversized Drop-Shoulder Tee', 799, 'Heavier cotton with a loose, boxy cut and dropped shoulders. Sized to be worn relaxed.', ['Ash Grey', 'Black'], self::TOPS],
                ['Ribbed Henley Tee', 899, 'Ribbed cotton knit with a three-button placket. Fitted through the body.', ['Navy', 'Sand'], self::TOPS],
            ],
            'Shirts' => [
                ['Oxford Button-Down Shirt', 1499, 'Classic oxford weave cotton shirt with a button-down collar and a chest pocket. Regular fit.', ['White', 'Light Blue'], self::TOPS],
                ['Linen Camp Collar Shirt', 1699, 'Lightweight linen blend with an open camp collar and short sleeves. Made for warm weather.', ['Sand', 'Olive'], self::TOPS],
                ['Flannel Check Shirt', 1599, 'Brushed cotton flannel in a woven check. Long sleeves, regular fit, easy to wear over a tee.', ['Rust', 'Charcoal'], self::TOPS],
            ],
            'Jeans' => [
                ['Slim Fit Stretch Jeans', 1799, 'Slim through the leg with a little stretch for comfort. Five-pocket styling and a mid rise.', ['Indigo', 'Black'], self::WAIST],
                ['Straight Fit Jeans', 1899, 'Straight leg with a regular rise. Sturdy denim that softens with wear.', ['Washed Blue', 'Black'], self::WAIST],
            ],
            'Trousers' => [
                ['Pleated Chino Trousers', 1599, 'Cotton twill chinos with a single pleat and a tapered leg. Smart enough for work, easy for weekends.', ['Khaki', 'Navy'], self::WAIST],
                ['Relaxed Cargo Trousers', 1899, 'Relaxed fit with large side pockets and an adjustable hem. Cotton ripstop fabric.', ['Olive', 'Black'], self::WAIST],
            ],
            'Hoodies' => [
                ['Heavyweight Pullover Hoodie', 1999, 'Thick brushed-back fleece with a lined hood and a kangaroo pocket. Relaxed fit.', ['Charcoal', 'Black'], self::TOPS],
                ['Zip-Up Hoodie', 2199, 'Full-zip fleece hoodie with two front pockets and ribbed cuffs. Regular fit.', ['Grey Melange', 'Navy'], self::TOPS],
            ],
            'Jackets' => [
                ['Lightweight Bomber Jacket', 2999, 'Smooth, light shell with a ribbed collar, cuffs and hem. Zip front and two side pockets.', ['Olive', 'Black'], self::TOPS],
                ['Denim Trucker Jacket', 3299, 'Classic button-front denim jacket with chest pockets and a structured fit.', ['Washed Blue'], self::TOPS],
            ],
        ];
    }
}