<?php

use App\Models\Machine;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('defaults to English', function () {
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'en'));
});

it('switches the language with a cookie', function () {
    $this->from('/')
        ->post('/locale', ['locale' => 'id'])
        ->assertRedirect('/')
        ->assertCookie('locale', 'id');
});

it('rejects unsupported languages', function () {
    $this->post('/locale', ['locale' => 'fr'])->assertSessionHasErrors('locale');
});

it('serves Indonesian flash and validation messages', function () {
    $this->actingAs(User::factory()->supervisor()->create());

    $this->withCookie('locale', 'id')
        ->get('/machines')
        ->assertInertia(fn (Assert $page) => $page->where('locale', 'id'));

    $this->withCookie('locale', 'id')
        ->post('/machines', ['code' => '', 'name' => 'Lathe', 'location' => 'Shop', 'status' => 'running'])
        ->assertSessionHasErrors(['code' => 'Kode aset wajib diisi.']);

    $this->withCookie('locale', 'id')
        ->post('/machines', ['code' => 'LTH-01', 'name' => 'Lathe', 'location' => 'Shop', 'status' => 'running'])
        ->assertSessionHas('success', 'Mesin LTH-01 ditambahkan.');

    expect(Machine::count())->toBe(1);
});
