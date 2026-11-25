<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TicketHistory extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = [
        'user_id',
        'field',
        'old',
        'new',
    ];

    public function ticket(): BelongsTo {
        return $this->belongsTo(Ticket::class);        
    }
    public function user(): Belongsto {
        return $this->belongsTo(User::class);
    }
}
