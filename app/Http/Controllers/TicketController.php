<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Requests\StoreTicketRequest;

class TicketController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $tickets = Ticket::query()->with(['client:id,name', 'assignee:id,name'])
        ->when($user->isClient(), fn ($q) => $q->where('client_id', $user->client_id))
        ->when($user->isAgent(), fn ($q) => $q->where('asigned_to', $user->id))
        ->latest()->paginate(10);

        return Inertia::render('Tickets/Index',['tickets' => $tickets,]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('Tickets/Create', [
        'categories' => Ticket::CATEGORIES,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTicketRequest $request)
    {
        $user = $request->user();

        $ticket = new Ticket($request->validated());
        $ticket->client_id = $user->client_id;
        $ticket->created_by = $user->id;
        $ticket->save();

        return redirect()->route('tickets.index')->with('success', "Ticket #{$ticket->id} created.");
    }

    /**
     * Display the specified resource.
     */
    public function show(Ticket $ticket)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Ticket $ticket)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Ticket $ticket)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Ticket $ticket)
    {
        //
    }
}
