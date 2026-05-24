<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use Illuminate\Http\Request;

class AlertController extends Controller
{
    private function ensureAdmin(Request $request): void
    {
        abort_unless($request->user()?->role === 'admin', 403, 'Forbidden');
    }

    public function index(Request $request)
    {
        $this->ensureAdmin($request);

        $alerts = Alert::with(['device'])
            ->orderByDesc('created_at')
            ->paginate((int) $request->input('per_page', 20));

        return response()->json(['alerts' => $alerts], 200);
    }

    public function markRead(Request $request, Alert $alert)
    {
        $this->ensureAdmin($request);

        $alert->update(['is_read' => true]);

        return response()->json(['message' => 'Marked as read', 'alert' => $alert->fresh()], 200);
    }
}

