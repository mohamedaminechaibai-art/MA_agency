<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PropertyResource;
use App\Models\Property;
use Illuminate\Http\Request;

class PropertyController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'purpose' => ['nullable', 'in:sale,rent'],
            'offer' => ['nullable', 'in:all,sale,sold,rent,rented'],
            'search' => ['nullable', 'string', 'max:120'],
            'type' => ['nullable', 'string', 'max:60'],
            'city' => ['nullable', 'string', 'max:120'],
            'condition' => ['nullable', 'in:new,renovated,good,needs_renovation,to_be_demolished,demolished'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:48'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $query = Property::query()
            ->with('images')
            ->when($validated['offer'] ?? null, function ($q, $offer) {
                match ($offer) {
                    'sale' => $q->where('purpose', 'sale')->where('status', 'available'),
                    'rent' => $q->where('purpose', 'rent')->where('status', 'available'),
                    'sold' => $q->where('status', 'sold'),
                    'rented' => $q->where('status', 'rented'),
                    'all' => null,
                };
            }, function ($q) use ($validated) {
                $q->available()
                    ->when($validated['purpose'] ?? null, fn ($inner, $purpose) => $inner->where('purpose', $purpose));
            })
            ->when($validated['type'] ?? null, fn ($q, $type) => $q->whereRaw('LOWER(type) = ?', [mb_strtolower($type)]))
            ->when($validated['city'] ?? null, fn ($q, $city) => $q->whereRaw('LOWER(city) = ?', [mb_strtolower($city)]))
            ->when($validated['condition'] ?? null, fn ($q, $condition) => $q->where('condition', $condition))
            ->when($validated['search'] ?? null, function ($q, $search) {
                $term = '%'.addcslashes($search, '%_\\').'%';
                $q->where(function ($inner) use ($term) {
                    $inner->where('title', 'like', $term)
                        ->orWhere('city', 'like', $term)
                        ->orWhere('address', 'like', $term)
                        ->orWhere('description', 'like', $term);
                });
            })
            ->orderByDesc('is_featured')
            ->orderByDesc('created_at');

        $properties = $query->paginate($validated['limit'] ?? 12)->withQueryString();

        return PropertyResource::collection($properties);
    }

    public function show(string $slug)
    {
        $property = Property::query()
            ->where('slug', $slug)
            ->orWhere('id', is_numeric($slug) ? (int) $slug : 0)
            ->with('images')
            ->firstOrFail();

        return new PropertyResource($property);
    }
}
