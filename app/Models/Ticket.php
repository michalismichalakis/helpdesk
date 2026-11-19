<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ticket extends Model
{
    /** @use HasFactory<\Database\Factories\TicketFactory> */
    use HasFactory;

    public const STATUSES = ['open', 'in_progress', 'resolved', 'closed'];
    public const PRIORITIES = ['low', 'medium', 'high'];
    public const CATEGORIES = ['technical', 'billing', 'account', 'other'];

    protected $fillable = [
        'client_id',
        'title',
        'description',
        'priority',
        'category',
    ];

    public function client(): BelongsTo {
        return $this->belongsTo(Client::class);
    }
    public function creator(): BelongsTo {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function assignee(): BelongsTo {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function comments(): HasMany {
        return $this->hasMany(Comment::class)->latest();
    }
    public function histories(): HasMany {
        return $this->hasMany(TicketHistory::class)->latest();
    }
    public function attachments(): HasMany {
        return $this->hasMany(Attachment::class);
    }


}
