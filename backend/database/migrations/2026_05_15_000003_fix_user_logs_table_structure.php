<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('user_logs')) {
            return;
        }

        Schema::table('user_logs', function (Blueprint $table) {
            // Ensure required columns exist.
            if (!Schema::hasColumn('user_logs', 'user_id')) {
                $table->unsignedBigInteger('user_id');
            }
            if (!Schema::hasColumn('user_logs', 'activity')) {
                $table->string('activity', 100);
            }
            if (!Schema::hasColumn('user_logs', 'timestamp')) {
                $table->timestamp('timestamp')->useCurrent();
            }

            // Drop any legacy columns that don't belong in the new structure.
            $legacyColumns = [
                // Add here only if you know they exist in your current DB.
                'created_at',
                'updated_at',
            ];

            foreach ($legacyColumns as $legacy) {
                if (Schema::hasColumn('user_logs', $legacy)) {
                    $table->dropColumn($legacy);
                }
            }
        });

        // (Re)create FK if needed.
        // Note: this migration may run after the FK already exists (e.g., fresh DB with earlier migration).
        // So we attempt to add it only if we can detect it's missing by inspecting INFORMATION_SCHEMA.
        Schema::table('user_logs', function (Blueprint $table) {
            if (!Schema::hasColumn('user_logs', 'user_id') || !Schema::hasTable('tbl_users')) {
                return;
            }

            // Detect whether the FK already exists to avoid duplicate-key errors.
            $connection = \Illuminate\Support\Facades\DB::connection();
            $dbName = $connection->getDatabaseName();



            $fkExists = $connection->selectOne(
                "SELECT 1 as found
                 FROM information_schema.TABLE_CONSTRAINTS
                 WHERE CONSTRAINT_SCHEMA = ?
                   AND TABLE_NAME = 'user_logs'
                   AND CONSTRAINT_TYPE = 'FOREIGN KEY'
                   AND CONSTRAINT_NAME = ?",
                [$dbName, 'user_logs_user_id_foreign']
            );

            if ($fkExists) {
                return;
            }

            $table->foreign('user_id', 'user_logs_user_id_foreign')
                ->references('user_id')
                ->on('tbl_users')
                ->onUpdate('cascade')
                ->onDelete('cascade');
        });

    }

    public function down(): void
    {
        // No-op: reverting a destructive schema cleanup isn't safe.
    }
};

