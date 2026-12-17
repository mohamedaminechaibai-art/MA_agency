<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Reject text that contains HTML markup or script links.
 */
class SafeText implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || $value === '') {
            return;
        }

        $text = html_entity_decode($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');

        if (
            str_contains($text, '<') ||
            str_contains($text, '>') ||
            stripos($text, 'javascript:') !== false ||
            stripos($text, 'data:text/html') !== false ||
            stripos($text, 'vbscript:') !== false
        ) {
            $fail('HTML code and scripts are not allowed in this field.');
        }
    }
}
