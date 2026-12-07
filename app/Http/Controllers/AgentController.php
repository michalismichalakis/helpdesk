<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAgentRequest;
use App\Http\Requests\UpdateAgentRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class AgentController extends Controller
{
    public function index()
    {
        Gate::authorize('viewAny', User::class);

        $agents = User::where('role', 'agent')
            ->withCount('assignedTickets')
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'created_at']);

        return inertia('Agents/Index', [
            'agents' => $agents,
        ]);
    }

    public function create()
    {
        Gate::authorize('create', User::class);

        return inertia('Agents/Create');
    }

    public function store(StoreAgentRequest $request)
    {
        $agent = new User($request->safe()->only(['name', 'email', 'password']));
        $agent->role = 'agent';
        $agent->save();

        return redirect()->route('agents.index')
            ->with('success', "Agent {$agent->name} created.");
    }

    public function edit(User $agent)
    {
        Gate::authorize('update', $agent);

        return inertia('Agents/Edit', [
            'agent' => $agent->only(['id', 'name', 'email']),
        ]);
    }

    public function update(UpdateAgentRequest $request, User $agent)
    {
        $agent->name = $request->validated('name');
        $agent->email = $request->validated('email');

        if ($request->filled('password')) {
            $agent->password = $request->validated('password');
        }

        $agent->save();

        return redirect()->route('agents.index')
            ->with('success', "Agent {$agent->name} updated.");
    }

    public function destroy(Request $request, User $agent)
    {
        Gate::authorize('delete', $agent);

        $agent->assignedTickets()
            ->whereIn('status', ['open', 'in_progress'])
            ->get()
            ->each(function ($ticket) use ($request, $agent) {
                $ticket->histories()->create([
                    'user_id' => $request->user()->id,
                    'field' => 'assigned_to',
                    'old' => $agent->id,
                    'new' => null,
                ]);

                $ticket->assigned_to = null;
                $ticket->save();
            });

        $agent->delete();

        return redirect()->route('agents.index')
            ->with('success', "Agent {$agent->name} deleted.");
    }
}
