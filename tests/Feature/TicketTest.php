<?php

namespace Tests\Feature;

use App\Models\Ticket;
use App\Notifications\TicketAssigned;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\CreatesUsers;
use Tests\TestCase;

class TicketTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page(): void
    {
        $this->get('/tickets')->assertRedirect('/login');
    }

    public function test_a_client_can_create_a_ticket_for_themselves(): void
    {
        $user = $this->clientUser();

        $this->actingAs($user)
            ->post(route('tickets.store'), [
                'title' => 'Printer broken',
                'description' => 'It does not print.',
                'category' => 'technical',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('tickets', [
            'title' => 'Printer broken',
            'client_id' => $user->client_id,
            'created_by' => $user->id,
            'status' => 'open',
            'priority' => 'medium',
        ]);
    }

    public function test_creating_a_ticket_requires_title_description_and_valid_category(): void
    {
        $this->actingAs($this->clientUser())
            ->post(route('tickets.store'), ['category' => 'not-a-category'])
            ->assertSessionHasErrors(['title', 'description', 'category']);
    }

    public function test_a_client_only_sees_their_own_tickets(): void
    {
        $user = $this->clientUser();
        Ticket::factory(2)->create(['client_id' => $user->client_id]);
        Ticket::factory(3)->create();

        $this->actingAs($user)
            ->get(route('tickets.index'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('Tickets/Index')
                ->has('tickets.data', 2));
    }

    public function test_an_agent_only_sees_tickets_assigned_to_them(): void
    {
        $agent = $this->agent();
        Ticket::factory(2)->create(['assigned_to' => $agent->id]);
        Ticket::factory(3)->create();

        $this->actingAs($agent)
            ->get(route('tickets.index'))
            ->assertInertia(fn (Assert $page) => $page->has('tickets.data', 2));
    }

    public function test_the_admin_sees_all_tickets(): void
    {
        Ticket::factory(4)->create();

        $this->actingAs($this->admin())
            ->get(route('tickets.index'))
            ->assertInertia(fn (Assert $page) => $page->has('tickets.data', 4));
    }

    public function test_a_client_cannot_open_another_clients_ticket(): void
    {
        $ticket = Ticket::factory()->create();

        $this->actingAs($this->clientUser())
            ->get(route('tickets.show', $ticket))
            ->assertForbidden();
    }

    public function test_an_agent_can_open_assigned_tickets_but_not_others(): void
    {
        $agent = $this->agent();
        $mine = Ticket::factory()->create(['assigned_to' => $agent->id]);
        $other = Ticket::factory()->create();

        $this->actingAs($agent)->get(route('tickets.show', $mine))->assertOk();
        $this->actingAs($agent)->get(route('tickets.show', $other))->assertForbidden();
    }

    public function test_tickets_can_be_searched_by_title_or_description(): void
    {
        Ticket::factory()->create(['title' => 'Printer is broken']);
        Ticket::factory()->create(['title' => 'Other', 'description' => 'The printer makes noise']);
        Ticket::factory()->create(['title' => 'Login problem', 'description' => 'Cannot log in']);

        $this->actingAs($this->admin())
            ->get(route('tickets.index', ['search' => 'printer']))
            ->assertInertia(fn (Assert $page) => $page->has('tickets.data', 2));
    }

    public function test_tickets_can_be_filtered_by_status_and_priority(): void
    {
        Ticket::factory()->create(['status' => 'open', 'priority' => 'high']);
        Ticket::factory()->create(['status' => 'open', 'priority' => 'low']);
        Ticket::factory()->create(['status' => 'closed', 'priority' => 'high']);

        $this->actingAs($this->admin())
            ->get(route('tickets.index', ['status' => 'open', 'priority' => 'high']))
            ->assertInertia(fn (Assert $page) => $page->has('tickets.data', 1));
    }

    public function test_the_admin_can_filter_tickets_by_agent(): void
    {
        $admin = $this->admin();
        $agent = $this->agent();
        Ticket::factory(2)->create(['assigned_to' => $agent->id]);
        Ticket::factory(3)->create(['assigned_to' => null]);

        $this->actingAs($admin)
            ->get(route('tickets.index', ['agent' => $agent->id]))
            ->assertInertia(fn (Assert $page) => $page->has('tickets.data', 2));

        $this->actingAs($admin)
            ->get(route('tickets.index', ['agent' => 'unassigned']))
            ->assertInertia(fn (Assert $page) => $page->has('tickets.data', 3));
    }

    public function test_the_admin_can_update_a_ticket_and_history_is_recorded(): void
    {
        $admin = $this->admin();
        $agent = $this->agent();
        $ticket = Ticket::factory()->create(['status' => 'open', 'priority' => 'medium', 'assigned_to' => null]);

        $this->actingAs($admin)
            ->put(route('tickets.update', $ticket), [
                'status' => 'in_progress',
                'priority' => 'high',
                'category' => 'billing',
                'assigned_to' => $agent->id,
            ])
            ->assertRedirect(route('tickets.show', $ticket));

        $ticket->refresh();
        $this->assertSame('in_progress', $ticket->status);
        $this->assertSame('high', $ticket->priority);
        $this->assertSame($agent->id, $ticket->assigned_to);

        $this->assertDatabaseHas('ticket_histories', [
            'ticket_id' => $ticket->id, 'user_id' => $admin->id,
            'field' => 'status', 'old' => 'open', 'new' => 'in_progress',
        ]);
        $this->assertDatabaseHas('ticket_histories', [
            'ticket_id' => $ticket->id, 'field' => 'priority', 'old' => 'medium', 'new' => 'high',
        ]);
        $this->assertDatabaseHas('ticket_histories', [
            'ticket_id' => $ticket->id, 'field' => 'assigned_to', 'new' => (string) $agent->id,
        ]);
    }

    public function test_no_history_is_recorded_when_nothing_changes(): void
    {
        $agent = $this->agent();
        $ticket = Ticket::factory()->create(['status' => 'open', 'priority' => 'low', 'assigned_to' => $agent->id]);

        $this->actingAs($this->admin())->put(route('tickets.update', $ticket), [
            'status' => 'open',
            'priority' => 'low',
            'category' => $ticket->category,
            'assigned_to' => $agent->id,
        ]);

        $this->assertDatabaseCount('ticket_histories', 0);
    }

    public function test_the_admin_must_choose_an_agent_when_updating(): void
    {
        $ticket = Ticket::factory()->create();

        $this->actingAs($this->admin())
            ->put(route('tickets.update', $ticket), [
                'status' => 'open',
                'priority' => 'low',
                'category' => 'technical',
            ])
            ->assertSessionHasErrors('assigned_to');
    }

    public function test_an_agent_can_update_their_ticket_but_cannot_reassign_it(): void
    {
        $agent = $this->agent();
        $otherAgent = $this->agent();
        $ticket = Ticket::factory()->create(['assigned_to' => $agent->id]);

        $this->actingAs($agent)->put(route('tickets.update', $ticket), [
            'status' => 'resolved',
            'priority' => 'low',
            'category' => 'technical',
            'assigned_to' => $otherAgent->id,
        ]);

        $ticket->refresh();
        $this->assertSame('resolved', $ticket->status);
        $this->assertSame($agent->id, $ticket->assigned_to);
    }

    public function test_clients_cannot_update_tickets(): void
    {
        $user = $this->clientUser();
        $ticket = Ticket::factory()->create(['client_id' => $user->client_id]);

        $this->actingAs($user)
            ->put(route('tickets.update', $ticket), [
                'status' => 'closed', 'priority' => 'high', 'category' => 'technical',
            ])
            ->assertForbidden();
    }

    public function test_the_agent_is_emailed_when_a_ticket_is_assigned_to_them(): void
    {
        Notification::fake();

        $agent = $this->agent();
        $ticket = Ticket::factory()->create(['assigned_to' => null]);

        $this->actingAs($this->admin())->put(route('tickets.update', $ticket), [
            'status' => $ticket->status,
            'priority' => $ticket->priority,
            'category' => $ticket->category,
            'assigned_to' => $agent->id,
        ]);

        Notification::assertSentTo($agent, TicketAssigned::class);
    }

    public function test_a_client_can_delete_their_own_ticket_but_an_agent_cannot(): void
    {
        $user = $this->clientUser();
        $agent = $this->agent();
        $ticket = Ticket::factory()->create(['client_id' => $user->client_id, 'assigned_to' => $agent->id]);

        $this->actingAs($agent)->delete(route('tickets.destroy', $ticket))->assertForbidden();

        $this->actingAs($user)
            ->delete(route('tickets.destroy', $ticket))
            ->assertRedirect(route('tickets.index'));

        $this->assertModelMissing($ticket);
    }

    public function test_the_admin_can_create_a_ticket_for_an_existing_client(): void
{
    $admin = $this->admin();
    $client = \App\Models\Client::factory()->create();

    $this->actingAs($admin)->post(route('tickets.store'), [
        'client_id'   => $client->id,
        'title'       => 'Phone request',
        'description' => 'Client called about an invoice.',
        'category'    => 'billing',
    ]);

    $this->assertDatabaseHas('tickets', [
        'title'       => 'Phone request',
        'client_id'   => $client->id,
        'created_by'  => $admin->id,
        'assigned_to' => null,
    ]);
}

public function test_agents_cannot_create_tickets(): void
{
    $this->actingAs($this->agent())
        ->post(route('tickets.store'), [
            'client_id'   => \App\Models\Client::factory()->create()->id,
            'title'       => 'Test',
            'description' => 'Test',
            'category'    => 'technical',
        ])
        ->assertForbidden();
}
}
