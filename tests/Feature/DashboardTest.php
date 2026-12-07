<?php

namespace Tests\Feature;

use App\Models\Ticket;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\CreatesUsers;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    public function test_the_dashboard_counts_only_the_users_own_tickets(): void
    {
        $user = $this->clientUser();
        Ticket::factory(3)->create(['client_id' => $user->client_id]);
        Ticket::factory(5)->create();

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('total', 3));
    }

    public function test_the_admin_dashboard_counts_all_tickets_by_status(): void
    {
        Ticket::factory(2)->create(['status' => 'open']);
        Ticket::factory(1)->create(['status' => 'closed']);

        $this->actingAs($this->admin())
            ->get(route('dashboard'))
            ->assertInertia(fn (Assert $page) => $page
                ->where('total', 3)
                ->where('byStatus.open', 2)
                ->where('byStatus.closed', 1));
    }
}
