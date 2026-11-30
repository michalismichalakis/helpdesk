<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();

        
        $counts = Ticket::query()
            ->when($user->isClient(), fn ($q) => $q->where('client_id', $user->client_id))
            ->when($user->isAgent(), fn ($q) => $q->where('assigned_to', $user->id))
            ->selectRaw('priority, status, COUNT(*) as total')
            ->groupBy('priority', 'status')
            ->get();

        $openStatuses   = ['open', 'in_progress'];
        $closedStatuses = ['resolved', 'closed'];

        
        $byPriority = collect(Ticket::PRIORITIES)->map(fn ($priority) => [
            'priority' => $priority,
            'open'     => (int) $counts->where('priority', $priority)->whereIn('status', $openStatuses)->sum('total'),
            'closed'   => (int) $counts->where('priority', $priority)->whereIn('status', $closedStatuses)->sum('total'),
        ]);

        
        $byStatus = collect(Ticket::STATUSES)->mapWithKeys(fn ($status) => [
            $status => (int) $counts->where('status', $status)->sum('total'),
        ]);

        return inertia('Dashboard', [
            'total'      => (int) $counts->sum('total'),
            'byStatus'   => $byStatus,
            'byPriority' => $byPriority,
        ]);
    }
}