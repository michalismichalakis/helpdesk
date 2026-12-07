<?php

namespace App\Http\Controllers;

use App\Models\Attachment;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

class AttachmentController extends Controller
{
    public function store(Request $request, Ticket $ticket)
    {
        Gate::authorize('view', $ticket);

        $request->validate([
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,gif,webp,pdf,txt,doc,docx', 'max:5120'],
        ]);

        $file = $request->file('file');

        $ticket->attachments()->create([
            'user_id' => $request->user()->id,
            'original_name' => $file->getClientOriginalName(),
            'path' => $file->store('attachments'),
            'mime_type' => $file->getMimeType(),
            'size' => $file->getSize(),
        ]);

        return redirect()->route('tickets.show', $ticket);
    }

    public function download(Attachment $attachment)
    {
        Gate::authorize('view', $attachment->ticket);

        return Storage::download($attachment->path, $attachment->original_name);
    }

    public function show(Attachment $attachment)
    {
        Gate::authorize('view', $attachment->ticket);

        return response()->file(Storage::path($attachment->path), [
            'Content-Type' => $attachment->mime_type,
        ]);
    }
}
