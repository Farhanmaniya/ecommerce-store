<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\ProductVariant;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class CartController extends Controller
{
    public function index(Request $request)
    {
        $items = CartItem::with('variant.product')
            ->where('user_id', $request->user()->id)
            ->get();

        return [
            'items' => $items,
            'total' => $items->sum(fn ($i) => $i->variant->product->price * $i->quantity),
        ];
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'variant_id' => 'required|exists:product_variants,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $variant = ProductVariant::with('product')->findOrFail($data['variant_id']);

        if (! $variant->product->is_active) {
            throw ValidationException::withMessages((['variant_id' => 'This product is not available.']));
        }

        $item = CartItem::firstOrNew([
            'user_id' => $request->user()->id,
            'product_variant_id' => $variant->id,
        ]);

        $quantity = ($item->quantity ?? 0) + $data['quantity'];

        if ($quantity > $variant->stock) {
            throw ValidationException::withMessages(['quantity' => 'Not enough stock.']);
        }

        $item->quantity = $quantity;
        $item->save();

        return response()->json($item->load('variant.product'), 201);
    }

    public function update(Request $request, string $id)
    {
        $data = $request->validate(['quantity' => 'required|integer|min:1']);

        $item = CartItem::with('variant')
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        if ($data['quantity'] > $item->variant->stock) {
            throw ValidationException::withMessages(['quantity' => 'Not enough stock.']);
        }

        $item->update($data);

        return $item->load('variant.product');
    }

    public function destroy(Request $request, string $id)
    {
        CartItem::where('user_id', $request->user()->id)->findOrFail($id)->delete();

        return response()->noContent();
    }
}