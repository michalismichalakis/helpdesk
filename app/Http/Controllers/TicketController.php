<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTicketRequest;
use App\Http\Requests\UpdateTicketRequest;
use App\Models\Ticket;
use App\Models\User;
use App\Notifications\TicketAssigned;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use App\Models\Client;

class TicketController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $search = $request->input('search');
        $category = $request->input('category');
        $priority = $request->input('priority');
        $status = $request->input('status');
        $agent = $request->input('agent');

        $tickets = Ticket::query()
            ->with(['client:id,name', 'assignee:id,name'])
            ->when($user->isClient(), fn ($q) => $q->where('client_id', $user->client_id))
            ->when($user->isAgent(), fn ($q) => $q->where('assigned_to', $user->id))
            ->when($search, fn ($q) => $q->where(fn ($q) => $q->where('title', 'like', "%{$search}%")->orWhere('description', 'like', "%{$search}%")))
            ->when($category, fn ($q) => $q->where('category', $category))
            ->when($priority, fn ($q) => $q->where('priority', $priority))
            ->when($status, fn ($q) => $q->where('status', $status))
            ->when($user->isAdmin() && $agent, fn ($q) => $agent === 'unassigned' ? $q->whereNull('assigned_to') : $q->where('assigned_to', $agent))
            ->latest()->paginate(10)->withQueryString();

        return Inertia::render('Tickets/Index', [
            'tickets' => $tickets,
            'filters' => [
                'search' => $search ?? '',
                'category' => $category ?? '',
                'priority' => $priority ?? '',
                'status' => $status ?? '',
                'agent' => $agent ?? '',
            ],
            'statuses' => Ticket::STATUSES,
            'categories' => Ticket::CATEGORIES,
            'priorities' => Ticket::PRIORITIES,
            'agents' => $user->isAdmin()
                ? User::where('role', 'agent')->orderBy('name')->get(['id', 'name'])
                : [],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request)
    {
        Gate::authorize('create', Ticket::class);

        return Inertia::render('Tickets/Create', [
            'categories' => Ticket::CATEGORIES,
            'clients'    => $request->user()->isClient()
                ? []
                : Client::orderBy('name')->get(['id', 'name', 'email']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTicketRequest $request)
    {
        $user = $request->user();

        $ticket = new Ticket($request->safe()->only(['title', 'description', 'category']));
        $ticket->created_by = $user->id;
        $ticket->client_id  = $user->isClient()
            ? $user->client_id                       
            : $request->validated('client_id');      

        $ticket->save();

        if ($request->hasFile('file')) {
            $file = $request->file('file');

            $ticket->attachments()->create([
                'user_id'       => $user->id,
                'original_name' => $file->getClientOriginalName(),
                'path'          => $file->store('attachments'),
                'mime_type'     => $file->getMimeType(),
                'size'          => $file->getSize(),
            ]);
        }

        return redirect()->route('tickets.show', $ticket)
            ->with('success', "Ticket #{$ticket->id} created.");
    }

    /**
     * Display the specified resource.
     */
    public function show(Ticket $ticket, Request $request)
    {
        Gate::authorize('view', $ticket);

        $ticket->load([
            'client:id,name',
            'assignee:id,name',
            'histories' => fn ($q) => $q
                ->when($request->user()->isClient(), fn ($q) => $q->where('field', 'status'))
                ->with('user:id,name'),
            'attachments.user:id,name',
        ]);
        $comments = $ticket->comments()
            ->with('user:id,name')
            ->paginate(3);

        $userIds = $ticket->histories
            ->where('field', 'assigned_to')
            ->flatMap(fn ($h) => [$h->old, $h->new])
            ->filter()
            ->unique();

        return inertia('Tickets/Show', [
            'ticket' => $ticket,
            'comments' => $comments,
            'userNames' => User::withTrashed()->whereIn('id', $userIds)->pluck('name', 'id'),
            'canUpdate' => $request->user()->can('update', $ticket),
            'canDelete' => $request->user()->can('delete', $ticket),
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Ticket $ticket, Request $request)
    {
        Gate::authorize('update', $ticket);

        $ticket->load(['client:id,name', 'assignee:id,name']);

        return inertia('Tickets/Edit', [
            'ticket' => $ticket,
            'statuses' => Ticket::STATUSES,
            'priorities' => Ticket::PRIORITIES,
            'categories' => Ticket::CATEGORIES,
            'agents' => $request->user()->can('assign', $ticket)
                ? User::where('role', 'agent')->orderBy('name')->get(['id', 'name'])
                : [],
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTicketRequest $request, Ticket $ticket)
    {
        $data = $request->validated();
        $user = $request->user();

        $oldAssignee = $ticket->assigned_to;

        foreach (['status', 'assigned_to', 'category', 'priority'] as $field) {
            if (array_key_exists($field, $data) && (string) $ticket->$field !== (string) $data[$field]) {
                $ticket->histories()->create([
                    'user_id' => $user->id,
                    'field' => $field,
                    'old' => $ticket->$field,
                    'new' => $data[$field],
                ]);
            }
        }

        $ticket->forceFill($data)->save();

        if ($ticket->assigned_to && $ticket->assigned_to != $oldAssignee) {
            User::find($ticket->assigned_to)?->notify(new TicketAssigned($ticket));
        }

        return redirect()->route('tickets.show', $ticket)->with('success', 'Ticket updated.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Ticket $ticket)
    {
        Gate::authorize('delete', $ticket);

        Storage::delete($ticket->attachments->pluck('path')->all());

        $ticket->delete();

        return redirect()->route('tickets.index')->with('success', "Ticket #{$ticket->id} deleted.");
    }
}
