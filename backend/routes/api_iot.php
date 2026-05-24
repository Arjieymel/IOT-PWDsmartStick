<?php

use App\Http\Controllers\Api\DeviceController;
use App\Http\Controllers\Api\LocationController;
use App\Http\Controllers\Api\AlertController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth:sanctum')->group(function () {
    // Admin-only group
    Route::middleware('admin')->group(function () {
        Route::apiResource('devices', DeviceController::class);

        Route::get('devices/{device}/ingest', [DeviceController::class, 'ingest']);

        Route::get('locations/by-device/{deviceId}', [LocationController::class, 'byDevice']);

        Route::get('alerts', [AlertController::class, 'index']);
        Route::post('alerts/{alert}/mark-read', [AlertController::class, 'markRead']);
    });
});

