<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Rules\SafeText;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /** Number of sign in tries before a short block. */
    private const MAX_TRIES = 3;

    /** Block time in seconds after the tries end. */
    private const BLOCK_SECONDS = 900;

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:180', new SafeText()],
            'password' => ['required', 'string', new SafeText()],
        ]);

        $key = 'admin-login:'.strtolower($credentials['email']).'|'.$request->ip();

        if (RateLimiter::tooManyAttempts($key, self::MAX_TRIES)) {
            $minutes = (int) ceil(RateLimiter::availableIn($key) / 60);

            throw ValidationException::withMessages([
                'email' => "You used all 3 tries. Try again in {$minutes} minute(s).",
            ]);
        }

        $user = User::query()->where('email', $credentials['email'])->first();

        if (! $user || ! $user->is_admin || ! Hash::check($credentials['password'], $user->password)) {
            RateLimiter::hit($key, self::BLOCK_SECONDS);
            $left = max(0, self::MAX_TRIES - RateLimiter::attempts($key));

            throw ValidationException::withMessages([
                'email' => $left > 0
                    ? "These details do not match an admin account. {$left} try(ies) left."
                    : 'You used all 3 tries. Try again in 15 minute(s).',
            ]);
        }

        RateLimiter::clear($key);

        $user->tokens()->where('name', 'admin')->delete();
        $token = $user->createToken('admin', ['admin'], now()->addHours(12));

        return response()->json([
            'token' => $token->plainTextToken,
            'user' => ['name' => $user->name, 'email' => $user->email],
        ]);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => ['name' => $request->user()->name, 'email' => $request->user()->email],
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Signed out.']);
    }
}
