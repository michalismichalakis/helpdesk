<?php

namespace Tests\Feature;

use App\Models\Comment;
use App\Models\Ticket;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\CreatesUsers;
use Tests\TestCase;

class CommentTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    public function test_a_client_can_comment_on_their_own_ticket(): void
    {
        $user = $this->clientUser();
        $ticket = Ticket::factory()->create(['client_id' => $user->client_id]);

        $this->actingAs($user)
            ->post(route('tickets.comments.store', $ticket), ['body' => 'Any update?'])
            ->assertRedirect(route('tickets.show', $ticket));

        $this->assertDatabaseHas('comments', [
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'body' => 'Any update?',
        ]);
    }

    public function test_a_comment_cannot_be_empty(): void
    {
        $user = $this->clientUser();
        $ticket = Ticket::factory()->create(['client_id' => $user->client_id]);

        $this->actingAs($user)
            ->post(route('tickets.comments.store', $ticket), ['body' => ''])
            ->assertSessionHasErrors('body');
    }

    public function test_users_cannot_comment_on_tickets_they_cannot_see(): void
    {
        $ticket = Ticket::factory()->create();

        $this->actingAs($this->clientUser())
            ->post(route('tickets.comments.store', $ticket), ['body' => 'Hello'])
            ->assertForbidden();
    }

    public function test_users_can_delete_their_own_comments_but_not_other_peoples(): void
    {
        $author = $this->agent();
        $ticket = Ticket::factory()->create(['assigned_to' => $author->id]);
        $comment = Comment::factory()->create(['ticket_id' => $ticket->id, 'user_id' => $author->id]);

        $this->actingAs($this->clientUser())
            ->delete(route('tickets.comments.destroy', [$ticket, $comment]))
            ->assertForbidden();

        $this->actingAs($author)
            ->delete(route('tickets.comments.destroy', [$ticket, $comment]))
            ->assertRedirect(route('tickets.show', $ticket));

        $this->assertModelMissing($comment);
    }

    public function test_the_admin_can_delete_any_comment(): void
    {
        $author = $this->agent();
        $ticket = Ticket::factory()->create(['assigned_to' => $author->id]);
        $comment = Comment::factory()->create(['ticket_id' => $ticket->id, 'user_id' => $author->id]);

        $this->actingAs($this->admin())
            ->delete(route('tickets.comments.destroy', [$ticket, $comment]))
            ->assertRedirect();

        $this->assertModelMissing($comment);
    }
}
