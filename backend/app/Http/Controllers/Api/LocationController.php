<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LocationLog;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    private function ensureAdmin(Request $request): void
    {
        abort_unless($request->user()?->role === 'admin', 403, 'Forbidden');
    }

    public function byDevice(Request $request, int $deviceId)
    {
        $this->ensureAdmin($request);

        $locations = LocationLog::where('device_id', $deviceId)
            ->orderByDesc('synced_at')
            ->paginate((int) $request->input('per_page', 50));

        return response()->json(['locations' => $locations], 200);
    }
}

