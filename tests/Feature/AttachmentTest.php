<?php

namespace Tests\Feature;

use App\Models\Ticket;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\CreatesUsers;
use Tests\TestCase;

class AttachmentTest extends TestCase
{
    use CreatesUsers, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake();
    }

    public function test_a_client_can_attach_a_file_when_creating_a_ticket(): void
    {
        $user = $this->clientUser();

        $this->actingAs($user)->post(route('tickets.store'), [
            'title' => 'With file',
            'description' => 'See attachment.',
            'category' => 'technical',
            'file' => UploadedFile::fake()->create('screenshot.pdf', 100, 'application/pdf'),
        ]);

        $ticket = Ticket::where('title', 'With file')->firstOrFail();

        $this->assertCount(1, $ticket->attachments);
        Storage::assertExists($ticket->attachments->first()->path);
    }

    public function test_a_file_can_be_uploaded_viewed_and_downloaded(): void
    {
        $user = $this->clientUser();
        $ticket = Ticket::factory()->create(['client_id' => $user->client_id]);

        $this->actingAs($user)
            ->post(route('tickets.attachments.store', $ticket), [
                'file' => UploadedFile::fake()->create('invoice.pdf', 200, 'application/pdf'),
            ])
            ->assertRedirect(route('tickets.show', $ticket));

        $attachment = $ticket->attachments()->firstOrFail();
        Storage::assertExists($attachment->path);

        $this->actingAs($user)->get(route('attachments.show', $attachment))->assertOk();

        $this->actingAs($user)
            ->get(route('attachments.download', $attachment))
            ->assertOk()
            ->assertDownload('invoice.pdf');
    }

    public function test_files_of_the_wrong_type_are_rejected(): void
    {
        $user = $this->clientUser();
        $ticket = Ticket::factory()->create(['client_id' => $user->client_id]);

        $this->actingAs($user)
            ->post(route('tickets.attachments.store', $ticket), [
                'file' => UploadedFile::fake()->create('virus.exe', 10, 'application/x-msdownload'),
            ])
            ->assertSessionHasErrors('file');
    }

    public function test_files_of_other_clients_tickets_cannot_be_downloaded(): void
    {
        $owner = $this->clientUser();
        $ticket = Ticket::factory()->create(['client_id' => $owner->client_id]);

        $this->actingAs($owner)->post(route('tickets.attachments.store', $ticket), [
            'file' => UploadedFile::fake()->create('private.pdf', 50, 'application/pdf'),
        ]);

        $attachment = $ticket->attachments()->firstOrFail();

        $this->actingAs($this->clientUser())
            ->get(route('attachments.download', $attachment))
            ->assertForbidden();
    }
}
