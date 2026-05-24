<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * @param string[] $roles
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = $request->user();

        // If auth middleware is missing, treat as unauthorized.
        if (!$user instanceof User) {
            abort(403, 'Forbidden');
        }

        // Expect role column on tbl_users
        $userRole = $user->role ?? null;

        // Normalize to string for safety.
        $userRole = is_string($userRole) ? trim($userRole) : null;

        if (!$userRole || !in_array($userRole, $roles, true)) {
            abort(403, 'Forbidden');
        }

        return $next($request);
    }
}

