<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePropertyRequest;
use App\Http\Resources\PropertyResource;
use App\Models\Property;
use App\Models\PropertyImage;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PropertyController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
            'purpose' => ['nullable', 'in:sale,rent'],
            'limit' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $items = Property::query()
            ->with('images')
            ->when($validated['purpose'] ?? null, fn ($q, $p) => $q->where('purpose', $p))
            ->when($validated['search'] ?? null, function ($q, $search) {
                $term = '%'.addcslashes($search, '%_\\').'%';
                $q->where(fn ($inner) => $inner->where('title', 'like', $term)->orWhere('city', 'like', $term));
            })
            ->orderByDesc('created_at')
            ->paginate($validated['limit'] ?? 20);

        return PropertyResource::collection($items);
    }

    public function store(StorePropertyRequest $request)
    {
        $data = $this->prepare($request->validated());
        $property = Property::create($data);

        return (new PropertyResource($property->load('images')))->response()->setStatusCode(201);
    }

    public function update(StorePropertyRequest $request, Property $property)
    {
        $data = $this->prepare($request->validated(), $property);
        $property->update($data);

        return new PropertyResource($property->load('images'));
    }

    public function destroy(Property $property)
    {
        $property->delete();

        return response()->json(['message' => 'Property moved to the bin.']);
    }

    public function uploadImages(Request $request, Property $property)
    {
        $request->validate([
            'images' => ['required', 'array', 'max:10'],
            'images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        $order = (int) $property->images()->max('sort_order');
        $created = [];

        foreach ($request->file('images') as $file) {
            $path = $file->store('properties/'.$property->id, 'public');
            $image = PropertyImage::create([
                'property_id' => $property->id,
                'path' => $path,
                'sort_order' => ++$order,
            ]);
            $created[] = ['id' => $image->id, 'url' => $image->url];
        }

        if (! $property->cover_image) {
            $first = $property->images()->first();
            $property->update(['cover_image' => $first?->path]);
        }

        return response()->json(['data' => $created], 201);
    }

    public function destroyImage(Property $property, PropertyImage $image)
    {
        abort_unless($image->property_id === $property->id, 404);

        Storage::disk('public')->delete($image->path);
        if ($property->cover_image === $image->path) {
            $property->update(['cover_image' => null]);
        }
        $image->delete();

        return response()->json(['message' => 'Photo removed.']);
    }

    public function uploadVideo(Request $request, Property $property)
    {
        $request->validate([
            'video' => ['required', 'file', 'mimes:mp4,webm,mov,ogg,m4v', 'max:102400'],
        ]);

        if ($property->video_path) {
            Storage::disk('public')->delete($property->video_path);
        }

        $path = $request->file('video')->store('properties/'.$property->id.'/videos', 'public');
        $property->update(['video_path' => $path]);

        return response()->json([
            'message' => 'Video uploaded.',
            'video_file' => Storage::disk('public')->url($path),
        ]);
    }

    public function destroyVideo(Property $property)
    {
        if ($property->video_path) {
            Storage::disk('public')->delete($property->video_path);
        }
        $property->update(['video_path' => null]);

        return response()->json(['message' => 'Video removed.']);
    }

    public function setCover(Request $request, Property $property)
    {
        $validated = $request->validate([
            'image_id' => ['required', 'integer', 'exists:property_images,id'],
        ]);

        $image = $property->images()->findOrFail($validated['image_id']);
        $property->update(['cover_image' => $image->path]);

        return response()->json(['message' => 'Cover photo updated.', 'cover_image' => $image->url]);
    }

    private function prepare(array $data, ?Property $property = null): array
    {
        if (! empty($data['slug'])) {
            $data['slug'] = Str::slug($data['slug']);
        } elseif ($property) {
            unset($data['slug']);
        }

        $data['currency'] = strtoupper($data['currency'] ?? 'USD');
        $data['status'] = $data['status'] ?? 'available';
        $data['is_featured'] = (bool) ($data['is_featured'] ?? false);

        return $data;
    }
}
