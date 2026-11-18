<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\Comment;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        $admin = User::factory()->admin()->create([
            'name' => 'Benson',
            'email' => 'benson@admin.com',
        ]);

        $agents = collect([
            ['name' => 'Maria', 'email' => 'maria@agent.com'],
            ['name' => 'Nikos', 'email' => 'nikos@agent.com'],
            ['name' => 'Elena', 'email' => 'elena@agent.com'],
        ])->map(fn ($data) => User::factory()->agent()->create($data));

        $clients = Client::factory(15)->create();

        $clients->first()->update([
            'name' => 'Taylor',
            'email' => 'taylor@client.com'
        ]);

        $clients->take(5)->each(fn (Client $client) => User::factory()->create([
            'name' => $client->name,
            'email' => $client->email,
            'role' => 'client',
            'client_id' => $client->id,
        ]));

        $clients->each(function (Client $client) use ($agents) {
            Ticket::factory(rand(1,5))->for($client)->create([
                'created_by' => fn () => ($client->user && fake()->boolean()) ? $client->user->id : $agents->random()->id,
                'assigned_to' => fn () => fake()->boolean(80) ? $agents->random()->id : null,               
            ])->each(function (Ticket $ticket) use ($agents){
                Comment::factory(rand(0,4))->for($ticket)->create([
                    'user_id' => fn () => $agents->random()->id,
                ]);

                if ($ticket->status !== 'open') {
                    $ticket->histories()->create([
                        'user_id'   => $ticket->assigned_to ?? $agents->random()->id,
                        'field'     => 'status',
                        'old' => 'open',
                        'new' => $ticket->status,
                    ]);
                }
            });
        });

        
    }
}
