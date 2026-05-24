<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add a unique constraint for username to prevent duplicates at the DB level.
        if (Schema::hasTable('tbl_users') && Schema::hasColumn('tbl_users', 'username')) {
            // Laravel doesn't provide an easy cross-DB check for existing unique indexes by name,
            // so we add it defensively by using a deterministic index name.
            Schema::table('tbl_users', function (Blueprint $table) {
                $table->unique('username', 'tbl_users_username_unique');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('tbl_users') && Schema::hasColumn('tbl_users', 'username')) {
            Schema::table('tbl_users', function (Blueprint $table) {
                $table->dropUnique('tbl_users_username_unique');
            });
        }
    }
};

