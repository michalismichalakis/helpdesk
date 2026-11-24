<?php

namespace App\Http\Requests;

use App\Models\User;
use App\Models\Ticket;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTicketRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $user   = $this->user();
        $ticket = $this->route('ticket');
        
        return $user->isAdmin() || ($user->isAgent() && $ticket->assigned_to === $user->id);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $rules = [
            'status' => ['required' , Rule::in(Ticket::STATUSES)],
            'priority' => ['required', Rule::in(Ticket::PRIORITIES)],
            'category' => ['required', Rule::in(Ticket::CATEGORIES)],
        
        ];
        if ($this->user()->can('assign', $this->route('ticket'))) { $rules['assigned_to'] = ['required', Rule::exists('users', 'id')->where('role', 'agent')]; }

        return $rules;
        
    }
}
