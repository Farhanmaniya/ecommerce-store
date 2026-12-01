<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class UploadController extends Controller
{
    public function store(Request $request)
    {
        $request->validate(['image' => 'required|image|max:3072']);

        $path = $request->file('image')->store('products', 'public');

        return response()->json(['url' => asset('storage/' . $path)]);
    }
}
