<?php

namespace Tests;

use App\Models\Client;
use App\Models\User;

/**
 * Helpers shared by the feature tests.
 */
trait CreatesUsers
{
    protected function admin(): User
    {
        return User::factory()->admin()->create();
    }

    protected function agent(): User
    {
        return User::factory()->agent()->create();
    }

    // A user with the client role, linked to a client record
    protected function clientUser(): User
    {
        $client = Client::factory()->create();

        return User::factory()->create([
            'role' => 'client',
            'client_id' => $client->id,
        ]);
    }
}
