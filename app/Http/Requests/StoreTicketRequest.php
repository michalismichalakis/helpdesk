<?php

namespace App\Http\Requests;

use App\Models\Ticket;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTicketRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('create', Ticket::class);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $rules = [
            'title'       => ['required', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:5000'],
            'category'    => ['required', Rule::in(Ticket::CATEGORIES)],
            'file'        => ['nullable', 'file', 'mimes:jpg,jpeg,png,gif,webp,pdf,txt,doc,docx', 'max:5120'],
        ];
        if (! $this->user()->isClient()) {
            $rules['client_id'] = ['required', 'exists:clients,id'];
        }

        return $rules;
    }
}
