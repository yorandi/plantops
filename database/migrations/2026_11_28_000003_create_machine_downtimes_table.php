<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * One row per stop of a machine: opened when the machine leaves "running",
     * closed when it returns. "type" keeps the status it stopped with
     * (down = unplanned, maintenance = planned).
     */
    public function up(): void
    {
        Schema::create('machine_downtimes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('machine_id')->constrained()->cascadeOnDelete();
            $table->string('type', 20);
            $table->timestamp('started_at');
            $table->timestamp('ended_at')->nullable();
            $table->timestamps();

            $table->index(['machine_id', 'ended_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('machine_downtimes');
    }
};
