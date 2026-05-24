<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Services\ActivityLogService;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        // Use consistent validation with admin-created users.
        // Avoid strict min/max here to prevent mismatches that make valid users fail login.
        $validated = $request->validate([
            'username' => ['required', 'string', 'min:1', 'max:55'],
            'password' => ['required', 'string', 'min:1', 'max:255']
        ]);

        $user = User::with(['gender'])
            ->where('username', $validated['username'])
            ->where('is_deleted', false)
            ->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'The provided credentials are incorrect.'
            ], 401);
        }

        $user->tokens()->delete();

        $token = $user->createToken('auth_token')->plainTextToken;

        // Log login activity (match UI expectation).
        // Activity logs are keyed by tbl_users.user_id
        (app(ActivityLogService::class))->log('User logged in', (int) $user->user_id);



        $role = mb_strtolower((string) ($user->role ?? ''));
        $normalizedRole = in_array($role, ['admin', 'user'], true) ? $role : null;


        return response()->json([
            'token' => $token,
            'user' => [
                'id' => (int) $user->user_id,
                'name' => (string) ($user->first_name ?? $user->username ?? ''),
                'role' => $normalizedRole,
            ],
        ], 200);
    }

    public function logout(Request $request) {
        // auth:sanctum ensures $request->user() exists.
        $token = $request->user()?->currentAccessToken();

        $userId = $request->user()?->user_id;

        if ($token) {
            $token->delete();
        }

        // Log logout activity (match UI expectation).
        app(ActivityLogService::class)->log('User logged out', $userId ? (int) $userId : null);



        return response()->json([
            'message' => 'Logged out successfully'
        ], 200);
    }

   public function me(Request $request){
        $user = $request->user();

        if (!$user) {
            return response()->json(['user' => null], 401);
        }

        $role = mb_strtolower((string) ($user->role ?? ''));
        $normalizedRole = in_array($role, ['admin', 'user'], true) ? $role : null;

        return response()->json([
            'user' => [
                'id' => (int) ($user->user_id ?? $user->id),
                'name' => (string) ($user->first_name ?? $user->username ?? ''),
                'role' => $normalizedRole,
            ]
        ], 200);
    }
}

