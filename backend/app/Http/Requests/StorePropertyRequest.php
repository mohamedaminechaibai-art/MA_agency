<?php

namespace App\Http\Requests;

use App\Rules\SafeText;
use Illuminate\Foundation\Http\FormRequest;

class StorePropertyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->is_admin === true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:160', new SafeText],
            'slug' => ['nullable', 'string', 'max:180', 'alpha_dash'],
            'description' => ['nullable', 'string', 'max:5000', new SafeText],
            'purpose' => ['required', 'in:sale,rent'],
            'type' => ['nullable', 'string', 'max:60', new SafeText],
            'condition' => ['nullable', 'in:new,renovated,good,needs_renovation,to_be_demolished,demolished'],
            'price' => ['required', 'numeric', 'min:0', 'max:999999999'],
            'currency' => ['nullable', 'string', 'size:3'],
            'address' => ['nullable', 'string', 'max:255', new SafeText],
            'city' => ['nullable', 'string', 'max:120', new SafeText],
            'country' => ['nullable', 'string', 'max:120', new SafeText],
            'latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'bedrooms' => ['nullable', 'integer', 'min:0', 'max:100'],
            'bathrooms' => ['nullable', 'integer', 'min:0', 'max:100'],
            'rooms' => ['nullable', 'integer', 'min:0', 'max:200'],
            'area' => ['nullable', 'numeric', 'min:0', 'max:1000000'],
            'video_url' => ['nullable', 'string', 'max:500', 'url:http,https', new SafeText],
            'status' => ['nullable', 'in:available,sold,rented'],
            'is_featured' => ['nullable', 'boolean'],
        ];
    }
}
