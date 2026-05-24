<?php

namespace App\Services;

use App\Models\UserLog;
use Illuminate\Support\Facades\Auth;

class ActivityLogService
{
    /**
     * Write an activity log for the authenticated user.
     */
    public function log(string $activity, ?int $userId = null): void
    {
        $resolvedUserId = $userId ?? (Auth::id() !== null ? (int) Auth::id() : null);

        // If there is no authenticated user, do not write logs.
        if (!$resolvedUserId) {
            return;
        }

        UserLog::query()->create([
            'user_id' => $resolvedUserId,
            'activity' => $activity,
            'timestamp' => now(),
        ]);
    }
}


