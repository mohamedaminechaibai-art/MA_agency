<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Api\SiteController as PublicSiteController;
use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Models\TeamMember;
use App\Rules\SafeText;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SiteController extends Controller
{
    public function updateSettings(Request $request)
    {
        $data = $request->validate([
            'phone' => ['required', 'string', 'max:40', new SafeText],
            'email' => ['required', 'email', 'max:120'],
            'address' => ['nullable', 'string', 'max:255', new SafeText],
            'facebook' => ['nullable', 'url:http,https', 'max:255', new SafeText],
            'instagram' => ['nullable', 'url:http,https', 'max:255', new SafeText],
            'tiktok' => ['nullable', 'url:http,https', 'max:255', new SafeText],
        ]);

        foreach ($data as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        return response()->json(['settings' => PublicSiteController::settings()]);
    }

    public function teamIndex()
    {
        return response()->json([
            'data' => TeamMember::orderBy('sort_order')->orderBy('id')->get()->map(fn (TeamMember $member) => $this->present($member))->values(),
        ]);
    }

    public function teamStore(Request $request)
    {
        $member = TeamMember::create($this->validated($request));

        return response()->json(['data' => $this->present($member)], 201);
    }

    public function teamUpdate(Request $request, TeamMember $member)
    {
        $member->update($this->validated($request));

        return response()->json(['data' => $this->present($member)]);
    }

    public function teamDestroy(TeamMember $member)
    {
        if ($member->photo_path) {
            Storage::disk('public')->delete($member->photo_path);
        }
        $member->delete();

        return response()->json(['message' => 'Team member removed.']);
    }

    public function teamPhoto(Request $request, TeamMember $member)
    {
        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ]);

        if ($member->photo_path) {
            Storage::disk('public')->delete($member->photo_path);
        }

        $path = $request->file('photo')->store('team/'.$member->id, 'public');
        $member->update(['photo_path' => $path]);

        return response()->json(['data' => $this->present($member)]);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:120', new SafeText],
            'role' => ['nullable', 'string', 'max:120', new SafeText],
            'bio' => ['nullable', 'string', 'max:1000', new SafeText],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);
    }

    private function present(TeamMember $member): array
    {
        return [
            'id' => $member->id,
            'name' => $member->name,
            'role' => $member->role,
            'bio' => $member->bio,
            'photo' => $member->photo_path ? Storage::disk('public')->url($member->photo_path) : null,
            'sort_order' => $member->sort_order,
        ];
    }
}
