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

        // USER can only view their own logs; ADMIN can view all logs.
        if (mb_strtolower((string) $role) !== 'admin') {
            // user_id column in tbl_users is the app's canonical PK.
            $query->where('user_id', (int) $user->user_id);
        }

        $logs = $query->paginate($perPage);

        return response()->json([
            'logs' => $logs,
        ], 200);
    }
}




