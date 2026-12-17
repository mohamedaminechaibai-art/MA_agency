<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreInquiryRequest;
use App\Models\Inquiry;
use App\Models\Property;

class InquiryController extends Controller
{
    public function store(StoreInquiryRequest $request)
    {
        $data = $request->validated();

        // Only a property that is still available can receive requests.
        $property = isset($data['property_id'])
            ? Property::query()->available()->find($data['property_id'])
            : null;

        $inquiry = Inquiry::create([
            'name' => $data['name'],
            'phone' => $data['phone'],
            'property_id' => $property?->id,
            'ip' => $request->ip(),
        ]);

        return response()->json([
            'message' => 'Thank you. Our team will call you within 24 hours.',
            'id' => $inquiry->id,
        ], 201);
    }
}
