<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Client extends Model
{
    /** @use HasFactory<\Database\Factories\ClientFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'email',
    ];

    public function users(): HasMany {
        return $this->hasMany(User::class);
    }
    public function tickets(): HasMany {
        return $this->hasMany(Ticket::class);
    }
}
