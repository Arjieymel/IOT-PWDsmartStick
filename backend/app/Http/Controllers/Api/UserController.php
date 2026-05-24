<?php

namespace App\Http\Controllers\Api;


use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Log;

use App\Services\ActivityLogService;
use App\Models\UserLog;

class UserController extends Controller
{
    private function respondJsonError(string $message, int $status, array $errors = [] )
    {
        return response()->json([
            'message' => $message,
            'errors' => $errors,
        ], $status);
    }

    private function normalizeRole(mixed $requestedRole): string
    {
        $role = mb_strtolower((string) $requestedRole);
        // Keep DB consistent with migration default 'User'
        return $role === 'admin' ? 'Admin' : 'User';
    }

    public function loadUsers(Request $request)

    {
        $search = $request->input('search');

        $users = User::with(['gender'])
            ->leftJoin('tbl_genders', 'tbl_users.gender_id', '=', 'tbl_genders.gender_id')
            ->orderBy('tbl_users.last_name', 'asc')
            ->orderBy('tbl_users.first_name', 'asc')

            ->orderBy('tbl_users.middle_name', 'asc')
            ->orderBy('tbl_users.suffix_name', 'asc');

        if ($search) {
            $users->where(function ($user) use ($search) {
                $user->where('tbl_users.first_name', 'like', "%{$search}%")
                    ->orWhere('tbl_users.middle_name', 'like', "%{$search}%")
                    ->orWhere('tbl_users.last_name', 'like', "%{$search}%")
                    ->orWhere('tbl_users.suffix_name', 'like', "%{$search}%")
                    ->orWhere('tbl_genders.gender', 'like', "%{$search}%");
            });
        }

        $users = $users->paginate(15);

        $users->getCollection()->transform(function ($user) {
            $user->profile_picture = $user->profile_picture ? url('storage/public/img/user/profile_picture/' . $user->profile_picture) : null;

            return $user;
        });

        return response()->json([
            'users' => $users
        ], 200);
    }

    public function storeUser(Request $request)
    {
        $hasProfilePictureColumn = Schema::hasColumn('tbl_users', 'profile_picture');

        try {
            // Log incoming payload (without sensitive values)
            Log::info('storeUser request received', [
                'keys' => array_keys((array) $request->all()),
                'username' => $request->input('username'),
                'role' => $request->input('role'),
                'gender' => $request->input('gender'),
                'has_profile_picture' => $request->hasFile('add_user_profile_picture'),
            ]);

            $validated = $request->validate([
                'add_user_profile_picture' => ['nullable', 'image', 'mimes:png,jpg,jpeg'],
                'first_name' => ['required', 'string', 'max:55'],
                'middle_name' => ['nullable', 'string', 'max:55'],
                'last_name' => ['required', 'string', 'max:55'],
                'suffix_name' => ['nullable', 'string', 'max:55'],
                // Frontend sends `gender` (gender_id)
                'gender' => ['required', 'integer', 'exists:tbl_genders,gender_id'],
                'birth_date' => ['required', 'date', 'before:today'],
                'username' => ['required', 'string', 'min:1', 'max:55', Rule::unique('tbl_users', 'username')],
                'role' => ['required', 'in:Admin,User,admin,user'],
                'password' => ['required', 'string', 'min:8', 'max:255', 'confirmed'],
                'password_confirmation' => ['required', 'string', 'min:8', 'max:255'],
            ]);

            // Prevent nullable-string empty values causing NOT NULL / type issues.
            $validated['middle_name'] = isset($validated['middle_name']) && trim((string)$validated['middle_name']) !== ''
                ? $validated['middle_name']
                : null;
            $validated['suffix_name'] = isset($validated['suffix_name']) && trim((string)$validated['suffix_name']) !== ''
                ? $validated['suffix_name']
                : null;


            if ($hasProfilePictureColumn) {
                // Only attempt upload if a real file exists.
                if ($request->hasFile('add_user_profile_picture')) {
                    $uploaded = $request->file('add_user_profile_picture');
                    if ($uploaded && $uploaded->isValid()) {
                        $filename = pathinfo($uploaded->getClientOriginalName(), PATHINFO_FILENAME);
                        $extension = $uploaded->getClientOriginalExtension();
                        $filenameToStore = sha1($filename . '_' . time() . '.' . $extension);
                        $uploaded->storeAs('public/img/user/profile_picture', $filenameToStore);
                        $validated['add_user_profile_picture'] = $filenameToStore;
                    }
                }
            }

            $age = date_diff(date_create($validated['birth_date']), date_create('now'))->y;

            $requestedRole = $validated['role'];
            $normalizedRole = $this->normalizeRole($requestedRole);

            $createData = [
                'first_name' => $validated['first_name'],
                'middle_name' => $validated['middle_name'],
                'last_name' => $validated['last_name'],
                'suffix_name' => $validated['suffix_name'],
                'gender_id' => $validated['gender'],
                'birth_date' => $validated['birth_date'],
                'age' => $age,
                'username' => $validated['username'],
                // Password hashing (CIA - Confidentiality)
                'password' => \Illuminate\Support\Facades\Hash::make($validated['password']),
            ];

            // Some migrations may add/drop `role`. Only set it if the column exists.
            if (Schema::hasColumn('tbl_users', 'role')) {
                $createData['role'] = $normalizedRole;
            }
            // If role column doesn't exist, validation should have prevented this mismatch.


            if ($hasProfilePictureColumn) {
                $createData['profile_picture'] = $validated['add_user_profile_picture'] ?? null;
            }

            Log::info('storeUser creating user with', [
                'username' => $createData['username'] ?? null,
                'role' => $createData['role'] ?? null,
                'gender_id' => $createData['gender_id'] ?? null,
                'has_password' => isset($createData['password']) && !empty($createData['password']),
            ]);

            $createdUser = User::create($createData);

            app(\App\Services\ActivityLogService::class)->log('CREATE', (int) $createdUser->user_id);

            return response()->json([
                'message' => 'User Successfully Saved.',
                'user' => $createdUser,
            ], 200);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'Validation failed.',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Illuminate\Database\QueryException $e) {
            // Convert common DB constraint failures into validation responses.
            $msg = $e->getMessage();

            if (str_contains(strtolower($msg), 'unique') || str_contains(strtolower($msg), 'duplicate')) {
                return response()->json([
                    'message' => 'Validation failed.',
                    'errors' => [
                        'username' => ['The username has already been taken.']
                    ],
                ], 422);
            }

            report($e);

            return response()->json([
                'message' => 'Validation failed.',
                'errors' => [
                    'database' => ['Failed to save user due to a database constraint.'],
                ],
            ], 422);
        } catch (\Throwable $e) {
            report($e);

            Log::error('storeUser failed', [
                'exception' => get_class($e),
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            // Do not leak internal exception details to the client.
            return $this->respondJsonError(
                'Failed to save user.',
                500,
                ['server' => ['Internal server error. Please check server logs.']]
            );
        }



    }

    public function updateUser(Request $request, User $user)
    {
        $hasProfilePictureColumn = Schema::hasColumn('tbl_users', 'profile_picture');

        $validated = $request->validate([
            'edit_user_profile_picture' => ['nullable', 'image', 'mimes:png,jpg,jpeg'],
            'first_name' => ['required', 'max:55'],
            'middle_name' => ['nullable', 'max:55'],
            'last_name' => ['required', 'max:55'],
            'suffix_name' => ['nullable', 'max:55'],
            'gender' => ['required'],
            'birth_date' => ['required', 'date'],
            'username' => ['required', 'min:6', 'max:12', Rule::unique('tbl_users', 'username')->ignore($user)],
            // Optional password change
            'password' => ['nullable', 'min:6', 'max:12', 'confirmed'],
            'password_confirmation' => ['nullable', 'min:6', 'max:12'],
        ]);

        if ($hasProfilePictureColumn && $request->has('remove_profile_picture') && $request->remove_profile_picture == '1') {
            if ($user->profile_picture && Storage::exists('public/img/user/profile_picture/' . $user->profile_picture)) {
                Storage::delete('public/img/user/profile_picture/' . $user->profile_picture);
                $user->profile_picture = null;
            }
        } else if ($hasProfilePictureColumn && $request->hasFile('edit_user_profile_picture')) {
            if ($user->profile_picture && Storage::exists('public/img/user/profile_picture/' . $user->profile_picture)) {
                Storage::delete('public/img/user/profile_picture/' . $user->profile_picture);
            }

            $filenameWithExtension = $request->file('edit_user_profile_picture');
            $filename = pathinfo($filenameWithExtension->getClientOriginalName(), PATHINFO_FILENAME);
            $extension = $filenameWithExtension->getClientOriginalExtension();
            $filenameToStore = sha1($filename . '_' . time() . '.' . $extension);
            $filenameWithExtension->storeAs('public/img/user/profile_picture', $filenameToStore);
            $validated['edit_user_profile_picture'] = $filenameToStore;
        }

        $age = date_diff(date_create($validated['birth_date']), date_create('now'))->y;

        $updateData = [
            'first_name' => $validated['first_name'],
            'middle_name' => $validated['middle_name'],
            'last_name' => $validated['last_name'],
            'suffix_name' => $validated['suffix_name'],
            'gender_id' => $validated['gender'],
            'birth_date' => $validated['birth_date'],
            'age' => $age,
            'username' => $validated['username'],
        ];

        // If password is provided, hash it (CIA - Confidentiality)
        if (!empty($validated['password'])) {
            $updateData['password'] = \Illuminate\Support\Facades\Hash::make($validated['password']);
        }

        if ($hasProfilePictureColumn) {
            $updateData['profile_picture'] = $validated['edit_user_profile_picture'] ?? $user->profile_picture;
        }

        $user->update($updateData);

        app(\App\Services\ActivityLogService::class)->log('UPDATE', (int) $user->user_id);



        if ($hasProfilePictureColumn) {
            $user->profile_picture = $user->profile_picture ? url('storage/public/img/user/profile_picture/' . $user->profile_picture) : null;
        } else {
            $user->profile_picture = null;
        }

        return response()->json([
            'message' => 'User Successfully Updated.',
            'user' => $user
        ], 200);
    }

    public function destroyUser(Request $request, User $user)
    {
        try {
            $user->delete(); // Soft delete

            app(\App\Services\ActivityLogService::class)->log('ARCHIVE', (int) $user->user_id);

            return response()->json([
                'message' => 'User Successfully Deleted.'
            ], 200);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return $this->respondJsonError('User not found.', 404);
        } catch (\Throwable $e) {
            report($e);

            return $this->respondJsonError(
                'Failed to delete user.',
                500,
                ['server' => ['Internal server error. Please check server logs.']]
            );
        }
    }

}
