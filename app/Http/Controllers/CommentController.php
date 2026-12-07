<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class CommentController extends Controller
{
    public function store(Request $request, Ticket $ticket)
    {
        Gate::authorize('view', $ticket);

        $data = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        $comment = new Comment($data);
        $comment->user_id = $request->user()->id;
        $ticket->comments()->save($comment);

        return redirect()->route('tickets.show', $ticket);

    }

    public function destroy(Ticket $ticket, Comment $comment)
    {
        Gate::authorize('delete', $comment);
        $comment->delete();

        return redirect()->route('tickets.show', $ticket);
    }
}
