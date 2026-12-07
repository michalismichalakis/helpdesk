<?php

namespace Tests\Feature;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\CreatesUsers;
use Tests\TestCase;

class AgentTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    public function test_only_the_admin_can_see_the_agents_list(): void
    {
        $this->actingAs($this->admin())
            ->get(route('agents.index'))
            ->assertInertia(fn (Assert $page) => $page->component('Agents/Index'));

        $this->actingAs($this->agent())->get(route('agents.index'))->assertForbidden();
        $this->actingAs($this->clientUser())->get(route('agents.index'))->assertForbidden();
    }

    public function test_the_admin_can_create_an_agent(): void
    {
        $this->actingAs($this->admin())
            ->post(route('agents.store'), [
                'name' => 'Kostas',
                'email' => 'kostas@helpdesk.test',
                'password' => 'secret-password',
                'password_confirmation' => 'secret-password',
            ])
            ->assertRedirect(route('agents.index'));

        $agent = User::where('email', 'kostas@helpdesk.test')->firstOrFail();

        $this->assertSame('agent', $agent->role);
        $this->assertNull($agent->client_id);
        $this->assertTrue(Hash::check('secret-password', $agent->password));
    }

    public function test_agent_creation_is_validated(): void
    {
        $this->actingAs($this->admin())
            ->post(route('agents.store'), [
                'name' => '',
                'email' => 'not-an-email',
                'password' => 'secret-password',
                'password_confirmation' => 'different',
            ])
            ->assertSessionHasErrors(['name', 'email', 'password']);
    }

    public function test_the_admin_can_edit_an_agent_and_keep_the_old_password(): void
    {
        $agent = $this->agent();
        $oldHash = $agent->password;

        $this->actingAs($this->admin())
            ->put(route('agents.update', $agent), [
                'name' => 'Renamed',
                'email' => $agent->email,
            ])
            ->assertRedirect(route('agents.index'));

        $agent->refresh();
        $this->assertSame('Renamed', $agent->name);
        $this->assertSame($oldHash, $agent->password);
    }

    public function test_the_agents_edit_page_cannot_be_used_for_non_agents(): void
    {
        $this->actingAs($this->admin())
            ->get(route('agents.edit', $this->clientUser()))
            ->assertForbidden();
    }

    public function test_the_admin_can_soft_delete_an_agent(): void
    {
        $agent = $this->agent();
        $open = Ticket::factory()->create(['assigned_to' => $agent->id, 'status' => 'open']);
        $closed = Ticket::factory()->create(['assigned_to' => $agent->id, 'status' => 'closed']);

        $this->actingAs($this->admin())
            ->delete(route('agents.destroy', $agent))
            ->assertRedirect(route('agents.index'));

        $this->assertSoftDeleted($agent);
        $this->assertNull($open->fresh()->assigned_to);
        $this->assertSame($agent->id, $closed->fresh()->assigned_to);
    }
}
