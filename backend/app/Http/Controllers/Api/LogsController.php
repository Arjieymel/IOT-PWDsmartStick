<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserLog;
use Illuminate\Http\Request;


class LogsController extends Controller
{
    public function index(Request $request)
    {
        $perPage = (int) $request->input('per_page', 20);
        $perPage = $perPage > 0 ? min($perPage, 100) : 20;

        $user = $request->user();
        $role = $user?->role; // 'admin' or 'user'


        $query = UserLog::query()
            ->with('user')
            ->orderByDesc('timestamp');

        // ADMIN only. Kept role check here for defense-in-depth (routes should already enforce it).
        if (mb_strtolower((string) $role) !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $logs = $query->paginate($perPage);

        return response()->json([
            'logs' => $logs,
        ], 200);
    }
}




