<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Device;
use App\Models\LocationLog;
use App\Models\Alert;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DeviceController extends Controller
{
    // Admin-only endpoints (defense-in-depth)
    private function ensureAdmin(Request $request): void
    {
        abort_unless($request->user()?->role === 'admin', 403, 'Forbidden');
    }

    public function index(Request $request)
    {
        $this->ensureAdmin($request);

        $devices = Device::withCount([])->orderByDesc('id')->paginate((int) $request->input('per_page', 20));

        return response()->json(['devices' => $devices], 200);
    }

    public function store(Request $request)
    {
        $this->ensureAdmin($request);

        $validated = $request->validate([
            'name' => ['nullable', 'string', 'max:100'],
        ]);

        $device = Device::create([
            'name' => $validated['name'] ?? null,
            'battery_level' => $request->input('battery_level'),
            'is_online' => $request->boolean('is_online', true),
            'last_sync_at' => $request->input('last_sync_at'),
        ]);

        app(ActivityLogService::class)->log('CREATE DEVICE', (int) $request->user()->user_id);

        return response()->json(['message' => 'Device created', 'device' => $device], 201);
    }

    public function update(Request $request, Device $device)
    {
        $this->ensureAdmin($request);

        $validated = $request->validate([
            'name' => ['nullable', 'string', 'max:100'],
            'battery_level' => ['nullable', 'integer', 'min:0', 'max:100'],
            'is_online' => ['nullable', 'boolean'],
            'last_sync_at' => ['nullable', 'date'],
        ]);

        $device->update($validated);

        app(ActivityLogService::class)->log('UPDATE DEVICE', (int) $request->user()->user_id);

        return response()->json(['message' => 'Device updated', 'device' => $device->fresh()], 200);
    }

    public function destroy(Request $request, Device $device)
    {
        $this->ensureAdmin($request);

        // Soft delete behavior is controlled by Device model.
        $device->delete();

        app(ActivityLogService::class)->log('DELETE DEVICE', (int) $request->user()->user_id);

        return response()->json(['message' => 'Device deleted'], 200);
    }

    // Device ingest endpoint: update location/battery/status.
    // This is assumed to be called by IoT device gateway.
    public function ingest(Request $request, Device $device)
    {
        // Keep IoT ingestion protected in a real system (API keys/JWT per device).
        // For scaffold, we allow admin-authenticated ingestion.
        // You can later replace this with device token middleware.
        if ($request->user()?->role !== 'admin') {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'battery_level' => ['required', 'integer', 'min:0', 'max:100'],
            'is_online' => ['required', 'boolean'],
            'synced_at' => ['nullable', 'date'],
            'sos' => ['nullable', 'boolean'],
        ]);

        $syncedAt = $validated['synced_at'] ?? now();

        DB::transaction(function () use ($device, $validated, $syncedAt) {
            $device->update([
                'battery_level' => $validated['battery_level'],
                'is_online' => $validated['is_online'],
                'last_sync_at' => $syncedAt,
            ]);

            LocationLog::create([
                'device_id' => $device->id,
                'latitude' => $validated['latitude'],
                'longitude' => $validated['longitude'],
                'synced_at' => $syncedAt,
            ]);

            // Alerts
            $batteryThreshold = 20;
            if ($validated['battery_level'] <= $batteryThreshold) {
                Alert::create([
                    'device_id' => $device->id,
                    'type' => 'LOW_BATTERY',
                    'message' => 'Battery is low',
                    'is_read' => false,
                    'created_at' => $syncedAt,
                    'updated_at' => $syncedAt,
                ]);
            }

            if (!empty($validated['sos'])) {
                Alert::create([
                    'device_id' => $device->id,
                    'type' => 'SOS',
                    'message' => 'SOS emergency triggered',
                    'is_read' => false,
                    'created_at' => $syncedAt,
                    'updated_at' => $syncedAt,
                ]);
            }

            if (!$validated['is_online']) {
                Alert::create([
                    'device_id' => $device->id,
                    'type' => 'DISCONNECTED',
                    'message' => 'Device disconnected',
                    'is_read' => false,
                    'created_at' => $syncedAt,
                    'updated_at' => $syncedAt,
                ]);
            }
        });

        app(ActivityLogService::class)->log('INGEST DEVICE UPDATE', (int) $request->user()->user_id);

        return response()->json(['message' => 'Ingested'], 200);
    }
}

