<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\CartItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'shipping_name' => 'required|string|max:255',
            'phone' => 'required|string|max:20',
            'address' => 'required|string',
            'city' => 'required|string|max:100',
            'pincode' => 'required|string|max:10',
        ]);

        $cartItems = CartItem::where('user_id', $request->user()->id)->get();

        if ($cartItems->isEmpty()) {
            throw ValidationException::withMessages(['cart' => 'Your cart is empty.']);
        }

        $order = DB::transaction(function () use ($data, $request, $cartItems) {
            $order = Order::create([
                ...$data,
                'user_id' => $request->user()->id,
                'total' => 0,
            ]);

            $total = 0;

            foreach ($cartItems as $item) {
                $variant = ProductVariant::with('product')
                    ->lockForUpdate()
                    ->findOrFail($item->product_variant_id);

                if (! $variant->product->is_active || $variant->stock < $item->quantity) {
                    throw ValidationException::withMessages([
                        'cart' => "{$variant->product->name} ({$variant->size}, {$variant->color}) is out of stock.",
                    ]);
                }

                $variant->decrement('stock', $item->quantity);

                $order->items()->create([
                    'product_variant_id' => $variant->id,
                    'product_name' => $variant->product->name,
                    'size' => $variant->size,
                    'color' => $variant->color,
                    'price' => $variant->product->price,
                    'quantity' => $item->quantity,
                ]);

                $total += $variant->product->price * $item->quantity;
            }

            $order->update(['total' => $total]);

            CartItem::where('user_id', $request->user()->id)->delete();

            return $order;
        });

        ProductController::clearCatalogCache();

        return response()->json($order->load('items'), 201);
    }
    public function index(Request $request)
    {
        return Order::with('items')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();
    }

    public function show(Request $request, string $id)
    {
        return Order::with('items')
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);
    }

    public function adminIndex()
    {
        return Order::with(['items', 'user'])->latest()->paginate(20);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'])],
        ]);

        $order->update($data);

        return $order;
    }
}
