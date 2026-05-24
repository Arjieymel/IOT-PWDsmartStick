<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tbl_users', function (Blueprint $table) {
            // Admin/User role for RBAC
            if (!Schema::hasColumn('tbl_users', 'role')) {
                $table->string('role', 20)->default('User')->index();
            }
        });
    }

    public function down(): void
    {
        Schema::table('tbl_users', function (Blueprint $table) {
            if (Schema::hasColumn('tbl_users', 'role')) {
                $table->dropColumn('role');
            }
        });
    }
};

