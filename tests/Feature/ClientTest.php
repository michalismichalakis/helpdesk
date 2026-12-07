<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\CreatesUsers;
use Tests\TestCase;

class ClientTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    public function test_only_the_admin_can_see_the_clients_list(): void
    {
        Client::factory(3)->create();

        $this->actingAs($this->admin())
            ->get(route('clients.index'))
            ->assertInertia(fn (Assert $page) => $page->component('Clients/Index'));

        $this->actingAs($this->agent())->get(route('clients.index'))->assertForbidden();
        $this->actingAs($this->clientUser())->get(route('clients.index'))->assertForbidden();
    }

    public function test_the_admin_can_create_a_client(): void
    {
        $this->actingAs($this->admin())
            ->post(route('clients.store'), ['name' => 'Acme', 'email' => 'acme@example.com'])
            ->assertRedirect(route('clients.index'));

        $this->assertDatabaseHas('clients', ['name' => 'Acme', 'email' => 'acme@example.com']);
    }

    public function test_client_emails_must_be_unique(): void
    {
        Client::factory()->create(['email' => 'taken@example.com']);

        $this->actingAs($this->admin())
            ->post(route('clients.store'), ['name' => 'Copy', 'email' => 'taken@example.com'])
            ->assertSessionHasErrors('email');
    }

    public function test_agents_cannot_create_clients(): void
    {
        $this->actingAs($this->agent())
            ->post(route('clients.store'), ['name' => 'Acme'])
            ->assertForbidden();
    }

    public function test_the_admin_can_edit_a_client(): void
    {
        $client = Client::factory()->create();

        $this->actingAs($this->admin())
            ->put(route('clients.update', $client), ['name' => 'New name', 'email' => $client->email])
            ->assertRedirect(route('clients.index'));

        $this->assertSame('New name', $client->fresh()->name);
    }

    public function test_deleting_a_client_also_deletes_their_tickets_and_login_account(): void
    {
        $user = $this->clientUser();
        $client = $user->client;
        Ticket::factory(2)->create(['client_id' => $client->id, 'created_by' => $user->id]);

        $this->actingAs($this->admin())
            ->delete(route('clients.destroy', $client))
            ->assertRedirect(route('clients.index'));

        $this->assertModelMissing($client);
        $this->assertModelMissing($user);
        $this->assertDatabaseCount('tickets', 0);
    }

    public function test_registering_with_an_existing_clients_email_links_to_that_client(): void
    {
        $client = Client::factory()->create(['email' => 'giannis@example.com']);

        $this->post('/register', [
            'name' => 'Giannis',
            'email' => 'giannis@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $user = User::where('email', 'giannis@example.com')->firstOrFail();

        $this->assertSame('client', $user->role);
        $this->assertSame($client->id, $user->client_id);
        $this->assertDatabaseCount('clients', 1);
    }

    public function test_a_client_can_delete_their_own_account_and_data(): void
    {
        $user = $this->clientUser();
        $client = $user->client;
        Ticket::factory()->create(['client_id' => $client->id, 'created_by' => $user->id]);

        $this->actingAs($user)
            ->delete(route('profile.destroy'), ['password' => 'password'])
            ->assertRedirect('/');

        $this->assertGuest();
        $this->assertModelMissing($user);
        $this->assertModelMissing($client);
        $this->assertDatabaseCount('tickets', 0);
    }
}
