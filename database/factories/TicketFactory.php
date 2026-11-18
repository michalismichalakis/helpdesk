<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Ticket>
 */
class TicketFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'client_id' => Client::factory(),
            'created_by' => User::factory(),
            'assigned_to' => null,
            'title' => fake()->sentence(6),
            'description' => fake()->paragraphs(2, true),
            'status' => fake()->randomElement(Ticket::STATUSES),
            'priority' => fake()->randomElement(Ticket::PRIORITIES),
            'category' => fake()->randomElement(Ticket::CATEGORIES),
            'created_at' => $created = fake()->dateTimeBetween('-60 days', 'now'),
            'updated_at' => $created,
        ];
    }
}
