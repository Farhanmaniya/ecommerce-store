<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index()
    {
        return response()->json(
            Cache::store('file')->remember('categories.all', 300, fn () => Category::orderBy('name')->get()->toArray())
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:255|unique:categories,name']);

        $category = Category::create([
            'name' => $data['name'],
            'slug' => Str::slug($data['name']),
        ]);

        Cache::store('file')->forget('categories.all');
        ProductController::clearCatalogCache();

        return response()->json($category, 201);
    }
}