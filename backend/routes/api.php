<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\GenderController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// IoT (admin-only) routes
require __DIR__ . '/api_iot.php';


/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

Route::controller(AuthController::class)->prefix('/auth')->group(function () {
    Route::post('/login', 'login');
});

/*
|--------------------------------------------------------------------------
| Protected Routes (Authenticated Users)
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    // Auth user info
    Route::controller(AuthController::class)->prefix('/auth')->group(function () {
        Route::get('/me', 'me');
        Route::post('/logout', 'logout');
    });

    // Logs (ADMIN ONLY)
    Route::get('/logs', [App\Http\Controllers\Api\LogsController::class, 'index'])->middleware('admin');

    /*
    |--------------------------------------------------------------------------
    | Gender Module (Authenticated users)
    |--------------------------------------------------------------------------
    */

    Route::controller(GenderController::class)->prefix('/gender')->group(function () {
        Route::get('/loadGenders', 'loadGenders');
        Route::get('/getGender/{genderId}', 'getGender');
        Route::post('/storeGender', 'storeGender');
        Route::put('/updateGender/{gender}', 'updateGender');
        Route::put('/destroyGender/{gender}', 'destroyGender');
    });

    /*
    |--------------------------------------------------------------------------
    | USER MODULE (ADMIN ONLY)
    |--------------------------------------------------------------------------
    */

    Route::controller(UserController::class)
        ->prefix('/user')
        ->middleware('admin')
        ->group(function () {

            Route::get('/loadUsers', 'loadUsers');
            Route::post('/storeUser', 'storeUser');
            Route::put('/updateUser/{user}', 'updateUser');
            Route::delete('/destroyUser/{user}', 'destroyUser');

        });
});
