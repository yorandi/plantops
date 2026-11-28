<?php

use App\Models\User;
use Illuminate\Console\Scheduling\Schedule;
use Inertia\Testing\AssertableInertia as Assert;

it('keeps registration open when demo mode is off', function () {
    $this->get('/register')->assertOk();
});

it('closes registration in demo mode', function () {
    config(['plantops.demo_mode' => true]);

    $this->get('/register')->assertNotFound();
    $this->post('/register', [
        'name' => 'Visitor',
        'email' => 'visitor@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertNotFound();

    expect(User::count())->toBe(0);
});

it('protects the demo accounts in demo mode', function () {
    config(['plantops.demo_mode' => true]);
    $user = User::factory()->admin()->create(['email' => 'admin@plantops.test']);

    $this->actingAs($user)
        ->from('/settings/profile')
        ->patch('/settings/profile', ['name' => 'Hacked', 'email' => 'hacked@example.com'])
        ->assertRedirect('/settings/profile')
        ->assertSessionHas('error');

    $this->put('/settings/password', [
        'current_password' => 'password',
        'password' => 'new-password',
        'password_confirmation' => 'new-password',
    ])->assertSessionHas('error');

    $this->delete('/settings/profile', ['password' => 'password'])->assertSessionHas('error');

    expect($user->fresh()->email)->toBe('admin@plantops.test');
});

it('tells the frontend when demo mode is on', function () {
    config(['plantops.demo_mode' => true]);

    $this->get('/login')->assertInertia(fn (Assert $page) => $page->where('demoMode', true));
});

it('refuses to wipe data outside demo mode', function () {
    User::factory()->create();

    $this->artisan('plantops:reset-demo')->assertFailed();

    expect(User::count())->toBe(1);
});

it('schedules the nightly reset only in demo mode', function () {
    $event = collect(app(Schedule::class)->events())
        ->first(fn ($event) => str_contains($event->command ?? '', 'plantops:reset-demo'));

    expect($event)->not->toBeNull()
        ->and($event->expression)->toBe('0 3 * * *')
        ->and($event->filtersPass(app()))->toBeFalse();

    config(['plantops.demo_mode' => true]);
    expect($event->filtersPass(app()))->toBeTrue();
});

it('seeds an empty demo database once and leaves existing data alone', function () {
    config(['plantops.demo_mode' => true]);

    $this->artisan('plantops:reset-demo --if-empty')->assertSuccessful();
    expect(User::count())->toBe(6);

    User::where('email', 'budi@plantops.test')->delete();
    $this->artisan('plantops:reset-demo --if-empty')->expectsOutputToContain('already present')->assertSuccessful();
    expect(User::count())->toBe(5);
});

it('skips the release seed when demo mode is off', function () {
    $this->artisan('plantops:reset-demo --if-empty')->assertSuccessful();

    expect(User::count())->toBe(0);
});
