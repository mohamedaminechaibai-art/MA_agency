<?php

namespace App\Http\Requests;

use App\Rules\SafeText;
use Illuminate\Foundation\Http\FormRequest;

class StoreInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120', new SafeText],
            'phone' => ['required', 'string', 'min:6', 'max:40', 'regex:/^[0-9+()\-\s]+$/'],
            'property_id' => ['nullable', 'integer', 'exists:properties,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Please write your name.',
            'phone.required' => 'Please write your phone number.',
            'phone.regex' => 'Use only numbers, spaces, +, - and ().',
        ];
    }
}
