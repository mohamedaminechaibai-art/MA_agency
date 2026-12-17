<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class PropertyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'purpose' => $this->purpose,
            'type' => $this->type,
            'condition' => $this->condition,
            'price' => (float) $this->price,
            'currency' => $this->currency,
            'address' => $this->address,
            'city' => $this->city,
            'country' => $this->country,
            'latitude' => $this->latitude !== null ? (float) $this->latitude : null,
            'longitude' => $this->longitude !== null ? (float) $this->longitude : null,
            'bedrooms' => $this->bedrooms,
            'bathrooms' => $this->bathrooms,
            'rooms' => $this->rooms,
            'area' => (float) $this->area,
            'video_url' => $this->video_url,
            'video_file' => $this->video_path ? Storage::disk('public')->url($this->video_path) : null,
            'cover_image' => $this->coverUrl(),
            'status' => $this->status,
            'is_featured' => $this->is_featured,
            'images' => $this->whenLoaded('images', fn () => $this->images->map(fn ($image) => [
                'id' => $image->id,
                'url' => $image->url,
            ])->values()),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }

    private function coverUrl(): ?string
    {
        if ($this->cover_image) {
            return Storage::disk('public')->url($this->cover_image);
        }

        $first = $this->relationLoaded('images') ? $this->images->first() : $this->images()->first();

        return $first?->url;
    }
}
