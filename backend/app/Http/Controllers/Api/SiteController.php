<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\TeamMember;
use Illuminate\Support\Facades\Storage;

class SiteController extends Controller
{
    public const DEFAULTS = [
        'phone' => '+213 660 00 00 00',
        'email' => 'hello@mapointhome.com',
        'address' => '24 Rue de la Liberté, Batna, Algeria',
        'facebook' => 'https://www.facebook.com/mapointhome',
        'instagram' => 'https://www.instagram.com/mapointhome',
        'tiktok' => 'https://www.tiktok.com/@mapointhome',
    ];

    public function show()
    {
        $settings = self::settings();
        $team = TeamMember::orderBy('sort_order')->orderBy('id')->get()->map(function (TeamMember $member) {
            return [
                'id' => $member->id,
                'name' => $member->name,
                'role' => $member->role,
                'bio' => $member->bio,
                'photo' => $member->photo_path ? Storage::disk('public')->url($member->photo_path) : null,
                'sort_order' => $member->sort_order,
            ];
        })->values();

        return response()->json([
            'settings' => $settings,
            'team' => $team,
        ]);
    }

    public static function settings(): array
    {
        $stored = Setting::whereIn('key', array_keys(self::DEFAULTS))
            ->pluck('value', 'key')
            ->all();

        $clean = array_filter($stored, fn ($value) => $value !== null && $value !== '');

        return array_merge(self::DEFAULTS, $clean);
    }
}
